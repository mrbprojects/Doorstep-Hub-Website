import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/featured', {
    title: 'Featured Home Appliance Repair Services Near You | Doorstep Hub',
    description:
      'Book top-rated doorstep repair services for AC, Refrigerator, Washing Machine, LED TV, Microwave, Geyser, RO Purifier & Laptop with verified technicians and 30–90 days warranty.',
    keywords: [
      'featured appliance repair services',
      'home appliance repair near me',
      'ac fridge washing machine repair',
      'doorstep appliance technicians',
      'doorstep hub',
    ],
  });
}

export default function AppliancesFeaturedLayout({ children }) {
  return children;
}
