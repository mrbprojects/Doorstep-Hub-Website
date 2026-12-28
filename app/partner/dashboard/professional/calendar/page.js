'use client';

import { useEffect, useState } from 'react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  KPIStatCard,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';
import { Calendar, CheckCircle2, Clock, Plus, RefreshCw } from 'lucide-react';

export default function PartnerCalendarBookingsPage() {
  const [verticalKey, setVerticalKey] = useState('');
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');

  const getToken = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || '';

  const load = async () => {
    const t = getToken();
    if (!t) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${t}` };
      const j = await fetch(`${PRO_API_BASE}/my-businesses`, { headers }).then((r) => r.json());
      const activeId = sessionStorage.getItem('pro_active_biz_id');
      const list = j?.data?.businesses || [];
      const active = list.find((b) => b.providerId === activeId) || list[0];
      if (!active) {
        setLoading(false);
        return;
      }
      setVerticalKey(active.verticalKey);
      const ep =
        active.verticalKey === 'pg_hostels' ? `${PRO_API_BASE}/pg-hostels/dashboard`
        : active.verticalKey === 'unisex_salons' ? `${PRO_API_BASE}/unisex-salons/dashboard`
        : active.verticalKey === 'pet_care' ? `${PRO_API_BASE}/pet-care/dashboard`
        : active.verticalKey === 'religious_services' ? `${PRO_API_BASE}/religious-services/dashboard`
        : `${PRO_API_BASE}/elder-care/dashboard`;
      const [d, reqRes, visRes] = await Promise.all([
        fetch(ep, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${PRO_API_BASE}/partner/requests`, { headers }).then((r) => r.json()).catch(() => null),
        active.verticalKey === 'elder_care'
          ? fetch(`${PRO_API_BASE}/elder-care/visits`, { headers }).then((r) => r.json()).catch(() => null)
          : Promise.resolve(null),
      ]);
      const vRows =
        d?.data?.appointments ||
        d?.data?.bookings ||
        d?.data?.ceremonies ||
        d?.data?.visits ||
        [];
      const ecVisits = Array.isArray(visRes?.data?.items) ? visRes.data.items : Array.isArray(visRes?.data?.visits) ? visRes.data.visits : [];
      const reqRows = Array.isArray(reqRes?.data?.requests) ? reqRes.data.requests : Array.isArray(reqRes?.data) ? reqRes.data : [];
      const merged = [...ecVisits, ...reqRows, ...(Array.isArray(vRows) ? vRows : [])];
      setItems(merged);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusAction = async (id, action) => {
    const t = getToken();
    if (!t || !id) return;
    const r = await fetch(`${PRO_API_BASE}/partner/requests/${id}/respond`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ action }),
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || `Updated status: ${action}`);
    load();
  };

  const filtered = items.filter((it) => {
    if (filter === 'all') return true;
    return String(it.status || 'pending').toLowerCase() === filter;
  });

  return (
    <ProfessionalPortalShell title="Calendar, Bookings & Operations" subtitle="Interactive schedule, confirmations, completions & cancellations">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Total Scheduled" value={items.length} icon={Calendar} />
        <KPIStatCard label="Pending" value={items.filter((x) => ['pending', 'requested'].includes(String(x.status || '').toLowerCase())).length} icon={Clock} accent="#B45309" />
        <KPIStatCard label="Confirmed" value={items.filter((x) => String(x.status || '').toLowerCase() === 'confirmed').length} icon={CheckCircle2} accent="#2563EB" />
        <KPIStatCard label="Completed" value={items.filter((x) => String(x.status || '').toLowerCase() === 'completed').length} icon={CheckCircle2} accent="#15803D" />
      </div>

      <SectionCard
        title="Schedule Queue"
        subtitle={`Active vertical: ${verticalKey || 'Workspace'}`}
        action={
          <div className="flex items-center gap-2 flex-wrap">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-2.5 py-1 rounded-[6px] text-xs font-semibold capitalize ${
                  filter === f ? 'bg-[#037166] text-white' : 'bg-[#F5F7FA] text-[#64748B] border border-[#E2E8F0]'
                }`}
              >
                {f}
              </button>
            ))}
            <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
            </button>
          </div>
        }
      >
        {loading ? (
          <div className="text-xs text-[#64748B] py-6 text-center">Loading schedule...</div>
        ) : filtered.length === 0 ? (
          <EmptyState title="No bookings in this view" description="Customer bookings and scheduled visits will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Customer / Visitor</th>
                  <th className="p-2.5">Service / Visit</th>
                  <th className="p-2.5">Date &amp; Slot</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((b, i) => (
                  <tr key={b._id || i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-[#172B3A]">
                      {b.customerName || b.visitorName || b.name || 'Customer'}
                      <div className="text-[11px] font-normal text-[#64748B]">{b.mobileNumber || b.customerPhone || b.phone || '—'}</div>
                    </td>
                    <td className="p-2.5 text-[#172B3A]">{b.serviceName || b.ceremonyName || b.purposeOfVisit || b.purpose || b.type || 'Booking'}</td>
                    <td className="p-2.5 text-[#64748B]">{b.preferredDate || b.visitDate || b.appointmentDate || b.ceremonyDate || '—'} {b.slotLabel || b.slotStart || b.preferredTime || b.slotTime || ''}</td>
                    <td className="p-2.5"><StatusBadge status={b.status || 'pending'} /></td>
                    <td className="p-2.5">
                      {b._id && (
                        <div className="flex flex-wrap gap-1.5">
                          <button type="button" onClick={() => handleStatusAction(b._id, 'accept')} className="px-2 py-1 rounded-[6px] bg-[#037166] text-white text-[11px] font-semibold">Accept</button>
                          <button type="button" onClick={() => handleStatusAction(b._id, 'complete')} className="px-2 py-1 rounded-[6px] border border-[#E2E8F0] text-[11px] font-semibold">Complete</button>
                          <button type="button" onClick={() => handleStatusAction(b._id, 'reject')} className="px-2 py-1 rounded-[6px] border border-red-200 text-[#DC2626] text-[11px] font-semibold">Cancel</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </ProfessionalPortalShell>
  );
}
