import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/services/centers', {
    title: 'Nearby Home Service Centers & Partners | Doorstep Hub',
    description:
      'Find top-rated local service centers and verified professionals near you on Doorstep Hub.',
    keywords: ['service centers near me', 'local service partners', 'doorstep hub'],
  });
}

export default function ServicesCentersLayout({ children }) {
  return children;
}
