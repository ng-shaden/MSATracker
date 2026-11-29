import {Outlet} from "react-router";
import {Box} from "@mui/material";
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

export default function AppLayout() {
    const {personalPreferences} = usePersonalPreferences();
    const [open, setOpen] = useState(personalPreferences.showExtraLabels);

    return (
        <>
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
                    transition: "margin-left 0.2s",
                }}
            >
                <Outlet/>
            </Box>

            <Footer brandName={"msatracker"} sideMenuOpen={open}/>
        </>
    );
}