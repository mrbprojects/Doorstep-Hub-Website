'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  buildCategoryListingHref,
  resolveCategoryFromParams,
} from '@/components/professional/VerticalCatalogBrowser';
import { cityToSlug } from '@/lib/resolveProfessionalWebsiteRoute';

function formatSlugLabel(raw = '') {
  const s = String(raw || '').trim();
  if (!s || s === 'all') return '';
  return s
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function useProCategoryListing({
  basePath,
  city,
  categories = [],
  fallbackCategories = [],
  initialSlug = '',
  initialCategorySlug = '',
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryCategoryId = searchParams?.get('categoryId') || '';
  const queryCategoryName = searchParams?.get('categoryName') || '';
  const activeSlug = initialCategorySlug || initialSlug || '';

  const listingMode = Boolean(activeSlug || queryCategoryId);

  const resolvedCategory = useMemo(() => {
    const pool = categories.length > 0 ? categories : fallbackCategories;
    return resolveCategoryFromParams(pool, activeSlug, queryCategoryId);
  }, [categories, fallbackCategories, activeSlug, queryCategoryId]);

  const selectedCategoryId = useMemo(() => {
    if (activeSlug === 'all') return '';
    if (resolvedCategory?._id) return String(resolvedCategory._id);
    if (queryCategoryId) return String(queryCategoryId);
    return '';
  }, [activeSlug, resolvedCategory, queryCategoryId]);

  const selectedCategoryName = useMemo(() => {
    if (activeSlug === 'all') return 'All Services';
    return resolvedCategory?.name || queryCategoryName || formatSlugLabel(activeSlug);
  }, [activeSlug, resolvedCategory, queryCategoryName]);

  const handleSelectCategory = useCallback(
    (cid) => {
      if (!cid) {
        router.push(buildCategoryListingHref(basePath, city, 'all'));
        return;
      }
      const pool = categories.length > 0 ? categories : fallbackCategories;
      const cat =
        pool.find((c) => String(c._id) === String(cid) || String(c.name) === String(cid)) ||
        { _id: cid, name: String(cid) };
      router.push(buildCategoryListingHref(basePath, city, cat));
    },
    [router, basePath, city, categories, fallbackCategories]
  );

  const handleShowAll = useCallback(() => {
    router.push(buildCategoryListingHref(basePath, city, 'all'));
  }, [router, basePath, city]);

  const backToLandingHref = useMemo(() => {
    const cSlug = cityToSlug(city || 'Hyderabad');
    return cSlug ? `${basePath}/${cSlug}` : basePath;
  }, [basePath, city]);

  return {
    listingMode,
    selectedCategoryId,
    selectedCategoryName,
    handleSelectCategory,
    handleShowAll,
    backToLandingHref,
  };
}
