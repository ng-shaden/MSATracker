import {useState} from "react";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    Typography,
} from "@mui/material";
import MarkEmailReadOutlinedIcon from "@mui/icons-material/MarkEmailReadOutlined";
import {FunctionsHttpError} from "@supabase/supabase-js";
import {type ContactFormValues, ContactSchema} from "../validation/contactSchema.ts";
import {ContactFormFields} from "./ContactFormFields.tsx";
import {useSendContactMessage} from "../hooks/UseSendContactMessage.ts";
import ErrorOutlineOutlinedIcon from "@mui/icons-material/ErrorOutlineOutlined";
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';

type DialogKind = "success" | "error" | "rateLimited";

export function ContactForm() {
    const {sendContactMessage, isSending} = useSendContactMessage();
    const [sentTo, setSentTo] = useState<string | null>(null);
    const [dialogKind, setDialogKind] = useState<DialogKind>("success");
    const [dialogOpen, setDialogOpen] = useState(false);

    const methods = useForm<ContactFormValues>({
        resolver: zodResolver(ContactSchema),
        defaultValues: {name: "", email: "", subject: "", message: "", website: ""},
    });

    const {handleSubmit, reset} = methods;

    function showDialog(kind: DialogKind) {
        setDialogKind(kind);
        setDialogOpen(true);
    }

    function handleSendMessage(contact: ContactFormValues) {
        sendContactMessage(contact, {
            onSuccess: () => {
                setSentTo(contact.email);
                reset();
                showDialog("success");
            },
            onError: (error) => {
                const isRateLimited = error instanceof FunctionsHttpError && error.context.status === 429;
                showDialog(isRateLimited ? "rateLimited" : "error");
                // no reset: the user keeps what they typed and can retry
            },
        });
    }

    const content = {
        success: {
            icon: <MarkEmailReadOutlinedIcon sx={{fontSize: "2.5rem"}}/>,
            color: "secondary" as const,
            title: "Message sent",
            text: (
                <>
                    Thanks for getting in touch! We'll get back to you at{" "}
                    <Box component="span" color="secondary.main" fontWeight={600}>
                        {sentTo}
                    </Box>{" "}
                    as soon as possible.
                </>
            ),
            button: "Done",
        },
        error: {
            icon: <ErrorOutlineOutlinedIcon sx={{fontSize: "2.5rem"}}/>,
            color: "error" as const,
            title: "Message not sent",
            text: "Something went wrong. Please try again later or contact us directly.",
            button: "Close",
        },
        rateLimited: {
            icon: <HourglassTopOutlinedIcon sx={{fontSize: "2.5rem"}}/>,
            color: "warning" as const,
            title: "Too many requests",
            text: "You've sent several messages in a short time. Please try again later or contact us directly.",
            button: "Close",
        },
    }[dialogKind];

    return (
        <>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleSendMessage)} noValidate>
                    <ContactFormFields isSubmitting={isSending}/>
                </form>
            </FormProvider>

            <Dialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                maxWidth="xs"
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 3,
                            border: "2px solid",
                            borderColor: "divider",
                            backgroundColor: "background.default",
                        },
                    },
                }}
            >
                <DialogTitle sx={{pt: 4}}>
                    <Stack alignItems="center" spacing={2}>
                        <Box
                            sx={{
                                display: "flex",
                                p: 2,
                                borderRadius: "50%",
                                color: `${content.color}.main`,
                                bgcolor: (theme) => `${theme.palette[content.color].main}1A`,
                                border: "1px solid",
                                borderColor: `${content.color}.dark`,
                            }}
                        >
                            {content.icon}
                        </Box>
                        <Typography variant="h5" fontWeight={700} component="span">
                            {content.title}
                        </Typography>
                    </Stack>
                </DialogTitle>

                <DialogContent>
                    <Typography color="text.secondary" textAlign="center">
                        {content.text}
                    </Typography>
                </DialogContent>

                <DialogActions sx={{justifyContent: "center", pb: 3}}>
                    <Button
                        variant="outlined"
                        color={content.color}
                        onClick={() => setDialogOpen(false)}
                        sx={{px: 4, borderRadius: 2, fontWeight: 600}}
                    >
                        {content.button}
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}