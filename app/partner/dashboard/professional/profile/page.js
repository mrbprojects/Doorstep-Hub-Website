'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerProfileKycPage() {
  const { token, profile } = useProviderAuth();
  const [biz, setBiz] = useState(null);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${API_BASE}/my-businesses`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => {
        const activeId = sessionStorage.getItem('pro_active_biz_id');
        const list = j?.data?.businesses || [];
        setBiz(list.find((b) => b.providerId === activeId) || list[0] || null);
      })
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Business Profile & KYC Verification" subtitle="Business identity, location, KYC & publication eligibility">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-slate-900">Business Details</h2>
          <div><strong>Name:</strong> {biz?.businessName || profile?.business_name || '—'}</div>
          <div><strong>Vertical:</strong> {biz?.verticalLabel || 'Professional Service'}</div>
          <div><strong>Branch:</strong> {biz?.branchName || 'Main Branch'}</div>
          <div><strong>City:</strong> {biz?.cityName || profile?.cityName || '—'}</div>
          <div><strong>Profile Completion:</strong> {biz?.profileCompletion ?? 80}%</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-slate-900">KYC &amp; Verification Status</h2>
          <div><strong>KYC Status:</strong> <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#037166] font-semibold">{biz?.kycStatus || profile?.kyc_status || 'pending'}</span></div>
          <div><strong>Verification Status:</strong> {biz?.verificationStatus || 'pending'}</div>
          <div><strong>Public Listing:</strong> {biz?.publicSlug ? `/b/${biz.publicSlug}` : 'Unpublished / Private'}</div>
          <p className="text-slate-500 pt-2">Upload Aadhaar, PAN &amp; business registration documents from the Partner Mobile App KYC screen or Super Admin verification desk.</p>
        </div>
      </div>
    </ProfessionalPortalShell>
  );
}
