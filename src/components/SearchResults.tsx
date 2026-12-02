import {Box, Pagination, Stack, useMediaQuery, useTheme} from "@mui/material";
import {MediaCard} from "./media/MediaCard.tsx";
import {useMultiSearch} from "../hooks/UseTMDBs.ts";
import {useUserMediaStatuses} from "../hooks/UseUserMedia.ts";
import {type ChangeEvent, useEffect, useTransition} from "react";
import {useSearchParams} from "react-router";
import {MAX_UI_PAGE} from "./layoutConstants.ts";

interface SearchResultsProps {
    query: string;
}

export function SearchResults({query}: SearchResultsProps) {
    const theme = useTheme();
    const isSmall = useMediaQuery(theme.breakpoints.up("sm"));
    const [searchParams, setSearchParams] = useSearchParams();
    const rawPage = Math.floor(Number(searchParams.get("page"))) || 1;
    const page = Math.min(MAX_UI_PAGE, Math.max(1, rawPage));

    const [isPending, startTransition] = useTransition(); //TODO CHECK if suspense fallback appears (skeletons)
    const {media} = useMultiSearch(query, page);

    const titles = media.results.filter(
        item => item.media_type === "movie" || item.media_type === "tv"
    );

    const totalPages = Math.max(1, Math.min(media.total_pages, MAX_UI_PAGE));

    // Rewrite the URL when it holds a page that is out of range
    useEffect(() => {
        const target = Math.min(page, totalPages);
        if (rawPage !== target) {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                if (target === 1) next.delete("page");
                else next.set("page", String(target));
                return next;
            }, {replace: true});
        }
    }, [rawPage, page, totalPages, setSearchParams]);

    const {data: statuses = []} = useUserMediaStatuses(titles);

    const statusMap = new Map(
        statuses.map((item) => [
            `${item.media.media_type === "series" ? "tv" : item.media.media_type}-${item.media.tmdb_id}`,
            item.status,
        ])
    );

    const handlePageChange = (_: ChangeEvent<unknown>, value: number) => {
        //TODO explain to self
        startTransition(() => {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);
                if (value === 1) next.delete("page");
                else next.set("page", String(value));
                return next;
            });
        });
        window.scrollTo({top: 0, behavior: "smooth"});
    };

    return (
        <>
            <Stack direction="row" flexWrap="wrap" gap={{xs: 1, sm: 2, md: 3}}>
                {titles.map(item => (
                    // Parent owns the width, not MediaCard: react-virtuoso wraps items in a content-sized div,
                    // so a width inside the card lets long titles stretch it. Same rule as GridItem.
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
                        <MediaCard media={item} userMediaStatus={statusMap.get(`${item.media_type}-${item.id}`)}/>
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