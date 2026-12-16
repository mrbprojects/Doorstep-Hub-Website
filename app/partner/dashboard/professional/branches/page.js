'use client';

import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';

export default function PartnerBranchesPage() {
  return (
    <ProfessionalPortalShell title="Branches & Permissions" subtitle="Multi-branch configuration and role-based access control">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 text-xs text-slate-600">
        Main Branch active. Branch managers, accountants, and staff permissions are enforced server-side.
      </div>
    </ProfessionalPortalShell>
  );
}
