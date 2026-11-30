import BookNowPageClient from './page-client';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { slugToTitle } from '@/lib/seo';
import { formatCityDisplayName } from '@/lib/seo/categorySeoRegistry';

export default async function BookNowServerPage({ params, searchParams }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const resolvedSearch = (searchParams && typeof searchParams.then === 'function') ? await searchParams : searchParams;
  const serviceSlug = resolvedParams?.slug || 'appliance-service';
  const citySlug = resolvedSearch?.city || '';
  const serviceName = slugToTitle(serviceSlug);
  const cityName = citySlug ? formatCityDisplayName(citySlug) : 'Your City';

  return (
    <>
      <BookNowPageClient />
      <SsrServiceOverview
        title={`${serviceName} in ${cityName}`}
        cityName={cityName}
        serviceType={serviceName}
      />
    </>
  );
}
