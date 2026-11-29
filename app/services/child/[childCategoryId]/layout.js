import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const childId = resolvedParams?.childCategoryId || '';
  const readable = slugToTitle(childId) || 'Home Services';

  return await getSEOMetadata(`/services/child/${childId}`, {
    title: `${readable} Professionals & Pricing | Doorstep Hub`,
    description: `Book certified ${readable} experts at your doorstep with upfront pricing and quality guarantee on Doorstep Hub.`,
    keywords: [childId, `${readable} service`, 'doorstep hub'],
  });
}

export default function ServicesChildLayout({ children }) {
  return children;
}
