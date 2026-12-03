import { notFound, permanentRedirect } from 'next/navigation';
import ServiceCenterDetailPageClient from './page-client';
import { getSEOMetadata, slugToTitle } from '@/lib/seo';
import { resolveServiceListSlug } from '@/lib/serviceListResolution';
import { API_BASE_URL } from '@/config/env';

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || '';
    const resolution = await resolveServiceListSlug(slug);

    if (resolution.action === 'redirect' && resolution.destination) {
        return await getSEOMetadata(resolution.destination);
    }

    if (resolution.action === 'not_found' && resolution.authoritative) {
        return {
            title: 'Service Center Not Found',
            robots: { index: false, follow: false },
        };
    }

    const path = `/service-list/${slug}`;
    return await getSEOMetadata(path);
}

async function getStoreInitialData(slug) {
    try {
        const res = await fetch(`${API_BASE_URL}/app/applience-repairs-website/service_center_services/${slug}`, {
            next: { revalidate: 3600 },
        });
        if (!res.ok) return null;
        const json = await res.json();
        return json?.success ? json : null;
    } catch {
        return null;
    }
}

export default async function ServiceCenterDetailPage({ params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || '';
    const resolution = await resolveServiceListSlug(slug);

    if (resolution.action === 'redirect' && resolution.destination) {
        permanentRedirect(resolution.destination);
    }

    if (resolution.action === 'not_found' && resolution.authoritative) {
        notFound();
    }

    const storePayload = resolution.data || await getStoreInitialData(slug);
    const sc = storePayload?.serviceCenter || storePayload?.nearByServiceCenters?.[0] || storePayload?.data || null;
    const storeName = sc?.business_name || sc?.name || slugToTitle(slug);
    const canonicalUrl = `https://doorstephub.com/service-list/${slug}`;
    const ratingVal = Number(sc?.avgRating || sc?.rating || 0);
    const reviewCount = Number(sc?.totalReviews || sc?.reviewsCount || 0);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Service Centers', item: 'https://doorstephub.com/appliance-repairs/services-centers' },
                    { '@type': 'ListItem', position: 3, name: storeName, item: canonicalUrl },
                ],
            },
            {
                '@type': 'LocalBusiness',
                name: storeName,
                description: sc?.bio || sc?.metaDescription || `${storeName} — Verified appliance repair & service center on Doorstep Hub.`,
                url: canonicalUrl,
                ...(sc?.cityName || sc?.address ? { address: { '@type': 'PostalAddress', addressLocality: sc?.cityName || sc?.address, addressCountry: 'IN' } } : {}),
                ...(ratingVal > 0 && reviewCount > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: ratingVal.toFixed(1), reviewCount } } : {}),
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <ServiceCenterDetailPageClient params={resolvedParams} initialData={storePayload} />
        </>
    );
}
