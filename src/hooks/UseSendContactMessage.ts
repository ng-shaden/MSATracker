import {useMutation} from "@tanstack/react-query";
import {sendContactMessage} from "../services/contactServices.ts";
import type {ContactFormValues} from "../validation/contactSchema.ts";

export function useSendContactMessage() {
    const {mutate, isPending, isSuccess, error} = useMutation({
        mutationFn: (values: ContactFormValues) => sendContactMessage(values),
    });

    return {
        sendContactMessage: mutate,
        isSending: isPending,
        isSuccess,
        error,
    }
}