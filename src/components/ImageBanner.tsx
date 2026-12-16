import {Box, Stack, Typography} from "@mui/material";
import aboutPageBanner from "../../src/assets/images/AboutPageBanner.png";

export function ImageBanner() {
    return (
        <Box position={"relative"}>
            <Box
                component={"img"}
                src={aboutPageBanner}
                alt={"Banner"}
                width={"100%"}
                display={"block"}
                height={{xs: 300 ,lg: 450}}
                sx={{
                    objectFit: "cover",
                    objectPosition: "center 10%",
                }}
            />

            <Box
                position="absolute"
                top={0}
                right={0}
                bottom={0}
                left={0}
                sx={{
                    background: "linear-gradient(to bottom, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.85))",
                }}
            />

            <Box position="absolute" display="flex" alignItems="center" justifyContent="center" sx={{inset: 0}}>
                <Stack alignItems={"center"}>
                    <Typography fontSize={{xs: "1.8rem", sm: "2.8rem", md: "4rem"}} fontWeight={500}>
                        What is{" "}
                        <Box component="span" whiteSpace="nowrap" fontWeight={600}>
                            msa
                            <Box component={"span"} color={"secondary.main"}>
                                tracker
                            </Box>
                        </Box>
                    </Typography>
                </Stack>
            </Box>
        </Box>
    )
}