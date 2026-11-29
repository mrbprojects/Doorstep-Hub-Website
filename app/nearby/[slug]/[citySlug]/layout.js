import { getSEOMetadata, slugToTitle, getCityAsset, getApplianceCategoryAsset, getBrandAsset } from '@/lib/seo';
import { getNearbyCitySeo, formatCityDisplayName, getSeoFaqs, buildFaqPageSchema } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const citySlug = resolvedParams?.citySlug || '';

    const cityAsset = getCityAsset(citySlug);
    const brandAsset = getBrandAsset(slug);
    const catAsset = getApplianceCategoryAsset(slug);

    const rawServiceName = slugToTitle(
        slug.replace(/-(?:book-doorstep-service-today|repair-service-today|repair-services?|service-today).*$/i, '')
    );
    const serviceName = rawServiceName || slugToTitle(slug);
    const seo = getNearbyCitySeo(serviceName, slug, citySlug, cityAsset?.name);
    const image = brandAsset?.image || catAsset?.image || cityAsset?.image;

    return await getSEOMetadata(`/nearby/${slug}/${citySlug}`, {
        ...seo,
        image,
    });
}

export default async function NearbyServiceCityLayout({ children, params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const citySlug = resolvedParams?.citySlug || '';
    const cityName = formatCityDisplayName(citySlug);
    const serviceName = slugToTitle(slug);
    const canonicalUrl = `https://doorstephub.com/nearby/${slug}/${citySlug}`;

    const faqSchema = buildFaqPageSchema(getSeoFaqs({ name: serviceName, cityName }));
    const jsonLd = slug && citySlug ? {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: `${serviceName} in ${cityName}`, item: canonicalUrl },
                ],
            },
            {
                '@type': 'Service',
                name: `${serviceName} in ${cityName}`,
                serviceType: serviceName,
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
