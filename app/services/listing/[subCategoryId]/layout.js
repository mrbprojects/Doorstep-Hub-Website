import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const subId = resolvedParams?.subCategoryId || '';
  const readable = slugToTitle(subId) || 'Home Services';

  return await getSEOMetadata(`/services/listing/${subId}`, {
    title: `${readable} Services at Home | Doorstep Hub`,
    description: `Browse verified ${readable} professionals near you. Compare pricing, ratings, and book doorstep service instantly.`,
    keywords: [subId, `${readable} services`, `${readable} near me`, 'doorstep hub'],
  });
}

export default function ServicesListingLayout({ children }) {
  return children;
}
