import {
    Avatar, Box, ClickAwayListener, Collapse, IconButton, List,
    ListItemAvatar, ListItemButton, ListItemText, Paper, Popper
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import {type SubmitEvent, useState} from "react";
import {useNavigate} from "react-router";
import {useSearchPreview} from "../../hooks/UseTMDBs.ts";
import {useDebouncedValue} from "../../hooks/UseDebouncedValue.tsx";
import NavigateNextOutlinedIcon from '@mui/icons-material/NavigateNextOutlined';
import {
    MobileSearchOverlay,
    Search,
    SEARCH_WIDTH_FOCUSED,
    StyledInputBase,
    StyledMobileInputBase
} from "./SearchBarStyles.ts";
import {NO_POSTER_URL} from "../../utils/utils.ts";
import {LQ_POSTER_BASE_URL} from "../../services/tmdbServices.ts";

interface SearchBarProps {
    onSearchOpen?: () => void;
}

export function SearchBar({onSearchOpen}: SearchBarProps) {
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const navigate = useNavigate();
    const term = useDebouncedValue(query.trim());
    const {results} = useSearchPreview(term);

    const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
    const [popupOpen, setPopupOpen] = useState(false);
    const showPopup = popupOpen && term.length >= 2;

    const closeAndReset = () => {
        setQuery("");
        setPopupOpen(false);
    };

    const goToResults = () => {
        const trimmedQuery = query.trim();
        if (!trimmedQuery) return;

        const params = new URLSearchParams();
        params.set("q", trimmedQuery);

        navigate(`/search?${params.toString()}`);
        closeAndReset();
        setMobileSearchOpen(false);
    };

    const handleSearch = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        //split into 2 functions only to satisfy TypeScript
        goToResults();
    };

    const handleSearchOverlay = () => {
        // close mobile side menu drawer so we can type on search bar even if SideMenu was open first
        onSearchOpen?.();
        setMobileSearchOpen(true);
    }

    return (
        <Box>
            {/* Mobile */}
            <IconButton
                sx={{display: {xs: "flex", sm: "none",}}}
                aria-label="Open search"
                onClick={handleSearchOverlay}
            >
                <SearchIcon sx={{color: "text.secondary"}}/>
            </IconButton>

            {mobileSearchOpen && (
                <MobileSearchOverlay onSubmit={handleSearch}>
                    <IconButton type={"submit"} aria-label="Submit search"
                        // onClick={handleSearch}
                    >
                        <SearchIcon sx={{color: "text.secondary"}}/>
                    </IconButton>

                    <StyledMobileInputBase
                        autoFocus
                        placeholder="Find something to watch..."
                        inputProps={{"aria-label": "Search titles", enterKeyHint: "search"}}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />

                    <IconButton
                        type={"button"}
                        aria-label="Close search"
                        onClick={() => setMobileSearchOpen(false)}
                    >
                        <CloseIcon sx={{color: "text.secondary"}}/>
                    </IconButton>
                </MobileSearchOverlay>
            )}

            {/* tablet + Desktop */}
            <ClickAwayListener onClickAway={() => setPopupOpen(false)}>
                <Box component="form" onSubmit={handleSearch}>
                    <Search ref={setAnchorEl} expanded={popupOpen}>
                        <IconButton type="submit" aria-label="Submit search" sx={{flexShrink: 0}}>
                            <SearchIcon sx={{color: "text.secondary"}}/>
                        </IconButton>

                        <StyledInputBase
                            placeholder="Find something to watch..."
                            inputProps={{'aria-label': 'Search titles'}}
                            value={query}
                            onFocus={() => setPopupOpen(true)}
                            onChange={(e) => {
                                setQuery(e.target.value);
                                setPopupOpen(true);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Escape") setPopupOpen(false);
                            }}
                        />
                    </Search>
                    <Popper
                        open
                        keepMounted
                        anchorEl={anchorEl}
                        placement="bottom-start"
                        style={{zIndex: 1300, width: SEARCH_WIDTH_FOCUSED, pointerEvents: showPopup ? "auto" : "none"}}
                    >
                        <Collapse in={showPopup} timeout={{enter: 250, exit: 0}}>
                            <Paper
                                elevation={3}
                                onMouseDown={(e) => e.preventDefault()}
                                sx={{
                                    mt: 0.5,
                                    border: 1,
                                    borderColor: "divider",
                                    borderRadius: 2,
                                    overflow: "hidden",
                                }}
                            >
                                {results.length === 0 ? (
                                    <Box p={2} color="text.secondary" fontSize="0.9rem">No results</Box>
                                ) : (
                                    <List disablePadding>
                                        {results.map((item) => {
                                            const isMovie = item.media_type === "movie";
                                            return (
                                                <ListItemButton
                                                    key={`${item.media_type}-${item.id}`}
                                                    onClick={() => {
                                                        navigate(isMovie ? `/movie/${item.id}` : `/series/${item.id}`);
                                                        closeAndReset();
                                                    }}
                                                >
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
                                        <ListItemButton onClick={goToResults} sx={{color: "text.secondary"}}>
                                            <ListItemText primary="See all results"/>
                                            <NavigateNextOutlinedIcon sx={{color: "text.secondary"}}/>
                                        </ListItemButton>
                                    </List>
                                )}
                            </Paper>
                        </Collapse>
                    </Popper>
                </Box>
            </ClickAwayListener>
        </Box>
    )
}