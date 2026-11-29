import { getSEOMetadata } from '@/lib/seo';
import { VERTICAL_SEO_DEFAULTS, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const categoryId = resolvedParams?.categoryId || '';
    const readable = slugToReadableTitle(categoryId) || 'Home Services';
    return await getSEOMetadata(
        `/services/category/${categoryId}`,
        VERTICAL_SEO_DEFAULTS.services.category(readable, categoryId)
    );
}

export default function ServicesCategoryIdLayout({ children }) {
    return children;
}
