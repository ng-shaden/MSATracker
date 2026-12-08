import Tooltip, {tooltipClasses} from '@mui/material/Tooltip';
import {styled} from '@mui/material/styles';
import type {TooltipProps} from '@mui/material/Tooltip';

export const ToolTip = styled(({className, ...props}: TooltipProps) => (
    <Tooltip describeChild {...props} classes={{popper: className}}/>
))(({theme}) => ({
    [`& .${tooltipClasses.arrow}`]: {
        color: theme.palette.secondary.dark,
    },
    [`& .${tooltipClasses.tooltip}`]: {
        backgroundColor: theme.palette.secondary.dark,
    },
}));