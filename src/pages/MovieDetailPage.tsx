import {useParams} from "react-router";
import {useGetMovie} from "../hooks/UseTMDBs.ts";
import {MediaDetailLayout} from "../components/media/MediaDetailLayout.tsx";
import {QueryBoundary} from "../components/QueryBoundary.tsx";
import NotFoundPage from "./NotFoundPage.tsx";
import {MediaDetailSkeleton} from "../components/MediaDetailSkeleton.tsx";

export function MovieDetailPage() {
    const {mediaId} = useParams();
    const id = Number(mediaId);

    // junk ids like /movie/abc or /movie/-5
    if (!Number.isSafeInteger(id) || id <= 0) return <NotFoundPage/>;

    return (
        <QueryBoundary skeleton={<MediaDetailSkeleton/>} resetKeys={[id]}>
            <MovieDetailContent movieId={id}/>
        </QueryBoundary>
    );
}

function MovieDetailContent({movieId}: {movieId: number}) {
    const {movie} = useGetMovie(movieId);
    return <MediaDetailLayout media={movie} isMovie/>;
}