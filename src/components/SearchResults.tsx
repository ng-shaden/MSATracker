import {Box, Divider, Pagination, Stack, Typography, useMediaQuery, useTheme} from "@mui/material";
import {MediaCard} from "./media/MediaCard.tsx";
import {useMultiSearch} from "../hooks/UseTMDBs.ts";
import {MAX_UI_PAGE} from "./layoutConstants.ts";
import {useClampPage, useUrlPagination} from "../hooks/UseUrlPagination.ts";
import {useTitlesWithStatus} from "../hooks/UseTitlesWithStatus.ts";
import {SearchEmptyState} from "./fallback-states/SearchEmptyState.tsx";
import {keyOf} from "../utils/utils.ts";
import {useFavoriteKeys} from "../hooks/useFavorites.ts";

interface SearchResultsProps {
    query: string;
}

export function SearchResults({query}: SearchResultsProps) {
    const theme = useTheme();
    const isSmall = useMediaQuery(theme.breakpoints.up("sm"));
    const {rawPage, page, isPending, handlePageChange} = useUrlPagination();
    const {media} = useMultiSearch(query, page);
    const totalPages = Math.max(1, Math.min(media.total_pages, MAX_UI_PAGE));
    const {titles, statusMap} = useTitlesWithStatus(media.results);
    const favoriteKeys = useFavoriteKeys();

    useClampPage(rawPage, page, totalPages);

    if (titles.length === 0) {
        return <SearchEmptyState query={query}/>;
    }

    return (
        <>
            <Stack alignItems="start" spacing={{xs: -1, sm: -2}}>
                <Typography color="text.secondary" fontSize={{xs: "0.9rem", sm: "1.4rem"}}
                            sx={{position: "relative", top: {xs: 0, sm: 3}}}>
                    '{query}'
                </Typography>
                <Typography fontSize={{xs: "2rem", sm: "3rem"}}>
                    Search Results
                </Typography>
            </Stack>

            <Divider
                sx={{
                    mb: 5,
                    borderColor: "secondary.dark",
                    borderWidth: 1,
                    borderRadius: 4,
                    width: {xs: 180, sm: 280}
                }}
            />

            <Stack direction="row" flexWrap="wrap" gap={{xs: 1, sm: 2, md: 3}}>
                {titles.map(item => (
                    <Box
                        key={`${item.media_type}-${item.id}`}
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
                        <MediaCard
                            media={item}
                            userMediaStatus={statusMap.get(`${item.media_type}-${item.id}`)}
                            isFavorite={favoriteKeys.has(keyOf(item))}
                            setIsFavorite={() => {}}
                        />
                    </Box>
                ))}
            </Stack>

            <Box display="flex" justifyContent="center" mt={6}>
                <Pagination
                    size={isSmall ? "medium" : "small"}
                    count={totalPages}
                    page={page}
                    onChange={handlePageChange}
                    color="secondary"
                    disabled={isPending}
                />
            </Box>
        </>
    );
}