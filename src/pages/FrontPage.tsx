import {Box, Button, Divider, Link as MuiLink, Stack, Typography} from "@mui/material";
import GridMotion from "../components/reactbits/GridMotion/GridMotion.tsx";
import {useGetTrendingMedia} from "../hooks/UseTMDBs.ts";
import {useUrlPagination} from "../hooks/useUrlPagination.ts";
import {MAX_UI_PAGE} from "../components/layoutConstants.ts";
import {POSTER_BASE_URL} from "../services/tmdbServices.ts";
import {Link} from "react-router";
import ArrowRightAltOutlinedIcon from "@mui/icons-material/ArrowRightAltOutlined";
import FeaturesPreview from "../components/FeaturesPreview.tsx";
import {type SyntheticEvent, useState} from "react";
import FAQAccordion from "../components/FAQAccordion.tsx";
import {Link as RouterLink} from "react-router"

export function FrontPage() {
    const {page} = useUrlPagination(MAX_UI_PAGE);
    const {media} = useGetTrendingMedia(page);
    const [expanded, setExpanded] = useState<string | false>();

    const handleChange = (panel: string) => (_: SyntheticEvent, newExpanded: boolean) => {
        setExpanded(newExpanded ? panel : false);
    };


    const items = media.results
        .filter(
            (item): item is Extract<typeof item, { media_type: "movie" | "tv" }> =>
                item.media_type === "movie" || item.media_type === "tv"
        )
        .filter((title) => title.poster_path)
        .map((title) => `${POSTER_BASE_URL}${title.poster_path}`);

    const features = [
        {title: "Discover what's trending", image: "/HomePageDesktopScreenshot.png"},
        {title: "Build and track your watchlist", image: "/WatchlistPageDesktopScreenshot.png"},
        {title: "Save what you've finished", image: "/MediaDetailsPageDesktopScreenshot.png"},
        {title: 'Personalize your experience', image: "/ProfilePageDesktopScreenshot.png"}
    ];

    const faqs = [
        {
            question: "Why do I need an account?",
            answer: "Your account is used to save your progress and preferences.",
        },
        {
            question: "Why do I need to provide my first and last name?",
            answer: "Providing your first and last name is optional. However, adding them allows you to personalize how your name appears in the app.",
        },
        {
            question: "What types of media can I track?",
            answer: "You can discover and track movies, TV series, and anime from around the world.",
        },
        {
            question: "Can i change my username?",
            answer: "No, usernames cannot currently be changed. Each username must be unique, so please choose yours carefully when creating your account.",
        },
        {
            question: "Do I need to pay to use msatracker?",
            answer: "No, msatracker is completely free to use. Optional donations are available through the About page to support the project, but they do not unlock additional features.",
        },
    ];

    return (
        <Stack pt={{xs: 10}}>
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
                        pl: {xs: 3, sm: 5, lg: 10},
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
                            }}
                        >
                            Get started
                        </Button>
                    </Stack>
                </Box>
            </Box>

            <Divider/>

            <FeaturesPreview features={features}/>

            <Divider/>

            <Stack p={{xs: 7, md: 10}} alignItems={"center"} spacing={10}>
                <Typography variant={"h3"}>Frequently Asked Questions</Typography>
                <Stack
                    gap={2}
                    width={{md: 900}}
                    sx={{
                        "& .MuiAccordion-root": {
                            overflow: "hidden",

                        },
                    }}
                >
                    {faqs.map((faq, index) => (
                        <FAQAccordion
                            key={index}
                            question={faq.question}
                            answer={faq.answer}
                            expanded={expanded === `faq-${index}`}
                            onChange={handleChange(`faq-${index}`)}
                        />
                    ))}
                </Stack>
            </Stack>

            <Divider/>

            <Stack direction={{xs: "column", md: "row"}} justifyContent={"space-between"} px={18} alignItems={"center"}
                   bgcolor={"background.paper"}>
                <Box py={10}>
                    <Typography variant="h3" fontWeight={600} maxWidth={600}>
                        Ready to organize your {" "}
                        <Box component="span" color="secondary.main">
                            media?
                        </Box>
                    </Typography>
                    <Typography color="text.secondary" mt={2} alignItems={"center"}>
                        Start building your personal watchlist with
                        {" "}
                        <Box component="span" whiteSpace="nowrap">
                            msa
                            <Box component={"span"} color={"secondary.main"}>
                                tracker
                            </Box>
                        </Box>
                        .
                    </Typography>
                </Box>

                <Stack alignItems={"center"} spacing={2} pb={{xs: 10, md: 0}}>
                    <Button component={RouterLink} to="/home" variant={"contained"} color="secondary"
                            endIcon={<ArrowRightAltOutlinedIcon/>} sx={{borderRadius: 2, whiteSpace: "nowrap",}}>
                        Create your account
                    </Button>
                    <Typography variant={"body2"} color={"textSecondary"}>
                        Have an account? {" "}
                        <MuiLink
                            component={RouterLink}
                            to={"/home"}
                            underline="hover"
                            color="secondary"
                        >
                            Log in
                        </MuiLink>
                    </Typography>
                </Stack>
            </Stack>
        </Stack>
    )
}