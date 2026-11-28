import {supabase} from "../lib/supabaseClient.ts";
import type {ContactFormValues} from "../validation/contactSchema.ts";

export async function sendContactMessage(contact: ContactFormValues) {
    const {data, error} = await supabase.functions.invoke("send-contact-email", {
        body: {
            name: contact.name,
            email: contact.email,
            subject: contact.subject,
            message: contact.message,
            website: contact.website,
        },
    });

    if (error) throw error;

    return data;
}