import { notFound } from 'next/navigation';
import ServiceCenterDetailPageClient from './page-client';
import { getSEOMetadata } from '@/lib/seo';
import { checkServiceCenterAvailability } from '@/lib/serviceListResolution';

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || '';
    const availability = await checkServiceCenterAvailability(slug);

    if (!availability.exists && availability.authoritative) {
        return {
            title: 'Service Center Not Found',
            robots: { index: false, follow: false },
        };
    }

    const path = `/service-list/${slug}`;
    return await getSEOMetadata(path);
}

export default async function ServiceCenterDetailPage({ params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || '';
    const availability = await checkServiceCenterAvailability(slug);

    if (!availability.exists && availability.authoritative) {
        notFound();
    }

    return <ServiceCenterDetailPageClient params={resolvedParams} />;
}
