import {createClient} from "npm:@supabase/supabase-js@2";
import {TMDB, TMDBError} from "npm:@lorenzopant/tmdb";
import {Redis} from "npm:@upstash/redis";
import {Ratelimit} from "npm:@upstash/ratelimit";

// ---------- Config ----------
const TMDB_TOKEN = Deno.env.get("TMDB_BEARER_TOKEN");
const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((o) => o.trim()).filter(Boolean);
const UPSTASH_URL = Deno.env.get("UPSTASH_REDIS_REST_URL");
const UPSTASH_TOKEN = Deno.env.get("UPSTASH_REDIS_REST_TOKEN");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");

if (ALLOWED_ORIGINS.length === 0 || !TMDB_TOKEN || !UPSTASH_URL || !UPSTASH_TOKEN || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Missing required env: ALLOWED_ORIGINS, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, SUPABASE_URL, SUPABASE_ANON_KEY");
}

// Create clients
const redis = new Redis({url: UPSTASH_URL, token: UPSTASH_TOKEN});
const tmdb = new TMDB(TMDB_TOKEN);
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {persistSession: false, autoRefreshToken: false},
});

// 1 request per day
const publicTrendingLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(1, "1 d"),
    prefix: "rl:trending",
});

const TRENDING_KEY = "cache:trending:week:p1";
const TRENDING_STALE_KEY = "cache:trending:week:p1:stale";
const TRENDING_TTL_S = 24 * 60 * 60;
const TRENDING_STALE_TTL_S = 7 * 24 * 60 * 60;

// Optional: regex for Vercel preview deployments. Leave the secret unset to disable.
const PREVIEW_ORIGIN_PATTERN = Deno.env.get("PREVIEW_ORIGIN_PATTERN");
const previewRegex = PREVIEW_ORIGIN_PATTERN ? new RegExp(PREVIEW_ORIGIN_PATTERN) : null;

const ALLOWED_ACTIONS = [
    "search",
    "trending",
    "movie",
    "series",
    "movieTrailer",
    "seriesTrailer",
    "season"
] as const;
type Action = typeof ALLOWED_ACTIONS[number];

const ID_ACTIONS: ReadonlySet<Action> = new Set([
    "movie",
    "series",
    "movieTrailer",
    "seriesTrailer",
    "season"
]);

const PAGE_ACTIONS: ReadonlySet<Action> = new Set([
    "search",
    "trending",
]);

const PUBLIC_ACTIONS: ReadonlySet<Action> = new Set([
    "trending"
]);

const SEASON_ACTIONS: ReadonlySet<Action> = new Set([
    "season"
]); // put this next to the other sets


const MAX_BODY_BYTES = 4 * 1024;
const MAX_QUERY_LENGTH = 200;
const MAX_PAGE = 500;
const MAX_SEASON = 100;

// ---------- Helpers ----------
function corsHeaders(origin: string): HeadersInit {
    return {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
        "Access-Control-Expose-Headers": "X-RateLimited, X-Cache",
        "Access-Control-Max-Age": "86400",
        "Vary": "Origin",
    };
}

function jsonResponse(body: unknown, status: number, origin: string | null, extraHeaders: Record<string, string> = {}): Response {
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
        "Vary": "Origin",
        ...extraHeaders
    };
    if (origin) Object.assign(headers, corsHeaders(origin));
    return new Response(JSON.stringify(body), {status, headers});
}

function isAction(value: unknown): value is Action {
    return typeof value === "string" && (ALLOWED_ACTIONS as readonly string[]).includes(value);
}

function isOriginAllowed(origin: string | null): boolean {
    if (origin === null) return false;
    if (ALLOWED_ORIGINS.includes(origin)) return true;
    return previewRegex?.test(origin) ?? false;
}

function clientIp(req: Request): string {
    return (
        req.headers.get("cf-connecting-ip") ??
        req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
        "unknown"
    );
}

async function isRateLimited(key: string): Promise<boolean> {
    try {
        const {success} = await publicTrendingLimiter.limit(key);
        return !success;
    } catch (e) {
        console.error("Ratelimit error (failing open):", e);
        return false;
    }
}

// Cached page 1 for public users. Concurrent misses in one isolate share a single TMDB call.
let trendingInflight: Promise<unknown> | null = null;

async function getTrendingPage1(): Promise<unknown> {
    const cached = await redis.get(TRENDING_KEY).catch(() => null);
    if (cached) return cached;

    trendingInflight ??= tmdb.trending
        .all({time_window: "week", page: 1})
        .then(async (data) => {
            await Promise.all([
                redis.set(TRENDING_KEY, data, {ex: TRENDING_TTL_S}),
                redis.set(TRENDING_STALE_KEY, data, {ex: TRENDING_STALE_TTL_S}),
            ]).catch((e) => console.error("Cache write failed:", e));
            return data;
        })
        .finally(() => {
            trendingInflight = null;
        });
    return trendingInflight;
}

// ---------- Handler ----------
Deno.serve(async (req) => {
    const origin = req.headers.get("Origin");
    const originAllowed = isOriginAllowed(origin);

    // Only echo back an origin we trust
    const corsOrigin = originAllowed ? origin : null;

    // 1. CORS preflight
    if (req.method === "OPTIONS") {
        if (!originAllowed) return new Response(null, {status: 403});
        return new Response(null, {status: 204, headers: corsHeaders(origin!)});
    }

    // 2. Reject disallowed browser origins (requests with no Origin header, e.g. server-to-server, still need a valid JWT)
    if (origin !== null && !originAllowed) {
        return jsonResponse({error: "Origin not allowed"}, 403, null);
    }

    // 3. Method check
    if (req.method !== "POST") {
        return new Response(JSON.stringify({error: "Method not allowed"}), {
            status: 405,
            headers: {
                "Content-Type": "application/json",
                "Allow": "POST, OPTIONS",
                ...(corsOrigin ? corsHeaders(corsOrigin) : {}),
            },
        });
    }

    // 4. Parse body (size-limited, malformed JSON safe)
    let payload: unknown;
    try {
        const raw = await req.text();
        if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
            return jsonResponse({error: "Request body too large"}, 413, corsOrigin);
        }
        payload = JSON.parse(raw);
    } catch {
        return jsonResponse({error: "Malformed JSON"}, 400, corsOrigin);
    }

    if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
        return jsonResponse({error: "Body must be a JSON object"}, 400, corsOrigin);
    }

    const {action, query, id, page, season} = payload as Record<string, unknown>;

    // 5. Validate action
    if (!isAction(action)) {
        return jsonResponse({error: "Invalid action"}, 400, corsOrigin);
    }

    // 6. Authenticate the Supabase user, unless the action is public
    let user: { id: string } | null = null;
    const authHeader = req.headers.get("Authorization");

    if (authHeader) {
        if (!authHeader.startsWith("Bearer ")) {
            return jsonResponse({error: "Invalid authorization header."}, 401, corsOrigin);
        }

        // Verify the token and retrieve the authenticated user
        const {data, error} = await supabase.auth.getUser(authHeader.slice(7));
        if (error || !data.user) {
            return jsonResponse({error: "Invalid or expired session."}, 401, corsOrigin);
        }
        user = data.user;
    }

    if (!user && !PUBLIC_ACTIONS.has(action)) {
        return jsonResponse({error: "Authentication required."}, 401, corsOrigin);
    }

    // 7. Validate per-action params
    let searchQuery = "";
    if (action === "search") {
        if (typeof query !== "string" || query.trim().length === 0) {
            return jsonResponse({error: "query must be a non-empty string"}, 400, corsOrigin);
        }
        searchQuery = query.trim();
        if (searchQuery.length > MAX_QUERY_LENGTH) {
            return jsonResponse({error: "query too long"}, 400, corsOrigin);
        }
    }

    let numericId = 0;
    if (ID_ACTIONS.has(action)) {
        if (typeof id !== "number" || !Number.isSafeInteger(id) || id <= 0) {
            return jsonResponse({error: "id must be a positive integer"}, 400, corsOrigin);
        }
        numericId = id;
    }

    let pageNumber = 1;
    if (PAGE_ACTIONS.has(action) && page !== undefined) {
        if (typeof page !== "number" || !Number.isSafeInteger(page) || page < 1 || page > MAX_PAGE) {
            return jsonResponse({error: `page must be an integer between 1 and ${MAX_PAGE}`}, 400, corsOrigin);
        }
        pageNumber = page;
    }

    let numericSeason = 0;
    if (SEASON_ACTIONS.has(action)) {
        if (
            typeof season !== "number" ||
            !Number.isSafeInteger(season) ||
            season < 0 ||
            season > MAX_SEASON
        ) {
            return jsonResponse(
                {error: `seasonNumber must be an integer between 0 and ${MAX_SEASON}`},
                400,
                corsOrigin,
            );
        }
        numericSeason = season;
    }

    // 8. Call TMDB
    const extraHeaders: Record<string, string> = {};
    if (user) extraHeaders["Cache-Control"] = "private, no-store";

    try {
        let result: unknown;

        switch (action) {
            case "search":
                result = await tmdb.search.multi({query: searchQuery, page: pageNumber});
                break;
            case "trending":
                if (user) {
                    result = await tmdb.trending.all({time_window: "week", page: pageNumber});
                } else {
                    // Public: always cached page 1; the limiter only sets a header
                    if (await isRateLimited(clientIp(req))) extraHeaders["X-RateLimited"] = "true";
                    result = await getTrendingPage1();
                }
                break;
            case "movie":
                result = await tmdb.movies.details({movie_id: numericId});
                break;
            case "series":
                result = await tmdb.tv_series.details({series_id: numericId});
                break;
            case "movieTrailer":
                result = await tmdb.movies.videos({movie_id: numericId});
                break;
            case "seriesTrailer":
                result = await tmdb.tv_series.videos({series_id: numericId});
                break;
            case "season":
                result = await tmdb.tv_seasons.details({series_id: numericId, season_number: numericSeason});
                break;
        }

        return jsonResponse(result, 200, corsOrigin, extraHeaders);
    } catch (error) {
        // Public trending: serve the stale copy if TMDB fails
        if (action === "trending" && !user) {
            const stale = await redis.get(TRENDING_STALE_KEY).catch(() => null);
            if (stale) return jsonResponse(stale, 200, corsOrigin, {...extraHeaders, "X-Cache": "stale"});
        }

        if (error instanceof TMDBError) {
            const status = error.http_status_code;
            if (status === 404) return jsonResponse({error: "Not found"}, 404, corsOrigin, extraHeaders);
            if (status === 429) return jsonResponse({error: "Rate limited, try again later"}, 429, corsOrigin, extraHeaders);
        }

        console.error("TMDB error:", error);
        return jsonResponse({error: "TMDB request failed"}, 502, corsOrigin);
    }
});