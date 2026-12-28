import './App.css'
import {QueryClientProvider} from "@tanstack/react-query";
import {BrowserRouter, Route, Routes} from "react-router";
import {CssBaseline, ThemeProvider} from "@mui/material";
import theme from "./theme/theme.ts";
import {HomePage} from "./pages/protected/HomePage.tsx";
import {SearchPage} from "./pages/protected/SearchPage.tsx";
import {MovieDetailPage} from "./pages/protected/MovieDetailPage.tsx";
import {SeriesDetailPage} from "./pages/protected/SeriesDetailPage.tsx";
import {LoginPage} from "./pages/public/LoginPage.tsx";
import {SignUpPage} from "./pages/public/SignUpPage.tsx";
import {AuthContextProvider} from "./context/AuthContextProvider.tsx";
import PublicLayout from "./layouts/PublicLayout.tsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.tsx";
import AppLayout from "./layouts/AppLayout.tsx";
import {ProfilePage} from "./pages/protected/ProfilePage.tsx";
import {CompletedPage} from "./pages/protected/CompletedPage.tsx";
import {WatchlistPage} from "./pages/protected/WatchlistPage.tsx";
import {WatchingPage} from "./pages/protected/WatchingPage.tsx";
import {AboutPage} from "./pages/public/AboutPage.tsx";
import {ContactPage} from "./pages/public/ContactPage.tsx";
import {CookiePolicyPage} from "./pages/public/CookiePolicyPage.tsx";
import {PrivacyPolicyPage} from "./pages/public/PrivacyPolicyPage.tsx";
import {TermsAndConditionsPage} from "./pages/public/TermsAndConditionsPage.tsx";
import NotFoundPage from "./pages/public/NotFoundPage.tsx";
import {ForgotPasswordPage} from "./pages/public/ForgotPasswordPage.tsx";
import {ResetPasswordPage} from "./pages/protected/ResetPasswordPage.tsx";
import {ScrollToTopLayout} from "./layouts/ScrollToTopLayout.tsx";
import {FrontPage} from "./pages/public/FrontPage.tsx";
import PublicRoute from "./components/auth/PublicRoute.tsx";
import {queryClient} from "./lib/queryClient.ts";
import {FavoritesPage} from "./pages/protected/FavoritesPage.tsx";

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
                        <Route path="/favorites" element={<FavoritesPage/>}/>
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
