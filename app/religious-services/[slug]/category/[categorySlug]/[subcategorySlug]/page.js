import React from 'react';
import VerticalPage from '../../../../page';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export default async function CitySubcategoryPage({ params }) {
  const resolved = await params;
  const city = slugToCityName(resolved?.slug) || '';
  const subSlug = resolved?.subcategorySlug ? decodeURIComponent(resolved.subcategorySlug) : '';
  return <VerticalPage initialCity={city} initialSlug={subSlug} />;
}
