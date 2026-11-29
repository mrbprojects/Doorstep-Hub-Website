import { getSEOMetadata } from '@/lib/seo';
import { VERTICAL_SEO_DEFAULTS, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const readable = slugToReadableTitle(slug) || 'PG & Hostels';
    return await getSEOMetadata(
        `/pghostels/subcategory/${slug}`,
        VERTICAL_SEO_DEFAULTS.pghostels.subcategory(readable, slug)
    );
}

export default function PGSubcategoryLayout({ children }) {
    return children;
}
