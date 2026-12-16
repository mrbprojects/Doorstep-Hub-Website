'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';
const STAGES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Scheduled', 'Quotation Shared', 'Converted', 'Lost', 'Closed'];

export default function PartnerCustomersCrmPage() {
  const { token } = useProviderAuth();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [stage, setStage] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (stage) qs.set('stage', stage);
    const res = await fetch(`${API_BASE}/crm/customers?${qs.toString()}`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .catch(() => null);
    setCustomers(res?.data?.customers || []);
  }, [token, search, stage]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t) return;
    await fetch(`${API_BASE}/crm/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ name, phone, notes, stage: 'New', source: 'Partner Web' }),
    });
    setName(''); setPhone(''); setNotes('');
    load();
  };

  return (
    <ProfessionalPortalShell title="Customers & CRM Pipeline" subtitle="Manage customers, lead stages, follow-ups & notes">
      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer Name *" className="border rounded-xl px-3 py-2 text-xs" />
        <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="border rounded-xl px-3 py-2 text-xs" />
        <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Requirement / Notes" className="border rounded-xl px-3 py-2 text-xs" />
        <button type="submit" className="bg-[#037166] text-white font-semibold rounded-xl py-2 text-xs">+ Add Customer</button>
      </form>

      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap gap-3">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer..." className="border rounded-xl px-3 py-2 text-xs min-w-[220px]" />
          <select value={stage} onChange={(e) => setStage(e.target.value)} className="border rounded-xl px-3 py-2 text-xs bg-white">
            <option value="">All Stages</option>
            {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600">
              <tr><th className="p-2.5">Name</th><th className="p-2.5">Phone</th><th className="p-2.5">Source</th><th className="p-2.5">Stage</th><th className="p-2.5">Notes</th></tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr><td colSpan={5} className="p-4 text-center text-slate-500">No CRM customers recorded yet.</td></tr>
              ) : customers.map((c) => (
                <tr key={c._id} className="border-t">
                  <td className="p-2.5 font-semibold">{c.name}</td>
                  <td className="p-2.5">{c.phone}</td>
                  <td className="p-2.5">{c.source}</td>
                  <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#037166] font-semibold">{c.stage}</span></td>
                  <td className="p-2.5 text-slate-500">{c.notes || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ProfessionalPortalShell>
  );
}
