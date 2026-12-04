import {Box, Skeleton} from "@mui/material";

interface MediaGridSkeletonProps {
    count?: number;
}

export function MediaGridSkeleton({count = 5}: MediaGridSkeletonProps) {
    return (
        <Box sx={{display: "flex", flexWrap: "wrap", gap: {xs: 1, sm: 2, md: 3}}}>
            {Array.from({length: count}).map((_, i) => (
                <Box
                    key={i}
                    sx={{
                        width: {
                            xs: "calc(50% - 4px)",
                            sm: "calc(35% - 24px)",
                            md: 250,
                            lg: 300,
                        },
                        minWidth: 0,
                    }}
                >
                    <Skeleton variant="rounded" width="100%"
                              sx={{aspectRatio: "2 / 3", height: "auto", borderRadius: 3}}/>
                    <Skeleton variant="text" sx={{fontSize: "0.9rem", mt: 1, ml: 1, width: {xs: "80%",md: "60%"}}}/>
                    <Skeleton variant="text" sx={{fontSize: "0.7rem", ml: 1, width: {xs: "20%",md: "15%"}}}/>
                </Box>
            ))}
        </Box>
    );
}