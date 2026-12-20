import {
    Box,
    SwipeableDrawer,
    useMediaQuery, useTheme
} from "@mui/material";
import {useState} from "react";
import {TrackEpisodeDrawerContent} from "./TrackEpisodeDrawerContent.tsx";

interface TrackEpisodeDrawerProps {
    seriesId: number
    isTracked: boolean;
    open: boolean;
    onClose: () => void;
    onSave: () => void;
}

const mobilePaperSx = {
    display: "flex",
    flexDirection: "column",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    width: "100%",
    maxHeight: "75dvh",
    backgroundImage: "none",
    overflow: "hidden", // the paper itself never scrolls
} as const;

const desktopPaperSx = {
    display: "flex",
    flexDirection: "column",
    width: 400,
    maxWidth: "100%",
    overflow: "hidden",
    backgroundImage: "none",
    borderTopLeftRadius: 32,
    borderBottomLeftRadius: 32
} as const;

export function TrackEpisodeDrawer({seriesId, isTracked, open, onClose, onSave}: TrackEpisodeDrawerProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [resetKey, setResetKey] = useState(0);

    return (
        <SwipeableDrawer
            anchor={isMobile ? "bottom" : "right"}
            open={open}
            onOpen={() => {
            }}
            onClose={onClose}
            disableSwipeToOpen
            slotProps={{
                paper: {sx: isMobile ? mobilePaperSx : desktopPaperSx},
                // TODO a better way to reset the state after close (including cancel, background click, escape, slide down on mobile)
                transition: {onExited: () => setResetKey((k) => k + 1)},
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

            <TrackEpisodeDrawerContent
                key={resetKey}
                seriesId={seriesId}
                isTracked={isTracked}
                open={open}
                isMobile={isMobile}
                onClose={onClose}
                onSave={onSave}
            />
        </SwipeableDrawer>
    )
}