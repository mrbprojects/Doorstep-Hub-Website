import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/verified', {
    title: 'Verified & Trusted Appliance Repair Partners | Doorstep Hub',
    description:
      'Book background-verified appliance repair technicians and authorized service partners near you with transparent pricing and warranty.',
    keywords: ['verified appliance technicians', 'trusted repair centers', 'doorstep hub'],
  });
}

export default function AppliancesVerifiedLayout({ children }) {
  return children;
}
