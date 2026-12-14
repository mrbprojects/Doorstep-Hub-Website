import BookNowPageClient from '../../../book-now/[slug]/page-client';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { slugToTitle } from '@/lib/seo';
import { formatCityDisplayName } from '@/lib/seo/categorySeoRegistry';

import { API_BASE_URL } from '@/config/env';

async function getInitialAuthorizedService(slug) {
  if (!slug) return null;
  try {
    const res = await fetch(`${API_BASE_URL}/app/authorized-services/authorized_service/${slug}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.success || !data?.service) return null;
    const sData = data.service;
    const serviceCategoryIds = Array.isArray(sData.categoryId)
      ? sData.categoryId.filter(Boolean)
      : [sData.categoryId].filter(Boolean);
    const serviceCategoryNames = Array.isArray(sData.categoryName)
      ? sData.categoryName.filter(Boolean)
      : [sData.categoryName].filter(Boolean);
    return {
      ...sData,
      _id: sData._id || sData.id,
      bookingCategoryId: serviceCategoryIds[0] || null,
      categoryNames: serviceCategoryNames,
      serviceName: sData.name || sData.serviceName,
      image: sData.mainImage || sData.bannerImage || sData.image,
      description: sData.description_html || sData.description || sData.seoDescription,
      categoryName: serviceCategoryNames[0] || sData.category || sData.serviceCategory || 'Standard Service',
      brandName: sData.brandName || sData.brand || sData.brandTitle || 'Standard Brand',
      isAuthorized: true,
      avgRating: 4.9,
      totalRatings: 150,
      workingImages: sData.workingImages || [],
    };
  } catch {
    return null;
  }
}

export default async function NearbyBookNowPage({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const serviceSlug = resolvedParams?.slug || 'appliance-service';
  const citySlug = resolvedParams?.citySlug || 'hyderabad';
  const serviceName = slugToTitle(serviceSlug);
  const cityName = formatCityDisplayName(citySlug);
  const initialService = await getInitialAuthorizedService(serviceSlug);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
          { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
          { '@type': 'ListItem', position: 3, name: `${serviceName} in ${cityName}`, item: `https://doorstephub.com/nearby/${serviceSlug}/${citySlug}` },
        ],
      },
      {
        '@type': 'Service',
        name: `${serviceName} in ${cityName}`,
        serviceType: serviceName,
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
      <BookNowPageClient initialService={initialService} initialCitySlug={citySlug} />
      <SsrServiceOverview
        title={`${serviceName} Near You in ${cityName}`}
        cityName={cityName}
        serviceType={serviceName}
      />
    </>
  );
}
