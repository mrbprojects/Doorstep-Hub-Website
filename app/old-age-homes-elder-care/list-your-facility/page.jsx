import React from 'react';
import ListYourFacilityClient from './ListYourFacilityClient';

export const metadata = {
  title: 'List Your Old Age Home or Elder Care Facility | Doorstep Hub',
  description:
    'Grow your elder care business with Doorstep Hub. Receive direct customer enquiries, facility visit bookings, room & bed management, resident billing and analytics with 0% booking commission.',
  alternates: {
    canonical: 'https://doorstephub.com/old-age-homes-elder-care/list-your-facility',
  },
  openGraph: {
    title: 'Grow Your Elder Care Business with Doorstep Hub',
    description: '90-day free trial for eligible partners, 0% booking commission and direct customer payments.',
    url: 'https://doorstephub.com/old-age-homes-elder-care/list-your-facility',
    type: 'website',
  },
};

export default function ListYourFacilityPage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
      { '@type': 'ListItem', position: 2, name: 'Old Age Homes & Elder Care', item: 'https://doorstephub.com/old-age-homes-elder-care' },
      { '@type': 'ListItem', position: 3, name: 'List Your Facility', item: 'https://doorstephub.com/old-age-homes-elder-care/list-your-facility' },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <ListYourFacilityClient />
    </>
  );
}
