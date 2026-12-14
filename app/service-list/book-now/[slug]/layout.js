import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
  const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
  const slug = resolvedParams?.slug || '';
  const readable = slugToTitle(slug) || 'Appliance Service';

  const seo = await getSEOMetadata(`/book-now/${slug}`, {
    title: `Book ${readable} Online | Doorstep Hub`,
    description: `Book certified ${readable} technicians at your doorstep. Same-day visit, transparent rate card, genuine spare parts, and warranty.`,
    keywords: [slug, `book ${readable}`, `${readable} near me`, 'doorstep hub'],
  });
  return {
    ...seo,
    robots: { index: false, follow: false },
  };
}

export default function ServiceListBookNowLayout({ children }) {
  return children;
}
