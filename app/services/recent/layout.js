import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/services/recent', {
    title: 'Recently Added Home Services | Doorstep Hub',
    description:
      'Discover newly launched home and professional doorstep services near you on Doorstep Hub.',
    keywords: ['recent home services', 'new doorstep services', 'doorstep hub'],
  });
}

export default function ServicesRecentLayout({ children }) {
  return children;
}
