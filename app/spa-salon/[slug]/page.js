import SpaSalonSlugPageClient from './page-client';
import SpaSalonPage from '../page';
import { getSEOMetadata } from '@/lib/seo';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const path = `/spa-salon/${slug}`;
    return await getSEOMetadata(path);
}

export default async function SpaSalonSlugPage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const matchedCity = slugToCityName(slug);
    if (matchedCity) {
        return <SpaSalonPage initialCity={matchedCity} />;
    }
    return <SpaSalonSlugPageClient />;
}
