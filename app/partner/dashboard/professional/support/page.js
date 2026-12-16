'use client';

import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';

export default function PartnerSupportSettingsPage() {
  return (
    <ProfessionalPortalShell title="Help, Support & Account Settings" subtitle="Doorstep Hub Professional Partner assistance & security preferences">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-slate-900">Partner Support</h2>
          <p className="text-slate-600">Need help with KYC verification, room/catalogue setup, or subscription billing?</p>
          <p className="font-semibold text-[#037166]">Support Helpline: +91 88866 88666</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-slate-900">Account &amp; Business Model</h2>
          <p className="text-slate-600">Model: Subscription-Only Business Software • 0% Booking Commission • Direct Partner Collections.</p>
        </div>
      </div>
    </ProfessionalPortalShell>
  );
}
