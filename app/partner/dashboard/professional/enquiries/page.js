'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerEnquiriesFollowupsPage() {
  const { token } = useProviderAuth();
  const [enquiries, setEnquiries] = useState([]);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${API_BASE}/crm/customers`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => setEnquiries(j?.data?.customers || []))
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Enquiries & Follow-Ups Pipeline" subtitle="Track Website, App, QR & Walk-in leads with follow-up reminders">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Lead</th><th className="p-2.5">Mobile</th><th className="p-2.5">Source</th><th className="p-2.5">Stage</th><th className="p-2.5">Notes</th></tr>
          </thead>
          <tbody>
            {enquiries.length === 0 ? (
              <tr><td colSpan={5} className="p-4 text-center text-slate-500">No enquiries or follow-ups queued.</td></tr>
            ) : enquiries.map((e) => (
              <tr key={e._id} className="border-t">
                <td className="p-2.5 font-semibold">{e.name}</td>
                <td className="p-2.5">{e.phone}</td>
                <td className="p-2.5">{e.source}</td>
                <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#037166] font-semibold">{e.stage}</span></td>
                <td className="p-2.5 text-slate-500">{e.notes || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
