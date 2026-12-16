'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerInvoicesCollectionsPage() {
  const { token } = useProviderAuth();
  const [invoices, setInvoices] = useState([]);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${API_BASE}/my-businesses`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then(async (j) => {
        const activeId = sessionStorage.getItem('pro_active_biz_id');
        const list = j?.data?.businesses || [];
        const active = list.find((b) => b.providerId === activeId) || list[0];
        if (!active) return;
        const ep =
          active.verticalKey === 'unisex_salons' ? `${API_BASE}/unisex-salons/dashboard`
          : active.verticalKey === 'pet_care' ? `${API_BASE}/pet-care/dashboard`
          : active.verticalKey === 'religious_services' ? `${API_BASE}/religious-services/dashboard`
          : `${API_BASE}/elder-care/dashboard`;
        const d = await fetch(ep, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()).catch(() => null);
        const rows = d?.data?.invoices || d?.data?.receipts || [];
        setInvoices(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Invoices, Collections & Outstanding Dues" subtitle="Partner-issued direct customer invoices • 0% Doorstep Hub commission">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Invoice / Receipt #</th><th className="p-2.5">Customer</th><th className="p-2.5">Amount</th><th className="p-2.5">Mode</th></tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center text-slate-500">No partner invoices recorded yet.</td></tr>
            ) : invoices.map((inv, i) => (
              <tr key={inv._id || i} className="border-t">
                <td className="p-2.5 font-semibold">{inv.invoiceNumber || inv.receiptNumber || `INV-${i + 1}`}</td>
                <td className="p-2.5">{inv.customerName || inv.petName || inv.devoteeName || '—'}</td>
                <td className="p-2.5 font-bold text-[#037166]">₹{Number(inv.paidAmountInr ?? inv.totalAmountInr ?? inv.amountInr ?? 0).toLocaleString('en-IN')}</td>
                <td className="p-2.5">{inv.paymentMode || 'DIRECT_TO_PARTNER'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
