import {supabase} from "../lib/supabaseClient.ts";

export async function getFavorites(userId: string) {
    const {data, error} = await supabase
        .from("favorites")
        .select("media_id, added_at, media!inner(tmdb_id, media_type)")
        .eq("user_id", userId)
        .order("added_at", {ascending: false, nullsFirst: false});

    if (error) throw error;

    return data.map((item) => ({
        addedAt: item.added_at,
        media: {
            mediaId: item.media_id,
            tmdbId: item.media.tmdb_id,
            mediaType: item.media.media_type,
        },
    }));
}