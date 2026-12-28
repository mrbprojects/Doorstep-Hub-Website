'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BedDouble,
  Calendar,
  DoorOpen,
  FileText,
  Home,
  MessageSquare,
  Plus,
  UserCheck,
  Users,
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

export function ElderCareDashboard({ token, dashboardData, onRefresh, onNotify }) {
  const d = dashboardData || {};
  const rooms = Array.isArray(d.rooms) ? d.rooms : [];
  const enquiries = Array.isArray(d.enquiries) ? d.enquiries : [];
  const visits = Array.isArray(d.visits) ? d.visits : [];
  const admissions = Array.isArray(d.admissions) ? d.admissions : [];
  const residents = Array.isArray(d.residents) ? d.residents : [];
  const complaints = Array.isArray(d.complaints) ? d.complaints : [];

  const totalBeds = Number(d.totalBeds ?? rooms.reduce((s, r) => s + Number(r.totalBeds || 0), 0));
  const occupiedBeds = Number(d.occupiedBeds ?? rooms.reduce((s, r) => s + Number(r.occupiedBeds || 0), 0));
  const availableBeds = Math.max(0, totalBeds - occupiedBeds);
  const occupancyPct = totalBeds > 0 ? Math.round((occupiedBeds / totalBeds) * 100) : 0;

  const [quickModal, setQuickModal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [roomNo, setRoomNo] = useState('');
  const [roomType, setRoomType] = useState('Private');
  const [bedsCount, setBedsCount] = useState('2');
  const [monthlyPrice, setMonthlyPrice] = useState('18000');
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [careType, setCareType] = useState('Assisted Living');

  const hdrs = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    if (!roomNo.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/elder-care/rooms`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          roomNumber: roomNo.trim(),
          roomType,
          totalBeds: Number(bedsCount || 1),
          monthlyCharges: Number(monthlyPrice || 0),
        }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Room added successfully.' : 'Failed to add room.'));
      if (r?.success) {
        setRoomNo('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateEnquiry = async (e) => {
    e.preventDefault();
    if (!custName.trim() || !custPhone.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/elder-care/enquiries`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          customerName: custName.trim(),
          customerPhone: custPhone.trim(),
          careCategory: careType,
        }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Enquiry created.' : 'Failed to create enquiry.'));
      if (r?.success) {
        setCustName('');
        setCustPhone('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const roomTypeChart = Object.entries(
    rooms.reduce((acc, r) => {
      const k = r.roomType || 'Standard';
      acc[k] = (acc[k] || 0) + Number(r.totalBeds || 1);
      return acc;
    }, {})
  ).map(([label, value]) => ({ label, value, display: `${value} beds`, color: '#037166' }));

  return (
    <div className="space-y-5">
      {/* 8 Operational KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Total Rooms" value={rooms.length} subtext="Configured care rooms" href="/partner/dashboard/professional/inventory" icon={DoorOpen} />
        <KPIStatCard label="Total Beds" value={totalBeds} subtext={`${occupancyPct}% occupancy`} href="/partner/dashboard/professional/inventory" icon={BedDouble} />
        <KPIStatCard label="Occupied Beds" value={occupiedBeds} subtext="Active allocations" href="/partner/dashboard/professional/inventory" icon={UserCheck} accent="#2563EB" />
        <KPIStatCard label="Available Beds" value={availableBeds} subtext="Ready for admission" href="/partner/dashboard/professional/inventory" icon={Home} accent="#15803D" />
        <KPIStatCard label="Active Residents" value={residents.length} subtext="Current care residents" href="/partner/dashboard/professional/customers" icon={Users} />
        <KPIStatCard label="Pending Enquiries" value={enquiries.filter((x) => (x.status || 'new') !== 'closed').length} subtext="Follow-ups due" href="/partner/dashboard/professional/enquiries" icon={MessageSquare} accent="#B45309" />
        <KPIStatCard label="Upcoming Visits" value={visits.length} subtext="Scheduled family visits" href="/partner/dashboard/professional/calendar" icon={Calendar} />
        <KPIStatCard label="Pending Admissions" value={admissions.filter((a) => a.status !== 'checked_in').length} subtext="Awaiting check-in" href="/partner/dashboard/professional/customers" icon={FileText} accent="#005A52" />
      </div>

      {/* Quick Actions Bar */}
      <SectionCard title="Elder Care Quick Actions" subtitle="Execute daily facility operations directly from your workspace">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setQuickModal(quickModal === 'room' ? '' : 'room')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Room
          </button>
          <button type="button" onClick={() => setQuickModal(quickModal === 'enquiry' ? '' : 'enquiry')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            <Plus className="w-3.5 h-3.5 text-[#037166]" /> Add Enquiry
          </button>
          <Link href="/partner/dashboard/professional/calendar" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Schedule Visit
          </Link>
          <Link href="/partner/dashboard/professional/customers" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            New Admission
          </Link>
          <Link href="/partner/dashboard/professional/invoices" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Generate Invoice
          </Link>
        </div>

        {quickModal === 'room' && (
          <form onSubmit={handleCreateRoom} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            <input value={roomNo} onChange={(e) => setRoomNo(e.target.value)} placeholder="Room No (e.g. EC-104)" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <select value={roomType} onChange={(e) => setRoomType(e.target.value)} className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs">
              <option value="Private">Private Room</option>
              <option value="Twin Sharing">Twin Sharing</option>
              <option value="Assisted Care Ward">Assisted Care Ward</option>
            </select>
            <input type="number" min="1" value={bedsCount} onChange={(e) => setBedsCount(e.target.value)} placeholder="Beds" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input type="number" min="0" value={monthlyPrice} onChange={(e) => setMonthlyPrice(e.target.value)} placeholder="Monthly ₹" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save Room'}
            </button>
          </form>
        )}

        {quickModal === 'enquiry' && (
          <form onSubmit={handleCreateEnquiry} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Family / Resident Name" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="10-digit Phone" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input value={careType} onChange={(e) => setCareType(e.target.value)} placeholder="Care Requirement" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Create Enquiry'}
            </button>
          </form>
        )}
      </SectionCard>

      {/* Analytics + Operational Queues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Bed Capacity by Room Type" subtitle={`Overall Occupancy: ${occupancyPct}% (${occupiedBeds}/${totalBeds} beds)`}>
          <MiniBarChart items={roomTypeChart} emptyLabel="Add rooms in Rooms & Beds to see bed capacity breakdown." />
          <div className="mt-4 pt-3 border-t border-[#E2E8F0] grid grid-cols-2 gap-2 text-xs">
            <div className="bg-[#F5F7FA] rounded-[8px] p-2.5">
              <div className="text-[#64748B]">Monthly Collections</div>
              <div className="font-bold text-[#172B3A] mt-0.5">{formatInr(d.monthlyCollections || 0)}</div>
            </div>
            <div className="bg-[#F5F7FA] rounded-[8px] p-2.5">
              <div className="text-[#64748B]">Open Maintenance</div>
              <div className="font-bold text-[#172B3A] mt-0.5">{complaints.filter((c) => c.status !== 'resolved').length}</div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Today's & Upcoming Facility Visits" action={<Link href="/partner/dashboard/professional/calendar" className="text-xs font-semibold text-[#037166] hover:underline">View all</Link>}>
          {visits.length === 0 ? (
            <EmptyState title="No scheduled visits" description="Customer facility visits will appear here." />
          ) : (
            <div className="space-y-2.5">
              {visits.slice(0, 5).map((v, i) => (
                <div key={v._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{v.customerName || v.visitorName || 'Visitor'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{v.visitDate || v.preferredDate || 'Scheduled'} • {v.timeSlot || v.preferredTime || '10:00 AM'}</div>
                  </div>
                  <StatusBadge status={v.status || 'scheduled'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Recent Care Enquiries" action={<Link href="/partner/dashboard/professional/enquiries" className="text-xs font-semibold text-[#037166] hover:underline">Manage</Link>}>
          {enquiries.length === 0 ? (
            <EmptyState title="No enquiries yet" description="New family care enquiries appear here automatically." />
          ) : (
            <div className="space-y-2.5">
              {enquiries.slice(0, 5).map((eq, i) => (
                <div key={eq._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{eq.customerName || eq.name || 'Enquiry'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{eq.careCategory || eq.serviceName || eq.customerPhone || '—'}</div>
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
