import './App.css'
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {BrowserRouter, Route, Routes} from "react-router";
import {CssBaseline, ThemeProvider} from "@mui/material";
import theme from "./theme/theme.ts";
import {HomePage} from "./pages/HomePage.tsx";
import {SearchPage} from "./pages/SearchPage.tsx";
import {MovieDetailPage} from "./pages/MovieDetailPage.tsx";
import {SeriesDetailPage} from "./pages/SeriesDetailPage.tsx";
import {LoginPage} from "./pages/LoginPage.tsx";
import {SignUpPage} from "./pages/SignUpPage.tsx";
import {AuthContextProvider} from "./context/AuthContextProvider.tsx";
import PublicLayout from "./layouts/PublicLayout.tsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.tsx";
import AppLayout from "./layouts/AppLayout.tsx";
import {ProfilePage} from "./pages/ProfilePage.tsx";
import {CompletedPage} from "./pages/CompletedPage.tsx";
import {WatchlistPage} from "./pages/WatchlistPage.tsx";
import {WatchingPage} from "./pages/WatchingPage.tsx";
import {AboutPage} from "./pages/AboutPage.tsx";
import {ContactPage} from "./pages/ContactPage.tsx";
import {CookiePolicyPage} from "./pages/CookiePolicyPage.tsx";
import {PrivacyPolicyPage} from "./pages/PrivacyPolicyPage.tsx";
import {TermsAndConditionsPage} from "./pages/TermsAndConditionsPage.tsx";
import NotFoundPage from "./pages/NotFoundPage.tsx";
import {ForgotPasswordPage} from "./pages/ForgotPasswordPage.tsx";
import {ResetPasswordPage} from "./pages/ResetPasswordPage.tsx";
import {ScrollToTopLayout} from "./layouts/ScrollToTopLayout.tsx";
import {FrontPage} from "./pages/FrontPage.tsx";
import PublicRoute from "./components/auth/PublicRoute.tsx";

const queryClient = new QueryClient()

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <BrowserRouter>
                <AuthContextProvider>
                    <ThemeProvider theme={theme}>
                        <CssBaseline enableColorScheme/>
                        <AppContent/>
                    </ThemeProvider>
                </AuthContextProvider>
            </BrowserRouter>
        </QueryClientProvider>
    )
}

function AppContent() {
    return (
        <Routes>
            <Route element={<ScrollToTopLayout/>}>
                {/* Landing page */}
                <Route element={<PublicRoute/>}>
                    <Route element={<PublicLayout/>}>
                        <Route path="/" element={<FrontPage/>}/>
                    </Route>
                </Route>

                {/* Public pages */}
                <Route element={<PublicLayout/>}>
                    <Route path="/login" element={<LoginPage/>}/>
                    <Route path="/signup" element={<SignUpPage/>}/>
                    <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
                    <Route path="/reset-password" element={<ResetPasswordPage/>}/>

                    <Route path="/about" element={<AboutPage/>}/>
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage/>}/>
                    <Route path="/cookie-policy" element={<CookiePolicyPage/>}/>
                    <Route path="/contact" element={<ContactPage/>}/>
                    <Route path="/terms-and-conditions" element={<TermsAndConditionsPage/>}/>
                    <Route path="*" element={<NotFoundPage/>}/>
                </Route>

                {/* Authenticated pages */}
                <Route element={<ProtectedRoute/>}>
                    <Route element={<AppLayout/>}>
                        <Route path="/completed" element={<CompletedPage/>}/>
                        <Route path="/watching" element={<WatchingPage/>}/>
                        <Route path="/watchlist" element={<WatchlistPage/>}/>
                        <Route path="/profile" element={<ProfilePage/>}/>
                        <Route path="/home" element={<HomePage/>}/>
                        <Route path="/series/:mediaId" element={<SeriesDetailPage/>}/>
                        <Route path="/movie/:mediaId" element={<MovieDetailPage/>}/>
                        <Route path="/search" element={<SearchPage/>}/>
                    </Route>
                </Route>

                {/*<Route path="/" element={<Navigate to="/home" replace/>}/>*/}
            </Route>
        </Routes>
    );
}

export default App
