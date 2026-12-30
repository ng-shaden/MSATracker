import {useEffect} from "react";
import {Outlet, useLocation} from "react-router";
import {ScrollToTopButton} from "../components/ScrollToTopButton.tsx";

export function ScrollToTopLayout() {
    const {pathname} = useLocation();

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    return (
        <>
            <Outlet/>
            {/*TODO see if you can fix jumping on dev tools*/}
            <ScrollToTopButton/>
        </>
    );
}