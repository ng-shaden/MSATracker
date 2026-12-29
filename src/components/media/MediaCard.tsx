import {
    Card, CardActionArea,
    CardHeader,
    CardMedia,
    Chip, IconButton,
} from "@mui/material";
import type {TMDBMedia} from "../../model/TMDBMedia.ts";
import {POSTER_BASE_URL} from "../../services/tmdbServices.ts";
import type {UserMediaStatus} from "../../model/UserMedia.ts";
import {MediaStatusMenu} from "./MediaStatusMenu.tsx";
import {NO_POSTER_URL, toAppMediaType} from "../../utils/utils.ts";
import {memo} from "react";
import MovieOutlinedIcon from '@mui/icons-material/MovieOutlined';
import LiveTvOutlinedIcon from '@mui/icons-material/LiveTvOutlined';
import {usePersonalPreferences} from "../../hooks/UsePersonalPreferences.ts";
import {Link as RouterLink} from "react-router";
import type {TrendingMovieResult, TrendingTVResult} from "@lorenzopant/tmdb";
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';
import {useToggleFavorite} from "../../hooks/UseFavorites.ts";
import {UserAuth} from "../../context/AuthContextProvider.tsx";

interface MediaCardProps {
    media: TMDBMedia | TrendingMovieResult | TrendingTVResult;
    userMediaStatus?: UserMediaStatus
    isFavorite: boolean
}

export const MediaCard = memo(function MediaCard({media, userMediaStatus, isFavorite}: MediaCardProps) {
    const isMovie = media.media_type === "movie";
    const title = isMovie ? media.title : media.name;
    const releaseDate = isMovie ? media.release_date : media.first_air_date;
    const poster = media.poster_path ? `${POSTER_BASE_URL}${media.poster_path}` : NO_POSTER_URL;
    const year = releaseDate?.slice(0, 4);
    const {personalPreferences} = usePersonalPreferences();
    const {user} = UserAuth();
    const {toggleFavorite, isPending} = useToggleFavorite();

    return (
        <Card
            sx={{
                position: "relative", // anchor for the absolutely positioned button
                width: "100%",
                bgcolor: "background.default",
                backgroundImage: "none",
                borderRadius: 3,
            }}
        >
            <CardActionArea component={RouterLink} to={`/${isMovie ? "movie" : "series"}/${media.id}`}>
                <CardMedia
                    loading={"lazy"}
                    decoding={"async"}
                    component="img"
                    image={poster}
                    alt={title ?? "Unknown title"}
                    sx={{
                        width: "100%",
                        aspectRatio: "2 / 3",
                        objectFit: "cover",
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 3,
                    }}
                />

                <Chip
                    icon={!personalPreferences.showExtraLabels ? (isMovie ? <MovieOutlinedIcon/> :
                        <LiveTvOutlinedIcon/>) : undefined}
                    label={personalPreferences.showExtraLabels ? (isMovie ? "Movie" : "Series") : undefined}
                    size="small"
                    sx={{
                        position: "absolute",
                        top: 8,
                        left: 8,
                        borderRadius: 2,
                        bgcolor: "background.paper",
                        ...(!personalPreferences.showExtraLabels && {
                            "& .MuiChip-label": {
                                display: "none",
                            },
                            "& .MuiChip-icon": {
                                margin: 0,
                            },
                            width: 32,
                        }),
                    }}
                />

                <CardHeader
                    title={title}
                    subheader={year}
                    slotProps={{
                        title: {
                            fontSize: {xs: "0.8rem", sm: "1rem"},
                            noWrap: true,
                        },
                        subheader: {
                            fontSize: {xs: "0.65rem", sm: "0.75rem"},
                        },
                    }}
                    sx={{
                        px: {xs: 1, md: 1.5},
                        py: 1.5,
                        bgcolor: "background.default",
                        "& .MuiCardHeader-content": {
                            minWidth: 0,
                        },
                    }}
                />
            </CardActionArea>

            <IconButton
                size="medium"
                color={isFavorite ? "secondary" : "primary"}
                disabled={isPending}
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                onClick={() => toggleFavorite({
                    userId: user!.userId,
                    tmdbId: media.id,
                    mediaType: isMovie ? "movie" : "series",
                })}
                sx={{
                    position: "absolute",
                    bottom: {xs: "4.1rem", sm: "4.7rem"},
                    left: {xs: "0.2rem", sm: "0.3rem"},
                    borderRadius: 2,
                }}
            >
                {isFavorite ? <FavoriteOutlinedIcon fontSize={"medium"}/> :
                    <FavoriteBorderOutlinedIcon fontSize={"medium"}/>}
            </IconButton>

            <MediaStatusMenu
                tmdbId={media.id}
                mediaType={toAppMediaType(media.media_type)}
                status={userMediaStatus}
                sx={{
                    position: "absolute",
                    bottom: {xs: "4.3rem", sm: "5rem"},
                    right: {xs: "0.70rem", sm: "1rem"},
                }}
            />
        </Card>
    );
});