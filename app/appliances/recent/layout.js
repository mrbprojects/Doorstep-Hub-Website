import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/recent', {
    title: 'Recently Added Appliance Repair Services | Doorstep Hub',
    description:
      'Browse newly added doorstep appliance repair and maintenance services across major Indian cities with verified technicians.',
    keywords: ['recent appliance services', 'new repair services', 'doorstep hub'],
  });
}

export default function AppliancesRecentLayout({ children }) {
  return children;
}
