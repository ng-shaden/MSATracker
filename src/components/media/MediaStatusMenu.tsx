import {
    IconButton,
    ListItemIcon,
    ListItemText,
    Menu,
    MenuItem,
} from "@mui/material";
import type {SxProps, Theme} from "@mui/material";
import {useState, type MouseEvent} from "react";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import OndemandVideoOutlinedIcon from "@mui/icons-material/OndemandVideoOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import AddIcon from "@mui/icons-material/Add";
import type {UserMediaStatus} from "../../model/UserMedia.ts";
import {usePersonalPreferences} from "../../hooks/UsePersonalPreferences.ts";
import {useAddMediaToList, useRemoveMediaFromList} from "../../hooks/UseUserMedia.ts";
import {UserAuth} from "../../context/AuthContextProvider.tsx";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import {useLongPress} from "../../hooks/UseLongPress.ts";
import {TrackEpisodeDrawer} from "../TrackEpisodeDrawer.tsx";
import {usePrefetchSeries} from "../../hooks/UseTMDBs.ts";

interface MediaStatusMenuProps {
    tmdbId: number;
    mediaType: "movie" | "tv";
    status?: UserMediaStatus;
    sx?: SxProps<Theme>;
    fontSize?: number
}

export function MediaStatusMenu({
                                    tmdbId,
                                    mediaType,
                                    status,
                                    sx,
                                    fontSize
                                }: MediaStatusMenuProps) {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const isMenuOpen = Boolean(anchorEl);
    const {prefetchSeriesAndSeason} = usePrefetchSeries();
    const {personalPreferences} = usePersonalPreferences();
    const {user} = UserAuth();
    const {addMediaToList} = useAddMediaToList();
    const {removeMediaFromList} = useRemoveMediaFromList();
    const appMediaType = mediaType === "movie" ? "movie" : "series";
    const [drawerOpen, setDrawerOpen] = useState(false);

    const longPress = useLongPress(() => {
        if (appMediaType === "movie") return;
        setAnchorEl(null);     // close the menu
        setDrawerOpen(true);
    });

    const handleRemove = () => {
        if (!user) return;
        removeMediaFromList({tmdbId, mediaType: appMediaType});
        setAnchorEl(null);
    };

    const handleStatusChange = (newStatus: UserMediaStatus) => {
        if (!user) return;

        addMediaToList({
            userId: user.userId,
            tmdbId,
            mediaType: appMediaType,
            status: newStatus,
        });

        setAnchorEl(null);
    };

    const handleOpenMenu = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
        if (mediaType === "tv") {
            prefetchSeriesAndSeason(tmdbId, Boolean(status));
        }
    };

    const menuItems = [
        {
            status: "watchlist" as const,
            label: "Add to Watchlist",
            icon: <BookmarkBorderOutlinedIcon fontSize="small"/>,
        },
        {
            status: "currently_watching" as const,
            label: "Set as Currently Watching",
            icon: <OndemandVideoOutlinedIcon fontSize="small"/>,
        },
        {
            status: "completed" as const,
            label: "Mark as Completed",
            icon: <CheckOutlinedIcon fontSize="small"/>,
        },
    ];

    const StatusIcon =
        status === "watchlist"
            ? BookmarkBorderOutlinedIcon
            : status === "currently_watching"
                ? OndemandVideoOutlinedIcon
                : status === "completed"
                    ? CheckOutlinedIcon
                    : AddIcon;

    return (
        <>
            <IconButton
                size="small"
                aria-label={"Change media status"}
                aria-haspopup="true"
                aria-expanded={isMenuOpen ? "true" : undefined}
                onClick={handleOpenMenu}
                sx={{
                    bgcolor: "background.paper",
                    border: "1px solid",
                    borderColor: "text.secondary",
                    color: "text.secondary",
                    transition: "background-color 0.3s, color 0.3s",
                    "&:hover": {
                        bgcolor: "secondary.main",
                        color: "primary.main",
                        borderColor: "secondary.main",
                    },
                    ...sx,
                }}
            >
                <StatusIcon sx={{fontSize: fontSize}}/>
            </IconButton>

            <Menu
                anchorEl={anchorEl}
                open={isMenuOpen}
                onClose={() => setAnchorEl(null)}
                slotProps={{
                    paper: {
                        elevation: 3,
                        sx: {
                            border: 1,
                            borderColor: "divider",
                            borderRadius: 2,
                        },
                    },
                    list: {
                        sx: {
                            p: 0.5,
                            display: "flex",
                            flexDirection: personalPreferences.showExtraLabels
                                ? "column"
                                : "row",
                        },
                    },
                }}
            >
                {menuItems.map((item) => {
                    const isCurrentlyWatching = item.status === "currently_watching";

                    return (
                        <MenuItem
                            key={item.status}
                            {...(isCurrentlyWatching ? longPress.handlers : {})}
                            onClick={() => {
                                if (isCurrentlyWatching && longPress.wasLongPress()) return;
                                handleStatusChange(item.status);
                            }}
                            sx={{
                                px: personalPreferences.showExtraLabels ? 2 : 1,
                                border: "1px solid transparent",
                                transition:
                                    "background-color 250ms ease, color 250ms ease",
                                "&:hover": {
                                    bgcolor: "#211819",
                                    color: "secondary.main",
                                    border: "1px solid",
                                    borderColor: "secondary.dark",
                                    borderRadius: 2,
                                },
                                "&:hover .MuiListItemIcon-root": {
                                    color: "secondary.main",
                                },
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: personalPreferences.showExtraLabels
                                        ? 40
                                        : 0,
                                    justifyContent: personalPreferences.showExtraLabels
                                        ? "flex-start"
                                        : "center",
                                }}
                            >
                                {item.icon}
                            </ListItemIcon>

                            {personalPreferences.showExtraLabels && (
                                <ListItemText primary={item.label}/>
                            )}
                        </MenuItem>
                    )
                })}
                {status && (
                    <MenuItem
                        onClick={handleRemove}
                        sx={{
                            px: personalPreferences.showExtraLabels ? 2 : 1,
                            border: "1px solid transparent",
                            color: "error.main",
                            "&:hover": {
                                bgcolor: "error.dark",
                                color: "common.white",
                                border: "1px solid",
                                borderColor: "error.main",
                                borderRadius: 2,
                            },
                        }}
                    >
                        <ListItemIcon
                            sx={{
                                minWidth: personalPreferences.showExtraLabels ? 40 : 0,
                                justifyContent: personalPreferences.showExtraLabels
                                    ? "flex-start"
                                    : "center",
                                color: "inherit",
                            }}
                        >
                            <DeleteOutlineOutlinedIcon fontSize="small"/>
                        </ListItemIcon>

                        {personalPreferences.showExtraLabels && (
                            <ListItemText primary="Remove from List"/>
                        )}
                    </MenuItem>
                )}
            </Menu>
            {mediaType === "tv" && (
                <TrackEpisodeDrawer
                    seriesId={tmdbId}
                    isTracked={Boolean(status)}
                    open={drawerOpen}
                    onClose={() => setDrawerOpen(false)}
                    onSave={() => setDrawerOpen(false)}
                />
            )}
        </>
    );
}