import type {Media, MediaType} from "./Media.ts";

export type UserMediaStatus = 'watchlist' | 'currently_watching' | 'completed';

export type UserMedia = {
    userId: string
    mediaId: string
    status: UserMediaStatus
    addedAt?: string | null
    completedAt?: string | null
    startedAt?: string | null
    currentSeason?: number | null;
    currentEpisode?: number | null;
    currentSpecial?: number | null;
}

export type NewUserMediaDto = Omit<UserMedia, "addedAt" | "completedAt">;

export type AddMediaToListDto = {
    userId: string;
    tmdbId: number;
    mediaType: MediaType;
    status: UserMediaStatus;
    currentSeason?: number | null;
    currentEpisode?: number | null;
    currentSpecial?: number | null;
};

export type UserMediaItem = {
    userMedia: UserMedia;
    media: Media;
};

export type AddMediaToListResult = {
    userMedia: UserMedia;
    previousStatus: UserMediaStatus | null;
};