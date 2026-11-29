import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/select-service', {
    title: 'Select Appliance, Brand & Book Doorstep Repair | Doorstep Hub',
    description:
      'Pick your appliance category, brand, and exact issue to get transparent pricing and book a certified technician at your doorstep.',
    keywords: ['select appliance repair', 'brand service center', 'doorstep repair booking'],
  });
}

export default function AppliancesSelectServiceLayout({ children }) {
  return children;
}
