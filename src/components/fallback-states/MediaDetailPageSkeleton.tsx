import {Box, Divider, Skeleton, Stack} from "@mui/material";
import {usePersonalPreferences} from "../../hooks/UsePersonalPreferences.ts";

export function MediaDetailPageSkeleton() {
    const {personalPreferences} = usePersonalPreferences();

    return (
        <Box>
            {/* Hero: poster + info + trailer + stats */}
            <Box sx={{mx: {xs: -2, sm: -5, md: 0}}}>
                <Box my={10} ml={{xs: 5, md: 8}} mr={{xs: 5, md: 8, lg: 0}}>
                    <Stack direction={{xs: "column", lg: "row"}}>
                        <Stack direction={{xs: "column", md: "row"}} gap={4} width={{lg: "60%"}}>
                            {/* Poster */}
                            <Box width={{xs: "100%", sm: "35%", md: 300}} flexShrink={0} alignSelf="start">
                                <Skeleton variant="rounded" width="100%" sx={{aspectRatio: "2 / 3", height: "auto", borderRadius: 3}}/>
                            </Box>

                            {/* Title, tagline, year/runtime, overview */}
                            <Stack flex={1} minWidth={0}>
                                <Skeleton variant="text" width="80%" sx={{fontSize: {xs: "3rem", sm: "3.75rem"}}}/>

                                <Stack direction={{xs: "column", sm: "row"}} justifyContent="space-between">
                                    <Skeleton variant="text" sx={{fontSize: "0.875rem", width: {xs: "100%", sm: "50%"}}}/>
                                    <Skeleton
                                        variant="text"
                                        width={120}
                                        sx={{fontSize: "1rem", alignSelf: {xs: "flex-end", sm: "auto"}}}
                                    />
                                </Stack>

                                <Box mt={{xs: 5, md: 3}}>
                                    <Skeleton variant="text" sx={{fontSize: "1rem"}}/>
                                    <Skeleton variant="text" sx={{fontSize: "1rem"}}/>
                                    <Skeleton variant="text" sx={{fontSize: "1rem"}}/>
                                    <Skeleton variant="text" width="60%" sx={{fontSize: "1rem"}}/>
                                </Box>
                            </Stack>
                        </Stack>

                        {/* Trailer + stats */}
                        <Stack width={{xs: "100%", lg: "40%"}} mt={{xs: 5, lg: 0}} mx={{lg: 10}} spacing={1}>
                            <Skeleton variant="rounded" width="100%" sx={{aspectRatio: "16 / 9", height: "auto", borderRadius: 3}}/>
                            <Skeleton variant="rounded" width="100%" height={100} sx={{borderRadius: 5}}/>
                        </Stack>
                    </Stack>
                </Box>
            </Box>

            <Divider sx={{mx: {xs: -2, sm: -5, md: 0}}}/>

            {/* Details section */}
            <Stack
                justifyContent="space-between"
                direction={{xs: "column", lg: "row"}}
                py={10}
                mx={{xs: -2, sm: -5, md: 0}}
                pl={{xs: 5, md: 8}}
                pr={{xs: 5, md: 8, lg: 10}}
                spacing={{xs: 4, lg: 8}}
                sx={{
                    ...(!personalPreferences?.showMediaBackdrop && {
                        bgcolor: "background.paper",
                    }),
                    pt: 5,
                    pb: 15,
                }}
            >
                <Box sx={{width: {xs: "100%", lg: "25%"}, flexShrink: 0}}>
                    <Skeleton variant="text" width={200} sx={{fontSize: "2.4rem", lineHeight: 1.2, mt: 3}}/>
                    <Skeleton variant="text" width={120} sx={{fontSize: "1.4rem", lineHeight: 1.2}}/>
                </Box>

                <Box flex={1}>
                    <Divider sx={{py: {xs: 5}}}/>
                    <Stack direction={{xs: "column", md: "row"}} spacing={{xs: 0, md: 5}}>
                        <Stack flex={1} minWidth={0}>
                            <DetailRowSkeleton/>
                            <DetailRowSkeleton/>
                        </Stack>
                        <Stack flex={1} minWidth={0}>
                            <DetailRowSkeleton/>
                            <DetailRowSkeleton/>
                        </Stack>
                    </Stack>
                </Box>
            </Stack>
        </Box>
    );
}

function DetailRowSkeleton() {
    return (
        <Stack pt={3}>
            <Stack direction="row" spacing={3} alignItems="baseline">
                <Skeleton variant="text" width={16} sx={{fontSize: "0.9rem"}}/>
                <Box flex={1}>
                    <Skeleton variant="text" width={100} sx={{fontSize: "1rem"}}/>
                    <Skeleton variant="text" width="60%" sx={{fontSize: "1.2rem", mb: 5}}/>
                </Box>
            </Stack>
            <Divider/>
        </Stack>
    );
}