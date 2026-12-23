import {
    IconButton,
    Menu,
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
import {useOneTimeHint} from "../../hooks/UseOneTimeHint.tsx";
import {MediaStatusMenuItem} from "./MediaStatusMenuItem.tsx";
import {Hint} from "../Hint.tsx";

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
    const {showHint, dismissHint/*, snoozeHint*/} = useOneTimeHint("track-episodes")
    const [menuSettled, setMenuSettled] = useState(false);

    const longPress = useLongPress(() => {
        if (appMediaType === "movie") return;
        setAnchorEl(null);     // close the menu
        setDrawerOpen(true);
        dismissHint();
    });

    const closeMenu = () => {
        setAnchorEl(null);
        // snoozeHint(); // TODO uncomment closed without "Got it": hide until this tab closes
    };

    const handleRemove = () => {
        if (!user) return;
        removeMediaFromList({tmdbId, mediaType: appMediaType});
        closeMenu();
    };

    const handleStatusChange = (newStatus: UserMediaStatus) => {
        if (!user) return;
        addMediaToList({userId: user.userId, tmdbId, mediaType: appMediaType, status: newStatus,});
        closeMenu();
    };

    const handleOpenMenu = (event: MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
        if (mediaType === "tv") {
            prefetchSeriesAndSeason(tmdbId, Boolean(status));
        }
    };

    const StatusIcon =
        status === "watchlist"
            ? BookmarkBorderOutlinedIcon
            : status === "currently_watching"
                ? OndemandVideoOutlinedIcon
                : status === "completed"
                    ? CheckOutlinedIcon
                    : AddIcon;

    const STATUS_ITEMS = [
        {status: "watchlist" as const, label: "Add to Watchlist", icon: <BookmarkBorderOutlinedIcon fontSize="small"/>},
        {status: "currently_watching" as const, label: "Set as Watching", icon: <OndemandVideoOutlinedIcon fontSize="small"/>},
        {status: "completed" as const, label: "Mark as Completed", icon: <CheckOutlinedIcon fontSize="small"/>},
    ];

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
                transitionDuration={0}
                anchorEl={anchorEl}
                open={isMenuOpen}
                onClose={closeMenu}
                slotProps={{
                    transition: {
                        onEntered: () => setMenuSettled(true),   // animation finished
                        onExited: () => setMenuSettled(false),   // reset for next open
                    },
                    paper: {
                        elevation: 3,
                        sx: {border: 1, borderColor: "divider", borderRadius: 2,},
                    },
                    list: {
                        sx: {
                            p: 0.5,
                            display: "flex",
                            flexDirection: personalPreferences.showExtraLabels ? "column" : "row",
                        },
                    },
                }}
            >
                {STATUS_ITEMS.map((item) => {
                    const isWatching = item.status === "currently_watching";

                    const menuItem = (
                        <MediaStatusMenuItem
                            key={item.status}
                            icon={item.icon}
                            label={item.label}
                            showLabel={personalPreferences.showExtraLabels}
                            {...(isWatching ? longPress.handlers : {})}
                            onClick={() => {
                                if (isWatching && longPress.wasLongPress()) return;
                                handleStatusChange(item.status);
                            }}
                        />
                    );

                    if (!isWatching) return menuItem;

                    return (
                        <Hint
                            key={item.status}
                            open={isMenuOpen && menuSettled && showHint && appMediaType === "series"}
                            onDismiss={dismissHint}
                            placement={personalPreferences.showExtraLabels ? "left" : "top"}
                        >
                            {menuItem}
                        </Hint>
                    );
                })}

                {status && (
                    <MediaStatusMenuItem
                        icon={<DeleteOutlineOutlinedIcon fontSize="small"/>}
                        label="Remove from List"
                        showLabel={personalPreferences.showExtraLabels}
                        onClick={handleRemove}
                        danger
                    />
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