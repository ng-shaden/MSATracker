import {Fab, Fade, useScrollTrigger} from "@mui/material";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";

export function ScrollToTopButton() {
    const trigger = useScrollTrigger({threshold: 400, disableHysteresis: true,});

    const handleClick = () => {
        window.scrollTo({top: 0, behavior: "smooth"});
    };

    return (
        <Fade in={trigger}>
            <Fab
                variant={"extended"}
                color={"secondary"}
                onClick={handleClick}
                size="medium"
                aria-label="Scroll to top"
                sx={{
                    position: "fixed",
                    bottom: {xs: 24, md: 100},
                    right: 24,
                    zIndex: theme => theme.zIndex.tooltip,
                }}
            >
                <KeyboardArrowUpIcon/>
            </Fab>
        </Fade>
    );
}