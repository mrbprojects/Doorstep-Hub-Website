import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/services/featured', {
    title: 'Featured Home & Lifestyle Services | Doorstep Hub',
    description:
      'Browse top-rated and most-booked home & professional services with verified experts and transparent pricing on Doorstep Hub.',
    keywords: ['featured home services', 'top rated services', 'doorstep hub'],
  });
}

export default function ServicesFeaturedLayout({ children }) {
  return children;
}
