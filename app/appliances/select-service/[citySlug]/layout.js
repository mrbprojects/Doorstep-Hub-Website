import { getSEOMetadata, getCityAsset } from '@/lib/seo';
import { getSelectServiceCitySeo } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const citySlug = resolvedParams?.citySlug || '';
  const cityAsset = getCityAsset(citySlug);
  const seo = getSelectServiceCitySeo(citySlug, cityAsset?.name);

  return getSEOMetadata(`/appliances-repair-service-center-${citySlug}`, {
    ...seo,
    image: cityAsset?.image,
  });
}

export default function SelectServiceCityLayout({ children }) {
  return children;
}
