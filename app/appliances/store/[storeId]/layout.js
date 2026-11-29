import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const storeId = resolvedParams?.storeId || '';
  const readable = slugToTitle(storeId) || 'Service Center';

  return await getSEOMetadata(`/appliances/store/${storeId}`, {
    title: `${readable} — Verified Appliance Service Center | Doorstep Hub`,
    description: `View services, transparent pricing, customer ratings, and book doorstep appliance repair from ${readable} on Doorstep Hub.`,
    keywords: [storeId, `${readable} service center`, 'appliance repair center', 'doorstep hub'],
  });
}

export default async function ApplianceStoreLayout({ children, params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const storeId = resolvedParams?.storeId || '';
  const readable = slugToTitle(storeId) || 'Service Center';
  const canonicalUrl = `https://doorstephub.com/appliances/store/${storeId}`;

  const jsonLd = storeId ? {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
          { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
          { '@type': 'ListItem', position: 3, name: readable, item: canonicalUrl },
        ],
      },
      {
        '@type': 'LocalBusiness',
        name: readable,
        url: canonicalUrl,
        parentOrganization: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
      },
    ],
  } : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  );
}
