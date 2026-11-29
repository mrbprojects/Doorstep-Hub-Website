import { getSEOMetadata, getCityAsset } from '@/lib/seo';
import { getCityServiceCenterSeo, formatCityDisplayName, getSeoFaqs, buildFaqPageSchema } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const citySlug = resolvedParams?.citySlug || '';
    const cityAsset = getCityAsset(citySlug);
    const seo = getCityServiceCenterSeo(citySlug, cityAsset?.name);

    return await getSEOMetadata(`/appliances-repair-service-center-${citySlug}`, {
        ...seo,
        image: cityAsset?.image,
    });
}

export default async function ApplianceRepairCityLayout({ children, params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const citySlug = resolvedParams?.citySlug || '';
    const cityName = formatCityDisplayName(citySlug);
    const canonicalUrl = `https://doorstephub.com/appliances-repair-service-center-${citySlug}`;

    const faqSchema = buildFaqPageSchema(getSeoFaqs({ name: 'Appliance Repair', cityName }));
    const jsonLd = citySlug ? {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                    { '@type': 'ListItem', position: 3, name: `Appliance Repair in ${cityName}`, item: canonicalUrl },
                ],
            },
            {
                '@type': 'Service',
                name: `Home Appliance Repair Service Center in ${cityName}`,
                serviceType: 'Home Appliance Repair',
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
