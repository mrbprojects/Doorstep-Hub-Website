'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageSquare,
  Package,
  Plus,
  Sparkles,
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

export function ReligiousServicesDashboard({ token, dashboardData, onRefresh, onNotify }) {
  const d = dashboardData || {};
  const ceremonies = Array.isArray(d.ceremonies) ? d.ceremonies : [];
  const packages = Array.isArray(d.packages) ? d.packages : [];
  const enquiries = Array.isArray(d.enquiries) ? d.enquiries : [];
  const invoices = Array.isArray(d.invoices) ? d.invoices : [];
  const samagri = Array.isArray(d.samagri) ? d.samagri : [];

  const pendingCount = ceremonies.filter((c) => ['pending', 'requested'].includes(String(c.status || '').toLowerCase())).length;
  const confirmedCount = ceremonies.filter((c) => String(c.status || '').toLowerCase() === 'confirmed').length;
  const completedCount = ceremonies.filter((c) => String(c.status || '').toLowerCase() === 'completed').length;
  const totalCollections = invoices.reduce((s, inv) => s + Number(inv.paidAmount || inv.totalAmount || inv.amount || 0), 0);

  const [quickModal, setQuickModal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgPrice, setPkgPrice] = useState('2100');
  const [samagriPrice, setSamagriPrice] = useState('1100');

  const hdrs = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const handleAddPackage = async (e) => {
    e.preventDefault();
    if (!pkgTitle.trim()) return;
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/religious-services/packages`, {
        method: 'POST',
        headers: hdrs,
        body: JSON.stringify({ name: pkgTitle.trim(), packageName: pkgTitle.trim(), regularPrice: Number(pkgPrice || 0), offerPrice: Number(pkgPrice || 0), durationHours: 2 }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Pooja package created.' : 'Failed to create package.'));
      if (r?.success) {
        setPkgTitle('');
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSamagri = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const r = await fetch(`${PRO_API_BASE}/religious-services/samagri-price`, {
        method: 'PATCH',
        headers: hdrs,
        body: JSON.stringify({ samagriPrice: Number(samagriPrice || 0) }),
      }).then((x) => x.json());
      onNotify?.(r?.message || (r?.success ? 'Samagri pricing updated.' : 'Failed to update samagri price.'));
      if (r?.success) {
        setQuickModal('');
        onRefresh?.();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const poojaChart = packages.slice(0, 5).map((p) => ({
    label: p.packageName || p.name || 'Pooja',
    value: Number(p.price || p.offerPrice || 0),
    display: formatInr(p.price || p.offerPrice || 0),
    color: '#9A3412',
  }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Today's & Upcoming Poojas" value={ceremonies.length} subtext="Scheduled ceremonies" href="/partner/dashboard/professional/calendar" icon={Sparkles} accent="#9A3412" />
        <KPIStatCard label="Pending Requests" value={pendingCount} subtext="Awaiting pandit confirmation" href="/partner/dashboard/professional/enquiries" icon={Clock} accent="#B45309" />
        <KPIStatCard label="Confirmed Bookings" value={confirmedCount} subtext="Muhurtham locked" href="/partner/dashboard/professional/calendar" icon={Calendar} />
        <KPIStatCard label="Completed Ceremonies" value={completedCount} subtext="Delivered rituals" href="/partner/dashboard/professional/calendar" icon={CheckCircle2} accent="#15803D" />
        <KPIStatCard label="Pooja Catalogue" value={packages.length} subtext="Configured ceremonies" href="/partner/dashboard/professional/services" icon={Package} accent="#9A3412" />
        <KPIStatCard label="Samagri Kits" value={samagri.length} subtext="Partner-configured pricing" href="/partner/dashboard/professional/inventory" icon={Package} />
        <KPIStatCard label="Monthly Collections" value={formatInr(totalCollections)} subtext="Direct dakshina & receipts" href="/partner/dashboard/professional/invoices" icon={CreditCard} accent="#15803D" />
        <KPIStatCard label="Customer Enquiries" value={enquiries.length} subtext="Consultations & leads" href="/partner/dashboard/professional/enquiries" icon={MessageSquare} />
      </div>

      <SectionCard title="Religious Services Quick Actions" subtitle="Manage pooja packages, samagri pricing & ceremony bookings">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setQuickModal(quickModal === 'pkg' ? '' : 'pkg')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] bg-[#037166] text-white text-xs font-semibold hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Pooja Package
          </button>
          <button type="button" onClick={() => setQuickModal(quickModal === 'samagri' ? '' : 'samagri')} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Update Samagri Price
          </button>
          <Link href="/partner/dashboard/professional/calendar" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Ceremony Calendar
          </Link>
          <Link href="/partner/dashboard/professional/invoices" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[6px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#172B3A] hover:bg-slate-50">
            Receipts &amp; Billing
          </Link>
        </div>

        {quickModal === 'pkg' && (
          <form onSubmit={handleAddPackage} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input value={pkgTitle} onChange={(e) => setPkgTitle(e.target.value)} placeholder="Pooja Name (e.g. Grihapravesam)" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <input type="number" min="0" value={pkgPrice} onChange={(e) => setPkgPrice(e.target.value)} placeholder="Dakshina ₹" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Saving...' : 'Save Package'}
            </button>
          </form>
        )}

        {quickModal === 'samagri' && (
          <form onSubmit={handleUpdateSamagri} className="mt-4 pt-4 border-t border-[#E2E8F0] grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input type="number" min="0" value={samagriPrice} onChange={(e) => setSamagriPrice(e.target.value)} placeholder="Partner Samagri Kit ₹ (0 if included)" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
            <div className="text-xs text-[#64748B] flex items-center">Customer-arranged samagri always stays ₹0.</div>
            <button type="submit" disabled={submitting} className="rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 disabled:opacity-50">
              {submitting ? 'Updating...' : 'Save Samagri Price'}
            </button>
          </form>
        )}
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SectionCard title="Pooja Catalogue Rates" action={<Link href="/partner/dashboard/professional/services" className="text-xs font-semibold text-[#037166] hover:underline">Manage</Link>}>
          <MiniBarChart items={poojaChart} emptyLabel="Add pooja packages in Pooja Catalogue." />
        </SectionCard>

        <SectionCard title="Upcoming Ceremonies" action={<Link href="/partner/dashboard/professional/calendar" className="text-xs font-semibold text-[#037166] hover:underline">Calendar</Link>}>
          {ceremonies.length === 0 ? (
            <EmptyState title="No ceremonies scheduled" description="Confirmed pooja bookings appear here." />
          ) : (
            <div className="space-y-2.5">
              {ceremonies.slice(0, 5).map((c, i) => (
                <div key={c._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{c.customerName || 'Devotee'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{c.ceremonyName || c.packageName || 'Pooja'} • {c.ceremonyDate || 'Scheduled'}</div>
                  </div>
                  <StatusBadge status={c.status || 'pending'} />
                </div>
              ))}
            </div>
          )}
        </SectionCard>

        <SectionCard title="Customer Enquiries" action={<Link href="/partner/dashboard/professional/enquiries" className="text-xs font-semibold text-[#037166] hover:underline">View all</Link>}>
          {enquiries.length === 0 ? (
            <EmptyState title="No customer enquiries" description="Pooja & astrology enquiries appear here." />
          ) : (
            <div className="space-y-2.5">
              {enquiries.slice(0, 5).map((eq, i) => (
                <div key={eq._id || i} className="flex items-center justify-between gap-2 p-2.5 rounded-[8px] border border-[#E2E8F0] bg-[#F5F7FA]/50 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#172B3A] truncate">{eq.customerName || eq.name || 'Enquiry'}</div>
                    <div className="text-[11px] text-[#64748B] truncate">{eq.ceremonyName || eq.notes || eq.phone || '—'}</div>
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
