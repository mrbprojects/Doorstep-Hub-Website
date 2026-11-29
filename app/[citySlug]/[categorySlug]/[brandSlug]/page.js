import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import SeoBrandRoutePageClient from './page-client';
import { getSEOMetadata, slugToTitle, getCityAsset, getApplianceCategoryAsset, getBrandAsset } from '@/lib/seo';
import { getBrandCitySeo, formatCityDisplayName } from '@/lib/seo/categorySeoRegistry';
import { checkBrandCityAvailability } from '@/lib/seo/brandCityAvailability';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, categorySlug, brandSlug } = resolvedParams || {};
    const headerList = await headers();
    const publicPath = headerList.get('x-dh-public-path');
    const path = publicPath || `/${citySlug}/${categorySlug}/${brandSlug}`;

    const availability = await checkBrandCityAvailability({ citySlug, categorySlug, brandSlug });
    if (!availability.valid) {
        return {
            title: 'Service Not Found | Doorstep Hub',
            robots: { index: false, follow: false },
        };
    }

    const cityAsset = getCityAsset(citySlug);
    const catAsset = getApplianceCategoryAsset(categorySlug);
    const brandAsset = getBrandAsset(brandSlug);
    const brandName = brandAsset?.name || slugToTitle(brandSlug);
    const catName = catAsset?.categoryName || slugToTitle(categorySlug);
    const seo = getBrandCitySeo(brandName, brandSlug, catName, categorySlug, citySlug, cityAsset?.name);

    const metadata = await getSEOMetadata(path, {
        ...seo,
        image: brandAsset?.image || catAsset?.image || cityAsset?.image,
    });

    if (!availability.indexable) {
        return {
            ...metadata,
            robots: { index: false, follow: true },
        };
    }

    return metadata;
}

export default async function SeoBrandRoutePage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, categorySlug, brandSlug } = resolvedParams || {};
    const availability = await checkBrandCityAvailability({ citySlug, categorySlug, brandSlug });
    if (!availability.valid) {
        notFound();
    }
    const headerList = await headers();
    const publicPath = headerList.get('x-dh-public-path') || `/${citySlug}/${categorySlug}/${brandSlug}`;
    const cityName = formatCityDisplayName(citySlug);
    const brandAsset = getBrandAsset(brandSlug);
    const catAsset = getApplianceCategoryAsset(categorySlug);
    const brandName = brandAsset?.name || slugToTitle(brandSlug);
    const catName = catAsset?.categoryName || slugToTitle(categorySlug);

    const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: `${brandName} ${catName} in ${cityName}`, item: `https://doorstephub.com${publicPath}` },
                ],
            },
            {
                '@type': 'Service',
                name: `${brandName} ${catName} Service Center in ${cityName}`,
                serviceType: `${brandName} ${catName}`,
                areaServed: { '@type': 'City', name: cityName },
                provider: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
                url: `https://doorstephub.com${publicPath}`,
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />
            <SeoBrandRoutePageClient />
        </>
    );
}
