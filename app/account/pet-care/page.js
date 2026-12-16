'use client';
import { VerticalAccountPortal } from '@/components/account/VerticalAccountPortal';
export default function AccountPetCarePage() {
  return (
    <VerticalAccountPortal
      verticalKey="pet_care"
      title="My Pet Care"
      subtitle="Pet profiles, grooming appointments, boarding stays & receipts"
      exploreHref="/pet-care"
      actions={['Reschedule', 'Cancel']}
    />
  );
}
