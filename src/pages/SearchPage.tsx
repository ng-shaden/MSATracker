import {Box, Divider, Skeleton, Stack, Typography} from "@mui/material";
import {useSearchParams} from "react-router";
import {SearchResults} from "../components/SearchResults.tsx";
import {QueryBoundary} from "../components/QueryBoundary.tsx";
import {MediaGridSkeleton} from "../components/MediaGridSkeleton.tsx";

export function SearchPage() {
    return (
        <QueryBoundary skeleton={<SearchPageFallback/>}>
            <SearchPageContent/>
        </QueryBoundary>
    );
}

export function SearchPageContent() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get("q") ?? "";

    if (!query.trim()) { // needed for when someone navigates directly to page via url (no ?q= [no search results])
        return (
            // TODO better ui
            <Box mt={10} ml={{xs: 0, md: 8}}>
                Enter a title to search.
            </Box>
        );
    }

    return (
        <Box my={10} ml={{xs: 0, md: 8}} mr={{xs: 0, md: 8, lg: 0, xl: 8}}> {/*mx / mr: for when opening side menu the rightest card drops down a row*/}
            <Typography fontSize={{xs: "2rem", sm: "3rem"}} sx={{textWrap: "nowrap"}}>
                Search Results
            </Typography>
            <Divider sx={{
                mb: 5,
                borderColor: "secondary.dark",
                borderWidth: 1,
                borderRadius: 4,
                width: {xs: 180, md: 380}
            }}/>
            <SearchResults key={query} query={query}/>
        </Box>
    );
}

function SearchPageFallback() {
    return (
        <Box
            my={{xs: 10}}
            ml={{xs: 0, md: 8}}
            minHeight="calc(100vh - 240px)"
            display="flex"
            flexDirection="column"
        >
            {/* Title */}
            <Skeleton variant="text"
                      sx={{
                          fontSize: {xs: "2.5rem", sm: "3rem", md: "4rem"},
                          width: {xs: 240, sm: 350, md: 420},
                          mb: {xs: 4, sm: 5, md: 2}
                      }}/>

            <MediaGridSkeleton count={10}/>

            {/* Pagination */}
            <Box display="flex" justifyContent="center" mt={7} ml={4}>
                <Stack direction="row" spacing={1}>
                    {Array.from({length: 9}).map((_, i) => (
                        <Skeleton key={i} variant="circular" sx={{width: {xs: 18, sm: 25}, height: {xs: 18, sm: 25}}}/>
                    ))}
                </Stack>
            </Box>
        </Box>
    );
}