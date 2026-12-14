import {supabase} from "../lib/supabaseClient.ts";
import type {
    MovieDetails, TVSeriesDetails, MultiSearchResultItem, PaginatedResponse, MovieVideos, TVVideos, TrendingAllResult,
    TVSeason
} from "@lorenzopant/tmdb";
import {NotFoundError} from "../errors/NotFoundError.ts";
import {FunctionsHttpError} from "@supabase/supabase-js";

export const POSTER_BASE_URL = "https://image.tmdb.org/t/p/w500";
export const LQ_POSTER_BASE_URL = "https://image.tmdb.org/t/p/w92";

async function tmdbRequest<T>(action: string, params = {}): Promise<T> {
    const {data, error} = await supabase.functions.invoke("tmdb", {
        body: {action, ...params},
    });

    if (error) {
        if (error instanceof FunctionsHttpError && error.context.status === 404) {
            throw new NotFoundError();
        }
        throw error;
    }

    return data as T;
}

export const searchMulti = (query: string, page: number) => tmdbRequest<PaginatedResponse<MultiSearchResultItem>>("search", {query, page});

export const getTrendingMedia = (page = 1) => tmdbRequest<PaginatedResponse<TrendingAllResult>>("trending", {page});

export const getMovie = (movieId: number) => tmdbRequest<MovieDetails>("movie", {id: movieId});

export const getSeries = (seriesId: number) => tmdbRequest<TVSeriesDetails>("series", {id: seriesId});

export const getSeason = (seriesId: number, season: number) => tmdbRequest<TVSeason>("season", {id: seriesId, season: season});

export const getMovieTrailer = async (movieId: number) => {
    const videos = await tmdbRequest<MovieVideos>("movieTrailer", {id: movieId});
    return videos.results.find((v) => v.type === "Trailer") ?? null;
};

export const getSeriesTrailer = async (seriesId: number) => {
    const videos = await tmdbRequest<TVVideos>("seriesTrailer", {id: seriesId});
    return videos.results.find((v) => v.type === "Trailer") ?? null;
};