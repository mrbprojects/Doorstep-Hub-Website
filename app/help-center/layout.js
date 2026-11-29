import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/help-center', {
    title: 'Doorstep Hub Help Center — Repair Guides, FAQs & Support',
    description:
      'Explore Doorstep Hub Help Center for appliance repair troubleshooting, salon & beauty tips, pet care, PG & hostel booking guides, religious pooja checklists, and customer support.',
    keywords: [
      'doorstep hub help center',
      'appliance repair guides',
      'home service faqs',
      'doorstep hub support',
      'troubleshooting guides',
    ],
  });
}

export default function HelpCenterLayout({ children }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
          { '@type': 'ListItem', position: 2, name: 'Help Center', item: 'https://doorstephub.com/help-center' },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: 'Doorstep Hub Help Center',
        description: 'Troubleshooting guides, how-to manuals, and customer support across all Doorstep Hub services.',
        url: 'https://doorstephub.com/help-center',
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
