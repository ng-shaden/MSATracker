import type {SyntheticEvent} from "react";
import {Accordion, AccordionDetails, AccordionSummary, Typography} from "@mui/material";
import RemoveOutlinedIcon from "@mui/icons-material/RemoveOutlined";
import AddOutlinedIcon from "@mui/icons-material/AddOutlined";

interface FAQAccordionProps {
    question: string;
    answer: string;
    expanded: boolean;
    onChange: (_: SyntheticEvent, expanded: boolean) => void;
}


export default function FAQAccordion({
                                         question,
                                         answer,
                                         expanded,
                                         onChange,
                                     }: FAQAccordionProps) {
    return (
        <Accordion
            expanded={expanded}
            onChange={onChange}
            disableGutters
            elevation={0}
            sx={{
                backgroundColor: "transparent",
                border: "none",
                borderBottom: 1,
                borderColor: "divider",
                borderRadius: 0,
                "&:before": {
                    display: "none",
                },
            }}
        >
            <AccordionSummary
                expandIcon={expanded ? <RemoveOutlinedIcon/> : <AddOutlinedIcon/>}
                sx={{
                    px: 0,
                    "&:hover": {
                        textDecoration: "underline",
                    },
                    "& .MuiAccordionSummary-content": {
                        my: 2,
                    },
                }}
            >
                <Typography component="span">{question}</Typography>
            </AccordionSummary>

            <AccordionDetails sx={{px: 0, pt: 0}}>
                <Typography color="text.secondary">
                    {answer}
                </Typography>
            </AccordionDetails>
        </Accordion>
    );
}