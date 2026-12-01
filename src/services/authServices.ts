import {supabase} from "../lib/supabaseClient.ts";
import type {SignUpFormValues} from "../validation/signupSchema.ts";
import type {LoginFormValues} from "../validation/loginSchema.ts";

export async function logInWithEmail(loginValues: LoginFormValues) {
    const {data, error} = await supabase.auth.signInWithPassword({
        email: loginValues.email,
        password: loginValues.password,
    });

    if (error) throw error;

    return {data};
}

export async function signUpNewUser(signUpValues: SignUpFormValues) {
    const {data, error} = await supabase.auth.signUp({
        email: signUpValues.email,
        password: signUpValues.password,
        options: {
            emailRedirectTo: `${window.location.origin}/home`,
            data: {
                username: signUpValues.userName,
                email: signUpValues.email,
                first_name: signUpValues.firstName,
                last_name: signUpValues.lastName,
            }
        },
    })

    if (error) throw error;

    return {data};
}

export async function logOut() {
    const {error} = await supabase.auth.signOut({scope: "local"});
    if (error) throw error;
}

export async function resetPassword(email: string) {
    const {data, error} = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
    return {data};
}

export async function updatePassword(newPassword: string) {
    const {data, error} = await supabase.auth.updateUser({
        password: newPassword,
    });
    if (error) throw error;
    return {data};
}