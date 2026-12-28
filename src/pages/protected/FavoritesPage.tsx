import {PageHeader} from "../../components/PageHeader.tsx";
import {Box} from "@mui/material";
import {useUserMediaDetails} from "../../hooks/UseUserMedia.ts";
import {MediaCollection} from "../../components/media/MediaCollection.tsx";
import {useState} from "react";
import {type MouseEvent} from "react";
import {MediaListPageSkeleton} from "../../components/fallback-states/MediaListPageSkeleton.tsx";
import {QueryBoundary} from "../../components/fallback-states/QueryBoundary.tsx";
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';
import {useFavorites} from "../../hooks/UseFavorites.ts";
import {useTitlesWithStatus} from "../../hooks/UseTitlesWithStatus.ts";
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';

export function FavoritesPage() {
    return (
        <QueryBoundary skeleton={<MediaListPageSkeleton enableRandomPick/>}>
            <FavoritesPageContent/>
        </QueryBoundary>
    );
}

export function FavoritesPageContent() {
    const {favorites} = useFavorites();
    const {mediaDetails} = useUserMediaDetails(favorites);
    const {statusMap} = useTitlesWithStatus(mediaDetails);

    // TODO shouldnt show skeletons after adding or removing favorites
    const [mediaTypeFilter, setMediaTypeFilter] = useState("all");

    const filteredMedia = mediaTypeFilter === "all" ? mediaDetails
        : mediaDetails.filter((item) => mediaTypeFilter === "movie" ? item.media_type === "movie" : item.media_type === "tv");

    const handleChange = (
        _event: MouseEvent<HTMLElement>,
        newFilter: string | null
    ) => {
        if (newFilter !== null) {
            setMediaTypeFilter(newFilter);
        }
    };

    return (
        <Box my={{xs: 10}} ml={{xs: 0, md: 8}}
             minHeight={"calc(100vh - 240px)"}
             display={"flex"}
             flexDirection={"column"}
        >
            <PageHeader
                overline={"Saved for later"}
                title={"Your"}
                titleSuffix={"Favorites."}
                subtitle={"The movies and series you love."}
                trailingText={filteredMedia.length ? filteredMedia.length.toString() : ""}
                trailingIcon={FavoriteOutlinedIcon}
            />

            <MediaCollection
                // media={mediaDetails}
                // userMedia={userMedia}
                statusMap={statusMap}
                mediaTypeFilter={mediaTypeFilter}
                onFilterChange={handleChange}
                filteredMedia={filteredMedia}
                icon={FavoriteBorderOutlinedIcon}
                emptyState={{
                    overline: "Nothing in favorites",
                    title: "Your favorites list is empty",
                    text: "Tap the heart on a movie or series to add it here.",
                }}
                enableRandomPick
            />
        </Box>
    )
}