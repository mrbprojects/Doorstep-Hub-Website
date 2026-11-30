import BookNowPageClient from '../../../book-now/[slug]/page-client';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { slugToTitle } from '@/lib/seo';
import { formatCityDisplayName } from '@/lib/seo/categorySeoRegistry';

export default async function NearbyBookNowPage({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const serviceSlug = resolvedParams?.slug || 'appliance-service';
  const citySlug = resolvedParams?.citySlug || 'hyderabad';
  const serviceName = slugToTitle(serviceSlug);
  const cityName = formatCityDisplayName(citySlug);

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
      <BookNowPageClient />
      <SsrServiceOverview
        title={`${serviceName} Near You in ${cityName}`}
        cityName={cityName}
        serviceType={serviceName}
      />
    </>
  );
}
