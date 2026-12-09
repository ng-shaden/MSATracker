import {Avatar, Box, List, ListItemAvatar, ListItemButton, ListItemText} from "@mui/material";
import NavigateNextOutlinedIcon from "@mui/icons-material/NavigateNextOutlined";
import {LQ_POSTER_BASE_URL} from "../services/tmdbServices.ts";
import {NO_POSTER_URL} from "../utils/utils.ts";
import type {useSearchPreview} from "../hooks/UseTMDBs.ts";

export type SearchPreviewItem = ReturnType<typeof useSearchPreview>["results"][number];

interface SearchResultsListProps {
    results: SearchPreviewItem[];
    isLoading: boolean;
    onSelect: (item: SearchPreviewItem) => void;
    onSeeAll: () => void;
}

export function SearchPopUp({results, isLoading, onSelect, onSeeAll}: SearchResultsListProps) {
    if (results.length === 0 && !isLoading) {
        return <Box p={2} color="text.secondary" fontSize="0.9rem">No results</Box>;
    }

    return (
        <List disablePadding>
            {results.map((item) => {
                const isMovie = item.media_type === "movie";
                return (
                    <ListItemButton key={`${item.media_type}-${item.id}`} onClick={() => onSelect(item)}>
                        <ListItemAvatar>
                            <Avatar variant="rounded"
                                    src={item.poster_path ? `${LQ_POSTER_BASE_URL}${item.poster_path}` : NO_POSTER_URL}/>
                        </ListItemAvatar>
                        <ListItemText
                            primary={isMovie ? item.title : item.name}
                            secondary={(isMovie ? item.release_date : item.first_air_date)?.slice(0, 4)}
                        />
                    </ListItemButton>
                );
            })}
            <ListItemButton onClick={onSeeAll} sx={{color: "text.secondary"}}>
                <ListItemText primary="See all results"/>
                <NavigateNextOutlinedIcon sx={{color: "text.secondary"}}/>
            </ListItemButton>
        </List>
    );
}