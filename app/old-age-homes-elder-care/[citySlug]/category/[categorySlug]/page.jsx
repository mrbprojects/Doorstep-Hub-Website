import React from 'react';
import ElderCareLandingClient from '../../../ElderCareLandingClient';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const city = slugToCityName(resolved?.citySlug) || 'Hyderabad';
  const catSlug = resolved?.categorySlug ? decodeURIComponent(resolved.categorySlug) : 'all';
  const label = catSlug === 'all' ? 'All Care Facilities' : catSlug.replace(/-/g, ' ');
  return {
    title: `${label} in ${city} | Old Age Homes & Elder Care | Doorstep Hub`,
    description: `Compare verified ${label.toLowerCase()} in ${city} with published pricing, amenities, and free facility visits.`,
    robots: { index: false, follow: true },
  };
}

export default async function ElderCareCityCategoryPage({ params }) {
  const resolved = await params;
  const city = slugToCityName(resolved?.citySlug) || '';
  const categorySlug = resolved?.categorySlug ? decodeURIComponent(resolved.categorySlug) : '';
  return <ElderCareLandingClient initialCity={city} initialCategorySlug={categorySlug} />;
}
