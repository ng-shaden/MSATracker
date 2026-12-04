import {type ChangeEvent, useEffect, useTransition} from "react";
import {useSearchParams} from "react-router";
import {MAX_UI_PAGE} from "../components/layoutConstants.ts";

export function useUrlPagination(totalPages?: number) {
    const [searchParams, setSearchParams] = useSearchParams();

    // Number(...) || 1 handles ?page=abc, and Math.max(1, ...) handles negatives.
    // outer min(500, ...) so ?page=9999 = ?page=20
    const rawPage = Math.floor(Number(searchParams.get("page"))) || 1;
    const page = Math.min(MAX_UI_PAGE, Math.max(1, rawPage));

    const [isPending, startTransition] = useTransition(); //keeps the previous results visible while the next page loads, instead of replacing them with skeletons.

    // Rewrite the URL when the current page is out of range
    useEffect(() => {
        if (totalPages === undefined) return;
        const target = Math.min(page, totalPages);

        if (rawPage !== target) {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);

                //on first page delete page param
                if (target === 1) next.delete("page");
                else next.set("page", String(target));

                return next;
            }, {replace: true});
        }
    }, [rawPage, page, totalPages, setSearchParams]);

    const handlePageChange = (_: ChangeEvent<unknown>, value: number) => {
        startTransition(() => {
            setSearchParams((prev) => {
                const next = new URLSearchParams(prev);

                //on first page delete page param
                if (value === 1) next.delete("page");
                else next.set("page", String(value));

                return next;
            });
        });

        window.scrollTo({top: 0, behavior: "smooth"});
    };

    return {
        page,
        isPending,
        handlePageChange
    };
}