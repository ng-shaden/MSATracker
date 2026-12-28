import {supabase} from "../lib/supabaseClient.ts";
import {getOrAddMedia} from "./mediaServices.ts";
import type {ToggleFavoriteDto, Favorite, NewFavoritesDto} from "../model/Favorite.ts";

export async function getAllFavorites(userId: string) {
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

export async function getFavorites(userId: string, tmdbIds: number[]) {
    const {data, error} = await supabase
        .from("favorites")
        .select("media!inner(tmdb_id, media_type)")
        .eq("user_id", userId)
        .in("media.tmdb_id", tmdbIds);

    if (error) throw error;
    return data;
}

async function getFavorite(userId: string, media_id: string): Promise<Favorite | null> {
    const {data, error} = await supabase
        .from("favorites")
        .select("user_id, media_id, added_at")
        .eq("user_id", userId)
        .eq("media_id", media_id)
        .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
        userId: data.user_id,
        mediaId: data.media_id,
        addedAt: data.added_at,
    };
}


async function addFavorite(favorite: NewFavoritesDto) {

    const {data, error} = await supabase
        .from("favorites")
        .insert({
            user_id: favorite.userId,
            media_id: favorite.mediaId,
        })
        .select("user_id, media_id, added_at")
        .single();

    if (error) throw error;

    return {
        userId: data.user_id,
        mediaId: data.media_id,
        addedAt: data.added_at
    };
}

export async function toggleFavorite(dto: ToggleFavoriteDto) {
    const mediaRecord = await getOrAddMedia(dto.tmdbId, dto.mediaType);

    // check if already a favorite
    const favoritesRecord = await getFavorite(dto.userId, mediaRecord.mediaId)

    if (favoritesRecord) {
        // remove that existing record
        await deleteFavorite(dto.userId, mediaRecord.mediaId);
    } else {
        // if not favorite yet then add a new Favorite using that Media
        await addFavorite({userId: dto.userId, mediaId: mediaRecord.mediaId});
    }
}

async function deleteFavorite(userId: string, mediaId: string) {
    const {error} = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq("media_id", mediaId);

    if (error) throw error;
}