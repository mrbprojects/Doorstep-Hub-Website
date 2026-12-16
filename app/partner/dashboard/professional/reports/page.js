'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerReportsPage() {
  const { token } = useProviderAuth();
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    const t = sessionStorage.getItem('pro_scoped_token') || token;
    if (!t) return;
    fetch(`${API_BASE}/professional-analytics/partner?period=30d`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => setAnalytics(j?.data || null))
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Business Reports & Exports" subtitle="Performance metrics, collections & CSV export">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Total Enquiries (30d)</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{analytics?.summary?.totalEnquiries ?? 0}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Completed Operations</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{analytics?.summary?.completedOperations ?? 0}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="text-xs text-slate-500">Direct Collections</div>
          <div className="text-2xl font-extrabold text-[#037166] mt-1">₹{Number(analytics?.summary?.totalCollectionsInr ?? 0).toLocaleString('en-IN')}</div>
        </div>
      </div>
    </ProfessionalPortalShell>
  );
}
