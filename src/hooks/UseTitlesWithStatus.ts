import {useUserMediaStatuses} from "./UseUserMedia.ts";

export function useTitlesWithStatus<T extends { id: number; media_type: string }>(results: T[]) {
    const titles = results.filter(
        (item): item is Extract<T, { media_type: "movie" | "tv" }> =>
            item.media_type === "movie" || item.media_type === "tv"
    );

    const {data: statuses = []} = useUserMediaStatuses(titles);

    const statusMap = new Map(
        statuses.map((item) => [
            `${item.media.media_type === "series" ? "tv" : item.media.media_type}-${item.media.tmdb_id}`,
            item.status,
        ])
    );

    return {titles, statusMap};
}