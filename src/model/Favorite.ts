import type {MediaType} from "./Media.ts";

export type Favorite = {
    userId: string
    mediaId: string
    addedAt: string
}

export type NewFavoritesDto = Omit<Favorite, "addedAt">;

export type ToggleFavoriteDto = {
    userId: string;
    tmdbId: number
    mediaType: MediaType
}