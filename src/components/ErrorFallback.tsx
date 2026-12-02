import {Box, Button, Typography} from "@mui/material";

interface ErrorFallbackProps {
    onRetry?: () => void;
}

export function ErrorFallback({onRetry}: ErrorFallbackProps) {
    // TODO make fit theme
    return (
        <Box textAlign="center" mt={10}>
            <Typography variant="h5" mb={2}>
                Something went wrong.
            </Typography>
            <Button variant="outlined" color="secondary" onClick={onRetry}>
                Try again
            </Button>
        </Box>
    );
}