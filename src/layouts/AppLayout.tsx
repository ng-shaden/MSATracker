import {Outlet} from "react-router";
import {Box, useMediaQuery, useTheme} from "@mui/material";
import {useState} from "react";
import TopBar from "../components/navigation/TopBar.tsx";
import SideMenu from "../components/navigation/SideMenu";

import {
    collapsedDrawerWidth,
    drawerWidth,
    topBarHeight,
} from "../components/layoutConstants";
import {usePersonalPreferences} from "../hooks/UsePersonalPreferences.ts";
import {Footer} from "../components/Footer.tsx";
import {useSwipeable} from "react-swipeable";

// True if the swipe started inside something that scrolls sideways (e.g. a movie row)
function startedInHorizontalScroller(target: EventTarget | null) {
    let element = target instanceof Element ? target : null;

    while (element) {
        const {overflowX} = window.getComputedStyle(element);
        const scrolls = overflowX === "auto" || overflowX === "scroll";

        if (scrolls && element.scrollWidth > element.clientWidth) return true;
        element = element.parentElement;
    }

    return false;
}

export default function AppLayout() {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const {personalPreferences} = usePersonalPreferences();
    const [open, setOpen] = useState(personalPreferences.showExtraLabels);

    const swipeHandlers = useSwipeable({
        onSwipedRight: ({event}) => {
            if (isMobile && !startedInHorizontalScroller(event.target)) setOpen(true);
        },
        onSwipedLeft: ({event}) => {
            if (isMobile && !startedInHorizontalScroller(event.target)) setOpen(false);
        },
        delta: 60, // minimum distance in px, so small movements don't count
    });

    return (
        <Box {...swipeHandlers}>
            <TopBar open={open} onMenuClick={() => setOpen(!open)} onSearchOpen={() => setOpen(false)}/>
            <SideMenu open={open} setOpen={setOpen}/>

            <Box
                component="main"
                sx={{
                    pl: {
                        xs: 2,
                        sm: 5,
                        md: open ? `${drawerWidth}px` : `${collapsedDrawerWidth}px`,
                    },
                    pr: {
                        xs: 2,
                        sm: 5,
                        md: 0,
                    },
                    pt: `${topBarHeight}px`,
                    transition: "padding-left 0.2s",
                }}
            >
                <Outlet/>
            </Box>

            <Footer brandName={"MSATracker"} sideMenuOpen={open}/>
        </Box>
    );
}