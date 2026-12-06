import {Box, Button, Divider, Stack, Typography} from "@mui/material";
import GridMotion from "../components/reactbits/GridMotion/GridMotion.tsx";
import {useGetTrendingMedia} from "../hooks/UseTMDBs.ts";
import {useUrlPagination} from "../hooks/useUrlPagination.ts";
import {MAX_UI_PAGE} from "../components/layoutConstants.ts";
import {POSTER_BASE_URL} from "../services/tmdbServices.ts";
import {Link} from "react-router";
import ArrowRightAltOutlinedIcon from "@mui/icons-material/ArrowRightAltOutlined";
import FeaturesPreview from "../components/FeaturesPreview.tsx";

export function FrontPage() {
    const {page} = useUrlPagination(MAX_UI_PAGE);
    const {media} = useGetTrendingMedia(page);

    const items = media.results
        .filter(
            (item): item is Extract<typeof item, { media_type: "movie" | "tv" }> =>
                item.media_type === "movie" || item.media_type === "tv"
        )
        .filter((title) => title.poster_path)
        .map((title) => `${POSTER_BASE_URL}${title.poster_path}`);

    const features = [
        { title: "Discover what's trending", image: "/HomePageDesktopScreenshot.png" },
        { title: "Build and track your watchlist", image: "/WatchlistPageDesktopScreenshot.png" },
        { title: "Save what you've finished", image: "/MediaDetailsPageDesktopScreenshot.png" },
        { title: 'Personalize your experience', image: "/ProfilePageDesktopScreenshot.png" }
    ];

    return (
        <Box py={{xs: 10}}>
            <Box position="relative" sx={{width: "100%", height: 600}}>
                <GridMotion
                    items={items}
                    rows={3}
                    aspectRatio={0.75}
                    gap={12}
                    radius={8}
                    angle={-12}
                    tilt={0}
                    speed={24}
                    direction="alternate"
                    parallax={0.5}
                    spotlight={0.6}
                    dim={0.35}
                    fade={0.5}
                    grayscale={false}
                />

                <Box
                    position="absolute"
                    sx={{
                        inset: 0,
                        zIndex: 1,
                        background: `
                        linear-gradient(
                            90deg,
                            rgba(13, 14, 14, 0.95) 0%,
                            rgba(13, 14, 14, 0.8) 35%,
                            rgba(13, 14, 14, 0.35) 70%,
                            rgba(13, 14, 14, 0.15) 100%
                        )
                    `,
                    }}
                />

                <Box
                    ml={{xs: 0, md: 8}}
                    position="absolute"
                    display="flex"
                    alignItems="center"
                    sx={{
                        inset: 0,
                        zIndex: 2,
                        pl: {xs: 3, sm: 5},
                        pr: {xs: 0, sm: 25}
                    }}
                >
                    <Stack spacing={2}>
                        <Typography
                            fontWeight={600}
                            lineHeight={0.9}
                            letterSpacing={"-0.1em"}
                            fontSize={{xs: "2.5rem", sm: "4rem", md: "6rem"}}
                        >
                            From
                            <Box component="span" color="secondary.main"> watching </Box>
                            to
                            <Box component="span" color="secondary.main"> watched.</Box>
                        </Typography>

                        <Typography
                            color="text.secondary"
                            fontWeight={500}
                            fontSize={"1rem"}
                        >
                            Build your watchlist, keep track of what you've finished,
                            and discover what to watch next.
                        </Typography>

                        <Button
                            component={Link}
                            to="/home"
                            variant="outlined"
                            color={"secondary"}
                            endIcon={<ArrowRightAltOutlinedIcon sx={{width: "2rem", height: "2rem"}}/>}
                            sx={{
                                position: "relative",
                                top: 100,
                                width: {xs: "90%", sm: 250},
                                borderRadius: 3,
                                borderWidth: 2,
                                whiteSpace: "nowrap",
                                p: 1,
                                fontSize: "1.2rem",
                                // alignSelf: "flex-end",
                                // backgroundColor: "secondary.dark",
                                // color: "white",
                                // "&: hover": {
                                //     backgroundColor: "secondary.main",
                                //     color: "white",
                                // }
                            }}
                        >
                            Get started
                        </Button>
                    </Stack>
                </Box>
            </Box>

            <Divider/>

            <FeaturesPreview features={features}/>
        </Box>
    )
}