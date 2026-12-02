import {useMutation} from "@tanstack/react-query";
import {logInWithEmail, logOut, resetPassword, signUpNewUser, updatePassword} from "../services/authServices.ts";
import {isUsernameTaken} from "../services/userServices.ts";
import type {SignUpFormValues} from "../validation/signupSchema.ts";
import type {LoginFormValues} from "../validation/loginSchema.ts";
import {UsernameTakenError} from "../errors/UsernameTakenError.ts";

export function useLogIn() {
    const {mutate, isPending: isLoggingIn, error} = useMutation({
        mutationFn: (loginValues: LoginFormValues) => logInWithEmail(loginValues),
    });

    return {
        login: mutate,
        isLoggingIn,
        error,
    };
}

export function useSignUp() {
    const {mutate, isPending: isSigningUp, error} = useMutation({
        mutationFn: async (signUpValues: SignUpFormValues) => {
            if (await isUsernameTaken(signUpValues.userName)) throw new UsernameTakenError();
            return signUpNewUser(signUpValues);
        },
    });

    return {
        signUp: mutate,
        isSigningUp,
        error,
    };
}

export function useLogOut() {
    const {mutateAsync, isPending: isLoggingOut, error,} = useMutation({
        mutationFn: logOut,
    });

    return {
        logout: mutateAsync,
        isLoggingOut,
        error,
    };
}

export function useResetPassword() {
    const {mutate, isPending: isResettingPassword, error} = useMutation({
        mutationFn: resetPassword,
    });

    return {
        resetPassword: mutate,
        isResettingPassword,
        error,
    };
}

export function useUpdatePassword() {
    const {mutateAsync, isPending: isUpdatingPassword, error} = useMutation({
        mutationFn: (newPassword: string) => updatePassword(newPassword),
    });

    return {
        updatePassword: mutateAsync,
        isUpdatingPassword,
        error,
    };
}