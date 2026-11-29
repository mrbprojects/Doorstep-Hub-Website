import { notFound } from 'next/navigation';
import ServicePageClient from './page-client';
import { getSEOMetadata } from '@/lib/seo';
import { checkBrandCityAvailability } from '@/lib/seo/brandCityAvailability';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, categorySlug, brandSlug } = resolvedParams || {};
    const availability = await checkBrandCityAvailability({ citySlug, categorySlug, brandSlug });
    if (!availability.valid) {
        return {
            title: 'Service Not Found | Doorstep Hub',
            robots: { index: false, follow: false },
        };
    }
    const path = `/appliances/repair-service/${citySlug}/${categorySlug}/${brandSlug}`;
    const metadata = await getSEOMetadata(path);
    if (!availability.indexable) {
        return {
            ...metadata,
            robots: { index: false, follow: true },
        };
    }
    return metadata;
}

export default async function ServicePage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, categorySlug, brandSlug } = resolvedParams || {};
    const availability = await checkBrandCityAvailability({ citySlug, categorySlug, brandSlug });
    if (!availability.valid) {
        notFound();
    }
    return <ServicePageClient />;
}
