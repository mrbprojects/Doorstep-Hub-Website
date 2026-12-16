import ReligiousRootSlugPageClient from './page-client';
import ReligiousServicesPage from '../page';
import { getSEOMetadata, slugToTitle } from '@/lib/seo';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const path = `/religious-services/${slug}`;
    return await getSEOMetadata(path);
}

export default async function ReligiousRootSlugPage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const matchedCity = slugToCityName(slug);
    if (matchedCity) {
        return <ReligiousServicesPage initialCity={matchedCity} />;
    }
    const readableTitle = slugToTitle(slug) || 'Religious & Pandit Services';

    return (
        <>
            <section className="sr-only" aria-label={readableTitle}>
                <h1>{readableTitle} — Verified Pandit &amp; Pooja Services | Doorstep Hub</h1>
                <p>Book authentic {readableTitle} with verified Vedic Pandits, samagri options, transparent dakshina, and doorstep rituals across India on Doorstep Hub.</p>
            </section>
            <ReligiousRootSlugPageClient />
        </>
    );
}
