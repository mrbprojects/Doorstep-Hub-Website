'use client';

import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';

export default function PartnerInventoryPage() {
  return (
    <ProfessionalPortalShell title="Inventory & Resources" subtitle="Rooms, beds, chairs, kennels, and consumable stock">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 text-xs text-slate-600">
        Manage vertical resources (rooms, beds, styling chairs, kennels, samagri kits) synced with your active business workspace.
      </div>
    </ProfessionalPortalShell>
  );
}
