import {useSuspenseQuery} from "@tanstack/react-query";
import {
    getMovie,
    getMovieTrailer,
    getSeries,
    getSeriesTrailer,
    getTrendingMedia,
    searchMulti
} from "../services/tmdbServices.ts";
import {staleTimes} from "../utils/utils.ts";

export function useMultiSearch(query: string) {
    const {data: media} = useSuspenseQuery({
        queryKey: ["search", query],
        queryFn: () => searchMulti(query),
    })

    return {
        data: media,
    };
}

export function useGetTrendingMedia(page: number) {
    const {data: media, isFetching} = useSuspenseQuery({
        queryKey: ["trending", page],
        queryFn: () => getTrendingMedia(page)
    })

    return {
        media,
        isFetching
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