import React from 'react';
import PetCarePage from '../page';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export default async function PetCareSlugPage({ params }) {
  const resolved = await params;
  const slug = resolved?.slug ? decodeURIComponent(resolved.slug) : '';
  const matchedCity = slugToCityName(slug);
  if (matchedCity) {
    return <PetCarePage initialCity={matchedCity} />;
  }
  return <PetCarePage initialSlug={slug} />;
}
