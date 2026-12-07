import {type ChangeEvent, startTransition, useEffect, useTransition} from "react";
import {useSearchParams} from "react-router";
import {MAX_UI_PAGE} from "../components/layoutConstants.ts";

function setPageParam(prev: URLSearchParams, value: number) {
    const next = new URLSearchParams(prev);

    // page 1 is the default, so drop the param
    if (value === 1) next.delete("page");
    else next.set("page", String(value));

    return next;
}

export function useUrlPagination() {
    const [searchParams, setSearchParams] = useSearchParams();

    // Number(...) || 1 handles ?page=abc, and Math.max(1, ...) handles negatives.
    // outer min(500, ...) so ?page=9999 = ?page=20
    const rawPage = Math.floor(Number(searchParams.get("page"))) || 1;
    const page = Math.min(MAX_UI_PAGE, Math.max(1, rawPage));

    const [isPending, startTransition] = useTransition(); //keeps the previous results visible while the next page loads, instead of replacing them with skeletons.

    const handlePageChange = (_: ChangeEvent<unknown>, value: number) => {
        startTransition(() => {
            setSearchParams((prev) => setPageParam(prev, value));
        });

        window.scrollTo({top: 0, behavior: "smooth"});
    };

    return {
        rawPage,
        page,
        isPending,
        handlePageChange
    };
}

/*
 * Rewrites the URL when the page is beyond the last real page.
 * Call only after the data is loaded, because totalPages comes from the response.
 */
export function useClampPage(rawPage: number, page: number, totalPages: number) {
    const [, setSearchParams] = useSearchParams();

    useEffect(() => {
        const target = Math.min(page, totalPages);
        if (rawPage === target) return;

        startTransition(() => {
            setSearchParams((prev) => setPageParam(prev, target), {replace: true});
        });
    }, [rawPage, page, totalPages, setSearchParams]);
}