import {Resend} from "npm:resend@4";
import {z} from "npm:zod@4";
import {Redis} from "@upstash/redis";
import {Ratelimit} from "@upstash/ratelimit";

const resend = new Resend(Deno.env.get("RESEND_API_KEY_CONTACT_FORM"));
const ALLOWED_ORIGINS = (Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((origin) => origin.trim()).filter(Boolean);
const CONTACT_FORM_TO = Deno.env.get("CONTACT_FORM_TO");
const UPSTASH_URL = Deno.env.get("UPSTASH_REDIS_REST_URL");
const UPSTASH_TOKEN = Deno.env.get("UPSTASH_REDIS_REST_TOKEN");

if (!Deno.env.get("RESEND_API_KEY_CONTACT_FORM") || !CONTACT_FORM_TO || ALLOWED_ORIGINS.length === 0 || !UPSTASH_URL || !UPSTASH_TOKEN) {
    throw new Error("Missing required env: RESEND_API_KEY_CONTACT_FORM, CONTACT_FORM_TO, ALLOWED_ORIGINS, UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN",);
}

const MAX_BODY_BYTES = 25_000;

// Rate limiting
const redis = new Redis({url: UPSTASH_URL, token: UPSTASH_TOKEN});

// 3 requests per 10 minutes, tracked separately for each IP
const perIpLimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, "10 m"),
    prefix: "contact:ip",
});

// 100 requests per hour, shared by everyone
const globalLimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, "1 h"),
    prefix: "contact:global",
});

// Strip CR/LF/control chars (header injection) and trim
const clean = (value: string) => value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim();

const contactSchema = z.object({
    name: z.string().transform(clean).pipe(z.string().min(1).max(100)),
    email: z.string().transform(clean).pipe(z.email().max(254).toLowerCase()),
    subject: z.string().transform(clean).pipe(z.string().min(1).max(150)),
    message: z.string().transform((value) => value.replace(/\u0000/g, "").trim()).pipe(z.string().min(1).max(5000)), // keep newlines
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
        "Access-Control-Max-Age": "86400",
    };
}

function jsonResponse(corsHeaders: Record<string, string>, data: unknown, status = 200, headers: Record<string, string> = {}) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff",
            ...headers
        }
    });
}

Deno.serve(async (req) => {
    const corsHeaders = getCorsHeaders(req);

    // Reject disallowed origins outright
    if (!corsHeaders["Access-Control-Allow-Origin"]) {
        return jsonResponse(corsHeaders, {error: "Forbidden."}, 403);
    }

    // Handle CORS preflight.
    if (req.method === "OPTIONS") return new Response(null, {status: 204, headers: corsHeaders});

    if (req.method !== "POST") {
        return jsonResponse(corsHeaders, {error: "Method not allowed."}, 405, {Allow: "POST, OPTIONS"});
    }

    if (!req.headers.get("content-type")?.toLowerCase().startsWith("application/json")) {
        return jsonResponse(corsHeaders, {error: "Unsupported media type."}, 415);
    }

    try {
        // Enforce size cap on the actual body, not just the header
        const rawBody = await req.text();
        if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
            return jsonResponse(corsHeaders, {error: "Payload too large."}, 413);
        }

        let body: Record<string, unknown>;

        try {
            body = JSON.parse(rawBody);
        } catch {
            return jsonResponse(corsHeaders, {error: "Invalid JSON."}, 400);
        }

        if (typeof body !== "object" || body === null || Array.isArray(body)) {
            return jsonResponse(corsHeaders, {error: "Invalid payload."}, 400);
        }

        // Honeypot fake success
        if (typeof body.website === "string" && body.website.length > 0) {
            return jsonResponse(corsHeaders, {ok: true});
        }

        const parsed = contactSchema.safeParse(body);
        if (!parsed.success) {
            return jsonResponse(corsHeaders, {error: "Invalid input."}, 400);
        }

        const ip = req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).at(-1) ?? "unknown";

        try {
            const {success: ipOk} = await perIpLimit.limit(ip);
            if (!ipOk) {
                return jsonResponse(corsHeaders, {error: "Too many requests. Please try again later."}, 429);
            }

            const {success: globalOk} = await globalLimit.limit("global");
            if (!globalOk) {
                return jsonResponse(corsHeaders, {error: "Too many requests. Please try again later."}, 429);
            }
        } catch (limitError) {
            console.error("Rate limiter unavailable, allowing request:", limitError);
        }

        // Send email
        const {name, email, subject, message} = parsed.data;
        const {error} = await resend.emails.send({
            from: "MSATracker Contact Form <contact-form@msatracker.com>",
            to: CONTACT_FORM_TO,
            replyTo: email,
            subject: `[MSATracker Contact] ${subject}`,
            text: `From: ${name} <${email}>\nSubject: ${subject}\n\n${message}`,
        });

        if (error) {
            console.error("Resend error:", error);
            return jsonResponse(corsHeaders, {error: "Unable to send email."}, 500);
        }

        return jsonResponse(corsHeaders, {ok: true});
    } catch (error) {
        console.error("Failed to send email:", error);
        return jsonResponse(corsHeaders, {error: "Unable to send email."}, 500);
    }
});