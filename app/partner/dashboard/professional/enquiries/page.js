'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  DetailDrawer,
  EmptyState,
  ExportControl,
  LoadingSkeleton,
  SearchInput,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerEnquiriesPage() {
  const { token } = useProviderAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [verticalKey, setVerticalKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [msg, setMsg] = useState('');
  const [selected, setSelected] = useState(null);

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const bizRes = await proFetchJson('/my-businesses', { headers });
      const activeId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const list = bizRes?.json?.data?.businesses || [];
      const active = list.find((b) => b.providerId === activeId) || list[0];
      const vKey = active?.verticalKey || 'elder_care';
      setVerticalKey(vKey);

      const ep =
        vKey === 'elder_care' ? '/elder-care/enquiries'
        : vKey === 'pg_hostels' ? '/pg-hostels/dashboard'
        : vKey === 'unisex_salons' ? '/unisex-salons/dashboard'
        : vKey === 'pet_care' ? '/pet-care/dashboard'
        : vKey === 'religious_services' ? '/religious-services/dashboard'
        : '/crm/customers';

      const [res, reqRes, crmRes] = await Promise.all([
        proFetchJson(ep, { headers }),
        proFetchJson('/partner/requests', { headers }).catch(() => null),
        (vKey === 'unisex_salons' || vKey === 'pet_care')
          ? proFetchJson('/crm/customers', { headers }).catch(() => null)
          : Promise.resolve(null),
      ]);
      const d = res?.json?.data || {};
      const rows = d.items || d.enquiries || d.bookings || d.appointments || d.ceremonies || d.customers || [];
      const reqRows = Array.isArray(reqRes?.json?.data?.requests) ? reqRes.json.data.requests : [];
      const crmRows = Array.isArray(crmRes?.json?.data?.customers) ? crmRes.json.data.customers : [];
      setEnquiries([...reqRows, ...(Array.isArray(rows) ? rows : []), ...crmRows]);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddEnquiry = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !effectiveToken) return;
    const ep =
      verticalKey === 'pg_hostels' ? `${PRO_API_BASE}/pg-hostels/enquiries`
      : verticalKey === 'religious_services' ? `${PRO_API_BASE}/religious-services/enquiries`
      : verticalKey === 'elder_care' ? `${PRO_API_BASE}/elder-care/enquiries`
      : `${PRO_API_BASE}/crm/customers`;
    const res = await fetch(ep, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ customerName: name.trim(), name: name.trim(), fullName: name.trim(), customerPhone: phone.trim(), mobileNumber: phone.trim(), phone: phone.trim(), notes }),
    }).then((r) => r.json()).catch(() => null);
    setMsg(res?.message || (res?.success ? 'Enquiry added.' : 'Failed to create enquiry.'));
    if (res?.success) {
      setName('');
      setPhone('');
      setNotes('');
      load();
    }
  };

  const handleStatusUpdate = async (id, status) => {
    if (!id || !effectiveToken) return;
    const ep =
      verticalKey === 'elder_care' ? `${PRO_API_BASE}/elder-care/enquiries/${id}/status`
      : verticalKey === 'pg_hostels' ? `${PRO_API_BASE}/pg-hostels/enquiries/${id}/status`
      : verticalKey === 'religious_services' ? `${PRO_API_BASE}/religious-services/enquiries/${id}/status`
      : `${PRO_API_BASE}/partner/requests/${id}/respond`;
    await fetch(ep, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ status, action: status === 'converted' ? 'accept' : status }),
    }).catch(() => {});
    setMsg(`Enquiry status updated to ${status}.`);
    setSelected(null);
    load();
  };

  const filtered = enquiries.filter((e) => {
    const q = search.trim().toLowerCase();
    const matchSearch = !q || JSON.stringify(e).toLowerCase().includes(q);
    const st = String(e.status || 'new').toLowerCase();
    const matchStatus = statusFilter === 'all' || st === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <ProfessionalPortalShell title="Enquiries & Lead Management" subtitle="Track, follow up, and convert customer enquiries into visits or bookings">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <SectionCard title="New Enquiry / Walk-In Lead">
        <form onSubmit={handleAddEnquiry} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Customer Name *" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone *" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Requirement / Notes" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Enquiry
          </button>
        </form>
      </SectionCard>

      <SectionCard
        title={`Enquiries (${filtered.length})`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search name, phone..." className="w-full sm:w-44" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="border border-[#E2E8F0] rounded-[6px] px-2.5 py-1.5 text-xs bg-white">
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="pending">Pending</option>
              <option value="follow_up">Follow-up</option>
              <option value="converted">Converted</option>
              <option value="closed">Closed</option>
            </select>
            <ExportControl
              filename="enquiries.csv"
              headers={['Name', 'Phone', 'Service/Notes', 'Status']}
              rows={filtered.map((x) => [x.customerName || x.name || '', x.customerPhone || x.phone || '', x.serviceName || x.careCategory || x.notes || '', x.status || 'new'])}
            />
            <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5 text-[#037166]" />
            </button>
          </div>
        }
      >
        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No enquiries match" description="New customer enquiries from Website & App appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Ref</th>
                  <th className="p-2.5">Customer</th>
                  <th className="p-2.5">Contact</th>
                  <th className="p-2.5">Requirement</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((eq, i) => (
                  <tr key={eq._id || i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-mono text-[11px] text-[#64748B]">{eq.enquiryNumber || eq.bookingCode || (eq._id ? String(eq._id).slice(-8) : '—')}</td>
                    <td className="p-2.5 font-semibold text-[#172B3A]">{eq.enquirer?.fullName || eq.customerName || eq.name || 'Customer'}</td>
                    <td className="p-2.5 text-[#64748B]">{eq.enquirer?.mobileNumber || eq.customerPhone || eq.phone || eq.customerEmail || '—'}</td>
                    <td className="p-2.5 text-[#172B3A]">{eq.senior?.careRequirements || eq.serviceName || eq.careCategory || eq.remarks || eq.notes || 'Enquiry'}</td>
                    <td className="p-2.5"><StatusBadge status={eq.status || 'new'} /></td>
                    <td className="p-2.5">
                      <button type="button" onClick={() => setSelected(eq)} className="px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#037166] hover:bg-slate-50">
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>

      <DetailDrawer
        open={Boolean(selected)}
        title={selected?.enquirer?.fullName || selected?.customerName || selected?.name || 'Enquiry Detail'}
        subtitle={selected?.enquirer?.mobileNumber || selected?.customerPhone || selected?.phone || ''}
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0] space-y-1">
              <div><span className="text-[#64748B]">Reference:</span> <strong className="font-mono">{selected.enquiryNumber || selected.bookingCode || selected._id || '—'}</strong></div>
              <div><span className="text-[#64748B]">Status:</span> <StatusBadge status={selected.status || 'new'} /></div>
              <div><span className="text-[#64748B]">Requirement:</span> <strong>{selected.senior?.careRequirements || selected.serviceName || selected.careCategory || selected.remarks || selected.notes || '—'}</strong></div>
            </div>
            {selected._id && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => handleStatusUpdate(selected._id, 'follow_up')} className="px-3 py-1.5 rounded-[6px] bg-amber-50 border border-amber-200 text-[#B45309] font-semibold">Mark Follow-Up</button>
                <button type="button" onClick={() => handleStatusUpdate(selected._id, 'converted')} className="px-3 py-1.5 rounded-[6px] bg-[#037166] text-white font-semibold">Convert</button>
                <button type="button" onClick={() => handleStatusUpdate(selected._id, 'closed')} className="px-3 py-1.5 rounded-[6px] border border-[#E2E8F0] font-semibold">Close</button>
              </div>
            )}
          </div>
        )}
      </DetailDrawer>
    </ProfessionalPortalShell>
  );
}
