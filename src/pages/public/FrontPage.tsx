import {Divider, Stack, Typography} from "@mui/material";
import {type SyntheticEvent, useState} from "react";
import FeaturesPreview from "../../components/FeaturesPreview.tsx";
import FAQAccordion from "../../components/FAQAccordion.tsx";
import {CallToActionSection} from "../../components/CallToActionSection.tsx";
import {FrontPageBanner} from "../../components/FrontPageBanner.tsx";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import BookmarkBorderOutlinedIcon from "@mui/icons-material/BookmarkBorderOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined';
import ThumbsUpDownOutlinedIcon from '@mui/icons-material/ThumbsUpDownOutlined';

export function FrontPage() {
    const [expanded, setExpanded] = useState<string | false>();

    const handleChange = (panel: string) => (_: SyntheticEvent, newExpanded: boolean) => {
        setExpanded(newExpanded ? panel : false);
    };

    const features = [
        {title: "Discover what's trending", image: "/screenshots/HomePageDesktopScreenshot.png", icon: <HomeOutlinedIcon/>},
        {title: "Build your watchlist", image: "/screenshots/WatchlistPageDesktopScreenshot.png", icon: <BookmarkBorderOutlinedIcon/>},
        {title: "Track your viewing progress", image: "/screenshots/TrackEpisodeDesktopScreenshot.png", icon: <TaskAltOutlinedIcon/>},
        {title: "Save what you've finished", image: "/screenshots/CompletedPageDesktopScreenshot.png", icon: <CheckOutlinedIcon/>},
        {title: "View media details", image: "/screenshots/MediaDetailsPageDesktopScreenshot.png", icon: <ThumbsUpDownOutlinedIcon/>},
        {title: 'Personalize your experience', image: "/screenshots/ProfilePageDesktopScreenshot.png", icon: <PersonOutlineOutlinedIcon/>}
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
            <FrontPageBanner/>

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

            <CallToActionSection/>
        </Stack>
    )
}