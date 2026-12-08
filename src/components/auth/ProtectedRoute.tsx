import {Navigate, Outlet, useLocation} from "react-router";
import {UserAuth} from "../../context/AuthContextProvider.tsx";
import {Box, CircularProgress} from "@mui/material";

export default function ProtectedRoute() {
    const {user, supabaseUser, loading, isPasswordRecovery, isLoggingOut} = UserAuth();
    const location = useLocation();

    console.log("guard", {loading, user: !!user, supabaseUser: !!supabaseUser, isLoggingOut, isPasswordRecovery});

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

    if (isPasswordRecovery) {
        return <Navigate to="/reset-password" replace/>;
    }

    if (isLoggingOut) {
        return <Navigate to="/" replace/>;
    }

    if (!supabaseUser || !user) {
        return (
            <Navigate to="/login" replace state={{from: location}}/>
        );
    }

    return <Outlet/>;
}
