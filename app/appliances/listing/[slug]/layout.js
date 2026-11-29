import { getSEOMetadata } from '@/lib/seo';
import { getCategorySeoOverride, slugToReadableTitle } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const seoOverride = getCategorySeoOverride(slug);
    const readable = slugToReadableTitle(slug) || 'Appliance Repair';
    return await getSEOMetadata(
        `/appliances/listing/${slug}`,
        seoOverride || {
            title: `${readable} Services at Home | Doorstep Hub`,
            description: `Book verified ${readable} technicians at your doorstep with transparent pricing and warranty on Doorstep Hub.`,
            keywords: [slug, readable, 'appliance repair', 'doorstep service'],
        }
    );
}

export default function AppliancesListingLayout({ children }) {
    return children;
}
