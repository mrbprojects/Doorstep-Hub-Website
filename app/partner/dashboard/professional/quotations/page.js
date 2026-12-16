'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerQuotationsPage() {
  const { token } = useProviderAuth();
  const [quotations, setQuotations] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [serviceTitle, setServiceTitle] = useState('');
  const [subtotal, setSubtotal] = useState('');
  const [discount, setDiscount] = useState('0');

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${API_BASE}/finance/quotations`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .catch(() => null);
    setQuotations(res?.data?.quotations || []);
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t) return;
    await fetch(`${API_BASE}/finance/quotations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ customerName, serviceTitle, subtotal: Number(subtotal), discount: Number(discount) }),
    });
    setCustomerName(''); setServiceTitle(''); setSubtotal(''); setDiscount('0');
    load();
  };

  return (
    <ProfessionalPortalShell title="Digital Quotations & Estimates" subtitle="Create partner-owned estimates with direct customer billing">
      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3">
        <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Customer Name *" className="border rounded-xl px-3 py-2 text-xs" />
        <input required value={serviceTitle} onChange={(e) => setServiceTitle(e.target.value)} placeholder="Service / Package *" className="border rounded-xl px-3 py-2 text-xs" />
        <input required type="number" value={subtotal} onChange={(e) => setSubtotal(e.target.value)} placeholder="Amount ₹ *" className="border rounded-xl px-3 py-2 text-xs" />
        <input type="number" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="Discount ₹" className="border rounded-xl px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#037166] text-white font-semibold rounded-xl py-2 text-xs">Create Quotation</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Quote #</th><th className="p-2.5">Customer</th><th className="p-2.5">Total</th><th className="p-2.5">Valid Until</th><th className="p-2.5">Status</th></tr>
          </thead>
          <tbody>
            {quotations.length === 0 ? (
              <tr><td colSpan={5} className="p-4 text-center text-slate-500">No quotations created yet.</td></tr>
            ) : quotations.map((q) => (
              <tr key={q._id} className="border-t">
                <td className="p-2.5 font-semibold">{q.quotationNumber}</td>
                <td className="p-2.5">{q.customerName}</td>
                <td className="p-2.5 font-bold text-[#037166]">₹{Number(q.totalAmountInr || 0).toLocaleString('en-IN')}</td>
                <td className="p-2.5">{q.validUntil}</td>
                <td className="p-2.5">{q.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
