import {useState} from "react";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {
    Alert,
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

export function ContactForm() {
    // TODO
    const {sendContactMessage, isSending, error} = useSendContactMessage();
    const [sentTo, setSentTo] = useState<string | null>(null);
    const [dialogOpen, setDialogOpen] = useState(false);

    const methods = useForm<ContactFormValues>({
        resolver: zodResolver(ContactSchema),
        defaultValues: {name: "", email: "", subject: "", message: "", website: ""},
    });

    const {handleSubmit, reset} = methods;
    const isRateLimited = error instanceof FunctionsHttpError && error.context.status === 429;

    function handleSendMessage(contact: ContactFormValues) {
        // sendContactMessage(contact, {
        //     onSuccess: () => {
                setSentTo(contact.email);
                setDialogOpen(true);
                reset();
            // },
        // });
    }

    return (
        <>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleSendMessage)} noValidate>
                    <ContactFormFields isSubmitting={isSending}/>
                    {error && (
                        <Alert severity={isRateLimited ? "warning" : "error"} sx={{mt: 2}}>
                            {isRateLimited
                                ? "Too many requests. Please try again later."
                                : "Something went wrong. Please try again or contact us."}
                        </Alert>
                    )}
                </form>
            </FormProvider>

            <Dialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: {sx: {borderRadius: 3, border: "2px solid", borderColor: "divider", backgroundColor: "background.default"}},
                }}
            >
                <DialogTitle sx={{textAlign: "center", pt: 4}}>
                    <Stack alignItems="center" spacing={2}>
                        <Box
                            sx={{
                                display: "flex",
                                p: 2,
                                borderRadius: "50%",
                                color: "secondary.main",
                                bgcolor: (theme) => `${theme.palette.secondary.main}1A`,
                                border: "1px solid",
                                borderColor: "secondary.dark",
                            }}
                        >
                            <MarkEmailReadOutlinedIcon sx={{fontSize: "2.5rem"}}/>
                        </Box>
                        <Typography variant="h5" fontWeight={700} component="span">
                            Message sent
                        </Typography>
                    </Stack>
                </DialogTitle>

                <DialogContent>
                    <Typography color="text.secondary" textAlign="center">
                        Thanks for reaching out. We'll get back to you at{" "}
                        <Box component="span" color="text.primary" fontWeight={600}>
                            {sentTo}
                        </Box>{" "}
                        as soon as we can.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{justifyContent: "center", pb: 3}}>
                    <Button
                        variant="outlined"
                        color="secondary"
                        onClick={() => setDialogOpen(false)}
                        sx={{px: 4, borderRadius: 2, fontWeight: 600}}
                    >
                        Done
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}