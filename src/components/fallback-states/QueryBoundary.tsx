import {QueryErrorResetBoundary} from "@tanstack/react-query";
import {ErrorBoundary} from "react-error-boundary";
import {Suspense, type ReactNode} from "react";
import NotFoundPage from "../../pages/public/NotFoundPage.tsx";
import {NotFoundError} from "../../errors/NotFoundError.ts";
import {ErrorFallback} from "./ErrorFallback.tsx";

interface QueryBoundaryProps {
    children: ReactNode;
    skeleton: ReactNode;
    resetKeys?: unknown[];
}

export function QueryBoundary({children, skeleton, resetKeys}: QueryBoundaryProps) {
    return (
        <QueryErrorResetBoundary>
            {({reset}) => (
                <ErrorBoundary
                    onReset={reset}
                    resetKeys={resetKeys}
                    fallbackRender={({error, resetErrorBoundary}) =>
                        error instanceof NotFoundError ? <NotFoundPage/> : <ErrorFallback onRetry={resetErrorBoundary}/>
                    }
                >
                    <Suspense fallback={skeleton}>{children}</Suspense>
                </ErrorBoundary>
            )}
        </QueryErrorResetBoundary>
    );
}