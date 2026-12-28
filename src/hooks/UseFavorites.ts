import {UserAuth} from "../context/AuthContextProvider.tsx";
import {keepPreviousData, useMutation, useQuery, useQueryClient, useSuspenseQuery} from "@tanstack/react-query";
import {getAllFavorites, getFavorites, toggleFavorite} from "../services/favoritesServices.ts";
import {dbKeyOf} from "../utils/utils.ts";

export function useFavorites() {
    const {user} = UserAuth();

    const {data: favorites} = useSuspenseQuery({
        queryKey: ["favorites", user!.userId],
        queryFn: () => getAllFavorites(user!.userId),
    });

    return {
        favorites
    };
}

export function useFavoriteKeys(media: { id: number }[]) {
    const {user} = UserAuth();
    const ids = media.map((m) => m.id);

    const {data = []} = useQuery({
        queryKey: ["favorites", user!.userId, ids],
        queryFn: () => getFavorites(user!.userId, ids),
        placeholderData: keepPreviousData,
    });

    return new Set(data.map(({media}) => dbKeyOf(media.tmdb_id, media.media_type)));
}

// export function useFavoriteKeys() {
//     const {favorites} = useFavorites();
//     return new Set(favorites.map(({media}) => dbKeyOf(media.tmdbId, media.mediaType)));
// }

export function useToggleFavorite() {
    const queryClient = useQueryClient()
    const {mutate, isPending, isError} = useMutation({
        mutationFn: toggleFavorite,
        onSuccess: (_result, variables) => {
            queryClient.invalidateQueries({queryKey: ["favorites", variables.userId]})
        },
    })

    return {
        isPending,
        isError,
        toggleFavorite: mutate,
    }
}