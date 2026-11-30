import ServicePageClient from '@/appliances/repair-service/[citySlug]/[categorySlug]/[brandSlug]/page-client';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { getSEOMetadata, getBrandAsset, slugToTitle } from '@/lib/seo';
import { formatCityDisplayName } from '@/lib/seo/categorySeoRegistry';
import { buildFlatBrandCityPublicPath, buildFlatBrandPublicPath, isFlatBrandListingSlug, FLAT_BRAND_AUTO_CITY } from '@/lib/applianceRepairSlugs';
import { fetchSlugRegistry } from '@/lib/slugRegistry';
import { notFound } from 'next/navigation';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, brandSlug } = resolvedParams || {};
    const registry = await fetchSlugRegistry();
    if (!isFlatBrandListingSlug(brandSlug, registry)) {
        return { title: 'Doorstep Hub' };
    }
    const publicPath = citySlug === FLAT_BRAND_AUTO_CITY
        ? buildFlatBrandPublicPath(brandSlug, { trusted: true })
        : buildFlatBrandCityPublicPath(citySlug, brandSlug, { trusted: true });
    return await getSEOMetadata(publicPath || `/appliances/repair-service/${citySlug}/brand/${brandSlug}`);
}

export default async function FlatBrandServicePage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const { citySlug, brandSlug } = resolvedParams || {};
    const registry = await fetchSlugRegistry();
    if (!isFlatBrandListingSlug(brandSlug, registry)) {
        notFound();
    }
    const brandAsset = getBrandAsset(brandSlug);
    const brandName = brandAsset?.name || slugToTitle(String(brandSlug || '').replace(/-(home-)?appliance-repair-service(s|-center)?$/i, ''));
    const cityName = citySlug === FLAT_BRAND_AUTO_CITY ? 'India' : formatCityDisplayName(citySlug);

    return (
        <>
            <ServicePageClient />
            <SsrServiceOverview
                title={`${brandName} Appliance Repair & Service Center in ${cityName}`}
                cityName={cityName}
                brandName={brandName}
                serviceType="Appliance Repair"
            />
        </>
    );
}
