import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/book-appointment', {
    title: 'Book Home & Appliance Repair Appointment | Doorstep Hub',
    description:
      'Schedule a same-day doorstep technician visit for AC, Refrigerator, Washing Machine, TV, Laptop, Microwave & Geyser repair with upfront pricing.',
    keywords: ['book appliance repair', 'book technician online', 'doorstep service appointment', 'doorstep hub'],
    image: 'https://doorstephub.com/d-hub-logo.png',
  });
}

export default function BookAppointmentLayout({ children }) {
  return children;
}
