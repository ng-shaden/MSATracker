import {z} from "zod";

const oneLine = (max: number) =>
    z.string().trim().max(max).transform((s) => s.replace(/[\r\n]+/g, " "));

export const ContactSchema = z.object({
    name: oneLine(100).pipe(z.string().min(1, "Name is required.")),
    email: z.string().trim().max(254).pipe(z.email("Enter a valid email.")),
    subject: oneLine(150).pipe(z.string().min(1, "Subject is required.")),
    message: z.string().trim().min(1, "Message is required.").max(5000),
    website: z.string().optional()
});

export type ContactFormValues = z.infer<typeof ContactSchema>;