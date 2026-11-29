import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/religious-services/all-services', {
    title: 'All Vedic Pooja, Homam & Pandit Services | Doorstep Hub',
    description:
      'Browse all Vedic poojas, homams, griha pravesh, satyanarayana pooja, astrology, and priest booking services with samagri on Doorstep Hub.',
    keywords: ['all pooja services', 'book pandit online', 'homam services', 'vedic rituals', 'doorstep hub'],
  });
}

export default function ReligiousAllServicesLayout({ children }) {
  return children;
}
