import {keepPreviousData, useQuery, useQueryClient, useSuspenseQuery} from "@tanstack/react-query";
import {
    getMovie,
    getMovieTrailer, getSeason,
    getSeries,
    getSeriesTrailer,
    getTrendingMedia,
    searchMulti
} from "../services/tmdbServices.ts";
import {staleTimes} from "../utils/utils.ts";

export function useMultiSearch(query: string, page: number) {
    const {data: media} = useSuspenseQuery({
        queryKey: ["search", query, page],
        queryFn: () => searchMulti(query, page),
        staleTime: staleTimes.oneHour,
    })

    return {
        media,
    };
}

export function useSearchPreview(query: string) {
    const {data, isLoading} = useQuery({
        queryKey: ["search", query, 1], // same key shape as useMultiSearch page 1
        queryFn: () => searchMulti(query, 1),
        enabled: query.length >= 2,
        staleTime: staleTimes.oneHour,
        placeholderData: keepPreviousData,
    });

    const results = (data?.results ?? [])
        .filter((r) => r.media_type !== "person")
        .slice(0, 5);

    return {results, isLoading};
}

export function useGetTrendingMedia(page: number) {
    const {data: media} = useSuspenseQuery({
        queryKey: ["trending", page],
        queryFn: () => getTrendingMedia(page),
        staleTime: staleTimes.oneHour,
    })

    return {
        media
    };
}

export function useGetMovie(movieId: number) {
    const {data: movie} = useSuspenseQuery({
        queryKey: ["movie", movieId],
        queryFn: () => getMovie(movieId),
        staleTime: staleTimes.oneHour,
    })

    return {
        movie
    };
}

export function useGetSeries(seriesId: number) {
    const {data: series} = useSuspenseQuery({
        queryKey: ["series", seriesId],
        queryFn: () => getSeries(seriesId),
        staleTime: staleTimes.oneHour,
    })

    return {
        series
    };
}

export function useGetSeriesLazy(seriesId: number, enabled: boolean) {
    const {data: series, error, refetch} = useQuery({
        queryKey: ["series", seriesId],
        queryFn: () => getSeries(seriesId),
        staleTime: staleTimes.oneHour,
        enabled,
    });

    return {
        series,
        seriesError: error,
        refetchSeries: refetch
    };
}

export function usePrefetchSeries() {
    const queryClient = useQueryClient();

    const prefetchSeries = (seriesId: number, isTracked: boolean) => {
        void queryClient.query({
            queryKey: ["series", seriesId],
            queryFn: () => getSeries(seriesId),
            staleTime: staleTimes.oneHour,
        }).catch(() => {
        });

        if (!isTracked) {
            void queryClient.query({
                queryKey: ["season", seriesId, 1],
                queryFn: () => getSeason(seriesId, 1),
                staleTime: staleTimes.oneHour,
            }).catch(() => {
            });
        }
    };

    return {
        prefetchSeries
    }
}

export function useGetSeason(seriesId: number, seasonNumber: number, enabled = true) {
    const {data: season, isFetching, error, refetch} = useQuery({
        queryKey: ["season", seriesId, seasonNumber],
        queryFn: () => getSeason(seriesId, seasonNumber),
        staleTime: staleTimes.oneHour,
        enabled,
        placeholderData: keepPreviousData,
    })

    return {
        season,
        isFetchingSeason: isFetching,
        seasonError: error,
        refetchSeason: refetch
    };
}

export function useGetMovieTrailer(movieId: number) {
    const {data: trailer} = useSuspenseQuery({
        queryKey: ["movie", "trailer", movieId],
        queryFn: () => getMovieTrailer(movieId),
        staleTime: staleTimes.oneHour,
    })

    return {
        trailer
    };
}

export function useGetSeriesTrailer(seriesId: number) {
    const {data: trailer} = useSuspenseQuery({
        queryKey: ["series", "trailer", seriesId],
        queryFn: () => getSeriesTrailer(seriesId),
        staleTime: staleTimes.oneHour,
    })

    return {
        trailer
    };
}