import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/repair-service', {
    title: 'City-Wise Appliance Repair & Service Centers | Doorstep Hub',
    description:
      'Choose your city and appliance to book certified doorstep repair for AC, Refrigerator, Washing Machine, TV, Laptop, Microwave & Geyser.',
    keywords: ['city wise appliance repair', 'appliance service centers india', 'doorstep hub'],
  });
}

export default function AppliancesRepairServiceLayout({ children }) {
  return children;
}
