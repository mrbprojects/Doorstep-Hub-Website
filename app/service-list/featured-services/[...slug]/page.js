import FeaturedServicesPageClient from '../page-client';
import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const slug = Array.isArray(resolvedParams?.slug) ? resolvedParams.slug.join('/') : (resolvedParams?.slug || 'all');
    const isAll = slug === 'all';
    const label = isAll ? 'All Featured Appliance Repair Services' : `${slugToTitle(slug)} Featured Services`;

    return await getSEOMetadata(`/service-list/featured-services/${slug}`, {
        title: `${label} | Doorstep Hub`,
        description:
            'Browse top-rated and most-booked home appliance repair services by verified technicians. Same-day doorstep visit, upfront pricing, and 30–90 days warranty.',
        keywords: [
            'featured appliance repair services',
            'popular home appliance services',
            'doorstep appliance technicians',
            'doorstep hub',
        ],
    });
}

export default async function FeaturedServicesCatchAllPage({ params }) {
    const resolvedParams = await params;
    const slug = Array.isArray(resolvedParams?.slug) ? resolvedParams.slug.join('/') : (resolvedParams?.slug || 'all');
    const canonicalUrl = `https://doorstephub.com/service-list/featured-services/${slug}`;

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: 'All Featured Services', item: canonicalUrl },
                ],
            },
            {
                '@type': 'CollectionPage',
                name: 'All Featured Home Appliance Repair Services',
                url: canonicalUrl,
                provider: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <FeaturedServicesPageClient />
        </>
    );
}
