import {Box, Skeleton, Stack} from "@mui/material";
import {MediaGridSkeleton} from "./MediaGridSkeleton.tsx";

interface MediaListPageSkeletonProps {
    enableRandomPick?: boolean
}

export function MediaListPageSkeleton({enableRandomPick = false}: MediaListPageSkeletonProps) {
    return (
        <Box
            my={{xs: 10}}
            ml={{xs: 0, md: 8}}
            minHeight="calc(100vh - 240px)"
            display="flex"
            flexDirection="column"
        >
            {/* PageHeader */}
            <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack>
                    <Skeleton variant="text" width={140} sx={{fontSize: "1rem"}}/>
                    <Skeleton variant="text"
                              sx={{fontSize: {xs: "2.5rem", sm: "3rem", md: "4rem"}, width: {xs: 200, md: 420}}}/>
                    <Skeleton variant="text" width={180} sx={{fontSize: "1rem"}}/>
                </Stack>

                <Skeleton
                    variant="text"
                    sx={{
                        fontSize: {xs: "2.5rem", sm: "3rem", md: "4rem"},
                        mr: {xs: 0, md: 8},
                        width: {xs: 80, md: 120}
                    }}
                />
            </Stack>

            {/* MediaCollection */}
            <Stack mt={{xs: 15, md: 9, lg: 9}} gap={3} sx={{flex: 1}}>
                {/* Filter toggle */}
                <Stack direction={"row"} flexWrap="wrap" alignItems="center"
                       justifyContent={{xs: "space-between", md: "unset"}} gap={{xs: 0.5, md: 3}}>
                    <Skeleton variant="rounded"
                              sx={{width: {xs: "80%", sm: 300}, borderRadius: 2, height: {xs: 50, sm: 55}}}/>

                    {enableRandomPick &&
                        <Skeleton variant="rounded" sx={{
                            width: {xs: 35, sm: 35},
                            borderRadius: 2,
                            height: {xs: 35, sm: 35}
                        }}/>
                    }
                </Stack>
                {/* Grid: same widths and gaps as GridList/GridItem */}
                <MediaGridSkeleton/>
            </Stack>
        </Box>
    );
}