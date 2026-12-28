import {Box, Fade, Stack, ToggleButton, ToggleButtonGroup, IconButton} from "@mui/material";
import {
    type ElementType,
    forwardRef,
    type HTMLProps,
    type MouseEvent,
    useState,
    useRef,
    useEffect
} from "react";
import type {TMDBMedia} from "../../model/TMDBMedia.ts";
import type {UserMediaStatus} from "../../model/UserMedia.ts";
import {MediaCard} from "./MediaCard.tsx";
import {UserMediaListEmptyState} from "../fallback-states/UserMediaListEmptyState.tsx";
import {VirtuosoGrid, type VirtuosoGridHandle} from "react-virtuoso";
import CasinoOutlinedIcon from '@mui/icons-material/CasinoOutlined';
import {ToolTip} from "../ToolTip.tsx"
import {useFavoriteKeys} from "../../hooks/useFavorites.ts";
import {keyOf} from "../../utils/utils.ts";

interface EmptyStateContent {
    overline: string;
    title: string;
    text: string;
}

interface MediaCollectionProps {
    // media: TMDBMedia[];
    // userMedia: UserMediaItem[];
    // userMedia?: UserMediaItem[];
    statusMap: Map<string, UserMediaStatus>;
    mediaTypeFilter: string;
    filteredMedia: TMDBMedia[]
    onFilterChange: (event: MouseEvent<HTMLElement>, value: string | null) => void;
    icon: ElementType;
    emptyState: EmptyStateContent;
    enableRandomPick?: boolean;
}

const GridList = forwardRef<HTMLDivElement, HTMLProps<HTMLDivElement>>(
    ({style, children, ...props}, ref) => (
        <Box ref={ref}{...props} style={style} sx={{display: "flex", flexWrap: "wrap", gap: {xs: 1, sm: 2, md: 3}}}>
            {children}
        </Box>
    )
);

// Virtuoso wraps each item in its own div, so the width must be set here (not inside the card)
// or a long noWrap title can stretch the wrapper and make that card bigger than the rest.
const GridItem = forwardRef<HTMLDivElement, HTMLProps<HTMLDivElement>>(
    ({children, ...props}, ref) => (
        <Box ref={ref}{...props}
             sx={{
                 width: {
                     xs: "calc(50% - 4px)",
                     sm: "calc(35% - 24px)",
                     md: 250,
                     lg: 300
                 },
                 minWidth: 0
             }}
        >
            {children}
        </Box>
    )
);

export function MediaCollection({
                                    // media,
                                    // userMedia,
                                    // userMedia = [],
                                    statusMap,
                                    mediaTypeFilter,
                                    onFilterChange,
                                    filteredMedia,
                                    icon: Icon,
                                    emptyState,
                                    enableRandomPick = false
                                }: MediaCollectionProps) {

    // // for when showing a usermedia list/page the status is already in usermedia
    // const statusByKey = useMemo(() => {
    //     if (statusMap) return statusMap;
    //
    //     const map = new Map<string, UserMediaStatus>();
    //     media.forEach((m, i) => {
    //         const status = userMedia[i]?.userMedia.status;
    //         if (status) map.set(`${m.media_type}-${m.id}`, status);
    //     });
    //     return map;
    // }, [media, userMedia, statusMap]);

    const favoriteKeys = useFavoriteKeys();

    const gridRef = useRef<VirtuosoGridHandle>(null);
    const [pickedKey, setPickedKey] = useState<string | null>(null);
    const lastPickRef = useRef<string | null>(null);

    // const keyOf = (m: TMDBMedia) => `${m.media_type}-${m.id}`;

    const pickRandom = () => {
        // avoid repeating the same title (when there's more than one to choose from)
        const pool = filteredMedia.length > 1
            ? filteredMedia.filter(m => keyOf(m) !== lastPickRef.current)
            : filteredMedia;
        if (pool.length === 0) return;

        const pick = pool[Math.floor(Math.random() * pool.length)];
        const key = keyOf(pick);

        lastPickRef.current = key;
        setPickedKey(key);

        const index = filteredMedia.findIndex(m => keyOf(m) === key);
        gridRef.current?.scrollToIndex({
            index, align: "center", offset: -200, behavior: "smooth"
        });
    };

    const handleFilterChange = (e: MouseEvent<HTMLElement>, value: string | null) => {
        setPickedKey(null);
        lastPickRef.current = null; // so random filter resets and can include everything (not really required since the previous selections arent visible anyways)
        onFilterChange(e, value);
    };

    useEffect(() => {
        if (!pickedKey) return;
        const timer = setTimeout(() => setPickedKey(null), 1500);
        return () => clearTimeout(timer);
    }, [pickedKey]);

    return (
        <Stack mt={10} gap={3} sx={{flex: 1}}>
            <Stack direction="row" flexWrap="wrap" alignItems="center"
                   justifyContent={{xs: "space-between", md: "unset"}} gap={{xs: 0.5, md: 2}}>
                <Box
                    sx={{
                        position: "relative",
                        width: {xs: "80%", sm: 300},
                        p: 0.5,
                        gap: 0.5,
                        bgcolor: "background.paper",
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 2,
                    }}
                >
                    <Box
                        sx={{
                            position: "absolute",
                            top: 4,
                            bottom: 4,
                            left: 4,
                            width: "calc((100% - 16px) / 3)",
                            bgcolor: "#211819",
                            border: "1px solid",
                            borderColor: "secondary.dark",
                            borderRadius: 2,
                            pointerEvents: "none",
                            transition: "transform 300ms ease",
                            transform: `translateX(${
                                mediaTypeFilter === "all"
                                    ? "0"
                                    : mediaTypeFilter === "movie"
                                        ? "calc(100% + 4px)"
                                        : "calc(200% + 8px)"
                            })`,
                        }}
                    />

                    <ToggleButtonGroup
                        value={mediaTypeFilter}
                        exclusive
                        onChange={handleFilterChange}
                        aria-label="Media type filter"
                        fullWidth
                        sx={{
                            position: "relative",

                            "& .MuiToggleButtonGroup-grouped": {
                                border: 0,
                                borderRadius: 2,
                                flex: 1,
                                width: "100%",
                                color: "text.secondary",
                                fontSize: "0.8rem",
                                textTransform: "none",
                                transition: "background-color 500ms ease, color 500ms ease, border-color 1000ms ease",

                                "&.Mui-selected": {
                                    bgcolor: "transparent",
                                    color: "secondary.main",
                                },
                            },
                        }}
                    >
                        <ToggleButton value="all">All</ToggleButton>
                        <ToggleButton value="movie">Movies</ToggleButton>
                        <ToggleButton value="series">Series</ToggleButton>
                    </ToggleButtonGroup>
                </Box>

                {enableRandomPick && (
                    <ToolTip title="Pick something random" describeChild>
                        <IconButton
                            color={"secondary"}
                            onClick={pickRandom}
                            disabled={filteredMedia.length === 0}
                            sx={{borderRadius: 3}}
                        >
                            <CasinoOutlinedIcon fontSize={"large"}/>
                        </IconButton>
                    </ToolTip>

                )}
            </Stack>
            {filteredMedia.length === 0 ? (
                <UserMediaListEmptyState icon={Icon} {...emptyState}/>
            ) : (
                <Fade key={mediaTypeFilter} in timeout={500}>
                    <Box mr={{
                        xs: 0,
                        md: 8,
                        lg: 0,
                        xl: 8
                    }}> {/*for when opening side menu the rightest card drops down a row*/}
                        <VirtuosoGrid
                            ref={gridRef}
                            useWindowScroll
                            data={filteredMedia}
                            overscan={600}
                            components={{List: GridList, Item: GridItem}}
                            computeItemKey={(_, item) => keyOf(item)}
                            initialItemCount={Math.min(filteredMedia.length, 5)}
                            itemContent={(_, item) => {
                                const key = keyOf(item);
                                const isPicked = key === pickedKey;
                                return (
                                    <Box
                                        sx={{
                                            borderRadius: 3,
                                            outline: "2px solid",
                                            outlineColor: isPicked ? "secondary.main" : "transparent",
                                            outlineOffset: 3,
                                            transition: "outline-color 1000ms ease",
                                        }}
                                    >
                                        <MediaCard
                                            media={item}
                                            // userMediaStatus={statusByKey.get(`${item.media_type}-${item.id}`)}
                                            userMediaStatus={statusMap.get(key)}
                                            isFavorite={favoriteKeys.has(keyOf(item))}
                                            setIsFavorite={() => {}}
                                        />
                                    </Box>
                                );
                            }}
                        />
                    </Box>
                </Fade>
            )}
        </Stack>
    );
}
