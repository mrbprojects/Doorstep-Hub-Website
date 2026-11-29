import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const childId = resolvedParams?.childCategoryId || '';
  const readable = slugToTitle(childId) || 'Appliance Services';

  return await getSEOMetadata(`/appliances/child/${childId}`, {
    title: `${readable} Repair & Doorstep Services | Doorstep Hub`,
    description: `Book verified technicians for ${readable} at your doorstep. Upfront pricing, genuine spare parts, and 30–90 days warranty.`,
    keywords: [childId, `${readable} repair`, 'doorstep technician'],
  });
}

export default function ApplianceChildCategoryLayout({ children }) {
  return children;
}
