import { getSEOMetadata, slugToTitle, getCityAsset, getApplianceCategoryAsset, getBrandAsset } from '@/lib/seo';
import { getSelectServiceCitySeo } from '@/lib/seo/categorySeoRegistry';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const slugParts = resolvedParams?.slug || [];
  const citySlug = slugParts[0] || '';
  const categorySlug = slugParts[1] || '';
  const brandSlug = slugParts[2] || '';

  const cityAsset = getCityAsset(citySlug);
  const catAsset = getApplianceCategoryAsset(categorySlug);
  const brandAsset = getBrandAsset(brandSlug);
  const catName = catAsset?.categoryName || (categorySlug ? slugToTitle(categorySlug) : '');
  const brandName = brandAsset?.name || (brandSlug ? slugToTitle(brandSlug) : '');

  const seo = getSelectServiceCitySeo(citySlug, cityAsset?.name, catName, brandName);
  const canonicalPath = `/appliances/select-service/${slugParts.join('/')}`;

  return getSEOMetadata(canonicalPath, {
    ...seo,
    image: brandAsset?.image || catAsset?.image || cityAsset?.image,
  });
}

export default function SelectServiceCatchAllLayout({ children }) {
  return children;
}
