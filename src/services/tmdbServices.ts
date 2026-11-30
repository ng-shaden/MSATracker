import {supabase} from "../lib/supabaseClient.ts";

export const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

async function tmdbRequest(action: string, params = {}) {
    const {data, error} = await supabase.functions.invoke("tmdb", {
        body: {action, ...params},
    });

    if (error) throw error;

    return data;
}

export const searchMulti = (query: string) => tmdbRequest("search", {query});

export const getTrendingMedia = () => tmdbRequest("trending");

export const getMovie = (id: number) => tmdbRequest("movie", {id});

export const getSeries = (id: number) => tmdbRequest("series", {id});

export const getMovieTrailer = async (id: number) => {
    const videos = await tmdbRequest("movieTrailer", {id});
    return videos.results.find((v) => v.type === "Trailer") ?? null;
};

export const getSeriesTrailer = async (id: number) => {
    const videos = await tmdbRequest("seriesTrailer", {id});
    return videos.results.find((v) => v.type === "Trailer") ?? null;
};