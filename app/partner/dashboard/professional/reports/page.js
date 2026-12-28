'use client';

import { useCallback, useEffect, useState } from 'react';
import { BarChart3, RefreshCw } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  ExportControl,
  formatInr,
  KPIStatCard,
  LoadingSkeleton,
  MiniBarChart,
  SectionCard,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerReportsPage() {
  const { token } = useProviderAuth();
  const [verticalKey, setVerticalKey] = useState('');
  const [dash, setDash] = useState({});
  const [branchReport, setBranchReport] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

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
        vKey === 'pg_hostels' ? '/pg-hostels/dashboard'
        : vKey === 'unisex_salons' ? '/unisex-salons/dashboard'
        : vKey === 'pet_care' ? '/pet-care/dashboard'
        : vKey === 'religious_services' ? '/religious-services/dashboard'
        : '/elder-care/dashboard';

      const [dRes, brRes, expRes] = await Promise.all([
        proFetchJson(ep, { headers }),
        proFetchJson('/my-businesses/reports/consolidated', { headers }).catch(() => null),
        proFetchJson('/finance/expenses', { headers }).catch(() => null),
      ]);
      setDash(dRes?.json?.data || {});
      setBranchReport(brRes?.json?.data || null);
      setExpenses(Array.isArray(expRes?.json?.data?.expenses) ? expRes.json.data.expenses : []);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const bookings = dash.appointments || dash.bookings || dash.ceremonies || dash.visits || [];
  const enquiries = dash.enquiries || [];
  const invoices = dash.invoices || [];

  const totalCollected = invoices.reduce((s, i) => s + Number(i.paidAmount || i.totalAmount || i.amount || 0), 0);
  const totalExpenses = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const netPosition = totalCollected - totalExpenses;

  const summaryRows = [
    { metric: 'Total Bookings / Visits / Ceremonies', value: bookings.length },
    { metric: 'Total Customer Enquiries', value: enquiries.length },
    { metric: 'Invoices Generated', value: invoices.length },
    { metric: 'Direct Collections (INR)', value: formatInr(totalCollected) },
    { metric: 'Recorded Expenses (INR)', value: formatInr(totalExpenses) },
    { metric: 'Net Cashflow (INR)', value: formatInr(netPosition) },
  ];

  const chartItems = [
    { label: 'Direct Collections', value: totalCollected, display: formatInr(totalCollected), color: '#15803D' },
    { label: 'Recorded Expenses', value: totalExpenses, display: formatInr(totalExpenses), color: '#DC2626' },
    { label: 'Bookings / Visits', value: bookings.length, display: String(bookings.length), color: '#037166' },
    { label: 'Enquiries', value: enquiries.length, display: String(enquiries.length), color: '#2563EB' },
  ];

  return (
    <ProfessionalPortalShell title="Reports & Business Analytics" subtitle="Vertical performance, revenue, expenses & consolidated branch metrics">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <KPIStatCard label="Bookings & Visits" value={bookings.length} icon={BarChart3} />
        <KPIStatCard label="Enquiries" value={enquiries.length} icon={BarChart3} accent="#2563EB" />
        <KPIStatCard label="Direct Collections" value={formatInr(totalCollected)} icon={BarChart3} accent="#15803D" />
        <KPIStatCard label="Recorded Expenses" value={formatInr(totalExpenses)} icon={BarChart3} accent="#DC2626" />
      </div>

      <SectionCard
        title={`Performance Summary (${verticalKey || 'Workspace'})`}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="border border-[#E2E8F0] rounded-[6px] px-2 py-1 text-xs" aria-label="From date" />
            <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="border border-[#E2E8F0] rounded-[6px] px-2 py-1 text-xs" aria-label="To date" />
            <ExportControl
              filename={`doorstephub_${verticalKey || 'partner'}_report.csv`}
              headers={['Metric', 'Value']}
              rows={summaryRows.map((r) => [r.metric, r.value])}
            />
            <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
            </button>
          </div>
        }
      >
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-bold uppercase text-[#64748B] mb-3">Visual Breakdown</h3>
              <MiniBarChart items={chartItems} />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase text-[#64748B] mb-3">Key Figures</h3>
              <table className="w-full text-xs text-left border border-[#E2E8F0] rounded-[8px] overflow-hidden">
                <tbody className="divide-y divide-[#E2E8F0]">
                  {summaryRows.map((r) => (
                    <tr key={r.metric}>
                      <td className="p-2.5 text-[#64748B]">{r.metric}</td>
                      <td className="p-2.5 font-bold text-[#172B3A] text-right">{r.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </SectionCard>

      {branchReport?.branches && Array.isArray(branchReport.branches) && (
        <SectionCard title="Consolidated Branch Report">
          {branchReport.branches.length === 0 ? (
            <EmptyState title="No branches in report" description="Add branches in Branches to view multi-location analytics." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                  <tr>
                    <th className="p-2.5">Branch</th>
                    <th className="p-2.5">City</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {branchReport.branches.map((b, i) => (
                    <tr key={b._id || i}>
                      <td className="p-2.5 font-semibold text-[#172B3A]">{b.branchName || b.name}</td>
                      <td className="p-2.5 text-[#64748B]">{b.cityName || '—'}</td>
                      <td className="p-2.5 font-semibold text-[#037166]">{b.status || 'active'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      )}
    </ProfessionalPortalShell>
  );
}
