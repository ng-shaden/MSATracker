/*
 CONSTANTS
 */
import type {UserMediaItem} from "../model/UserMedia.ts";
import type {MediaType} from "../model/Media.ts";
import type {MediaType as TMDBMediaType} from "@lorenzopant/tmdb";

export const NO_POSTER_URL = "https://upload.wikimedia.org/wikipedia/commons/6/65/No-Image-Placeholder.svg";
export const CONTACT_EMAIL = "contact@msatracker.com";
export const OPERATOR_NAME = "Shaden Ng";
export const LINKEDIN_URL = "https://www.linkedin.com/in/mark-ng-03980b1b1";
export const GITHUB_URL = "https://github.com/ng-shaden";
export const PAYPAL_DONATE_LINK = "https://www.paypal.com/donate/?hosted_button_id=AGGXQQ7QU9HPY";
export const BUYMEACOFFEE_LINK = "https://buymeacoffee.com/msatracker";

/*
 VALIDATION RULES
 */
export const USERNAME_MIN_LENGTH = 3;
export const NAME_MAX_LENGTH = 30;

/*
 CACHING
 */
const MINUTE = 1000 * 60;
export const staleTimes = {
    twoMin: 2 * MINUTE,
    oneQuarter: 15 * MINUTE,
    oneHour: 60 * MINUTE,
};

export const keyOf = (m: { id: number; media_type: MediaType }) => `${m.media_type}-${m.id}`;
export const tmdbKeyOf = (m: { id: number; media_type: TMDBMediaType }) =>
    keyOf({id: m.id, media_type: toAppMediaType(m.media_type)});

export function toStatusMap(items: UserMediaItem[] | undefined) {
    return new Map(items?.map(({media, userMedia}) => [
        keyOf({id: media.tmdbId, media_type: media.mediaType}),
        userMedia.status,
    ]));
}

export const toAppMediaType = (type: TMDBMediaType): MediaType => type === "tv" ? "series" : "movie";