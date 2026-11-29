import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/explore', {
    title: 'Explore All Home Appliance Repair Services | Doorstep Hub',
    description:
      'Explore doorstep repair services for AC, Refrigerator, Washing Machine, LED/Smart TV, Laptop, Desktop, Microwave Oven, Geyser & RO Water Purifier.',
    keywords: ['explore appliance repair', 'home appliance services', 'doorstep repair near me'],
  });
}

export default function AppliancesExploreLayout({ children }) {
  return children;
}
