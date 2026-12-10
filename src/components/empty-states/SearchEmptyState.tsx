import {Box, Divider, Stack, Typography} from "@mui/material";
import SearchOffOutlinedIcon from "@mui/icons-material/SearchOffOutlined";

interface SearchEmptyStateProps {
    query?: string;
    standalone?: boolean;
}

export function SearchEmptyState({query = " ", standalone = false}: SearchEmptyStateProps) {
    return (
        <Box
            my={standalone ? 10 : 0}
            ml={standalone ? {xs: 0, md: 8} : 0}
            mr={standalone ? {xs: 0, md: 8, lg: 0, xl: 8} : 0}
            minHeight={"calc(100dvh - 240px)"}
            display="flex"
            flexDirection="column"
        >
            <Stack direction="row" alignItems="center" spacing={2}>
                <Typography fontSize={{xs: "2rem", sm: "3rem"}}>
                    Search Results
                </Typography>
            </Stack>

            <Divider
                sx={{
                    mb: 5,
                    borderColor: "secondary.dark",
                    borderWidth: 1,
                    borderRadius: 4,
                    width: {xs: 180, md: 380}
                }}
            />

            <Stack
                flex={1}
                alignItems="center"
                justifyContent="center"
                border="2px dashed"
                borderRadius={3}
                borderColor="divider"
                textAlign="center"
                px={2}
            >
                <Box
                    mb={2}
                    width={64}
                    height={64}
                    borderRadius={4}
                    bgcolor="rgba(229, 72, 77, 0.12)"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                >
                    <SearchOffOutlinedIcon
                        sx={{
                            fontSize: 32,
                            color: "secondary.main",
                            transform: "scaleX(-1)"
                        }}
                    />
                </Box>

                <Typography variant="h5" fontWeight={600} mb={2}>
                    No results found
                </Typography>

                <Typography color="text.secondary">
                    We couldn't find anything matching '{query}'
                </Typography>
                <Typography color="text.secondary">
                    Try checking your spelling or searching for a different title.
                </Typography>

            </Stack>
        </Box>
    );
}
