import React from 'react';
import PetCarePage from '../page';

export default async function PetCareSlugPage({ params }) {
  const resolved = await params;
  const slug = resolved?.slug ? decodeURIComponent(resolved.slug) : '';
  return <PetCarePage initialSlug={slug} />;
}
