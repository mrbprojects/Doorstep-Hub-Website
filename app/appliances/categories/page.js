import { AllCategoriesClient } from './AllCategoriesClient';
import { API_BASE_URL, getImageUrl } from '@/config/env';

export const revalidate = 3600;

export const metadata = {
    title: 'All Home Appliance Repair Categories | AC, Fridge, TV & Laptop | Doorstep Hub',
    description: 'Browse all verified home appliance repair and service categories at Doorstep Hub. Book certified technicians for AC, refrigerator, washing machine, TV, geyser, microwave, and laptop repair at your doorstep.',
    alternates: {
        canonical: 'https://doorstephub.com/appliances/categories',
    },
    openGraph: {
        title: 'All Home Appliance Repair Categories | Doorstep Hub',
        description: 'Browse all verified home appliance repair categories including AC, refrigerator, washing machine, TV, geyser, microwave, and laptop service at your doorstep.',
        url: 'https://doorstephub.com/appliances/categories',
        type: 'website',
    },
    twitter: {
        card: 'summary_large_image',
        title: 'All Home Appliance Repair Categories | Doorstep Hub',
        description: 'Book verified doorstep repair technicians across all home appliance categories.',
    },
};

async function getInitialCategories() {
    try {
        const res = await fetch(
            `${API_BASE_URL}/app/applience-repairs-website/getallcategorys`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
                next: { revalidate: 3600 },
            }
        );
        if (!res.ok) return [];
        const result = await res.json();
        if (result?.success && Array.isArray(result.data)) {
            return result.data.map((item) => ({
                ...item,
                title: item.name,
                image: getImageUrl(item.image),
            }));
        }
    } catch {
        // Fallback cleanly to client fetch
    }
    return [];
}

export default async function AllCategoriesPage() {
    const initialCategories = await getInitialCategories();

    const structuredData = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: 'Categories', item: 'https://doorstephub.com/appliances/categories' },
                ],
            },
            {
                '@type': 'CollectionPage',
                name: 'All Home Appliance Repair Categories',
                url: 'https://doorstephub.com/appliances/categories',
                description: metadata.description,
                mainEntity: {
                    '@type': 'ItemList',
                    numberOfItems: initialCategories.length,
                    itemListElement: initialCategories.map((cat, idx) => ({
                        '@type': 'ListItem',
                        position: idx + 1,
                        name: cat.title || cat.name,
                        url: `https://doorstephub.com/${cat.slug}`,
                    })),
                },
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
            />
            <AllCategoriesClient initialCategories={initialCategories} />
        </>
    );
}
