import { notFound, permanentRedirect } from 'next/navigation';
import { getSEOMetadata } from '@/lib/seo';
import { resolveServiceListCategory } from '@/lib/serviceListResolution';
import { CategoryOrListingPage } from '@/components/appliances/CategoryOrListingPage';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const resolution = await resolveServiceListCategory(slug);

    if (resolution.action === 'not_found' && resolution.authoritative) {
        return {
            title: 'Category Not Found',
            robots: { index: false, follow: false },
        };
    }

    if (resolution.action === 'redirect' && resolution.destination) {
        return await getSEOMetadata(resolution.destination);
    }

    return await getSEOMetadata(`/${slug}`);
}

export default async function ServiceListCategoryPage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const resolution = await resolveServiceListCategory(slug);

    if (resolution.action === 'redirect' && resolution.destination) {
        permanentRedirect(resolution.destination);
    }

    if (resolution.action === 'not_found' && resolution.authoritative) {
        notFound();
    }

    // Transient upstream failure safeguard: render category view without misclassifying as 404
    return <CategoryOrListingPage slug={slug} />;
}
