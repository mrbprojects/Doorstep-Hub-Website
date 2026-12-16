'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function PartnerInvoicesCollectionsPage() {
  const { token } = useProviderAuth();
  const [invoices, setInvoices] = useState([]);
  const [custName, setCustName] = useState('');
  const [serviceName, setServiceName] = useState('');
  const [amount, setAmount] = useState('1500');
  const [paidAmount, setPaidAmount] = useState('1500');
  const [msg, setMsg] = useState('');

  const getTok = () =>
    (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${PRO_API_BASE}/invoices/immutable`, {
      headers: { Authorization: `Bearer ${t}` },
    })
      .then((r) => r.json())
      .catch(() => null);
    setInvoices(Array.isArray(res?.data) ? res.data : []);
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t || !custName.trim() || !serviceName.trim()) return;
    const res = await fetch(`${PRO_API_BASE}/invoices/immutable`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({
        customer: { name: custName },
        lineItems: [{ name: serviceName, qty: 1, rate: Number(amount), amount: Number(amount) }],
        paidAmount: Number(paidAmount),
        paymentMethod: 'UPI',
      }),
    }).then((r) => r.json());
    if (res?.success) {
      setMsg(`Issued ${res.data.invoiceNumber} by ${res.data.issuerSnapshot?.tradeName}`);
      setCustName('');
      setServiceName('');
      load();
    }
  };

  const handleDownloadPdf = async (id) => {
    const t = getTok();
    if (!t) return;
    const resp = await fetch(`${PRO_API_BASE}/invoices/immutable/${id}/pdf`, {
      headers: { Authorization: `Bearer ${t}` },
    });
    const blob = await resp.blob();
    window.open(URL.createObjectURL(blob), '_blank');
  };

  return (
    <ProfessionalPortalShell
      title="Invoices, Collections & Outstanding Dues"
      subtitle="Partner-issued immutable customer invoices • 0% Doorstep Hub commission"
    >
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-2 rounded-xl text-xs font-semibold">
          {msg}
        </div>
      )}
      <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Customer Name" value={custName} onChange={(e) => setCustName(e.target.value)} required />
        <input className="border rounded-xl px-3 py-2 text-xs" placeholder="Service / Item" value={serviceName} onChange={(e) => setServiceName(e.target.value)} required />
        <input className="border rounded-xl px-3 py-2 text-xs" type="number" placeholder="Total ₹" value={amount} onChange={(e) => setAmount(e.target.value)} required />
        <input className="border rounded-xl px-3 py-2 text-xs" type="number" placeholder="Paid ₹" value={paidAmount} onChange={(e) => setPaidAmount(e.target.value)} required />
        <button type="submit" className="bg-[#037166] text-white rounded-xl px-4 py-2 text-xs font-bold">
          Issue Partner Invoice
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-2.5">Invoice #</th>
              <th className="p-2.5">Issuer</th>
              <th className="p-2.5">Customer</th>
              <th className="p-2.5">Total</th>
              <th className="p-2.5">Balance</th>
              <th className="p-2.5">Status</th>
              <th className="p-2.5">PDF</th>
            </tr>
          </thead>
          <tbody>
            {invoices.length === 0 ? (
              <tr><td colSpan={7} className="p-4 text-center text-slate-500">No partner invoices issued yet.</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv._id} className="border-t">
                  <td className="p-2.5 font-semibold">{inv.invoiceNumber}</td>
                  <td className="p-2.5">{inv.issuerSnapshot?.tradeName || 'Partner'}</td>
                  <td className="p-2.5">{inv.customer?.name || '—'}</td>
                  <td className="p-2.5 font-bold text-[#037166]">₹{Number(inv.totalAmount || 0).toLocaleString('en-IN')}</td>
                  <td className="p-2.5">₹{Number(inv.balanceDue || 0).toLocaleString('en-IN')}</td>
                  <td className="p-2.5 uppercase">{inv.paymentStatus}</td>
                  <td className="p-2.5">
                    <button type="button" onClick={() => handleDownloadPdf(inv._id)} className="text-[#037166] font-bold underline">
                      Download PDF
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
