import React from 'react';
import BusinessProfilePage from '../../../../b/[slug]/page';

export default async function VerticalCityBusinessPage({ params }) {
  const resolved = await params;
  const slug = resolved?.businessSlug || '';
  return <BusinessProfilePage params={Promise.resolve({ slug })} />;
}
