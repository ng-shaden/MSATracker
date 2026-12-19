import {Box, LinearProgress, Typography} from "@mui/material";

interface EpisodeProgressBarProps {
    watched: number
    total: number
}

export function EpisodeProgressBar({watched, total}: EpisodeProgressBarProps){
    if (total === 0) return null;
    const percentage = Math.round((watched / total) * 100);

    return (
        <Box sx={{flexShrink: 0}}>
            <Box sx={{display: "flex", justifyContent: "space-between", mb: 0.5}}>
                <Typography variant="caption" color="text.secondary">
                    {percentage}%
                </Typography>
                <Typography variant="caption" color="text.secondary">
                    {watched} / {total} episodes
                </Typography>
            </Box>
            <LinearProgress
                variant="determinate"
                value={percentage}
                color="secondary"
                sx={{height: 8, borderRadius: 4}}
            />
        </Box>
    )
}