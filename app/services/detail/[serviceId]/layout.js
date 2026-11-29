import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const serviceId = resolvedParams?.serviceId || '';
  const readable = slugToTitle(serviceId) || 'Home Service';

  return await getSEOMetadata(`/services/detail/${serviceId}`, {
    title: `${readable} — Service Details & Pricing | Doorstep Hub`,
    description: `Book verified ${readable} at your doorstep. Upfront pricing, quality guarantee, and instant scheduling on Doorstep Hub.`,
    keywords: [serviceId, `${readable} service`, `${readable} near me`, 'doorstep hub'],
  });
}

export default async function ServiceDetailLayout({ children, params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const serviceId = resolvedParams?.serviceId || '';
  const readable = slugToTitle(serviceId) || 'Home Service';
  const canonicalUrl = `https://doorstephub.com/services/detail/${serviceId}`;

  const jsonLd = serviceId ? {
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
        '@type': 'Service',
        name: readable,
        serviceType: readable,
        provider: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
        url: canonicalUrl,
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
