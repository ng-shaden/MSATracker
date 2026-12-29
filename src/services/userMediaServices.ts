import type {
    AddMediaToListDto,
    AddMediaToListResult,
    NewUserMediaDto,
    UserMedia,
    UserMediaStatus,
    UserMediaItem
} from "../model/UserMedia.ts";
import {supabase} from "../lib/supabaseClient.ts";
import {getMedia, getOrAddMedia} from "./mediaServices.ts";
import type {MediaType} from "../model/Media.ts";

const SORT_COLUMN: Record<UserMediaStatus, "added_at" | "started_at" | "completed_at"> = {
    watchlist: "added_at",
    currently_watching: "started_at",
    completed: "completed_at",
};

async function getUserMedia(userId: string, media_id: string): Promise<UserMedia | null> {
    const {data, error} = await supabase
        .from("user_media")
        .select("user_id, media_id, status, added_at, started_at, completed_at, current_season, current_episode, current_special")
        .eq("user_id", userId)
        .eq("media_id", media_id)
        .maybeSingle();

    if (error) throw error;
    if (!data) return null;

    return {
        userId: data.user_id,
        mediaId: data.media_id,
        status: data.status,
        addedAt: data.added_at,
        startedAt: data.started_at,
        completedAt: data.completed_at,
        currentSeason: data.current_season,
        currentEpisode: data.current_episode,
        currentSpecial: data.current_special
    };
}

async function addUserMedia(userMedia: NewUserMediaDto): Promise<UserMedia> {
    const now = new Date().toISOString();

    // when media is directly added to "currently_watching" or "completed" use date.now for those values
    const startedAt = userMedia.status === "currently_watching" || userMedia.status === "completed" ? now : null;
    const completedAt = userMedia.status === "completed" ? now : null;

    const {data, error} = await supabase
        .from("user_media")
        .insert({
            user_id: userMedia.userId,
            media_id: userMedia.mediaId,
            status: userMedia.status,
            started_at: startedAt,
            completed_at: completedAt,
            current_season: userMedia.currentSeason ?? undefined,
            current_episode: userMedia.currentEpisode ?? undefined,
            current_special: userMedia.currentSpecial ?? undefined,
        })
        .select("user_id, media_id, status, added_at, started_at, completed_at, current_season, current_episode, current_special")
        .single();

    if (error) throw error;

    return {
        userId: data.user_id,
        mediaId: data.media_id,
        status: data.status,
        addedAt: data.added_at,
        startedAt: data.started_at,
        completedAt: data.completed_at,
        currentSeason: data.current_season,
        currentEpisode: data.current_episode,
        currentSpecial: data.current_special
    };
}

async function updateUserMedia(userId: string, mediaId: string, status: UserMediaStatus, currentSeason: number | null | undefined, currentEpisode: number | null | undefined, currentSpecial: number | null | undefined, previous: UserMedia): Promise<UserMedia> {
    const now = new Date().toISOString();

    // only keep the first time a media is started and completed
    const startedAt = previous.startedAt ?? (status === "currently_watching" || status === "completed" ? now : null);
    const completedAt = previous.completedAt ?? (status === "completed" ? now : null);

    const {data, error} = await supabase
        .from("user_media")
        .update({
            status,
            started_at: startedAt,
            completed_at: completedAt,
            current_season: currentSeason,
            current_episode: currentEpisode,
            current_special: currentSpecial
        })
        .eq("user_id", userId)
        .eq("media_id", mediaId)
        .select("user_id, media_id, status, added_at, started_at, completed_at, current_season, current_episode, current_special")
        .single();

    if (error) throw error;

    return {
        userId: data.user_id,
        mediaId: data.media_id,
        status: data.status,
        addedAt: data.added_at,
        startedAt: data.started_at,
        completedAt: data.completed_at,
        currentSeason: data.current_season,
        currentEpisode: data.current_episode,
        currentSpecial: data.current_special
    };
}

// export async function updateUserMediaProgress(userId: string, mediaId: string, currentSeason: number, currentEpisode: number): Promise<UserMedia> {
//     const {data, error} = await supabase
//         .from("user_media")
//         .update({
//             current_season: currentSeason,
//             current_episode: currentEpisode,
//         })
//         .eq("user_id", userId)
//         .eq("media_id", mediaId)
//         .select("user_id, media_id, status, added_at, started_at, completed_at, current_season, current_episode")
//         .single();
//
//     if (error) throw error;
//
//     return {
//         userId: data.user_id,
//         mediaId: data.media_id,
//         status: data.status,
//         addedAt: data.added_at,
//         startedAt: data.started_at,
//         completedAt: data.completed_at,
//         currentSeason: data.current_season,
//         currentEpisode: data.current_episode,
//     };
// }

export async function addMediaToList(dto: AddMediaToListDto): Promise<AddMediaToListResult> {
    const mediaRecord = await getOrAddMedia(dto.tmdbId, dto.mediaType);

    // check if user-media doesn't exist yet
    const userMediaRecord = await getUserMedia(dto.userId, mediaRecord.mediaId)

    // if user-media exists
    if (userMediaRecord) {
        const progressChanged =
            (dto.currentSeason !== undefined && dto.currentSeason !== userMediaRecord.currentSeason) ||
            (dto.currentEpisode !== undefined && dto.currentEpisode !== userMediaRecord.currentEpisode) ||
            (dto.currentSpecial !== undefined && dto.currentSpecial !== userMediaRecord.currentSpecial);

        // nothing to write: same status and no new progress
        if (userMediaRecord.status === dto.status && !progressChanged) {
            return {userMedia: userMediaRecord, previousStatus: userMediaRecord.status};
        }

        // update that existing record
        const updatedUserMedia = await updateUserMedia(
            dto.userId,
            mediaRecord.mediaId,
            dto.status,
            dto.currentSeason,
            dto.currentEpisode,
            dto.currentSpecial,
            userMediaRecord
        );

        return {
            userMedia: updatedUserMedia,
            previousStatus: userMediaRecord.status,
        };
    }

    // if user-media doesn't exist then add a new UserMedia using that Media
    const newUserMedia = await addUserMedia({
        userId: dto.userId,
        mediaId: mediaRecord.mediaId,
        status: dto.status,
        currentSeason: dto.currentSeason,
        currentEpisode: dto.currentEpisode,
        currentSpecial: dto.currentSpecial
    });

    return {
        userMedia: newUserMedia,
        previousStatus: null,
    };
}

export async function getUserMediaList(userId: string, status: UserMediaStatus): Promise<UserMediaItem[]> {
    const {data, error} = await supabase
        .from("user_media")
        .select(`
            user_id,
            media_id,
            status,
            added_at,
            started_at,
            completed_at,
            current_season,
            current_episode,
            current_special,
            media (
                media_id,
                tmdb_id,
                media_type
            )
        `)
        .eq("user_id", userId)
        .eq("status", status)
        .order(SORT_COLUMN[status], {ascending: false, nullsFirst: false})
        .order("added_at", {ascending: false}); // fallback for null or equal dates

    if (error) throw error;

    return data.map((item) => ({
        userMedia: {
            userId: item.user_id,
            mediaId: item.media_id,
            status: item.status,
            addedAt: item.added_at,
            startedAt: item.started_at,
            completedAt: item.completed_at,
            currentSeason: item.current_season,
            currentEpisode: item.current_episode,
            currentSpecial: item.current_special
        },
        media: {
            mediaId: item.media.media_id,
            tmdbId: item.media.tmdb_id,
            mediaType: item.media.media_type,
        },
    }));
}

export async function getUserMediaStatuses(userId: string, media: {tmdbId: number; mediaType: MediaType}[]) {
    if (media.length === 0) return [];

    const {data, error} = await supabase
        .from("user_media")
        .select(`
            status,
            media!inner (
                tmdb_id,
                media_type
            )
        `)
        .eq("user_id", userId)
        .in("media.tmdb_id", media.map((item) => item.tmdbId))
        .in("media.media_type", media.map((item) => item.mediaType));

    if (error) throw error;

    return data;
}

export async function deleteMediaFromList(userId: string, tmdbId: number, mediaType: "movie" | "series") {
    const media = await getMedia(tmdbId, mediaType);
    if (!media) return; // media doesnt exist in the db (same as user hasnt added it in lists) = nothing to remove

    const {error} = await supabase
        .from("user_media")
        .delete()
        .eq("user_id", userId)
        .eq("media_id", media.mediaId);

    if (error) throw error;
}

export async function getUserMediaByTmdbId(userId: string, tmdbId: number, mediaType: "movie" | "series",): Promise<UserMedia | null> {
    const {data, error} = await supabase
        .from("user_media")
        .select(`
            user_id,
            media_id,
            status,
            added_at,
            started_at,
            completed_at,
            current_season,
            current_episode,
            current_special,
            media!inner (
                tmdb_id,
                media_type
            )
        `)
        .eq("user_id", userId)
        .eq("media.tmdb_id", tmdbId)
        .eq("media.media_type", mediaType)
        .single()

    if (error) throw error
    if (!data) return null

    return {
        userId: data.user_id,
        mediaId: data.media_id,
        status: data.status,
        addedAt: data.added_at,
        startedAt: data.started_at,
        completedAt: data.completed_at,
        currentSeason: data.current_season,
        currentEpisode: data.current_episode,
        currentSpecial: data.current_special
    }
}