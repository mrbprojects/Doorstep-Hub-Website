import React from 'react';
import VerticalPage from '../../../page';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export default async function CityCategoryPage({ params }) {
  const resolved = await params;
  const city = slugToCityName(resolved?.slug) || '';
  const categorySlug = resolved?.categorySlug ? decodeURIComponent(resolved.categorySlug) : '';
  return <VerticalPage initialCity={city} initialSlug={categorySlug} />;
}
