import {Box, Divider, Pagination, Skeleton, Stack, Typography, useMediaQuery, useTheme} from "@mui/material";
import {PageHeader} from "../components/PageHeader.tsx";
import {useGetTrendingMedia} from "../hooks/UseTMDBs.ts";
import {MediaCard} from "../components/media/MediaCard.tsx";
import {UserAuth} from "../context/AuthContextProvider.tsx";
import {usePersonalPreferences} from "../hooks/UsePersonalPreferences.ts";
import {getFormattedDate, getGreeting} from "../utils/dateUtils.ts";
import {useUserMediaStatuses} from "../hooks/UseUserMedia.ts";
import {type ChangeEvent, useEffect, useTransition} from "react";
import {useSearchParams} from "react-router";
import {MAX_UI_PAGE} from "../components/layoutConstants.ts";
import {QueryBoundary} from "../components/QueryBoundary.tsx";

export function HomePage() {
    return (
        <QueryBoundary skeleton={<HomePageFallback/>}>
            <HomePageContent/>
        </QueryBoundary>
    );
}

export function HomePageContent() {
    const theme = useTheme();
    const isSmall = useMediaQuery(theme.breakpoints.up("sm"));
    const [searchParams, setSearchParams] = useSearchParams();

    // Number(...) || 1 handles ?page=abc, and Math.max(1, ...) handles negatives.
    // outer min(500, ...) so ?page=9999 = ?page=20
    const rawPage = Math.floor(Number(searchParams.get("page"))) || 1;
    const page = Math.min(MAX_UI_PAGE, Math.max(1, rawPage));

    const [isPending, startTransition] = useTransition(); //TODO CHECK if suspense fallback appears (skeletons)
    const {media} = useGetTrendingMedia(page);

    const titles = media.results.filter(
        item => item.media_type === "movie" || item.media_type === "tv"
    );

    const totalPages = Math.max(1, Math.min(media.total_pages, MAX_UI_PAGE)); // TMDB caps at 500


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

    const formattedDate = getFormattedDate();
    const greeting = getGreeting();
    const {user} = UserAuth()
    const {personalPreferences} = usePersonalPreferences();

    const displayName = personalPreferences?.usernameAsDisplayName ? user?.username : user?.firstName;
    const titleSuffix = displayName ? `${displayName}.` : ""; //dont show the dot when no first name
    const {data: statuses = []} = useUserMediaStatuses(titles);

    const statusMap = new Map(
        statuses.map((item) => [
            `${item.media.media_type === "series" ? "tv" : item.media.media_type}-${item.media.tmdb_id}`,
            item.status,
        ])
    );

    return (
        <Box my={{xs: 10}} ml={{xs: 0, md: 8}} mr={{xs: 0, md: 8}}>
            <PageHeader overline={formattedDate} title={greeting}
                        titleSuffix={titleSuffix}
                        subtitle={"Pick up where you left off or discover something new."}/>

            <Box mt={{xs: 10}}>

                <Typography fontSize={{xs: "2rem", sm: "1.6rem"}}
                            sx={{
                                fontWeight: 500,
                                letterSpacing: "-0.01rem",
                                textWrap: "nowrap",
                                color: "secondary.main"
                            }}>
                    Trending now
                </Typography>
                <Divider sx={{
                    mb: 3,
                    borderColor: "secondary.dark",
                    borderWidth: 1,
                    borderRadius: 4,
                    width: {xs: 180, md: 200}
                }}/>
            </Box>
            <Stack direction="row" flexWrap={"wrap"} gap={{xs: 1, sm: 2, md: 3}}>
                {titles.map(item => (
                    // Parent owns the width, not MediaCard: react-virtuoso wraps items in a content-sized div,
                    // so a width inside the card lets long titles stretch it. Same rule as GridItem.
                    <Box key={`${item.media_type}-${item.id}`}
                         sx={{
                             width: {
                                 xs: "calc(50% - 4px)",
                                 sm: "calc(35% - 24px)",
                                 md: 250,
                                 lg: 300
                             },
                             minWidth: 0
                         }}>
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
        </Box>
    )
}

function HomePageFallback(){
    return (
        <Box
            my={{xs: 10}}
            ml={{xs: 0, md: 8}}
            mr={{xs: 0, sm: 8}}
            minHeight="calc(100vh - 240px)"
            display="flex"
            flexDirection="column"
        >
            {/* PageHeader */}
            <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack>
                    <Skeleton variant="text" width={200} sx={{fontSize: "1rem"}}/>
                    <Skeleton variant="text"
                              sx={{fontSize: {xs: "2.5rem", sm: "3rem", md: "4rem"}, width: {xs: 280, md: 700}}}/>
                    <Skeleton variant="text" sx={{fontSize: "1rem", width: {xs: 180, md: 400}}}/>
                </Stack>
            </Stack>

            {/* MediaCollection */}
            <Stack mt={{xs: 18, sm: 16, md: 10, lg: 8}} gap={3} sx={{flex: 1}}>
                {/* Filter toggle */}
                <Skeleton
                    variant="text"
                    sx={{width: {xs: 220}, borderRadius: 2, height: {xs: 50, md: 55}}}
                />

                {/* Grid: same widths and gaps as GridList/GridItem */}
                <Box sx={{display: "flex", flexWrap: "wrap", gap: {xs: 1, sm: 2, md: 3}}}>
                    {Array.from({length: 5}).map((_, i) => (
                        <Box
                            key={i}
                            sx={{
                                width: {
                                    xs: "calc(50% - 4px)",
                                    sm: "calc(35% - 24px)",
                                    md: 250,
                                    lg: 300,
                                },
                                minWidth: 0,
                            }}
                        >
                            <Skeleton variant="rounded" width="100%"
                                      sx={{aspectRatio: "2 / 3", height: "auto", borderRadius: 3}}/>
                            <Skeleton variant="text" sx={{fontSize: "0.9rem", mt: 1, ml: 1, width: {xs: "80%",md: "60%"}}}/>
                            <Skeleton variant="text" sx={{fontSize: "0.7rem", ml: 1, width: {xs: "20%",md: "15%"}}}/>
                        </Box>
                    ))}
                </Box>
            </Stack>
        </Box>
    )
}