import {z} from "zod";
import {NAME_MAX_LENGTH, USERNAME_MIN_LENGTH} from "../utils/utils.ts";

const RESERVED_EXACT = new Set([
    "admin", "administrator", "root", "support", "api", "login",
    "signup", "settings", "me", "null", "undefined",
]);

const RESERVED_CONTAINS = ["msatracker", "administrator"];

const normalize = (v: string) =>
    v.toLowerCase().replace(/[._-]/g, "").replace(/\d+$/, "");

export const signUpSchema = z.object({
    userName: z.string().trim().min(USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters.`).max(NAME_MAX_LENGTH, `Username must be ${NAME_MAX_LENGTH} characters or fewer.`).regex(/^[a-zA-Z0-9_.-]+$/, "Username can only contain letters, numbers, underscores, dots and hyphens."),
    firstName: z.string().trim().max(NAME_MAX_LENGTH, `First name must be ${NAME_MAX_LENGTH} characters or fewer.`).optional(),
    lastName: z.string().trim().max(NAME_MAX_LENGTH, `Last name must be ${NAME_MAX_LENGTH} characters or fewer.`).optional(),
    email: z.email("Enter a valid email."),
    password: z.string().min(8, "At least 8 characters."),
    confirmPassword: z.string(),
})
    .refine((d) => {
        const n = normalize(d.userName);
        return !RESERVED_EXACT.has(n) && !RESERVED_CONTAINS.some((w) => n.includes(w));
    }, {
        path: ["userName"],
        message: "This username is already taken.",
    })
    .refine((d) => d.password === d.confirmPassword, {
        path: ["confirmPassword"],
        message: "Passwords do not match.",
    });

export type SignUpFormValues = z.infer<typeof signUpSchema>;