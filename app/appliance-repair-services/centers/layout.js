import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliance-repairs/services-centers', {
    title: 'Nearby Appliance Repair Service Centers | Doorstep Hub',
    description:
      'Find verified appliance repair service centers near you across India for AC, Fridge, Washing Machine, TV, Laptop & Oven.',
    keywords: ['appliance repair centers near me', 'doorstep service centers', 'doorstep hub'],
  });
}

export default function ApplianceRepairCentersAliasLayout({ children }) {
  return children;
}
