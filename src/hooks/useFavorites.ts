import {UserAuth} from "../context/AuthContextProvider.tsx";
import {useSuspenseQuery} from "@tanstack/react-query";
import {getFavorites} from "../services/favoritesServices.ts";
import {dbKeyOf} from "../utils/utils.ts";

export function useFavorites() {
    const {user} = UserAuth();

    const {data: favorites} = useSuspenseQuery({
        queryKey: ["favorites", user!.userId],
        queryFn: () => getFavorites(user!.userId),
    });

    return {
        favorites
    };
}

export function useFavoriteKeys() {
    const {favorites} = useFavorites();
    return new Set(favorites.map(({media}) => dbKeyOf(media.tmdbId, media.mediaType)));
}
