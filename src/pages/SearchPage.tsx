import {Box, Divider, Typography} from "@mui/material";
import {useSearchParams} from "react-router";
import {SearchResults} from "../components/SearchResults.tsx";

export function SearchPage() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get("q") ?? "";

    if (!query.trim()) { // needed for when someone navigates directly to page via url (no ?q= [no search results])
        return (
            <Box mt={10} ml={{xs: 0, md: 8}}>
                Enter a title to search.
            </Box>
        );
    }

    return (
        <Box my={10} ml={{xs: 0, md: 8}} mr={{xs: 0}}>
            <Typography fontSize={{xs: "2rem",sm: "3rem"}} sx={{textWrap: "nowrap"}}>
                Search Results
            </Typography>
            <Divider  sx={{mb: 5, borderColor: "secondary.dark", borderWidth: 1, borderRadius: 4, width: {xs: 180, md: 380}}}/>
            <SearchResults key={query} query={query}/>
        </Box>
    );
}