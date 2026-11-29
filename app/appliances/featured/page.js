import { API_BASE_URL } from '@/config/env';
import FeaturedPageClient from './page-client';

export const revalidate = 3600;

async function getInitialFeaturedServices() {
    try {
        const res = await fetch(`${API_BASE_URL}/app/applience-repairs-website/featured_services`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ lattitude: '17.3850', longitude: '78.4867' }),
            next: { revalidate: 3600 },
        });
        if (!res.ok) return [];
        const data = await res.json();
        return data?.success && Array.isArray(data.updatedServices) ? data.updatedServices : [];
    } catch {
        return [];
    }
}

export default async function FeaturedPage() {
    const initialFeaturedServices = await getInitialFeaturedServices();

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: 'Featured Services', item: 'https://doorstephub.com/appliances/featured' },
                ],
            },
            {
                '@type': 'CollectionPage',
                name: 'Featured Home Appliance Repair Services Near You',
                url: 'https://doorstephub.com/appliances/featured',
                ...(initialFeaturedServices.length > 0 ? {
                    mainEntity: {
                        '@type': 'ItemList',
                        numberOfItems: initialFeaturedServices.length,
                        itemListElement: initialFeaturedServices.slice(0, 30).map((svc, idx) => ({
                            '@type': 'ListItem',
                            position: idx + 1,
                            name: svc.serviceName || svc.title || 'Appliance Service',
                            url: svc.slug ? `https://doorstephub.com/${svc.slug}` : `https://doorstephub.com/appliances/detail/${svc._id}`,
                        })),
                    },
                } : {}),
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <FeaturedPageClient initialFeaturedServices={initialFeaturedServices} />
        </>
    );
}
