import { API_BASE_URL } from '@/config/env';
import { getCityAsset, getApplianceCategoryAsset, getBrandAsset, slugToTitle } from '@/lib/seo';

const CITY_SYNONYMS = {
  bangalore: ['bangalore', 'bengaluru'],
  bengaluru: ['bengaluru', 'bangalore'],
  vizag: ['vizag', 'visakhapatnam'],
  visakhapatnam: ['visakhapatnam', 'vizag'],
  mysore: ['mysore', 'mysuru'],
  mysuru: ['mysuru', 'mysore'],
  mangalore: ['mangalore', 'mangaluru'],
  mangaluru: ['mangaluru', 'mangalore'],
  delhi: ['delhi', 'new-delhi', 'delhi-ncr'],
  'new-delhi': ['new-delhi', 'delhi'],
};

function norm(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripBrandSuffix(slug = '') {
  return norm(slug)
    .replace(/-(home-)?appliance-repair-service(s|-center)?$/i, '')
    .replace(/-service-repair-center$/i, '')
    .replace(/-repair-service-center$/i, '')
    .replace(/-repair-center$/i, '');
}

function stripCategorySuffix(slug = '') {
  return norm(slug)
    .replace(/-repair-service(s|-center)?$/i, '')
    .replace(/-service-center$/i, '')
    .replace(/-services?$/i, '');
}

/**
 * Evaluates whether a /{citySlug}/{categorySlug}/{brandSlug} route has active
 * authorized service inventory in the target city, category, and brand.
 *
 * Rules:
 * - Never returns valid: false or indexable: false on transient upstream errors.
 * - Returns valid: false (404) only when brand/category are invalid.
 * - Returns indexable: false (noindex, follow) when 0 active services match.
 */
export async function checkBrandCityAvailability({
  citySlug = '',
  categorySlug = '',
  brandSlug = '',
  fetchImpl = fetch,
} = {}) {
  const normCity = norm(citySlug);
  const normCat = norm(categorySlug);
  const normBrand = norm(brandSlug);

  if (!normCity || !normCat || !normBrand) {
    return { valid: false, indexable: false, serviceCount: 0, reason: 'missing_params' };
  }

  const cityAsset = getCityAsset(normCity);
  const catAsset = getApplianceCategoryAsset(normCat);
  const brandAsset = getBrandAsset(normBrand);

  const cityCandidates = CITY_SYNONYMS[normCity] || [normCity];
  const catBase = stripCategorySuffix(normCat);
  const brandBase = stripBrandSuffix(normBrand);

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);

    const [authRes, brandsRes] = await Promise.all([
      fetchImpl(`${API_BASE_URL}/app/authorized-services/all_authorized_services`, {
        next: { revalidate: 3600 },
        signal: controller.signal,
      }).catch(() => null),
      fetchImpl(`${API_BASE_URL}/app/brands/all_brands`, {
        next: { revalidate: 3600 },
        signal: controller.signal,
      }).catch(() => null),
    ]);

    clearTimeout(timer);

    if (!authRes?.ok || !brandsRes?.ok) {
      return { valid: true, indexable: true, serviceCount: null, transientError: true };
    }

    const [authJson, brandsJson] = await Promise.all([authRes.json(), brandsRes.json()]);
    const services = Array.isArray(authJson?.services) ? authJson.services : [];
    const brands = Array.isArray(brandsJson?.brands) ? brandsJson.brands : [];

    const brandExistsInApi = brands.some((b) => {
      const bSlug = norm(b?.slug || b?.name);
      return bSlug === normBrand || stripBrandSuffix(bSlug) === brandBase;
    });

    const brandExistsInServices = services.some((srv) => {
      const rb = srv?.brandName || srv?.brand?.name || (typeof srv?.brand === 'string' ? srv.brand : '') || '';
      const rbNorm = stripBrandSuffix(rb);
      const titleNorm = norm(srv?.name || srv?.title || '');
      return (rbNorm && rbNorm === brandBase) || (brandBase && titleNorm.includes(brandBase));
    });

    if (!brandAsset && !brandExistsInApi && !brandExistsInServices) {
      return { valid: false, indexable: false, serviceCount: 0, reason: 'invalid_brand' };
    }

    const matchedServices = services.filter((srv) => {
      const rawBrand = srv?.brandName || srv?.brand?.name || (typeof srv?.brand === 'string' ? srv.brand : '') || '';
      const srvBrand = stripBrandSuffix(rawBrand);
      const srvTitleNorm = norm(srv?.name || srv?.title || '');
      const brandMatches =
        (srvBrand && (srvBrand === brandBase || norm(rawBrand) === normBrand)) ||
        (brandBase && srvTitleNorm.includes(brandBase));
      if (!brandMatches) return false;

      const rawCats = Array.isArray(srv?.cat)
        ? srv.cat
        : Array.isArray(srv?.categoryName)
        ? srv.categoryName
        : [srv?.categoryName || srv?.categoryId?.name || srv?.cat || ''];
      const srvCats = rawCats.flatMap((c) => String(c || '').split(','));
      const catMatches = srvCats.some((c) => {
        const cNorm = norm(c);
        const cBase = stripCategorySuffix(cNorm);
        return (
          cNorm === normCat ||
          cBase === catBase ||
          (catBase && cNorm.includes(catBase)) ||
          (cBase && normCat.includes(cBase)) ||
          (catBase && srvTitleNorm.includes(catBase))
        );
      });
      if (!catMatches) return false;

      const rawCities = Array.isArray(srv?.city)
        ? srv.city
        : [srv?.cityName || srv?.citySlug || ''];
      const srvCities = rawCities.flatMap((ct) => String(ct || '').split(','));
      return srvCities.some((ct) => {
        const ctNorm = norm(ct);
        return cityCandidates.some((cand) => ctNorm === cand || ctNorm.includes(cand));
      });
    });

    const serviceCount = matchedServices.length;
    return {
      valid: true,
      indexable: serviceCount > 0,
      serviceCount,
      cityName: cityAsset?.name || slugToTitle(normCity),
      categoryName: catAsset?.categoryName || slugToTitle(normCat),
      brandName: brandAsset?.name || slugToTitle(brandBase || normBrand),
      reason: serviceCount > 0 ? 'active_services_available' : 'no_active_services',
    };
  } catch {
    return { valid: true, indexable: true, serviceCount: null, transientError: true };
  }
}
