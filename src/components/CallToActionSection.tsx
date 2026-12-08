import {Box, Button, Link as MuiLink, Stack, Typography} from "@mui/material";
import ArrowRightAltOutlinedIcon from "@mui/icons-material/ArrowRightAltOutlined";
import {Link as RouterLink} from "react-router"

export function CallToActionSection(){
    return (
        <Stack direction={{xs: "column", md: "row"}} justifyContent={"space-between"} px={18} alignItems={"center"}
               bgcolor={"background.paper"}>
            <Box py={10}>
                <Typography variant="h3" fontWeight={600} maxWidth={600}>
                    Ready to organize your {" "}
                    <Box component="span" color="secondary.main">
                        media?
                    </Box>
                </Typography>
                <Typography color="text.secondary" mt={2} alignItems={"center"}>
                    Start building your personal watchlist with
                    {" "}
                    <Box component="span" whiteSpace="nowrap">
                        msa
                        <Box component={"span"} color={"secondary.main"}>
                            tracker
                        </Box>
                    </Box>
                    .
                </Typography>
            </Box>

            <Stack alignItems={"center"} spacing={2} pb={{xs: 10, md: 0}}>
                <Button component={RouterLink} to="/signup" variant={"contained"} color="secondary"
                        endIcon={<ArrowRightAltOutlinedIcon/>} sx={{borderRadius: 2, whiteSpace: "nowrap",}}>
                    Create your account
                </Button>
                <Typography variant={"body2"} color={"textSecondary"}>
                    Have an account? {" "}
                    <MuiLink
                        component={RouterLink}
                        to={"/home"}
                        underline="hover"
                        color="secondary"
                    >
                        Log in
                    </MuiLink>
                </Typography>
            </Stack>
        </Stack>
    )
}