import {
    Alert,
    Button, Checkbox,
    CircularProgress, FormControlLabel,
    FormGroup,
    Stack,
    Typography
} from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import DoneOutlinedIcon from "@mui/icons-material/DoneOutlined";

interface EpisodeGridProps {
    episodes: { id: number; episode_number: number }[] | undefined;
    isLoading: boolean;
    hasError: boolean;
    onRetry: () => void;
    isWatched: (episodeNumber: number) => boolean;
    onToggle: (episodeNumber: number) => void;
}

export function EpisodeGrid({episodes, isLoading, hasError, onRetry, isWatched, onToggle}: EpisodeGridProps) {
    if (isLoading) {
        return (
            <Stack alignItems="center" justifyContent="center" spacing={2} py={5}>
                <CircularProgress size={28} color="secondary"/>
                <Typography color="text.secondary" variant="body2">
                    Loading episodes...
                </Typography>
            </Stack>
        );
    }

    if (hasError) {
        return (
            <Alert
                variant={"outlined"}
                severity="error"
                action={
                    <Button color="inherit" size="small" onClick={onRetry}>
                        Retry
                    </Button>
                }
            >
                Couldn't load episodes. Please try again.
            </Alert>
        );
    }

    if (!episodes?.length) {
        return (
            <Typography color="text.secondary" textAlign="center" py={4}>
                No episodes available for this season.
            </Typography>
        );
    }

    return (
        <FormGroup row>
            {episodes.map((ep) => (
                <FormControlLabel
                    key={ep.id}
                    control={
                        // TODO handle specials as something separate (maybe another column current_specials)
                        <Checkbox
                            icon={<CheckCircleOutlinedIcon/>}
                            checkedIcon={<DoneOutlinedIcon color="secondary"/>}
                            size="medium"
                            checked={isWatched(ep.episode_number)}
                            onChange={() => onToggle(ep.episode_number)}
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
    );
}