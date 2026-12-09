import {alpha, InputBase, styled} from "@mui/material";

export const SEARCH_WIDTH_FOCUSED = "calc(33ch + 48px)";
const SEARCH_WIDTH = "calc(25ch + 48px)";

export const Search = styled('div', {shouldForwardProp: (prop) => prop !== "expanded"})<{
    expanded?: boolean
}>(({theme, expanded}) => ({
    position: 'relative',
    borderRadius: 8,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: alpha(theme.palette.divider, 0.05),
    display: "none",
    width: expanded ? SEARCH_WIDTH_FOCUSED : SEARCH_WIDTH, // 48px ≈ icon button width; adjust to match
    transition: theme.transitions.create("width"),

    [theme.breakpoints.up("sm")]: {
        display: "flex",
    },
}));

export const StyledInputBase = styled(InputBase)(({theme}) => ({
    color: "inherit",
    flex: 1,
    minWidth: 0,

    "& .MuiInputBase-input": {
        padding: theme.spacing(1, 1, 1, 0),
        width: "100%",
    },
}));

export const MobileSearchOverlay = styled("form")(({theme}) => ({
    position: "absolute",
    inset: 0,
    zIndex: 2,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(2),
    padding: 20,
    backgroundColor: theme.palette.background.default,

    [theme.breakpoints.up("sm")]: {
        display: "none",
    },
}));

export const StyledMobileInputBase = styled(InputBase)(({theme}) => ({
    color: "inherit",
    flex: 1,
    minWidth: 0,

    "& .MuiInputBase-input": {
        padding: theme.spacing(1, 1, 1, 0),
        width: "100%",
    },

    [theme.breakpoints.up("sm")]: {
        display: "none",
    },
}));
