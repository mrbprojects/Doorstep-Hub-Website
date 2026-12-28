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

export default function PartnerCustomersPage() {
  const { token } = useProviderAuth();
  const [customers, setCustomers] = useState([]);
  const [verticalKey, setVerticalKey] = useState('');
  const [activeTab, setActiveTab] = useState('crm');
  const [residentsOrTenants, setResidentsOrTenants] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [detail, setDetail] = useState(null);

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [r, bizRes] = await Promise.all([
        proFetchJson('/crm/customers', { headers }),
        proFetchJson('/my-businesses', { headers }),
      ]);
      setCustomers(Array.isArray(r?.json?.data?.customers) ? r.json.data.customers : []);
      const activeId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const bList = bizRes?.json?.data?.businesses || [];
      const active = bList.find((b) => b.providerId === activeId) || bList[0];
      const vKey = active?.verticalKey || '';
      setVerticalKey(vKey);
      if (vKey === 'elder_care') {
        const [resR, visR, cmpR] = await Promise.all([
          proFetchJson('/elder-care/residents', { headers }).catch(() => null),
          proFetchJson('/elder-care/visitors', { headers }).catch(() => null),
          proFetchJson('/elder-care/complaints', { headers }).catch(() => null),
        ]);
        setResidentsOrTenants(Array.isArray(resR?.json?.data?.residents) ? resR.json.data.residents : Array.isArray(resR?.json?.data?.items) ? resR.json.data.items : []);
        setVisitors(Array.isArray(visR?.json?.data?.visitors) ? visR.json.data.visitors : Array.isArray(visR?.json?.data?.items) ? visR.json.data.items : []);
        setComplaints(Array.isArray(cmpR?.json?.data?.complaints) ? cmpR.json.data.complaints : Array.isArray(cmpR?.json?.data?.items) ? cmpR.json.data.items : []);
      } else if (vKey === 'pg_hostels') {
        const pgR = await proFetchJson('/pg-hostels/dashboard', { headers }).catch(() => null);
        setResidentsOrTenants(Array.isArray(pgR?.json?.data?.tenants) ? pgR.json.data.tenants : []);
        setVisitors(Array.isArray(pgR?.json?.data?.visitors) ? pgR.json.data.visitors : []);
        setComplaints(Array.isArray(pgR?.json?.data?.complaints) ? pgR.json.data.complaints : []);
      } else if (vKey === 'pet_care') {
        const petR = await proFetchJson('/pet-care/dashboard', { headers }).catch(() => null);
        setResidentsOrTenants(Array.isArray(petR?.json?.data?.pets) ? petR.json.data.pets : []);
      }
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !effectiveToken) return;
    const r = await fetch(`${PRO_API_BASE}/crm/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ name: name.trim(), phone: phone.trim(), email: email.trim() }),
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || (r?.success ? 'Customer saved.' : 'Failed to add customer.'));
    if (r?.success) {
      setName('');
      setPhone('');
      setEmail('');
      load();
    }
  };

  const open360 = async (cust) => {
    setDetail(cust);
    if (!cust?._id || !effectiveToken) return;
    const r = await proFetchJson(`/crm/customers/${cust._id}`, {
      headers: { Authorization: `Bearer ${effectiveToken}` },
    }).catch(() => null);
    if (r?.json?.success && r.json.data) {
      setDetail({ ...cust, ...r.json.data });
    }
  };

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || JSON.stringify(c).toLowerCase().includes(q);
  });

  return (
    <ProfessionalPortalShell title="Customers & CRM Directory" subtitle="Manage residents, tenants, salon clients, pet parents & devotees">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <SectionCard title="Add Customer Record">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name *" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone *" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Customer
          </button>
        </form>
      </SectionCard>

      {(verticalKey === 'elder_care' || verticalKey === 'pg_hostels' || verticalKey === 'pet_care') && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setActiveTab('crm')} className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold ${activeTab === 'crm' ? 'bg-[#037166] text-white' : 'bg-white border border-[#E2E8F0] text-[#172B3A]'}`}>
            CRM Directory ({customers.length})
          </button>
          <button type="button" onClick={() => setActiveTab('ops')} className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold ${activeTab === 'ops' ? 'bg-[#037166] text-white' : 'bg-white border border-[#E2E8F0] text-[#172B3A]'}`}>
            {verticalKey === 'elder_care' ? 'Active Residents' : verticalKey === 'pg_hostels' ? 'Active Tenants' : 'Pet Profiles'} ({residentsOrTenants.length})
          </button>
          {(verticalKey === 'elder_care' || verticalKey === 'pg_hostels') && (
            <button type="button" onClick={() => setActiveTab('vc')} className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold ${activeTab === 'vc' ? 'bg-[#037166] text-white' : 'bg-white border border-[#E2E8F0] text-[#172B3A]'}`}>
              Visitors &amp; Complaints ({visitors.length + complaints.length})
            </button>
          )}
        </div>
      )}

      {activeTab === 'ops' ? (
        <SectionCard title={verticalKey === 'elder_care' ? 'Residents Directory' : verticalKey === 'pg_hostels' ? 'Tenants Directory' : 'Registered Pet Profiles'}>
          {residentsOrTenants.length === 0 ? (
            <EmptyState title="No records yet" description="Active residents, tenants, or pet profiles appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                  <tr><th className="p-2.5">Name</th><th className="p-2.5">Contact / Species</th><th className="p-2.5">Status</th></tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {residentsOrTenants.map((item, i) => (
                    <tr key={item._id || i}>
                      <td className="p-2.5 font-semibold text-[#172B3A]">{item.fullName || item.tenantName || item.petName || item.name || 'Record'}</td>
                      <td className="p-2.5 text-[#64748B]">{item.phone || item.mobileNumber || item.species || '—'}</td>
                      <td className="p-2.5"><StatusBadge status={item.status || 'active'} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </SectionCard>
      ) : activeTab === 'vc' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SectionCard title={`Visitor Register (${visitors.length})`}>
            {visitors.length === 0 ? <EmptyState title="No visitors logged" /> : visitors.map((v, i) => (
              <div key={v._id || i} className="py-2 border-b border-[#E2E8F0] last:border-0 text-xs flex justify-between">
                <span className="font-semibold">{v.visitorName || v.name || 'Visitor'}</span>
                <StatusBadge status={v.status || 'checked_in'} />
              </div>
            ))}
          </SectionCard>
          <SectionCard title={`Complaints & Maintenance (${complaints.length})`}>
            {complaints.length === 0 ? <EmptyState title="No open complaints" /> : complaints.map((c, i) => (
              <div key={c._id || i} className="py-2 border-b border-[#E2E8F0] last:border-0 text-xs flex justify-between">
                <span className="font-semibold">{c.title || c.subject || c.category || 'Ticket'}</span>
                <StatusBadge status={c.status || 'open'} />
              </div>
            ))}
          </SectionCard>
        </div>
      ) : (
      <SectionCard
        title={`Customer Directory (${filtered.length})`}
        action={
          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <SearchInput value={search} onChange={setSearch} placeholder="Search customers..." className="w-full sm:w-44 min-w-0" />
            <ExportControl
              filename="customers.csv"
              headers={['Name', 'Phone', 'Email', 'Source']}
              rows={filtered.map((c) => [c.name || '', c.phone || '', c.email || '', c.source || 'direct'])}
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
          <EmptyState title="No customers found" description="Add your first customer above or wait for bookings." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Phone</th>
                  <th className="p-2.5">Email</th>
                  <th className="p-2.5">Source</th>
                  <th className="p-2.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((c, i) => (
                  <tr key={c._id || i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-[#172B3A]">{c.name || 'Customer'}</td>
                    <td className="p-2.5 text-[#64748B]">{c.phone || '—'}</td>
                    <td className="p-2.5 text-[#64748B]">{c.email || '—'}</td>
                    <td className="p-2.5"><StatusBadge status="active" label={c.source || 'CRM'} /></td>
                    <td className="p-2.5">
                      <button type="button" onClick={() => open360(c)} className="px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold text-[#037166] hover:bg-slate-50">
                        360° View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
      )}

      <DetailDrawer
        open={Boolean(detail)}
        title={detail?.name || 'Customer 360°'}
        subtitle={detail?.phone || ''}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0] space-y-1">
              <div><span className="text-[#64748B]">Name:</span> <strong>{detail.name}</strong></div>
              <div><span className="text-[#64748B]">Phone:</span> <strong>{detail.phone}</strong></div>
              <div><span className="text-[#64748B]">Email:</span> <strong>{detail.email || '—'}</strong></div>
              <div><span className="text-[#64748B]">Bookings/Enquiries:</span> <strong>{Array.isArray(detail.bookings) ? detail.bookings.length : 0}</strong></div>
            </div>
          </div>
        )}
      </DetailDrawer>
    </ProfessionalPortalShell>
  );
}
