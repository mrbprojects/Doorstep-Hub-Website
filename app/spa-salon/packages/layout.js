import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/spa-salon/packages', {
    title: 'Spa & Salon Packages at Home or Nearby | Doorstep Hub',
    description:
      'Explore curated facial, hair care, massage, manicure, pedicure, and bridal salon packages at home or nearby studios on Doorstep Hub.',
    keywords: ['spa packages at home', 'salon packages near me', 'beauty packages', 'doorstep hub'],
  });
}

export default function SpaSalonPackagesLayout({ children }) {
  return children;
}
