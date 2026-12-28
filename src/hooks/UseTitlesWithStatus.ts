import {useUserMediaStatuses} from "./UseUserMedia.ts";
import {dbKeyOf} from "../utils/utils.ts";

export function useTitlesWithStatus<T extends { id: number; media_type: string }>(results: T[]) {
    const titles = results.filter(
        (item): item is Extract<T, { media_type: "movie" | "tv" }> =>
            item.media_type === "movie" || item.media_type === "tv"
    );

    const {data: statuses = []} = useUserMediaStatuses(titles);

    const statusMap = new Map(
        statuses.map((item) => [dbKeyOf(item.media.tmdb_id, item.media.media_type), item.status])
    );

    return {titles, statusMap};
}