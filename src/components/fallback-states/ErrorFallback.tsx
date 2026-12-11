import {Box, Button, Stack, Typography} from "@mui/material";
import {Link as RouterLink} from "react-router";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import {topBarHeight} from "../layoutConstants.ts";

interface ErrorFallbackProps {
    onRetry?: () => void;
}

export function ErrorFallback({onRetry}: ErrorFallbackProps) {
    return (
        <Stack
            minHeight={`calc(100dvh - ${topBarHeight}px)`}
            alignItems="center"
            justifyContent="center"
            px={3}
            py={6}
            sx={{
                position: "relative",
                overflow: "hidden",
                textAlign: "center",
                background: (theme) => `radial-gradient(ellipse at 50% 45%, ${theme.palette.secondary.main}12 0%, transparent 55%)`,
            }}
        >
            {/* Decorative background elements */}
            <Box
                sx={{
                    position: "absolute",
                    width: 350,
                    height: 350,
                    borderRadius: "50%",
                    border: "1px solid",
                    borderColor: "divider",
                    opacity: 0.35,
                    pointerEvents: "none",
                }}
            />

            <Stack alignItems="center" spacing={3} maxWidth={520} sx={{position: "relative"}}>
                <Box
                    component="img"
                    src="/Logo.png"
                    alt="msatracker logo"
                    sx={{width: {xs: 150, sm: 190}}}
                />

                <Stack spacing={0} alignItems="center">
                    <ErrorOutlineOutlinedIcon
                        sx={{
                            fontSize: {xs: "6rem", sm: "8rem"},
                            color: "secondary.main",
                            filter: (theme) => `drop-shadow(0 0 25px ${theme.palette.secondary.main}35)`,
                        }}
                    />

                    <Typography variant="h4" fontWeight={700} sx={{mt: 2}}>
                        Something went wrong.
                    </Typography>
                </Stack>

                <Typography color="text.secondary" sx={{maxWidth: 380, lineHeight: 1.8}}>
                    We couldn't load this right now.
                </Typography>

                <Stack
                    direction={{xs: "column", sm: "row"}}
                    spacing={2}
                    sx={{mt: 2, width: "100%", justifyContent: "center"}}
                >
                    {onRetry && (
                        <Button
                            onClick={onRetry}
                            variant="outlined"
                            color="secondary"
                            size="large"
                            startIcon={<RefreshOutlinedIcon/>}
                            sx={{px: 4, py: 1.2, borderRadius: 2, fontWeight: 600}}
                        >
                            Try again
                        </Button>
                    )}
                    <Button
                        component={RouterLink}
                        to="/home"
                        variant="contained"
                        color="secondary"
                        size="large"
                        sx={{px: 4, py: 1.2, borderRadius: 2, fontWeight: 600}}
                    >
                        Go Home
                    </Button>
                </Stack>
            </Stack>
        </Stack>
    );
}