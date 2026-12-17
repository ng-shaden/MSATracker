import {
    Alert,
    Box,
    Button, Checkbox, CircularProgress,
    Divider,
    FormControl, FormControlLabel, FormGroup,
    IconButton,
    InputLabel, LinearProgress,
    MenuItem,
    Select, type SelectChangeEvent,
    Stack, SwipeableDrawer,
    Typography,
    useMediaQuery, useTheme
} from "@mui/material";
import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";
import {useState} from "react";
import {useGetSeason, useGetSeriesLazy} from "../hooks/UseTMDBs.ts";
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DoneOutlinedIcon from '@mui/icons-material/DoneOutlined';
import {useAddMediaToList, useGetUserMediaByTmdbId} from "../hooks/UseUserMedia.ts";
import {UserAuth} from "../context/AuthContextProvider.tsx";

interface TrackEpisodeDrawerProps {
    seriesId: number
    isTracked: boolean;
    open: boolean;
    onClose: () => void;
    onSave: () => void;
}

export function TrackEpisodeDrawer({seriesId, isTracked, open, onClose, onSave}: TrackEpisodeDrawerProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const {series, seriesError, refetchSeries} = useGetSeriesLazy(seriesId, open);
    const {addMediaToList, isPending} = useAddMediaToList();
    const {user} = UserAuth();
    const {userMedia, isLoadingUserMedia} = useGetUserMediaByTmdbId(seriesId, "series", open && isTracked);
    const [viewSeason, setViewSeason] = useState<number | null>(null);
    const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);

    const seasons = (series?.seasons ?? []); // with specials included
    const savedProgress = {
        season: userMedia?.currentSeason ?? seasons.find(season => season.season_number === 1)?.season_number ?? seasons[0]?.season_number ?? 1, // initial data = saved season from userMedia else look for season 1, fallback: First season returned by TMDB.
        episode: userMedia?.currentEpisode ?? 0, // 0 = nothing watched yet
    };

    const selectedSeason = viewSeason ?? savedProgress.season; // season shown in the UI
    const {season, seasonError, refetchSeason} = useGetSeason(seriesId, selectedSeason, open && !isLoadingUserMedia);

    const [pendingProgress, setPendingProgress] = useState<{ season: number; episode: number } | null>(null);
    const progress = pendingProgress ?? savedProgress; // where the user is up to

    // specials (season 0) aren't part of the progress position, so leave them out
    const trackedSeasons = seasons.filter((s) => s.season_number > 0);
    const totalEpisodes = trackedSeasons.reduce((sum, s) => sum + s.episode_count, 0);

    const watchedEpisodes = trackedSeasons.reduce((sum, s) => {
        if (s.season_number < progress.season) return sum + s.episode_count;
        if (s.season_number === progress.season) return sum + Math.min(progress.episode, s.episode_count);
        return sum;
    }, 0);

    const percentage = totalEpisodes > 0 ? Math.round((watchedEpisodes / totalEpisodes) * 100) : 0;
    const seasonSelectValue: number | "" = seasons.length > 0 ? selectedSeason : "";

    const handleSeasonChange = (event: SelectChangeEvent<number | "">) => {
        setViewSeason(Number(event.target.value));
    };

    const episodeSelectValue =
        progress.season === selectedSeason &&
        season?.episodes.some((e) => e.episode_number === progress.episode)
            ? progress.episode
            : "";

    const handleEpisodeChange = (event: SelectChangeEvent<number | "">) => {
        const episode = Number(event.target.value);
        if (!episode) return;
        setPendingProgress({season: selectedSeason, episode});
    };

    const handleEpisodeCheckboxChange = (episodeNumber: number) => {
        if (selectedSeason === 0) return;
        const isLastWatched = progress.season === selectedSeason && progress.episode === episodeNumber;

        setPendingProgress({
            season: selectedSeason,
            episode: isLastWatched ? episodeNumber - 1 : episodeNumber,
        });
    };

    const isWatched = (episodeNumber: number) =>
        selectedSeason !== 0 &&
        (selectedSeason < progress.season ||
            (selectedSeason === progress.season && episodeNumber <= progress.episode));

    const resetState = () => {
        setViewSeason(null);
        setPendingProgress(null);
    };

    const handleSave = () => {
        if (!user) return;

        addMediaToList(
            {
                userId: user.userId,
                tmdbId: seriesId,
                mediaType: "series",
                status: "currently_watching",
                currentSeason: progress.season,
                currentEpisode: progress.episode,
            },
            {onSuccess: onSave},
        );
    };

    const handleRetry = () => {
        if (seriesError) {
            void refetchSeries();
        }
        if (seasonError) {
            void refetchSeason();
        }
    };

    return (
        <SwipeableDrawer
            anchor={isMobile ? "bottom" : "right"}
            open={open}
            onOpen={() => {}}
            onClose={onClose}
            disableSwipeToOpen
            slotProps={{
                paper: {
                    sx: isMobile
                        ? {
                            display: "flex",
                            flexDirection: "column",
                            borderTopLeftRadius: 16,
                            borderTopRightRadius: 16,
                            width: "100%",
                            maxHeight: "75vh",
                            overflow: "hidden", // the paper itself never scrolls
                        }
                        : {
                            display: "flex",
                            flexDirection: "column",
                            width: 400,
                            maxWidth: "100%",
                            overflow: "hidden",
                        },
                },
                transition: {onExited: resetState},
            }}
        >
            {isMobile && (
                <Box
                    sx={{
                        width: 32,
                        height: 4,
                        bgcolor: "divider",
                        borderRadius: 2,
                        mx: "auto",
                        mt: 1,
                        flexShrink: 0,
                    }}
                />
            )}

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
                <Typography variant="h6">Track Your Progress</Typography>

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

                <Box sx={{display: "flex", alignItems: "center", gap: 0.5}}>
                    <IconButton
                        size="small"
                        aria-label="Open season list"
                        onClick={() => setSeasonMenuOpen(true)}
                        sx={{color: "inherit"}}
                    >
                        <FormatListBulletedOutlinedIcon fontSize="small"/>
                    </IconButton>

                    <Select
                        variant="standard"
                        disableUnderline
                        open={seasonMenuOpen}
                        onOpen={() => setSeasonMenuOpen(true)}
                        onClose={() => setSeasonMenuOpen(false)}
                        value={seasonSelectValue}
                        onChange={handleSeasonChange}
                        inputProps={{"aria-label": "Select season"}}
                        sx={{
                            fontSize: "1rem",
                            "& .MuiSelect-select": {py: 0.5, pr: "24px !important"},
                            "& .MuiSelect-select:focus": {bgcolor: "transparent"},
                        }}
                        MenuProps={{
                            slotProps: {
                                paper: {
                                    elevation: 3,
                                    sx: {
                                        mt: 0.5,
                                        borderRadius: 2,
                                        border: 1,
                                        borderColor: "divider",
                                        minWidth: 180,
                                    },
                                },
                                list: {sx: {p: 0.5}},
                            },
                        }}
                    >
                        {seasons.map((s) => (
                            <MenuItem
                                key={s.season_number}
                                value={s.season_number}
                                sx={{
                                    borderRadius: 1.5,
                                    "&.Mui-selected": {
                                        bgcolor: "secondary.dark", // swap for your dark red
                                        color: "primary.main",
                                    },
                                    "&.Mui-selected:hover": {
                                        bgcolor: "secondary.dark",
                                    },
                                }}
                            >
                                {s.season_number === 0 ? "Specials" : `Season ${s.season_number}`}
                            </MenuItem>
                        ))}
                    </Select>
                </Box>

                <Box sx={{flex: 1, minHeight: 0, overflowY: "auto"}}>
                    {isLoadingUserMedia || (open && !season && !seasonError && !seriesError) ? (
                        <Stack alignItems="center" justifyContent="center" spacing={2} py={5}>
                            <CircularProgress size={28} color="secondary"/>
                            <Typography color="text.secondary" variant="body2">
                                Loading episodes...
                            </Typography>
                        </Stack>
                    ) : seriesError || seasonError ? (
                        <Alert
                            severity="error"
                            action={
                                <Button
                                    color="inherit"
                                    size="small"
                                    onClick={handleRetry}
                                >
                                    Retry
                                </Button>
                            }
                        >
                            Couldn't load episodes. Please try again.
                        </Alert>
                    ) : !season?.episodes.length ? (
                        <Typography color="text.secondary" textAlign="center" py={4}>
                            No episodes available for this season.
                        </Typography>
                    ) : (
                        <FormGroup row>
                            {season?.episodes.map((ep) => (
                                <FormControlLabel
                                    key={ep.id}
                                    control={
                                        // TODO handle specials as something seperate (maybe another column current_specials)
                                        <Checkbox
                                            icon={<CheckCircleOutlinedIcon/>}
                                            checkedIcon={<DoneOutlinedIcon color={"secondary"}/>}
                                            size={"medium"}
                                            checked={isWatched(ep.episode_number)}
                                            onChange={() => handleEpisodeCheckboxChange(ep.episode_number)}
                                            sx={{p: 1}}
                                        />
                                    }
                                    label={ep.episode_number}
                                    labelPlacement="bottom"
                                    sx={{
                                        "& .MuiFormControlLabel-label": {
                                            fontSize: "0.7rem",
                                            color: "text.secondary",
                                            pb: 1,
                                            m: 0
                                        },
                                        margin: 0.5,
                                    }}
                                />
                            ))}
                        </FormGroup>
                    )}
                </Box>

                {totalEpisodes > 0 && (
                    <Box sx={{flexShrink: 0}}>
                        <Box sx={{display: "flex", justifyContent: "space-between", mb: 0.5}}>
                            <Typography variant="caption" color="text.secondary">
                                {percentage}%
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                                {watchedEpisodes} / {totalEpisodes} episodes
                            </Typography>
                        </Box>
                        <LinearProgress
                            variant="determinate"
                            value={percentage}
                            color="secondary"
                            sx={{height: 8, borderRadius: 4}}
                        />
                    </Box>
                )}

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
        </SwipeableDrawer>
    )
}