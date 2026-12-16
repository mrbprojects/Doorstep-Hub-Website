'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function PartnerDocumentCentrePage() {
  const { token } = useProviderAuth();
  const [docs, setDocs] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${PRO_API_BASE}/invoices/immutable`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => setDocs(Array.isArray(j?.data) ? j.data : []))
      .catch(() => {});
  }, [token]);

  const filtered = docs.filter((d) =>
    `${d.invoiceNumber} ${d.customer?.name} ${d.documentTitle}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <ProfessionalPortalShell title="Document Centre" subtitle="Search, preview, and download partner-issued financial PDFs">
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
        <input
          className="w-full border border-slate-200 rounded-xl px-3 py-2 text-xs"
          placeholder="Search invoice #, customer or document type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((d) => (
            <div key={d._id} className="border border-slate-200 rounded-xl p-3.5 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-slate-900">{d.invoiceNumber} • {d.documentTitle}</div>
                <div className="text-[11px] text-slate-500">Customer: {d.customer?.name} • ₹{d.totalAmount}</div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const t = sessionStorage.getItem('pro_scoped_token') || token;
                  const resp = await fetch(`${PRO_API_BASE}/invoices/immutable/${d._id}/pdf`, { headers: { Authorization: `Bearer ${t}` } });
                  window.open(URL.createObjectURL(await resp.blob()), '_blank');
                }}
                className="px-3 py-1.5 rounded-lg bg-[#037166] text-white text-xs font-semibold"
              >
                Open PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    </ProfessionalPortalShell>
  );
}
