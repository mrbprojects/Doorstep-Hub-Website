'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Plus,
  Scissors,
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

export function UnisexSalonsDashboard({ token, dashboardData, onRefresh, onNotify }) {
  const d = dashboardData || {};
  const appointments = Array.isArray(d.appointments) ? d.appointments : [];
  const walkIns = Array.isArray(d.walkIns) ? d.walkIns : [];
  const services = Array.isArray(d.services) ? d.services : [];
  const staff = Array.isArray(d.staff) ? d.staff : [];
  const customers = Array.isArray(d.customers) ? d.customers : [];
  const invoices = Array.isArray(d.invoices) ? d.invoices : [];

  const pendingCount = appointments.filter((a) => ['pending', 'requested'].includes(String(a.status || '').toLowerCase())).length;
  const completedCount = appointments.filter((a) => String(a.status || '').toLowerCase() === 'completed').length;
  const totalRevenue = invoices.reduce((s, inv) => s + Number(inv.paidAmount || inv.totalAmount || inv.amount || 0), 0);

  const [quickModal, setQuickModal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [svcName, setSvcName] = useState('');
  const [svcPrice, setSvcPrice] = useState('499');

  const hdrs = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const handleAddWalkIn = async (e) => {
    e.preventDefault();
    if (!custName.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/unisex-salons/walk-ins`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          customerName: custName.trim(),
          customerPhone: custPhone.trim(),
          serviceName: svcName.trim() || services[0]?.serviceName || 'Salon Service',
        }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Walk-in added to queue.' : 'Failed to add walk-in.'));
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

  const handleAddService = async (e) => {
    e.preventDefault();
    if (!svcName.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/unisex-salons/services`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({
          serviceName: svcName.trim(),
          price: Number(svcPrice || 0),
          durationMinutes: 45,
        }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Salon service added.' : 'Failed to add service.'));
      if (r?.success) {
        setSvcName('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const serviceMix = services.slice(0, 5).map((s) => ({
    label: s.serviceName || s.name || 'Service',
    value: Number(s.price || s.offerPrice || 0),
    display: formatInr(s.price || s.offerPrice || 0),
    color: '#800B37',
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Today's Appointments" value={appointments.length} subtext="Scheduled & active" href="/partner/dashboard/professional/calendar" icon={Calendar} accent="#800B37" />
        <KPIStatCard label="Pending Bookings" value={pendingCount} subtext="Awaiting confirmation" href="/partner/dashboard/professional/calendar" icon={Clock} accent="#B45309" />
        <KPIStatCard label="Completed Services" value={completedCount} subtext="Finished appointments" href="/partner/dashboard/professional/calendar" icon={CheckCircle2} accent="#15803D" />
        <KPIStatCard label="Walk-In Queue" value={walkIns.length} subtext="In-salon walk-ins" href="/partner/dashboard/professional/calendar" icon={Users} />
        <KPIStatCard label="Available Stylists" value={staff.filter((s) => s.status !== 'inactive').length} subtext="Active salon team" href="/partner/dashboard/professional/staff" icon={UserCheck} />
        <KPIStatCard label="Service Catalogue" value={services.length} subtext="Configured rate cards" href="/partner/dashboard/professional/services" icon={Scissors} accent="#800B37" />
        <KPIStatCard label="Monthly Revenue" value={formatInr(totalRevenue)} subtext="Direct POS & bookings" href="/partner/dashboard/professional/invoices" icon={CreditCard} accent="#15803D" />
        <KPIStatCard label="Salon Customers" value={customers.length} subtext="CRM directory" href="/partner/dashboard/professional/customers" icon={Users} />
      </div>

      <SectionCard title="Unisex Salon Quick Actions" subtitle="Manage appointments, walk-ins, stylists & billing">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setQuickModal(quickModal === 'walkin' ? '' : 'walkin')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Walk-In
          </button>
          <button type="button" onClick={() => setQuickModal(quickModal === 'service' ? '' : 'service')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            <Plus className="w-3.5 h-3.5 text-[#037166]" /> Add Service
          </button>
          <Link href="/partner/dashboard/professional/calendar" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Appointment Calendar
          </Link>
          <Link href="/partner/dashboard/professional/staff" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Manage Stylists
          </Link>
          <Link href="/partner/dashboard/professional/invoices" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            New POS Bill
          </Link>
        </div>

        {quickModal === 'walkin' && (
          <form onSubmit={handleAddWalkIn} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input value={custName} onChange={(e) => setCustName(e.target.value)} placeholder="Customer Name" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input value={custPhone} onChange={(e) => setCustPhone(e.target.value)} placeholder="Phone" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="Service (e.g. Haircut)" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Adding...' : 'Add to Walk-In Queue'}
            </button>
          </form>
        )}

        {quickModal === 'service' && (
          <form onSubmit={handleAddService} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input value={svcName} onChange={(e) => setSvcName(e.target.value)} placeholder="Service Title" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input type="number" min="0" value={svcPrice} onChange={(e) => setSvcPrice(e.target.value)} placeholder="Price ₹" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save Service'}
            </button>
          </form>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Top Salon Services & Pricing" action={<Link href="/partner/dashboard/professional/services" className="text-xs font-semibold text-[#037166] hover:underline">Manage</Link>}>
          <MiniBarChart items={serviceMix} emptyLabel="Add services in Services & Prices to view rate comparison." />
        </SectionCard>

        <SectionCard title="Upcoming Appointments" action={<Link href="/partner/dashboard/professional/calendar" className="text-xs font-semibold text-[#037166] hover:underline">Calendar</Link>}>
          {appointments.length === 0 ? (
            <EmptyState title="No appointments yet" description="Customer salon bookings appear here." />
          ) : (
            <div className="space-y-2.5">
              {appointments.slice(0, 5).map((a, i) => (
                <div key={a._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{a.customerName || 'Customer'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{a.serviceName || 'Salon Appointment'} • {a.slotTime || a.appointmentDate || 'Scheduled'}</div>
                  </div>
                  <StatusBadge status={a.status || 'pending'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Stylist Roster" action={<Link href="/partner/dashboard/professional/staff" className="text-xs font-semibold text-[#037166] hover:underline">Team</Link>}>
          {staff.length === 0 ? (
            <EmptyState title="No stylists added" description="Add stylists in Staff & Attendance to assign appointments." />
          ) : (
            <div className="space-y-2.5">
              {staff.slice(0, 5).map((s, i) => (
                <div key={s._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{s.name || s.staffName}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{s.role || s.designation || 'Stylist'}</div>
                  </div>
                  <StatusBadge status={s.status || 'active'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
