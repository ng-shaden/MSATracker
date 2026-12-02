import {Box, Skeleton, Stack} from "@mui/material";

export function MediaListPageSkeleton() {
    return (
        <Box
            my={{xs: 10}}
            ml={{xs: 0, md: 8}}
            mr={{xs: 0, sm: 8}}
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
            <Stack mt={{xs: 15, sm: 16, md: 10, lg: 9}} gap={3} sx={{flex: 1}}>
                {/* Filter toggle */}
                <Skeleton
                    variant="rounded"
                    sx={{width: {xs: "100%", sm: 300}, borderRadius: 2, height: {xs: 50, md: 55}}}
                />

                {/* Grid: same widths and gaps as GridList/GridItem */}
                <Box sx={{display: "flex", flexWrap: "wrap", gap: {xs: 1, sm: 2, md: 3}}}>
                    {Array.from({length: 5}).map((_, i) => (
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
            </Stack>
        </Box>
    );
}