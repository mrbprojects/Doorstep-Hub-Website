import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/centers', {
    title: 'Authorized & Nearby Appliance Repair Service Centers | Doorstep Hub',
    description:
      'Find top-rated appliance repair service centers near you for AC, Fridge, Washing Machine, TV, Laptop, and Microwave with doorstep pickup & repair.',
    keywords: ['appliance service centers near me', 'repair centers', 'doorstep hub centers'],
  });
}

export default function AppliancesCentersLayout({ children }) {
  return children;
}
