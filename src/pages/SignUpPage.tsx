import {useNavigate} from "react-router";
import {useSignUp} from "../hooks/UseAuth.ts";
import {AuthLayout} from "../components/auth/AuthLayout.tsx";
import {AuthForm} from "../components/auth/AuthForm.tsx";
import {type SignUpFormValues, signUpSchema} from "../validation/signupSchema.ts";
import {FormProvider, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {UsernameTakenError} from "../errors/UsernameTakenError.ts";

export function SignUpPage() {
    const {signUp, isSigningUp, error} = useSignUp();
    const navigate = useNavigate();

    const methods = useForm<SignUpFormValues>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            userName: "",
            firstName: "",
            lastName: "",
            email: "",
            password: "",
            confirmPassword: ""
        },
    })

    const {handleSubmit, reset, setError} = methods

    async function onSubmit(signUpValues: SignUpFormValues) {
        signUp(
            {...signUpValues},
            {
                onSuccess: () => {
                    navigate("/login", {state: {signupSuccess: true}});
                    reset()
                },
                onError: (e) => {
                    if (e instanceof UsernameTakenError) {
                        setError("userName", {message: "This username is already taken.",});
                    } else {
                        setError("root", {message: "Something went wrong. Please try again.",});
                    }
                },

            }
        );
    }

    return (
        <AuthLayout my={{xs: 8, md: 0}}>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(onSubmit)} noValidate>
                    <AuthForm
                        title="Create your"
                        subtitle="Join msatracker and start building your library."
                        submitLabel="Sign up"
                        loadingLabel="Creating account..."
                        isLoading={isSigningUp}
                        error={error?.message}
                        footerText="Already have an account?"
                        footerLinkText="Log in"
                        footerLinkTo="/login"
                        showSignUpFields
                    />
                </form>
            </FormProvider>
        </AuthLayout>
    );
}