import {Link, Outlet, useNavigate} from "react-router";
import {Box, Button, Stack, Typography} from "@mui/material";
import {Footer} from "../components/Footer.tsx";

export default function PublicLayout() {
    const navigate = useNavigate();
    const handleLogoClick = () => {
        navigate("/")
    }
    // TODO look for a fix when clicking top bar icon on public pages from reset password and then clicking login button/get started the user gets redirected to resetpassword instead

    return (
        <Box position={"relative"}>
            <Box position="absolute" top={20} left={0} right={0} zIndex={10} sx={{px: {xs: 2.5, sm: 6}}}>
                <Stack direction={"row"} justifyContent={"space-between"} alignItems={"center"}>
                    <Stack direction={"row"} alignItems={"center"} spacing={1} onClick={handleLogoClick}
                           sx={{cursor: "pointer"}}>
                        <Box
                            component="img"
                            src="/Logo.png"
                            alt="msatracker logo"
                            width={50}
                        />
                        <Typography fontSize={{xs: "1.2rem", sm: "1.5rem"}} noWrap fontWeight={600}>
                            msa
                            <Box component={"span"} color={"secondary.main"}>
                                tracker
                            </Box>
                        </Typography>
                    </Stack>

                    <Button
                        component={Link}
                        to="/home"
                        variant="outlined"
                        color={"secondary"}
                        sx={{borderRadius: 3, borderWidth: 2}}
                    >
                        Login
                    </Button>
                </Stack>
            </Box>
            <Outlet/>
            <Footer brandName={"msatracker"}/>
        </Box>
    );
}