import { getSEOMetadata } from '@/lib/seo';
import { VERTICAL_SEO_DEFAULTS, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const readable = slugToReadableTitle(slug) || 'Spa & Salon Services';
    return await getSEOMetadata(
        `/spa-salon/subcategory/${slug}`,
        VERTICAL_SEO_DEFAULTS['spa-salon'].subcategory(readable, slug)
    );
}

export default function SpaSubcategoryLayout({ children }) {
    return children;
}
