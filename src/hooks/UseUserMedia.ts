import {useMutation, useQuery, useQueryClient, useSuspenseQueries, useSuspenseQuery} from "@tanstack/react-query";
import {
    addMediaToList,
    getUserMediaList,
    getUserMediaStatuses,
    deleteMediaFromList,
    getUserMediaByTmdbId,
} from "../services/userMediaServices.ts";
import type {AddMediaToListDto, UserMediaStatus, UserMediaItem} from "../model/UserMedia.ts";
import {UserAuth} from "../context/AuthContextProvider.tsx";
import {getMovie, getSeries} from "../services/tmdbServices.ts";
import type {TMDBMedia} from "../model/TMDBMedia.ts";
import {staleTimes} from "../utils/utils.ts";
import type {MediaType} from "../model/Media.ts";

export function useGetUserMediaByTmdbId(tmdbId: number, mediaType: MediaType, enabled = true) {
    const {user} = UserAuth();

    const {data: userMedia, isLoading, error,} = useQuery({
        queryKey: ["userMedia", user!.userId, tmdbId, mediaType],
        queryFn: () => getUserMediaByTmdbId(user!.userId, tmdbId, mediaType),
        enabled: enabled && !!user,
        staleTime: staleTimes.oneHour,
    })

    return {
        userMedia,
        isLoadingUserMedia: isLoading,
        error
    }
}

export function useAddMediaToList() {
    const queryClient = useQueryClient()
    const {mutate, isPending, isError,} = useMutation({
        mutationFn: (addMediaToListDto: AddMediaToListDto) => addMediaToList(addMediaToListDto),
        onSuccess: (result, variables) => {
            // keeps the drawer's progress correct on reopen
            queryClient.setQueryData(
                ["userMedia", variables.userId, variables.tmdbId, variables.mediaType],
                result.userMedia,
            );

            queryClient.invalidateQueries({
                queryKey: [variables.status, variables.userId],
            });

            queryClient.invalidateQueries({
                queryKey: ["user-media-statuses", variables.userId],
            });

            if (result.previousStatus !== null && result.previousStatus !== variables.status) {
                queryClient.invalidateQueries({
                    queryKey: [
                        result.previousStatus,
                        variables.userId,
                    ],
                });
            }
        },
    })

    return {
        isPending,
        isError,
        addMediaToList: mutate,
    }
}

export function useUserMediaList(status: UserMediaStatus) {
    const {user} = UserAuth();
    const queryClient = useQueryClient();

    const {data: userMedia} = useSuspenseQuery<UserMediaItem[]>({
        queryKey: [status, user!.userId],
        queryFn: async () => {
            const items = await getUserMediaList(user!.userId, status);

            items.forEach(({userMedia, media}) => {
                queryClient.setQueryData(
                    ["userMedia", user!.userId, media.tmdbId, media.mediaType],
                    userMedia,
                );
            });

            return items;
        }
    })

    return {
        userMedia
    };
}

export function useUserMediaDetails(items: Pick<UserMediaItem, "media">[] | undefined) { //TODO why "media" (favorites page)
        const results = useSuspenseQueries({
        queries: (items ?? []).map(({media}) => {
            const isMovie = media.mediaType === "movie";

            return {
                queryKey: [isMovie ? "movie" : "series", media.tmdbId],
                queryFn: () => (isMovie ? getMovie(media.tmdbId) : getSeries(media.tmdbId)),
                staleTime: staleTimes.oneHour,
                select: (details: object): TMDBMedia =>
                    ({...details, media_type: isMovie ? "movie" : "tv"}) as TMDBMedia,
            };
        }),
    });

    return {
        mediaDetails: results.map((result) => result.data),
    };
}

export function useUserMediaStatuses(media: { id: number; media_type: "movie" | "tv" }[]) {
    const {user} = UserAuth();

    const {data} = useSuspenseQuery({
        queryKey: ["user-media-statuses", user?.userId, media.map((item) => `${item.media_type}-${item.id}`),],
        queryFn: () => getUserMediaStatuses(user!.userId, media),
    });

    return {data}
}

export function useRemoveMediaFromList() {
    const queryClient = useQueryClient();
    const {user} = UserAuth();

    const {mutate} = useMutation({
        mutationFn: ({tmdbId, mediaType}: {
            tmdbId: number;
            mediaType: "movie" | "series"
        }) => deleteMediaFromList(user!.userId, tmdbId, mediaType),
        onSuccess: (_data, {tmdbId, mediaType}) => {
            // the title is no longer tracked: the by-tmdb query returns null for those
            queryClient.setQueryData(["userMedia", user!.userId, tmdbId, mediaType], null);

            (["watchlist", "currently_watching", "completed"] as const).forEach((status) => {
                queryClient.invalidateQueries({queryKey: [status, user!.userId]});
            });

            queryClient.invalidateQueries({
                queryKey: ["user-media-statuses", user!.userId],
            });
        },
    });

    return {
        removeMediaFromList: mutate,
    };
}

// export function useUpdateUserMediaProgress() {
//     const queryClient = useQueryClient();
//     const {user} = UserAuth();
//
//     const {mutate: updateProgress, isPending, error} = useMutation({
//         mutationFn: ({mediaId, currentSeason, currentEpisode}: {
//             mediaId: string;
//             tmdbId: number;
//             currentSeason: number;
//             currentEpisode: number;
//         }) => updateUserMediaProgress(user!.userId, mediaId, currentSeason, currentEpisode),
//
//         onSuccess: (userMedia, variables) => {
//             queryClient.setQueryData(
//                 ["userMedia", user!.userId, variables.tmdbId, "series"], //episode tracking will always be series
//                 userMedia,
//             );
//
//             // queryClient.invalidateQueries({
//             //     queryKey: ["currently_watching", user!.userId],
//             // });
//         },
//     });
//
//     return {
//         updateProgress,
//         isUpdatingProgress: isPending,
//         updateProgressError: error,
//     };
// }