'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerBusinessesPage() {
  const { token } = useProviderAuth();
  const [businesses, setBusinesses] = useState([]);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const t = sessionStorage.getItem('pro_scoped_token') || token;
    if (!t) return;
    fetch(`${API_BASE}/my-businesses`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => setBusinesses(j?.data?.businesses || []))
      .catch(() => {});
  }, [token]);

  const switchTo = async (providerId) => {
    const t = sessionStorage.getItem('pro_scoped_token') || token;
    const res = await fetch(`${API_BASE}/my-businesses/switch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ providerId }),
    }).then((r) => r.json()).catch(() => null);
    if (res?.success && res?.data?.token) {
      sessionStorage.setItem('pro_scoped_token', res.data.token);
      sessionStorage.setItem('pro_active_biz_id', providerId);
      setMsg(`Switched active business to ${res.data.business?.businessName}`);
    }
  };

  return (
    <ProfessionalPortalShell title="My Businesses & Branches" subtitle="Server-authorised multi-business & branch switcher">
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-[#037166] text-xs font-semibold p-3 rounded-xl">{msg}</div>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {businesses.map((b) => (
          <div key={b.providerId} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-bold text-slate-900">{b.businessName}</div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#037166]">{b.accessRole}</span>
            </div>
            <div className="text-xs text-slate-600">{b.verticalLabel} • {b.branchName} • {b.cityName || 'India'}</div>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-600 pt-1">
              <span className="bg-slate-100 px-2 py-0.5 rounded">KYC: {b.kycStatus}</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">Profile: {b.profileCompletion}%</span>
              <span className="bg-slate-100 px-2 py-0.5 rounded">Plan: {b.subscriptionStatus}</span>
            </div>
            <button
              type="button"
              onClick={() => switchTo(b.providerId)}
              className="mt-2 px-4 py-2 rounded-xl bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a51]"
            >
              Switch to This Business
            </button>
          </div>
        ))}
      </div>
    </ProfessionalPortalShell>
  );
}
