'use client';
import { VerticalAccountPortal } from '@/components/account/VerticalAccountPortal';
export default function AccountSalonsPage() {
  return (
    <VerticalAccountPortal
      verticalKey="unisex_salons"
      title="My Salon Appointments"
      subtitle="Upcoming & completed salon appointments, stylists & receipts"
      exploreHref="/spa-salon"
      actions={['Reschedule', 'Cancel']}
    />
  );
}
