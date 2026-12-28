import {Box, Divider, Pagination, Skeleton, Stack, Typography, useMediaQuery, useTheme} from "@mui/material";
import {PageHeader} from "../../components/PageHeader.tsx";
import {useGetTrendingMedia} from "../../hooks/UseTMDBs.ts";
import {MediaCard} from "../../components/media/MediaCard.tsx";
import {UserAuth} from "../../context/AuthContextProvider.tsx";
import {usePersonalPreferences} from "../../hooks/UsePersonalPreferences.ts";
import {getFormattedDate, getGreeting} from "../../utils/dateUtils.ts";
import {MAX_UI_PAGE} from "../../components/layoutConstants.ts";
import {QueryBoundary} from "../../components/fallback-states/QueryBoundary.tsx";
import {MediaGridSkeleton} from "../../components/fallback-states/MediaGridSkeleton.tsx";
import {useClampPage, useUrlPagination} from "../../hooks/UseUrlPagination.ts";
import {useTitlesWithStatus} from "../../hooks/UseTitlesWithStatus.ts";
import {useFavoriteKeys} from "../../hooks/useFavorites.ts";
import {keyOf} from "../../utils/utils.ts";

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
    const {rawPage, page, isPending, handlePageChange} = useUrlPagination();
    const {media} = useGetTrendingMedia(page);
    const totalPages = Math.max(1, Math.min(media.total_pages, MAX_UI_PAGE)); // TMDB caps at 500
    const formattedDate = getFormattedDate();
    const greeting = getGreeting();
    const {user} = UserAuth()
    const {personalPreferences} = usePersonalPreferences();
    const displayName = personalPreferences?.usernameAsDisplayName ? user?.username : user?.firstName;
    const titleSuffix = displayName ? `${displayName}.` : ""; //don't show the dot when no first name
    const {titles, statusMap} = useTitlesWithStatus(media.results);
    const favoriteKeys = useFavoriteKeys();

    useClampPage(rawPage, page, totalPages);

    return (
        <Box my={{xs: 10}} ml={{xs: 0, md: 8}}
             mr={{xs: 0, md: 8, lg: 0, xl: 8}}> {/*mr: for when opening side menu the rightest card drops down a row*/}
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
        </Box>
    )
}

function HomePageFallback() {
    return (
        <Box
            my={{xs: 10, sm: 9, md: 10}}
            ml={{xs: 0, md: 8}}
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
            <Stack mt={{xs: 18, sm: 16, md: 10, lg: 8}} gap={2} sx={{flex: 1}}>
                {/* Filter toggle */}
                <Skeleton
                    variant="text"
                    sx={{width: {xs: 220}, borderRadius: 2, height: {xs: 50, md: 55}}}
                />

                {/* Grid: same widths and gaps as GridList/GridItem */}
                <MediaGridSkeleton/>
            </Stack>
        </Box>
    )
}