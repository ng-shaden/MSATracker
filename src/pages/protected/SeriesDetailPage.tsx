import {MediaDetailLayout} from "../../components/media/MediaDetailLayout.tsx";
import {useParams} from "react-router";
import {useGetSeries} from "../../hooks/UseTMDBs.ts";
import NotFoundPage from "../public/NotFoundPage.tsx";
import {QueryBoundary} from "../../components/fallback-states/QueryBoundary.tsx";
import {MediaDetailPageSkeleton} from "../../components/fallback-states/MediaDetailPageSkeleton.tsx";

export function SeriesDetailPage() {
    const {mediaId} = useParams();
    const id = Number(mediaId);

    // junk ids like /movie/abc or /movie/-5
    if (!Number.isSafeInteger(id) || id <= 0) return <NotFoundPage/>;

    return (
        <QueryBoundary skeleton={<MediaDetailPageSkeleton/>} resetKeys={[id]}>
            <SeriesDetailPageContent seriesId={id}/>
        </QueryBoundary>
    );
}

function SeriesDetailPageContent({seriesId}: {seriesId: number}) {
    const {series} = useGetSeries(seriesId);
    return <MediaDetailLayout media={series} isMovie={false}/>;
}