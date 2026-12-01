import {Box, Divider, Pagination, Stack, Typography} from "@mui/material";
import {PageHeader} from "../components/PageHeader.tsx";
import {useGetTrendingMedia} from "../hooks/UseTMDBs.ts";
import {MediaCard} from "../components/media/MediaCard.tsx";
import {UserAuth} from "../context/AuthContextProvider.tsx";
import {usePersonalPreferences} from "../hooks/UsePersonalPreferences.ts";
import {getFormattedDate, getGreeting} from "../utils/dateUtils.ts";
import {useUserMediaStatuses} from "../hooks/UseUserMedia.ts";
import {type ChangeEvent, useState, useTransition} from "react";

export function HomePage() {
    const [page, setPage] = useState(1);
    const [isPending, startTransition] = useTransition(); //TODO CHECK if suspense fallback appears (skeletons)
    const {media} = useGetTrendingMedia(page);

    const titles = media.results.filter(
        item => item.media_type === "movie" || item.media_type === "tv"
    );

    const totalPages = Math.min(media.total_pages, 20); // TMDB caps at 500

    const handlePageChange = (_: ChangeEvent<unknown>, value: number) => {
        startTransition(() => setPage(value));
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
                <Divider sx={{mb: 3, borderColor: "secondary.dark", borderWidth: 1, borderRadius: 4, width: {xs: 180, md: 200}}}/>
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
                    count={totalPages}
                    page={page}
                    onChange={handlePageChange}
                    color="secondary"
                    siblingCount={1}
                    disabled={isPending}
                />
            </Box>
        </Box>
    )
}