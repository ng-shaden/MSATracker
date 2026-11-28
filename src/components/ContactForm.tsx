import {type ContactFormValues, ContactSchema} from "../validation/contactSchema.ts";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {ContactFormFields} from "./ContactFormFields.tsx";
import {useSendContactMessage} from "../hooks/UseSendContactMessage.ts";
import {Typography} from "@mui/material";

export function ContactForm() {
    const {sendContactMessage, isSending, isSuccess, error} = useSendContactMessage();

    const methods = useForm<ContactFormValues>({
        resolver: zodResolver(ContactSchema),
        defaultValues: {
            name: "",
            email: "",
            subject: "",
            message: "",
            website: "",
        },
    })

    const {handleSubmit, reset} = methods //might need to also use "reset" to reset form after submitting

    function handleSendMessage(contact: ContactFormValues) {
        sendContactMessage(contact, {onSuccess: () => reset()})
    }

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(handleSendMessage)} noValidate>
                <ContactFormFields isSubmitting={isSending}/>
                {isSuccess && <Typography color="success.main">Message sent!</Typography>}
                {error && <Typography color="error">Something went wrong. Please try again.</Typography>}
            </form>
        </FormProvider>
    )
}