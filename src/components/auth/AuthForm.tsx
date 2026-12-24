import {
    Alert,
    Box,
    Button, Divider,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import {Link as RouterLink} from "react-router";
import {Link as MuiLink} from "@mui/material";
import {useFormContext} from "react-hook-form";
import type {SignUpFormValues} from "../../validation/signupSchema.ts";
import {NAME_MAX_LENGTH} from "../../utils/utils.ts";

interface AuthFormProps {
    title: string;
    subtitle: string;
    submitLabel: string;
    loadingLabel: string;
    isLoading: boolean;
    footerText: string;
    footerLinkText: string;
    footerLinkTo: string;
    showSignUpFields?: boolean;
}

export function AuthForm({
                             title,
                             subtitle,
                             submitLabel,
                             loadingLabel,
                             isLoading,
                             footerText,
                             footerLinkText,
                             footerLinkTo,
                             showSignUpFields = false,
                         }: AuthFormProps) {
    const {register, formState: {errors}} = useFormContext<SignUpFormValues>()

    // root errors (set with setError("root", ...)) win over the prop,
    // so SignUpPage and LoginPage both work

    return (
        <Stack spacing={4}>
            <Box>
                <Typography color={"textSecondary"} sx={{letterSpacing: '0.1em'}}>
                    {subtitle}
                </Typography>

                <Typography fontSize={{xs: "3rem", lg: "2.7rem", xl: "3rem"}} fontWeight={500}>
                    {title} msa
                    <Box component="span" color="secondary.main">
                        tracker
                    </Box>
                </Typography>
            </Box>

            {errors.root?.message && <Alert variant="outlined" severity="error">{errors.root?.message}</Alert>}

            <Stack spacing={2}>
                {showSignUpFields && (
                    <>
                        <TextField
                            required
                            fullWidth
                            label="Username"
                            disabled={isLoading}
                            error={!!errors.userName}
                            helperText={errors.userName?.message}
                            slotProps={{input: {inputProps: {maxLength: NAME_MAX_LENGTH}}}}
                            {...register("userName")}
                        />

                        <Stack direction={"row"} spacing={1}>
                            <TextField
                                fullWidth
                                label="First name"
                                autoComplete="given-name"
                                disabled={isLoading}
                                error={!!errors.firstName}
                                helperText={errors.firstName?.message}
                                slotProps={{input: {inputProps: {maxLength: NAME_MAX_LENGTH}}}}
                                {...register("firstName")}
                            />

                            <TextField
                                label="Last name"
                                fullWidth
                                autoComplete="family-name"
                                disabled={isLoading}
                                error={!!errors.lastName}
                                helperText={errors.lastName?.message}
                                slotProps={{input: {inputProps: {maxLength: NAME_MAX_LENGTH}}}}
                                {...register("lastName")}
                            />
                        </Stack>
                    </>
                )}

                <TextField
                    required
                    fullWidth
                    label="Email"
                    type="email"
                    autoComplete="email"
                    disabled={isLoading}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    {...register("email")}
                />

                <TextField
                    required
                    fullWidth
                    label="Password"
                    type="password"
                    autoComplete={showSignUpFields ? "new-password" : "current-password"}
                    disabled={isLoading}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    {...register("password")}
                />

                {showSignUpFields && (
                    <>
                        <TextField
                            required
                            fullWidth
                            label="Confirm password"
                            type="password"
                            autoComplete="new-password"
                            disabled={isLoading}
                            error={!!errors.confirmPassword}
                            helperText={errors.confirmPassword?.message}
                            {...register("confirmPassword")}
                        />

                        <Typography variant={"caption"} color={"textDisabled"} textAlign={"center"}>By clicking sign up,
                            you agree to our {" "}
                            <MuiLink
                                component={RouterLink}
                                to={"/terms-and-conditions"}
                                underline="hover"
                                color={"secondary"}
                            >
                                Terms & Conditions
                            </MuiLink>
                            .
                        </Typography>
                    </>
                )}

                <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={isLoading}
                    fullWidth
                >
                    {isLoading ? loadingLabel : submitLabel}
                </Button>

                {!showSignUpFields && (
                    <Typography variant={"caption"} color={"textDisabled"} textAlign={"end"}>
                        <MuiLink
                            component={RouterLink}
                            to={"/forgot-password"}
                            underline="hover"
                            color={"secondary"}
                        >
                            Forgot password?
                        </MuiLink>
                    </Typography>
                )}
            </Stack>

            <Divider/>

            <Typography variant="body2" textAlign="center" color={"textSecondary"} sx={{letterSpacing: '0.1em'}}>
                {footerText}{" "}
                <MuiLink
                    component={RouterLink}
                    to={footerLinkTo}
                    underline="hover"
                    color={"secondary"}
                >
                    {footerLinkText}
                </MuiLink>
            </Typography>
        </Stack>
    );
}