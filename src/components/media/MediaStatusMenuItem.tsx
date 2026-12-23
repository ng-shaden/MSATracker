import {ListItemIcon, ListItemText, MenuItem, type MenuItemProps} from "@mui/material";
import {forwardRef, type ReactNode} from "react";

interface MediaStatusMenuItemProps extends MenuItemProps {
    icon: ReactNode;
    label: string;
    showLabel: boolean;
    danger?: boolean;
}

export const MediaStatusMenuItem = forwardRef<HTMLLIElement, MediaStatusMenuItemProps>(
    function MediaStatusMenuItem({icon, label, showLabel, danger, ...rest}, ref) {
        return (
            <MenuItem
                ref={ref}
                {...rest} // Tooltip and MenuList inject props, so these must reach MenuItem
                sx={{
                    px: showLabel ? 2 : 1,
                    border: "1px solid transparent",
                    transition: "background-color 250ms ease, color 250ms ease, border-radius 250 ease",
                    "&:hover": danger ? {
                        bgcolor: "error.dark",
                        color: "common.white",
                        border: "1px solid",
                        borderColor: "error.main",
                        borderRadius: 2
                    } : {
                        bgcolor: "#211819",
                        color: "secondary.main",
                        border: "1px solid",
                        borderColor: "secondary.dark",
                        borderRadius: 2
                    },

                    "&:hover .MuiListItemIcon-root": {
                        color: danger ? "common.white" : "secondary.main"
                    },
                }}
            >
                <ListItemIcon
                    sx={{
                        minWidth: showLabel ? 40 : 0,
                        justifyContent: showLabel ? "flex-start" : "center",
                        color: danger ? "secondary.main" : "common.white",

                    }}
                >
                    {icon}
                </ListItemIcon>

                {showLabel && (<ListItemText primary={label}/>)}
            </MenuItem>
        )
    }
);