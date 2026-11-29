import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/services/verified', {
    title: 'Verified Home Service Professionals | Doorstep Hub',
    description:
      'Book background-verified home service professionals near you with transparent pricing and service warranty.',
    keywords: ['verified home professionals', 'trusted doorstep services', 'doorstep hub'],
  });
}

export default function ServicesVerifiedLayout({ children }) {
  return children;
}
