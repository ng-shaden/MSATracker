import {Box, Divider, Pagination, Stack, Typography, useMediaQuery, useTheme} from "@mui/material";
import {MediaCard} from "./media/MediaCard.tsx";
import {useMultiSearch} from "../hooks/UseTMDBs.ts";
import {MAX_UI_PAGE} from "./layoutConstants.ts";
import {useClampPage, useUrlPagination} from "../hooks/UseUrlPagination.ts";
import {useTitlesWithStatus} from "../hooks/UseTitlesWithStatus.ts";
import {SearchEmptyState} from "./empty-states/SearchEmptyState.tsx";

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

    useClampPage(rawPage, page, totalPages);

    if (titles.length === 0) {
        return <SearchEmptyState query={query}/>;
    }

    return (
            <>
                <Stack direction={"row"} alignItems="center" spacing={2}>
                    <Typography fontSize={{xs: "2rem", sm: "3rem"}}>
                        Search Results
                    </Typography>
                    <Typography color="text.secondary" fontSize="1.4rem" sx={{position: "relative", top: 3}}>
                        "{query}"
                    </Typography>
                </Stack>

                <Divider
                    sx={{
                        mb: 5,
                        borderColor: "secondary.dark",
                        borderWidth: 1,
                        borderRadius: 4,
                        width: {xs: 180, md: 380}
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