'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Home,
  PawPrint,
  Plus,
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

export function PetCareDashboard({ token, dashboardData, onRefresh, onNotify }) {
  const d = dashboardData || {};
  const bookings = Array.isArray(d.bookings) ? d.bookings : Array.isArray(d.appointments) ? d.appointments : [];
  const boardings = Array.isArray(d.boardings) ? d.boardings : [];
  const kennels = Array.isArray(d.kennels) ? d.kennels : [];
  const pets = Array.isArray(d.pets) ? d.pets : [];
  const services = Array.isArray(d.services) ? d.services : [];
  const invoices = Array.isArray(d.invoices) ? d.invoices : [];

  const availableKennels = kennels.filter((k) => String(k.status || 'available').toLowerCase() === 'available').length;
  const activeBoarding = boardings.filter((b) => String(b.status || '').toLowerCase() === 'checked_in').length;
  const totalRevenue = invoices.reduce((s, inv) => s + Number(inv.paidAmount || inv.totalAmount || inv.amount || 0), 0);

  const [quickModal, setQuickModal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('Dog');
  const [ownerName, setOwnerName] = useState('');
  const [kennelCode, setKennelCode] = useState('');

  const hdrs = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const handleAddPet = async (e) => {
    e.preventDefault();
    if (!petName.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/pet-care/profiles`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({ petName: petName.trim(), species, ownerName: ownerName.trim() || 'Pet Parent' }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Pet profile created.' : 'Failed to create pet profile.'));
      if (r?.success) {
        setPetName('');
        setOwnerName('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddKennel = async (e) => {
    e.preventDefault();
    if (!kennelCode.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/pet-care/kennels`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({ kennelCode: kennelCode.trim(), size: 'Medium', status: 'available' }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Kennel added.' : 'Failed to add kennel.'));
      if (r?.success) {
        setKennelCode('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const serviceBreakdown = services.slice(0, 5).map((s) => ({
    label: s.serviceName || s.name || 'Pet Service',
    value: Number(s.price || s.offerPrice || 0),
    display: formatInr(s.price || s.offerPrice || 0),
    color: '#B45309',
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Today's Grooming" value={bookings.length} subtext="Grooming & spa bookings" href="/partner/dashboard/professional/calendar" icon={Calendar} accent="#B45309" />
        <KPIStatCard label="Pending Requests" value={bookings.filter((b) => (b.status || 'pending') === 'pending').length} subtext="Awaiting confirmation" href="/partner/dashboard/professional/enquiries" icon={Clock} accent="#B45309" />
        <KPIStatCard label="Pets Boarding" value={activeBoarding} subtext="Currently checked in" href="/partner/dashboard/professional/inventory" icon={PawPrint} />
        <KPIStatCard label="Available Kennels" value={availableKennels} subtext={`${kennels.length} total kennels`} href="/partner/dashboard/professional/inventory" icon={Home} accent="#15803D" />
        <KPIStatCard label="Pet Profiles" value={pets.length} subtext="Registered pets" href="/partner/dashboard/professional/customers" icon={Users} />
        <KPIStatCard label="Completed Services" value={bookings.filter((b) => b.status === 'completed').length} subtext="Delivered grooming & spa" href="/partner/dashboard/professional/calendar" icon={CheckCircle2} accent="#15803D" />
        <KPIStatCard label="Monthly Revenue" value={formatInr(totalRevenue)} subtext="Grooming & boarding" href="/partner/dashboard/professional/invoices" icon={CreditCard} accent="#15803D" />
        <KPIStatCard label="Services Configured" value={services.length} subtext="Grooming, walking & daycare" href="/partner/dashboard/professional/services" icon={PawPrint} />
      </div>

      <SectionCard title="Pet Care Quick Actions" subtitle="Manage pet profiles, kennels, grooming & boarding">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setQuickModal(quickModal === 'pet' ? '' : 'pet')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Pet Profile
          </button>
          <button type="button" onClick={() => setQuickModal(quickModal === 'kennel' ? '' : 'kennel')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            <Plus className="w-3.5 h-3.5 text-[#037166]" /> Add Kennel
          </button>
          <Link href="/partner/dashboard/professional/services" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Services &amp; Pricing
          </Link>
          <Link href="/partner/dashboard/professional/calendar" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Grooming Schedule
          </Link>
        </div>

        {quickModal === 'pet' && (
          <form onSubmit={handleAddPet} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <input value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="Pet Name" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <select value={species} onChange={(e) => setSpecies(e.target.value)} className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs">
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Other">Other</option>
            </select>
            <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Pet Parent Name" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save Pet'}
            </button>
          </form>
        )}

        {quickModal === 'kennel' && (
          <form onSubmit={handleAddKennel} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input value={kennelCode} onChange={(e) => setKennelCode(e.target.value)} placeholder="Kennel Code (e.g. K-04)" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <div className="text-xs text-[#64748B] flex items-center">Created as Available for boarding</div>
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Add Kennel'}
            </button>
          </form>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Pet Care Service Rates" action={<Link href="/partner/dashboard/professional/services" className="text-xs font-semibold text-[#037166] hover:underline">Manage</Link>}>
          <MiniBarChart items={serviceBreakdown} emptyLabel="Add grooming & boarding rates in Services & Pricing." />
        </SectionCard>

        <SectionCard title="Grooming & Daycare Schedule" action={<Link href="/partner/dashboard/professional/calendar" className="text-xs font-semibold text-[#037166] hover:underline">Calendar</Link>}>
          {bookings.length === 0 ? (
            <EmptyState title="No grooming bookings" description="Upcoming pet grooming requests appear here." />
          ) : (
            <div className="space-y-2.5">
              {bookings.slice(0, 5).map((b, i) => (
                <div key={b._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{b.petName || b.customerName || 'Pet Booking'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{b.serviceName || 'Pet Grooming'} • {b.slotTime || b.appointmentDate || 'Scheduled'}</div>
                  </div>
                  <StatusBadge status={b.status || 'pending'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Registered Pets" action={<Link href="/partner/dashboard/professional/customers" className="text-xs font-semibold text-[#037166] hover:underline">All Pets</Link>}>
          {pets.length === 0 ? (
            <EmptyState title="No pet profiles" description="Add pet profiles to track grooming & vaccination notes." />
          ) : (
            <div className="space-y-2.5">
              {pets.slice(0, 5).map((p, i) => (
                <div key={p._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{p.petName || p.name}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{p.species || 'Pet'} • {p.ownerName || 'Parent'}</div>
                  </div>
                  <StatusBadge status="active" />
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
