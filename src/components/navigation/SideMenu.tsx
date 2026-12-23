import {
    Box, Drawer, useMediaQuery, useTheme,
} from "@mui/material";
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import {collapsedDrawerWidth, drawerWidth} from "../layoutConstants.ts";
import {SideMenuContent} from "./SideMenuContent.tsx";
import OndemandVideoOutlinedIcon from '@mui/icons-material/OndemandVideoOutlined';

interface SideMenuProps {
    open: boolean;
    setOpen: (open: boolean) => void;
}

export default function SideMenu({open, setOpen}: SideMenuProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const handleDrawerClick = () => {
        setOpen(!open);
    };

    const items = [
        {text: 'Home', icon: <HomeOutlinedIcon/>, url: 'home'},
        {text: 'Watching', icon: <OndemandVideoOutlinedIcon/>, url: 'watching'},
        {text: 'Watchlist', icon: <BookmarkBorderOutlinedIcon/>, url: 'watchlist'},
        {text: 'Completed', icon: <CheckOutlinedIcon/>, url: 'completed'},
    ];

    return (
        <Box display={"flex"}>
            {isMobile ? (
                // Mobile Drawer
                <Drawer
                    variant="temporary"
                    open={open}
                    onClose={() => setOpen(false)}
                    sx={{
                        // display: {xs: "block", md: "none"}, TODO check if still needed
                        "& .MuiDrawer-paper": {
                            width: drawerWidth,
                            boxSizing: "border-box",
                            backgroundImage: "none",
                        },
                    }}
                >
                    <SideMenuContent open={open} items={items} handleDrawerClick={handleDrawerClick}
                                     onNavigate={() => setOpen(false)}/>
                </Drawer>
            ) : (
                // Desktop Drawer
                <Drawer
                    ModalProps={{
                        disableScrollLock: true,
                    }}
                    variant="permanent"
                    open={open}
                    sx={{
                        // display: {xs: "none", md: "block"},
                        width: open ? drawerWidth : collapsedDrawerWidth,
                        flexShrink: 0,
                        '& .MuiDrawer-paper': {
                            width: open ? drawerWidth : collapsedDrawerWidth,
                            boxSizing: 'border-box',
                            transition: 'width 0.2s',
                            overflowX: 'hidden',
                        },
                    }}
                >
                    <SideMenuContent open={open} items={items} handleDrawerClick={handleDrawerClick}/>
                </Drawer>
            )}
        </Box>
    );
}