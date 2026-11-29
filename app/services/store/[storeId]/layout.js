import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const storeId = resolvedParams?.storeId || '';
  const readable = slugToTitle(storeId) || 'Service Provider';

  return await getSEOMetadata(`/services/store/${storeId}`, {
    title: `${readable} — Verified Service Partner | Doorstep Hub`,
    description: `Explore services, ratings, and transparent pricing from ${readable} on Doorstep Hub.`,
    keywords: [storeId, `${readable} service`, 'doorstep hub'],
  });
}

export default async function ServicesStoreLayout({ children, params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const storeId = resolvedParams?.storeId || '';
  const readable = slugToTitle(storeId) || 'Service Provider';
  const canonicalUrl = `https://doorstephub.com/services/store/${storeId}`;

  const jsonLd = storeId ? {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
          { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://doorstephub.com/services' },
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
