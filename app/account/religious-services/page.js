'use client';
import { VerticalAccountPortal } from '@/components/account/VerticalAccountPortal';
export default function AccountReligiousPage() {
  return (
    <VerticalAccountPortal
      verticalKey="religious_services"
      title="My Religious Services"
      subtitle="Ceremony enquiries, quotations, muhurtham, samagri & receipts"
      exploreHref="/religious-services"
      actions={['Reschedule', 'Cancel']}
    />
  );
}
