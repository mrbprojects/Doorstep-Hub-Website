'use client';
import { VerticalAccountPortal } from '@/components/account/VerticalAccountPortal';
export default function AccountPGHostelsPage() {
  return (
    <VerticalAccountPortal
      verticalKey="pg_hostels"
      title="My PG & Hostel"
      subtitle="Enquiries, property visits, rent ledger, complaints & checkout notice"
      exploreHref="/pghostels"
      actions={['Raise Complaint', 'Submit Notice', 'Request Checkout']}
    />
  );
}
