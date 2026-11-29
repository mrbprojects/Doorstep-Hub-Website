import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliance-repairs/services-centers', {
    title: 'Appliance Repair Service Centers Near You | Doorstep Hub',
    description:
      'Browse verified home appliance repair centers near you with ratings, service lists, transparent pricing, and instant doorstep booking.',
    keywords: ['appliance repair service centers', 'nearby repair centers', 'doorstep hub'],
  });
}

export default function ApplianceRepairsServicesCentersLayout({ children }) {
  return children;
}
