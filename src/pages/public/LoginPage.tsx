import {useState} from "react";
import {useLocation, useNavigate} from "react-router";
import {useLogIn} from "../../hooks/UseAuth.ts";
import {AuthLayout} from "../../components/auth/AuthLayout.tsx";
import {AuthForm} from "../../components/auth/AuthForm.tsx";
import type {AuthError} from "@supabase/supabase-js";
import {NotificationPopUp} from "../../components/NotificationPopUp.tsx";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {type LoginFormValues, loginSchema} from "../../validation/loginSchema.ts";

export function LoginPage() {
    const {login, isLoggingIn} = useLogIn();
    const navigate = useNavigate();
    const location = useLocation();

    const [showSignupSuccess, setShowSignupSuccess] = useState(location.state?.signupSuccess === true);
    const [showForgotPasswordSuccess, setForgotPasswordSuccess] = useState(location.state?.forgotPasswordSuccess === true);
    const [showResetPasswordSuccess, setShowResetPasswordSuccess] = useState(location.state?.passwordResetSuccess === true);

    const methods = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {email: "", password: "",},
    })

    const {handleSubmit, setError} = methods

    async function onSubmit(loginValues: LoginFormValues) {
        login(
            {...loginValues},
            {
                onSuccess: () => navigate("/home", {replace: true}),
                onError: (e) => {
                    const isBanned = (e as AuthError).code === "user_banned";
                    setError("root", {
                        message: isBanned ? "This account has been deleted. Please contact support." : e.message,
                    });
                },
            },
        );
    }

    return (
        <AuthLayout>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <AuthForm
                        title="Login to"
                        subtitle="Welcome back! Sign in to continue."
                        submitLabel="Login"
                        loadingLabel="Logging in..."
                        isLoading={isLoggingIn}
                        footerText="Don't have an account?"
                        footerLinkText="Sign up"
                        footerLinkTo="/signup"
                    />
                </form>
            </FormProvider>

            <NotificationPopUp
                severity={"success"}
                open={showSignupSuccess}
                onClose={() => setShowSignupSuccess(false)}
                title={"Account created successfully!"}
                subtitle={"Check your inbox to confirm your email address."}
            />

            <NotificationPopUp
                severity={"success"}
                open={showForgotPasswordSuccess}
                onClose={() => setForgotPasswordSuccess(false)}
                title="Password reset email sent!"
                subtitle={"Check your inbox to reset your password."}
            />

            <NotificationPopUp
                severity={"success"}
                open={showResetPasswordSuccess}
                onClose={() => setShowResetPasswordSuccess(false)}
                title="Your password has been updated!"
                subtitle="Please log in with your new password."
            />
        </AuthLayout>
    );
}