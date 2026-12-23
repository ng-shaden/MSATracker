import {Box, Button, Typography} from "@mui/material";
import Tooltip from "@mui/material/Tooltip";
import type {ReactElement} from "react";
import {type PopperProps} from "@mui/material/Popper";

interface HintProps {
    open: boolean;
    onDismiss: () => void;
    placement: PopperProps['placement']
    children: ReactElement;
}

export function Hint({open, onDismiss, placement, children}: HintProps) {
    return (
        <Tooltip
            open={open}
            placement={placement}
            arrow
            disableHoverListener
            disableFocusListener
            disableTouchListener
            title={
                <>
                    <Typography variant="subtitle2" color="secondary" component="span">
                        Tip:{" "}
                    </Typography>
                    <Typography variant="subtitle2" color="text.secondary" component="span">
                        Hold Watching to track individual episodes and specials.
                    </Typography>
                    <Box textAlign={"right"} mt={1}>
                        <Button size="small" color="secondary" onClick={onDismiss}>Got it!</Button>
                    </Box>
                </>
            }
            slotProps={{
                tooltip: {
                    sx: {
                        bgcolor: "background.paper",
                        color: "text.primary",
                        p: 1.5,
                        maxWidth: 260,
                        border: 1,
                        borderColor: "divider",
                        borderRadius: 3,
                    },
                },
                arrow: {sx: {color: "secondary.dark", fontSize: 20}},
                // popper: { TODO check if needed
                //     modifiers: [
                //         {
                //             name: "flip",
                //             options: {
                //                 boundary: "viewport",
                //                 padding: 8,
                //             },
                //         },
                //         {
                //             name: "preventOverflow",
                //             options: {
                //                 boundary: "viewport",
                //                 padding: 8,
                //                 altAxis: true,
                //             },
                //         },
                //     ],
                // },
            }}
        >
            {children}
        </Tooltip>
    )
}