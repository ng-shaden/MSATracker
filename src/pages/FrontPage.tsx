import {Box, Stack, Typography} from "@mui/material";

export function FrontPage() {
    return (
        <>
            <Box position={"relative"}>
                <Box
                    component={"img"}
                    src={"/FrontPageBanner.png"}
                    alt={"Banner"}
                    width={"100%"}
                    display={"block"}
                />

                {/*<Box*/}
                {/*    position="absolute"*/}
                {/*    top={0}*/}
                {/*    right={0}*/}
                {/*    bottom={0}*/}
                {/*    left={0}*/}
                {/*    sx={{*/}
                {/*        background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.85))",*/}
                {/*    }}*/}
                {/*/>*/}

                <Box position="absolute" display="flex" alignItems="center" ml={10} sx={{inset: 0}}>
                    <Stack>
                        {/*<Typography fontSize={{xs: "1.8rem", sm: "2.8rem", md: "4rem"}} whiteSpace="nowrap"*/}
                        {/*            fontWeight={600}>*/}
                        {/*    msa*/}
                        {/*    <Box component={"span"} color={"secondary.main"}>*/}
                        {/*        tracker*/}
                        {/*    </Box>*/}
                        {/*</Typography>*/}

                        <Typography width={800} variant="h1" fontWeight={600} letterSpacing={{md: 0, lg: "-0.1em"}}
                                    lineHeight={0.9}>
                            From
                            <Box component={"span"} color={"secondary.main"}> watching </Box>
                            to
                            <Box component={"span"} color={"secondary.main"}> watched.</Box>
                        </Typography>

                        <Typography variant="body1" color="textSecondary" fontWeight={500} mt={2}>
                            Build your watchlist, keep track of what you've finished, and discover what to watch next.
                        </Typography>
                    </Stack>
                </Box>
            </Box>
        </>
    )
}