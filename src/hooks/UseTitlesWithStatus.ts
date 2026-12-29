import {useUserMediaStatuses} from "./UseUserMedia.ts";
import {keyOf} from "../utils/utils.ts";
import type {MediaType as TMDBMediaType} from "@lorenzopant/tmdb";

// uses TMDB objects so must be id, and media_type (from their api)
export function useTitlesWithStatus<T extends { id: number; media_type: string }>(results: T[]) {
    // only keep movies and tv series (no person, ...)
    const titles = results.filter(
        (item): item is Extract<T, { media_type: TMDBMediaType }> =>
            item.media_type === "movie" || item.media_type === "tv"
    );

    const {statuses = []} = useUserMediaStatuses(titles);

    const statusMap = new Map(
        statuses.map((item) => [
            keyOf({id: item.media.tmdb_id, media_type: item.media.media_type}), item.status
        ])
    );

    return {
        titles,
        statusMap
    };
}