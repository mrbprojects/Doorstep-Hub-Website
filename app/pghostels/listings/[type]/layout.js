import { getSEOMetadata } from '@/lib/seo';
import { VERTICAL_SEO_DEFAULTS, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const type = resolvedParams?.type || 'all';
    const readable = type === 'all' ? 'All PG & Hostel Listings' : slugToReadableTitle(type);
    return await getSEOMetadata(
        `/pghostels/listings/${type}`,
        VERTICAL_SEO_DEFAULTS.pghostels.listing(readable, type)
    );
}

export default function PGListingsLayout({ children }) {
    return children;
}
