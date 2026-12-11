    import {useParams} from "react-router";
import {useGetMovie} from "../../hooks/UseTMDBs.ts";
import {MediaDetailLayout} from "../../components/media/MediaDetailLayout.tsx";
import {QueryBoundary} from "../../components/fallback-states/QueryBoundary.tsx";
import NotFoundPage from "../public/NotFoundPage.tsx";
import {MediaDetailPageSkeleton} from "../../components/fallback-states/MediaDetailPageSkeleton.tsx";

export function MovieDetailPage() {
    const {mediaId} = useParams();
    const id = Number(mediaId);

    // junk ids like /movie/abc or /movie/-5
    if (!Number.isSafeInteger(id) || id <= 0) return <NotFoundPage/>;

    return (
        <QueryBoundary skeleton={<MediaDetailPageSkeleton/>} resetKeys={[id]}>
            <MovieDetailPageContent movieId={id}/>
        </QueryBoundary>
    );
}

function MovieDetailPageContent({movieId}: {movieId: number}) {
    const {movie} = useGetMovie(movieId);
    return <MediaDetailLayout media={movie} isMovie/>;
}