import { getSEOMetadata, slugToTitle, getCityAsset, getApplianceCategoryAsset, getBrandAsset } from '@/lib/seo';
import {
    getCityServiceCenterSeo,
    getCategoryCitySeo,
    getBrandCitySeo,
    getNearbyCitySeo,
    formatCityDisplayName,
    getSeoFaqs,
    buildFaqPageSchema,
} from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slugParts = resolvedParams?.slug || [];
    const citySlug = slugParts[0] || '';
    const categorySlug = slugParts[1] || '';
    const brandSlug = slugParts[2] || '';
    const serviceSlug = slugParts[3] || '';

    const cityAsset = getCityAsset(citySlug);
    const catAsset = getApplianceCategoryAsset(categorySlug || serviceSlug);
    const catName = catAsset?.categoryName || slugToTitle(categorySlug);
    const brandAsset = getBrandAsset(brandSlug);
    const brandName = brandAsset?.name || slugToTitle(brandSlug);

    let seo = null;
    let image = catAsset?.image || brandAsset?.image || cityAsset?.image;

    if (serviceSlug) {
        const sName = slugToTitle(serviceSlug);
        seo = getNearbyCitySeo(sName, serviceSlug, citySlug, cityAsset?.name);
    } else if (brandSlug) {
        seo = getBrandCitySeo(brandName, brandSlug, catName, categorySlug, citySlug, cityAsset?.name);
    } else if (categorySlug) {
        seo = getCategoryCitySeo(catName, categorySlug, citySlug, cityAsset?.name);
        image = catAsset?.image || cityAsset?.image;
    } else {
        seo = getCityServiceCenterSeo(citySlug, cityAsset?.name);
        image = cityAsset?.image;
    }

    const publicPath = categorySlug
        ? `/${categorySlug.replace(/-services$/, '')}-service-center-${citySlug}`
        : `/appliances-repair-service-center-${citySlug}`;

    return await getSEOMetadata(publicPath, {
        ...seo,
        image,
    });
}

export default async function ApplianceRepairCatchAllLayout({ children, params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slugParts = resolvedParams?.slug || [];
    const citySlug = slugParts[0] || '';
    const categorySlug = slugParts[1] || '';
    const cityName = formatCityDisplayName(citySlug);
    const catAsset = getApplianceCategoryAsset(categorySlug);
    const catName = catAsset?.categoryName || slugToTitle(categorySlug);
    const publicPath = categorySlug
        ? `/${categorySlug.replace(/-services$/, '')}-service-center-${citySlug}`
        : `/appliances-repair-service-center-${citySlug}`;
    const canonicalUrl = `https://doorstephub.com${publicPath}`;

    const faqSchema = buildFaqPageSchema(getSeoFaqs({ name: catName || 'Appliance Repair', cityName }));
    const jsonLd = citySlug ? {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: categorySlug ? `${catName} in ${cityName}` : `Appliance Repair in ${cityName}`, item: canonicalUrl },
                ],
            },
            {
                '@type': 'Service',
                name: categorySlug ? `${catName} Service Center in ${cityName}` : `Appliance Repair Service Center in ${cityName}`,
                serviceType: catName || 'Appliance Repair',
                areaServed: { '@type': 'City', name: cityName },
                provider: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
                url: canonicalUrl,
            },
            ...(faqSchema ? [faqSchema] : []),
        ],
    } : null;

    return (
        <>
            {jsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            )}
            {children}
        </>
    );
}
