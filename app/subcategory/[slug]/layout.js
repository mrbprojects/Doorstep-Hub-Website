import { getSEOMetadata } from '@/lib/seo';
import { getCategorySeoOverride, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const seoOverride = getCategorySeoOverride(slug);
    const readable = slugToReadableTitle(slug) || 'Service';
    return await getSEOMetadata(
        `/subcategory/${slug}`,
        seoOverride || {
            title: `${readable} Services at Home | Doorstep Hub`,
            description: `Book verified ${readable} professionals at your doorstep with transparent pricing and warranty on Doorstep Hub.`,
            keywords: [slug, readable, 'doorstep service'],
        }
    );
}

export default function RootSubcategoryLayout({ children }) {
    return children;
}
