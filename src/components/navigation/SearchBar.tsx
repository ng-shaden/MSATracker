import {
    Box, ClickAwayListener, Collapse, IconButton, Paper, Popper
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import {type SubmitEvent, useState} from "react";
import {useNavigate} from "react-router";
import {useSearchPreview} from "../../hooks/UseTMDBs.ts";
import {useDebouncedValue} from "../../hooks/UseDebouncedValue.tsx";
import {
    MobileSearchOverlay,
    Search,
    SEARCH_WIDTH_FOCUSED,
    StyledInputBase,
    StyledMobileInputBase
} from "./SearchBarStyles.ts";
import {SearchPopUp, type SearchPreviewItem} from "../SearchPopUp.tsx";

interface SearchBarProps {
    onSearchOpen?: () => void;
}

export function SearchBar({onSearchOpen}: SearchBarProps) {
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [query, setQuery] = useState("");
    const navigate = useNavigate();
    const term = useDebouncedValue(query.trim());
    const {results, isLoading} = useSearchPreview(term);
    const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
    const [popupOpen, setPopupOpen] = useState(false);
    const showPopup = popupOpen && term.length >= 2;
    const showMobileResults = mobileSearchOpen && term.length >= 2;

    const closeAndReset = () => {
        setQuery("");
        setPopupOpen(false);
        setMobileSearchOpen(false);
    };

    const handleSelect = (item: SearchPreviewItem) => {
        navigate(item.media_type === "movie" ? `/movie/${item.id}` : `/series/${item.id}`);
        closeAndReset();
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

                    <Collapse
                        key={isLoading ? "loading" : term}
                        in={showMobileResults}
                        appear
                        timeout={500}
                        sx={{position: "absolute", top: "100%", left: 0, right: 0, px: 1.5, pt: 0.5}}
                    >
                        <Paper
                            elevation={3}
                            onMouseDown={(e) => e.preventDefault()}
                            sx={{border: 1, borderColor: "divider", borderRadius: 2, overflow: "hidden"}}
                        >
                            <SearchPopUp results={results} isLoading={isLoading} onSelect={handleSelect}
                                         onSeeAll={goToResults}/>
                        </Paper>
                    </Collapse>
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
                        <Collapse key={isLoading ? "loading" : term}
                                  in={showPopup} appear
                                  timeout={500}>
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
                                <SearchPopUp results={results} isLoading={isLoading} onSelect={handleSelect}
                                             onSeeAll={goToResults}/>
                            </Paper>
                        </Collapse>
                    </Popper>
                </Box>
            </ClickAwayListener>
        </Box>
    )
}