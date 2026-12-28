'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BedDouble,
  Building2,
  CreditCard,
  DoorOpen,
  MessageSquare,
  Plus,
  Users,
  Wrench,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import {
  EmptyState,
  formatInr,
  KPIStatCard,
  MiniBarChart,
  SectionCard,
  StatusBadge,
} from '../PartnerDesignSystem';

export function PgHostelsDashboard({ token, dashboardData, onRefresh, onNotify }) {
  const d = dashboardData || {};
  const rooms = Array.isArray(d.rooms) ? d.rooms : [];
  const tenants = Array.isArray(d.tenants) ? d.tenants : [];
  const enquiries = Array.isArray(d.enquiries) ? d.enquiries : [];
  const invoices = Array.isArray(d.invoices) ? d.invoices : [];
  const complaints = Array.isArray(d.complaints) ? d.complaints : [];

  const totalBeds = Number(d.totalBeds ?? rooms.reduce((s, r) => s + Number(r.totalBeds || 0), 0));
  const occupiedBeds = Number(d.occupiedBeds ?? rooms.reduce((s, r) => s + Number(r.occupiedBeds || 0), 0));
  const availableBeds = Math.max(0, totalBeds - occupiedBeds);
  const occupancyRate = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const rentExpected = invoices.reduce((s, i) => s + Number(i.totalAmount || i.amount || 0), 0);
  const rentCollected = invoices.reduce((s, i) => s + Number(i.paidAmount || (i.status === 'paid' ? i.totalAmount || i.amount : 0) || 0), 0);
  const outstandingRent = Math.max(0, rentExpected - rentCollected);

  const [quickModal, setQuickModal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [roomNo, setRoomNo] = useState('');
  const [beds, setBeds] = useState('2');
  const [rent, setRent] = useState('8500');
  const [tenantName, setTenantName] = useState('');
  const [tenantPhone, setTenantPhone] = useState('');
  const [tenantRoomId, setTenantRoomId] = useState('');

  const hdrs = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    if (!roomNo.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/pg-hostels/rooms`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          roomNumber: roomNo.trim(),
          totalBeds: Number(beds || 1),
          actualPrice: Number(rent || 0),
          offerPrice: Number(rent || 0),
        }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'PG room created.' : 'Failed to create room.'));
      if (r?.success) {
        setRoomNo('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleOnboardTenant = async (e) => {
    e.preventDefault();
    if (!tenantName.trim() || !tenantPhone.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/pg-hostels/tenants`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          tenantName: tenantName.trim(),
          phone: tenantPhone.trim(),
          roomId: tenantRoomId || rooms[0]?._id || undefined,
          monthlyRent: Number(rent || 0),
        }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Tenant onboarded.' : 'Failed to onboard tenant.'));
      if (r?.success) {
        setTenantName('');
        setTenantPhone('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const sharingBreakdown = Object.entries(
    rooms.reduce((acc, r) => {
      const label = `${r.totalBeds || 1}-Sharing`;
      acc[label] = (acc[label] || 0) + Number(r.totalBeds || 1);
      return acc;
    }, {})
  ).map(([label, value]) => ({ label, value, display: `${value} beds`, color: '#2563EB' }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Total Rooms" value={rooms.length} subtext="Configured PG rooms" href="/partner/dashboard/professional/inventory" icon={DoorOpen} />
        <KPIStatCard label="Total Beds" value={totalBeds} subtext={`${occupancyRate}% occupied`} href="/partner/dashboard/professional/inventory" icon={BedDouble} />
        <KPIStatCard label="Available Beds" value={availableBeds} subtext="Ready to allocate" href="/partner/dashboard/professional/inventory" icon={Building2} accent="#15803D" />
        <KPIStatCard label="Active Tenants" value={tenants.filter((t) => t.status !== 'checked_out').length} subtext="Current residents" href="/partner/dashboard/professional/customers" icon={Users} />
        <KPIStatCard label="Rent Expected" value={formatInr(rentExpected)} subtext="Current billing cycle" href="/partner/dashboard/professional/invoices" icon={CreditCard} />
        <KPIStatCard label="Rent Collected" value={formatInr(rentCollected)} subtext="Settled payments" href="/partner/dashboard/professional/invoices" icon={CreditCard} accent="#15803D" />
        <KPIStatCard label="Outstanding Rent" value={formatInr(outstandingRent)} subtext="Pending dues" href="/partner/dashboard/professional/invoices" icon={CreditCard} accent="#B45309" />
        <KPIStatCard label="New Enquiries & Tickets" value={enquiries.length + complaints.filter((c) => c.status !== 'resolved').length} subtext={`${enquiries.length} enquiries • ${complaints.length} tickets`} href="/partner/dashboard/professional/enquiries" icon={MessageSquare} />
      </div>

      <SectionCard title="PG & Hostel Quick Actions" subtitle="Manage rooms, tenant onboarding, rent collection & notices">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setQuickModal(quickModal === 'room' ? '' : 'room')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Room
          </button>
          <button type="button" onClick={() => setQuickModal(quickModal === 'tenant' ? '' : 'tenant')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            <Plus className="w-3.5 h-3.5 text-[#037166]" /> Onboard Tenant
          </button>
          <Link href="/partner/dashboard/professional/invoices" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Rent &amp; Receipts
          </Link>
          <Link href="/partner/dashboard/professional/calendar" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Property Visits
          </Link>
        </div>

        {quickModal === 'room' && (
          <form onSubmit={handleAddRoom} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input value={roomNo} onChange={(e) => setRoomNo(e.target.value)} placeholder="Room No (e.g. PG-201)" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input type="number" min="1" value={beds} onChange={(e) => setBeds(e.target.value)} placeholder="Beds (Sharing)" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input type="number" min="0" value={rent} onChange={(e) => setRent(e.target.value)} placeholder="Monthly Rent ₹" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save PG Room'}
            </button>
          </form>
        )}

        {quickModal === 'tenant' && (
          <form onSubmit={handleOnboardTenant} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input value={tenantName} onChange={(e) => setTenantName(e.target.value)} placeholder="Tenant Full Name" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input value={tenantPhone} onChange={(e) => setTenantPhone(e.target.value)} placeholder="10-digit Phone" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <select value={tenantRoomId} onChange={(e) => setTenantRoomId(e.target.value)} className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs">
              <option value="">Select Room</option>
              {rooms.map((r) => (
                <option key={r._id} value={r._id}>{r.roomNumber || r.roomName}</option>
              ))}
            </select>
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Onboarding...' : 'Onboard Tenant'}
            </button>
          </form>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Bed Sharing Breakdown" subtitle={`Occupancy Rate: ${occupancyRate}%`}>
          <MiniBarChart items={sharingBreakdown} emptyLabel="Add rooms in Rooms & Beds to view sharing breakdown." />
        </SectionCard>

        <SectionCard title="Active Tenants" action={<Link href="/partner/dashboard/professional/customers" className="text-xs font-semibold text-[#037166] hover:underline">Directory</Link>}>
          {tenants.length === 0 ? (
            <EmptyState title="No active tenants" description="Onboarded PG & Hostel tenants appear here." />
          ) : (
            <div className="space-y-2.5">
              {tenants.slice(0, 5).map((t, i) => (
                <div key={t._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{t.tenantName || t.name || 'Tenant'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{t.phone || '—'} • {formatInr(t.monthlyRent || 0)}/mo</div>
                  </div>
                  <StatusBadge status={t.status || 'active'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Recent Enquiries & Notices" action={<Link href="/partner/dashboard/professional/enquiries" className="text-xs font-semibold text-[#037166] hover:underline">Open</Link>}>
          {enquiries.length === 0 ? (
            <EmptyState title="No property enquiries" description="Visit requests and enquiries appear here." />
          ) : (
            <div className="space-y-2.5">
              {enquiries.slice(0, 5).map((eq, i) => (
                <div key={eq._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{eq.customerName || eq.name || 'Lead'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{eq.phone || eq.customerPhone || '—'}</div>
                  </div>
                  <StatusBadge status={eq.status || 'pending'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
