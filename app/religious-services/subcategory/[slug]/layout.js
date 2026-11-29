import { getSEOMetadata } from '@/lib/seo';
import { VERTICAL_SEO_DEFAULTS, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const readable = slugToReadableTitle(slug) || 'Pooja Services';
    return await getSEOMetadata(
        `/religious-services/subcategory/${slug}`,
        VERTICAL_SEO_DEFAULTS['religious-services'].subcategory(readable, slug)
    );
}

export default function ReligiousSubcategoryLayout({ children }) {
    return children;
}
