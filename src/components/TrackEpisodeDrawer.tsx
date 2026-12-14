import {
    Box,
    Button, Checkbox,
    Divider,
    FormControl, FormControlLabel, FormGroup,
    IconButton,
    InputLabel,
    MenuItem,
    Select, type SelectChangeEvent,
    Stack, SwipeableDrawer,
    Typography,
    useMediaQuery, useTheme
} from "@mui/material";
import FormatListBulletedOutlinedIcon from "@mui/icons-material/FormatListBulletedOutlined";
import {useState} from "react";
import {useGetSeason, useGetSeries} from "../hooks/UseTMDBs.ts";
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import DoneOutlinedIcon from '@mui/icons-material/DoneOutlined';

interface TrackEpisodeDrawerProps {
    seriesId: number
    open: boolean;
    onClose: () => void;
    onSave: (progress: {season: number; episode: number}) => void;
}

export function TrackEpisodeDrawer({seriesId, open, onClose, onSave}: TrackEpisodeDrawerProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const {series} = useGetSeries(seriesId);
    const [currentSeason, setCurrentSeason] = useState(1);
    const [currentEpisode, setCurrentEpisode] = useState(1);
    const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);
    const {season, isLoadingSeason, error} = useGetSeason(seriesId, currentSeason, open);
    const seasons = (series?.seasons ?? []);

    const handleSeasonChange = (event: SelectChangeEvent<number>) => {
        setCurrentSeason(Number(event.target.value));
        // setCurrentEpisode(1); // reset when the season changes
    };

    const handleEpisodeChange = (event: SelectChangeEvent<number>) => {
        setCurrentEpisode(Number(event.target.value));
    };

    const seasonLabel = (n: number) => (n === 0 ? "Specials" : `${n}`);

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
                            maxHeight: "85vh",
                            height: "60vh",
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
                <Typography variant="h6">Track per episode</Typography>

                <Stack direction={"row"} spacing={2}>
                    <FormControl fullWidth>
                        <InputLabel id="season-label">Season</InputLabel>
                        <Select
                            labelId="season-label"
                            value={currentSeason}
                            label="Season"
                            onChange={handleSeasonChange}
                        >
                            {seasons.map((s) => (
                                <MenuItem key={s.season_number} value={s.season_number}>
                                    {seasonLabel(s.season_number)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>

                    <FormControl fullWidth>
                        <InputLabel id="episode-label">Episode</InputLabel>
                        <Select
                            labelId="episode-label"
                            value={currentEpisode}
                            label="Episode"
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
                        value={currentSeason}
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

                {/* e.g. season/episode picker, notes, etc. */}
                <Box sx={{flex: 1, minHeight: 0, overflowY: "auto"}}>
                    {/*{isLoadingSeason ? (*/}
                    {/*    <CircularProgress size={24}/>*/}
                    {/*) : error ? (*/}
                    {/*    <Typography color="error">Couldn't load episodes.</Typography>*/}
                    {/*) : (*/}
                        <FormGroup row>
                            {season?.episodes.map((ep) => (
                                <FormControlLabel
                                    key={ep.id}
                                    control={
                                        <Checkbox
                                            icon={<CheckCircleOutlinedIcon/>}
                                            checkedIcon={<DoneOutlinedIcon color={"secondary"}/>}
                                            size={"medium"}
                                            sx={{py: 0.5}}
                                            // checked={watchedInSeason.includes(ep.episode_number)}
                                            // onChange={() => toggleEpisode(ep.episode_number)}
                                        />
                                    }
                                    label={ep.episode_number}
                                    labelPlacement="bottom"
                                    sx={{
                                        "& .MuiFormControlLabel-label": {
                                            fontSize: "0.7rem",
                                            color: "text.secondary",
                                            pb: 1,
                                            m:0
                                        },
                                            margin: isMobile ? undefined : 0.5,
                                    }}
                                />
                            ))}
                        </FormGroup>
                    {/*)}*/}
                </Box>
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
                        onClick={() => onSave({season: currentSeason, episode: currentEpisode})}
                    >
                        Save
                    </Button>
                </Box>
            </Box>
        </SwipeableDrawer>
    )
}