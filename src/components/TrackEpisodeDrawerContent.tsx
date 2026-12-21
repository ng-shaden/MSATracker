import {
    Box,
    Button,
    Divider,
    FormControl,
    InputLabel,
    MenuItem,
    Select, type SelectChangeEvent,
    Stack,
    Typography,
} from "@mui/material";
import {useState} from "react";
import {useGetSeason, useGetSeriesLazy} from "../hooks/UseTMDBs.ts";
import {useAddMediaToList, useGetUserMediaByTmdbId} from "../hooks/UseUserMedia.ts";
import {UserAuth} from "../context/AuthContextProvider.tsx";
import {EpisodeProgressBar} from "./EpisodeProgressBar.tsx";
import {EpisodeGrid} from "./EpisodeGrid.tsx";
import {SeasonPicker} from "./SeasonPicker.tsx";

interface TrackEpisodeDrawerContentProps {
    seriesId: number;
    open: boolean;
    isTracked: boolean;
    isMobile: boolean;
    onClose: () => void;
    onSave: () => void;
}

export function TrackEpisodeDrawerContent({
                                              seriesId,
                                              open,
                                              isTracked,
                                              isMobile,
                                              onClose,
                                              onSave
                                          }: TrackEpisodeDrawerContentProps) {
    const {series, seriesError, refetchSeries} = useGetSeriesLazy(seriesId, open);
    const {addMediaToList, isPending} = useAddMediaToList();
    const {user} = UserAuth();
    const {userMedia, isLoadingUserMedia} = useGetUserMediaByTmdbId(seriesId, "series", open && isTracked);
    const [viewSeason, setViewSeason] = useState<number | null>(null);

    const [pendingProgress, setPendingProgress] = useState<{
        season: number;
        episode: number;
        special: number
    } | null>(null);

    const seasons = (series?.seasons ?? []); // with specials included
    const savedProgress = {
        season: userMedia?.currentSeason ?? seasons.find(season => season.season_number === 1)?.season_number ?? seasons[0]?.season_number ?? 1, // initial data = saved season from userMedia else look for season 1, fallback: First season returned by TMDB.
        episode: userMedia?.currentEpisode ?? 0, // 0 = nothing watched yet
        special: userMedia?.currentSpecial ?? 0,
    };

    const selectedSeason = viewSeason ?? savedProgress.season; // season shown in the UI
    const {season, seasonError, refetchSeason} = useGetSeason(seriesId, selectedSeason, open && !isLoadingUserMedia);

    const progress = pendingProgress ?? savedProgress; // where the user is up to
    const mainChanged = progress.season !== savedProgress.season || progress.episode !== savedProgress.episode;

    const isSpecials = selectedSeason === 0;
    const lastWatchedHere = isSpecials ? progress.special : progress.season === selectedSeason ? progress.episode : 0;     // last watched episode within the season on screen

    // specials (season 0) aren't part of the progress position, so leave them out
    const trackedSeasons = seasons.filter((s) => s.season_number > 0);
    const totalEpisodes = trackedSeasons.reduce((sum, s) => sum + s.episode_count, 0);

    const watchedEpisodes = trackedSeasons.reduce((sum, s) => {
        if (s.season_number < progress.season) return sum + s.episode_count;
        if (s.season_number === progress.season) return sum + Math.min(progress.episode, s.episode_count);
        return sum;
    }, 0);

    const seasonSelectValue: number | "" = seasons.length > 0 ? selectedSeason : "";

    const episodeSelectValue =
        season?.episodes.some((e) => e.episode_number === lastWatchedHere) ? lastWatchedHere : "";

    const setWatchedUpTo = (episode: number) => {
        setPendingProgress(
            isSpecials
                ? {...progress, special: episode}
                : {...progress, season: selectedSeason, episode},
        );
    };

    const handleSeasonChange = (event: SelectChangeEvent<number | "">) => {
        setViewSeason(Number(event.target.value));
    };

    const handleEpisodeChange = (event: SelectChangeEvent<number | "">) => {
        const episode = Number(event.target.value);
        if (episode) setWatchedUpTo(episode);
    };

    const handleEpisodeCheckboxChange = (episodeNumber: number) => {
        setWatchedUpTo(lastWatchedHere === episodeNumber ? episodeNumber - 1 : episodeNumber);
    };

    const isWatched = (episodeNumber: number) =>
        episodeNumber <= lastWatchedHere ||
        (!isSpecials && selectedSeason < progress.season);

    const handleSave = () => {
        if (!user) return;

        addMediaToList(
            {
                userId: user.userId,
                tmdbId: seriesId,
                mediaType: "series",
                // ticking off only a special shouldn't move a completed show back
                status: !mainChanged && userMedia ? userMedia.status : "currently_watching",
                currentSeason: progress.season,
                currentEpisode: progress.episode,
                currentSpecial: progress.special,
            },
            {onSuccess: onSave},
        );
    };

    const handleRetry = () => {
        if (seriesError) void refetchSeries();
        if (seasonError) void refetchSeason();
    };

    return (
        <Box
            sx={{
                p: 3,
                display: "flex",
                flexDirection: "column",
                gap: 2,
                flex: 1,
                minHeight: 0 // lets flex children shrink so the inner box can scroll
            }}
        >
            <Typography variant="h6">{series?.name}</Typography>

            <Stack direction={"row"} spacing={2}>
                <FormControl fullWidth>
                    <InputLabel id="season-label">Season</InputLabel>
                    <Select
                        label="Season"
                        labelId="season-label"
                        value={seasonSelectValue}
                        onChange={handleSeasonChange}
                    >
                        {seasons.map((s) => (
                            <MenuItem key={s.season_number} value={s.season_number}>
                                {s.season_number === 0 ? "Specials" : `${s.season_number}`}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>

                <FormControl fullWidth>
                    <InputLabel id="episode-label">Episode</InputLabel>
                    <Select
                        label="Episode"
                        labelId="episode-label"
                        value={episodeSelectValue}
                        onChange={handleEpisodeChange}
                    >
                        {season?.episodes.map((ep) => (
                            <MenuItem key={ep.id} value={ep.episode_number}>
                                {ep.episode_number}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Stack>

            <Divider/>

            <SeasonPicker seasons={seasons} value={seasonSelectValue} onChange={handleSeasonChange}/>

            <Box sx={{flex: 1, minHeight: 0, overflowY: "auto"}}>
                <EpisodeGrid
                    episodes={season?.episodes}
                    isLoading={isLoadingUserMedia || (!season && !seasonError && !seriesError)}
                    hasError={Boolean(seriesError || seasonError)}
                    onRetry={handleRetry}
                    isWatched={isWatched}
                    onToggle={handleEpisodeCheckboxChange}
                />
            </Box>

            <EpisodeProgressBar watched={watchedEpisodes} total={totalEpisodes}/>

            <Box
                sx={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 1,
                    mt: isMobile ? 0 : "auto", // pushes buttons to the bottom on the side panel
                }}
            >
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    color="secondary"
                    disabled={!pendingProgress || isPending}
                    onClick={handleSave}
                >
                    {isPending ? "Saving..." : "Save"}
                </Button>
            </Box>
        </Box>
    )
}