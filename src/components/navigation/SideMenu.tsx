import {
    Box, Drawer, useMediaQuery, useTheme,
} from "@mui/material";
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import BookmarkBorderOutlinedIcon from '@mui/icons-material/BookmarkBorderOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import {collapsedDrawerWidth, drawerWidth} from "../layoutConstants.ts";
import {SideMenuContent} from "./SideMenuContent.tsx";
import OndemandVideoOutlinedIcon from '@mui/icons-material/OndemandVideoOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import FavoriteOutlinedIcon from '@mui/icons-material/FavoriteOutlined';
import {useSwipeable} from "react-swipeable";

interface SideMenuProps {
    open: boolean;
    setOpen: (open: boolean) => void;
}

export default function SideMenu({open, setOpen}: SideMenuProps) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));

    const drawerSwipeHandlers = useSwipeable({
        onSwipedLeft: () => setOpen(false),
        delta: 60,
    });

    const handleDrawerClick = () => {
        setOpen(!open);
    };

    const items = [
        {text: 'Home', icon: <HomeOutlinedIcon/>, url: 'home'},
        {text: 'Watching', icon: <OndemandVideoOutlinedIcon/>, url: 'watching'},
        {text: 'Watchlist', icon: <BookmarkBorderOutlinedIcon/>, url: 'watchlist'},
        {text: 'Completed', icon: <CheckOutlinedIcon/>, url: 'completed'},
        {text: "Favorites", icon: <FavoriteBorderOutlinedIcon />, activeIcon: <FavoriteOutlinedIcon />, url: "favorites"},
    ];

    return (
        <Box display={"flex"}>
            {isMobile ? (
                // Mobile Drawer
                <Drawer
                    {...drawerSwipeHandlers}
                    variant="temporary"
                    open={open}
                    onClose={() => setOpen(false)}
                    sx={{
                        "& .MuiDrawer-paper": {
                            width: drawerWidth,
                            boxSizing: "border-box",
                            backgroundImage: "none",
                        },
                    }}
                >
                    <SideMenuContent open={true} items={items} handleDrawerClick={handleDrawerClick}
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