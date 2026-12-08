import {Navigate, Outlet} from "react-router";
import {UserAuth} from "../../context/AuthContextProvider.tsx";
import {Box, CircularProgress} from "@mui/material";
import {useEffect} from "react";

// used to skip FrontPage when user is already logged in.
export default function PublicRoute() {
    const {user, supabaseUser, loading, isLoggingOut, setIsLoggingOut} = UserAuth();

    // after logout isLoggingOut is set to true, this resets it to false
    useEffect(() => {
        if (isLoggingOut && !loading && !supabaseUser && !user) {
            setIsLoggingOut(false);
        }
    }, [isLoggingOut, loading, supabaseUser, user, setIsLoggingOut]);

    if (loading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress/>
            </Box>
        );
    }

    if ((supabaseUser || user) && !isLoggingOut) {
        return <Navigate to="/home" replace/>;
    }

    return <Outlet/>;
}
