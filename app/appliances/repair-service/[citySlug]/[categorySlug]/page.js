import CategoryCityPageClient from './page-client';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { getApplianceCategoryAsset, slugToTitle } from '@/lib/seo';
import { formatCityDisplayName } from '@/lib/seo/categorySeoRegistry';

export default async function CategoryCityServicePage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, categorySlug } = resolvedParams || {};
    const catAsset = getApplianceCategoryAsset(categorySlug);
    const categoryName = catAsset?.categoryName || slugToTitle(categorySlug);
    const cityName = formatCityDisplayName(citySlug);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: `${categoryName} in ${cityName}`, item: `https://doorstephub.com/${categorySlug}-service-center-${citySlug}` },
                ],
            },
            {
                '@type': 'Service',
                name: `${categoryName} in ${cityName}`,
                serviceType: categoryName,
                areaServed: { '@type': 'City', name: cityName },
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
            <CategoryCityPageClient />
            <SsrServiceOverview
                title={`${categoryName} Service Center in ${cityName}`}
                cityName={cityName}
                serviceType={categoryName}
            />
        </>
    );
}
