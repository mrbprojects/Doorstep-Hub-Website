import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/appliances/book-appointment', {
    title: 'Book Appliance Repair Appointment Online | Doorstep Hub',
    description:
      'Book verified appliance repair technicians at your doorstep in 60 seconds. Same-day service, genuine spare parts, and 30–90 days warranty.',
    keywords: ['book appliance repair', 'doorstep appliance service', 'appliance technician booking'],
  });
}

export default function AppliancesBookAppointmentLayout({ children }) {
  return children;
}
