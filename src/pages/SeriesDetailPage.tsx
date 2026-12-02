import {MediaDetailLayout} from "../components/media/MediaDetailLayout.tsx";
import {useParams} from "react-router";
import {useGetSeries} from "../hooks/UseTMDBs.ts";
import NotFoundPage from "./NotFoundPage.tsx";
import {QueryBoundary} from "../components/QueryBoundary.tsx";
import {MediaDetailSkeleton} from "../components/MediaDetailSkeleton.tsx";

export function SeriesDetailPage() {
    const {mediaId} = useParams();
    const id = Number(mediaId);

    // junk ids like /movie/abc or /movie/-5
    if (!Number.isSafeInteger(id) || id <= 0) return <NotFoundPage/>;

    return (
        <QueryBoundary skeleton={<MediaDetailSkeleton/>} resetKeys={[id]}>
            <SeriesDetailContent seriesId={id}/>
        </QueryBoundary>
    );
}

function SeriesDetailContent({seriesId}: {seriesId: number}) {
    const {series} = useGetSeries(seriesId);
    return <MediaDetailLayout media={series} isMovie={false}/>;
}