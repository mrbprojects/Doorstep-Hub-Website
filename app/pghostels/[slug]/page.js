import PGHostelSlugPageClient from './page-client';
import PGHostelsPage from '../page';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { getSEOMetadata, slugToTitle } from '@/lib/seo';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const path = `/pghostels/${slug}`;
    return await getSEOMetadata(path);
}

export default async function PGHostelSlugPage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const matchedCity = slugToCityName(slug);
    if (matchedCity) {
        return <PGHostelsPage initialCity={matchedCity} />;
    }
    const readable = slugToTitle(slug) || 'PG & Hostel';
    return (
        <>
            <PGHostelSlugPageClient params={resolvedParams} />
            <SsrServiceOverview
                title={`${readable} — PG & Hostel`}
                serviceType="PG & Hostel Accommodation"
                cityName="Your City"
                headingTag="h1"
            />
        </>
    );
}
