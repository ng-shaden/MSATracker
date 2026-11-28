import {Button, Link as MuiLink, Stack, TextField, Typography} from "@mui/material";
import {Link as RouterLink} from "react-router"
import {useFormContext} from "react-hook-form";
import type {ContactFormValues} from "../validation/contactSchema.ts";

interface ContactFormFieldsProps {
    isSubmitting: boolean
}

export function ContactFormFields({isSubmitting}: ContactFormFieldsProps) {
    const {register, formState: {errors}} = useFormContext<ContactFormValues>()

    return (
        <Stack spacing={5} width={{md: "70%", lg: "50%"}}>
            <Stack direction={{xs: "column", md: "row"}} spacing={5} width={"100%"}>
                <TextField
                    required
                    label="Name"
                    placeholder=""
                    variant="outlined"
                    fullWidth
                    error={!!errors.name}
                    helperText={errors.name?.message}
                    {...register("name")}
                    autoComplete="name"
                />

                <TextField
                    required
                    label="Email"
                    variant="outlined"
                    fullWidth
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    {...register("email")}
                    autoComplete="email"
                />
            </Stack>

            <TextField
                required
                label="Subject"
                variant="outlined"
                error={!!errors.subject}
                helperText={errors.subject?.message}
                {...register("subject")}
            />

            <TextField
                required
                label="Your Message"
                variant="outlined"
                error={!!errors.message}
                helperText={errors.message?.message}
                {...register("message")}
                multiline
                rows={10}
            />

            {/* honeypot */}
            <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{position: "absolute", left: "-9999px"}}
                {...register("website")}
            />

            <Typography variant="body2" color="text.secondary">
                Your details are used only to respond to your enquiry. See our{" "}
                <MuiLink component={RouterLink} to="/privacy-policy" color="secondary" underline="hover">
                    Privacy Policy
                </MuiLink>.
            </Typography>
            <Button
                type="submit"
                size={"large"}
                variant="contained"
                color="secondary"
                fullWidth
                disabled={isSubmitting}
                sx={{
                    display: "flex",
                    width: {sm: 200},
                    borderRadius: 2,
                    alignSelf: "end"
                }}
            >
                Send Message
            </Button>
        </Stack>
    )
}