import { getSEOMetadata } from '@/lib/seo';
import { VERTICAL_SEO_DEFAULTS, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const readable = slugToReadableTitle(slug) || 'Religious Rituals';
    return await getSEOMetadata(
        `/religious-services/category/${slug}`,
        VERTICAL_SEO_DEFAULTS['religious-services'].category(readable, slug)
    );
}

export default function ReligiousCategorySlugLayout({ children }) {
    return children;
}
