import {createClient} from "npm:@supabase/supabase-js@2";
import {Redis} from "npm:@upstash/redis@1";
import {Ratelimit} from "npm:@upstash/ratelimit@2";

const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((origin) => origin.trim()).filter(Boolean);
const UPSTASH_URL = Deno.env.get("UPSTASH_REDIS_REST_URL");
const UPSTASH_TOKEN = Deno.env.get("UPSTASH_REDIS_REST_TOKEN");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY");
const fileName = "msatracker-personal-data.json";

if (ALLOWED_ORIGINS.length === 0 || !UPSTASH_URL || !UPSTASH_TOKEN || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Missing required env: ALLOWED_ORIGINS, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN, SUPABASE_URL, SUPABASE_ANON_KEY");
}

// Create a Redis client
const redis = new Redis({url: UPSTASH_URL, token: UPSTASH_TOKEN});

// 1 requests per 1 hour
const exportHourly = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(2, "1 h"),
    prefix: "export:user:hourly",
});

// 3 requests per day
const exportDaily = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "24 h"),
    prefix: "export:user:daily",
});


function getCorsHeaders(req: Request) {
    const origin = req.headers.get("origin") ?? "";
    return {
        ...ALLOWED_ORIGINS.includes(origin) && {
            "Access-Control-Allow-Origin": origin
        },
        "Vary": "Origin",
        "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Expose-Headers": "Content-Disposition"
    };
}

function jsonResponse(corsHeaders: Record<string, string>, data: unknown, status = 200, headers: Record<string, string> = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            ...headers
        }
    });
}

// helper method because apparently simple "select all" will drop rows after 1000
async function fetchAll<T>(buildQuery: (from: number, to: number) => PromiseLike<{
    data: T[] | null;
    error: unknown
}>, pageSize = 1000,): Promise<T[]> {
    const rows: T[] = [];
    let from = 0;
    while (true) {
        const {data, error} = await buildQuery(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        rows.push(...data);
        from += data.length;
    }
    return rows;
}

Deno.serve(async (req) => {
    // Handle CORS preflight.
    const corsHeaders = getCorsHeaders(req);

    // Reject disallowed origins outright
    if (!corsHeaders["Access-Control-Allow-Origin"]) return jsonResponse(corsHeaders, {error: "Forbidden."}, 403);

    // Reject wrong methods
    if (req.method === "OPTIONS") return new Response(null, {status: 204, headers: corsHeaders});
    if (req.method !== "POST") return jsonResponse(corsHeaders, {error: "Method not allowed."}, 405, {Allow: "POST, OPTIONS"});

    try {
        // Verify authentication.
        const authHeader = req.headers.get("Authorization");
        if (!authHeader?.startsWith("Bearer ")) return jsonResponse(corsHeaders, {error: "Authentication required."}, 401);

        // Create a Supabase client using the user's JWT.
        const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
            global: {headers: {Authorization: authHeader}},
            auth: {persistSession: false, autoRefreshToken: false}
        });

        // Verify the token and retrieve the authenticated user.
        const {data: {user}, error: authError} = await supabase.auth.getUser();
        if (authError || !user) return jsonResponse(corsHeaders, {error: "Invalid or expired session."}, 401);
        const userId = user.id;

        // Check rate limit
        try {
            const {success: hourlyOk} = await exportHourly.limit(userId);
            if (!hourlyOk) return jsonResponse(corsHeaders, {error: "Too many requests. Please try again later."}, 429);

            const {success: dailyOk} = await exportDaily.limit(userId);
            if (!dailyOk) return jsonResponse(corsHeaders, {error: "Too many requests. Please try again later."}, 429);
        } catch (limitError) {
            console.error("Upstash rate limiter failed, rejecting export (fail closed):", limitError);
            return jsonResponse(corsHeaders, {error: "Service temporarily unavailable. Please try again later."}, 503);
        }

        // Retrieve the user's profile.
        const {data: profile, error: profileError} = await supabase.from("users").select(`
                user_id,
                username,
                first_name,
                last_name,
                email,
                profile_picture,
                deleted_at
            `).eq("user_id", userId).single();
        if (profileError) throw profileError;

        // Retrieve personal preferences.
        const {data: preferences, error: preferencesError} = await supabase.from("personal_preferences").select(`
                  show_media_backdrop,
                  username_as_display_name,
                  show_extra_labels
                `).eq("user_id", userId).single();
        if (preferencesError) throw preferencesError;

        // Retrieve favorites.
        const favorites = await fetchAll((from, to) =>
            supabase
                .from("favorites")
                .select(`
                    added_at,
                    media (
                        tmdb_id,
                        media_type
                    )
                `)
                .eq("user_id", userId)
                .order("added_at", {ascending: true})
                .range(from, to)
        );

        // Retrieve all media tracking records.
        const userMedia = await fetchAll((from, to) =>
            supabase
                .from("user_media")
                .select(`
                    added_at,
                    started_at,
                    completed_at,
                    status,
                    current_season,
                    current_episode,
                    media (
                        tmdb_id,
                        media_type
                    )
                `)
                .eq("user_id", userId)
                .order("added_at", {ascending: true})
                .range(from, to)
        );

        // Organize media records by status.
        const mediaLists: Record<"watchlist" | "currentlyWatching" | "completed", Record<string, unknown>[]> = {
            watchlist: [],
            currentlyWatching: [],
            completed: []
        };
        for (const item of userMedia ?? []) {
            const mediaItem = {
                ...item.media,
                addedAt: item.added_at,
                startedAt: item.started_at,
                completedAt: item.completed_at,
                currentSeason: item.current_season,
                currentEpisode: item.current_episode
            };
            switch (item.status) {
                case "watchlist":
                    mediaLists.watchlist.push(mediaItem);
                    break;
                case "currently_watching":
                    mediaLists.currentlyWatching.push(mediaItem);
                    break;
                case "completed":
                    mediaLists.completed.push(mediaItem);
                    break;
            }
        }

        // Build the export.
        const exportData = {
            application: "MSATracker",
            exportedAt: new Date().toISOString(),
            account: {
                userId: profile.user_id,
                email: profile.email,
                username: profile.username,
                firstName: profile.first_name,
                lastName: profile.last_name,
                profilePicture: profile.profile_picture,
                createdAt: user.created_at,
                deletedAt: profile.deleted_at
            },
            preferences,
            favorites: favorites.map((item) => ({
                ...item.media,
                addedAt: item.added_at,
            })),
            media: mediaLists
        };

        // Return the JSON as a downloadable file.
        return new Response(JSON.stringify(exportData, null, 4), {
            status: 200,
            headers: {
                ...corsHeaders,
                "Content-Type": "application/json; charset=utf-8",
                "Content-Disposition": `attachment; filename="${fileName}"`,
                "Cache-Control": "private, no-store"
            }
        });
    } catch (error) {
        console.error("User data export failed:", error);
        return jsonResponse(corsHeaders, {error: "Unable to generate your data export."}, 500);
    }
});
