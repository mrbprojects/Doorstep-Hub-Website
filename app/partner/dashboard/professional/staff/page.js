'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, RefreshCw } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  LoadingSkeleton,
  SearchInput,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerStaffPage() {
  const { token } = useProviderAuth();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Staff');
  const [msg, setMsg] = useState('');

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await proFetchJson('/staff-ops', {
        headers: { Authorization: `Bearer ${effectiveToken}` },
      });
      setStaff(Array.isArray(r?.json?.data?.staff) ? r.json.data.staff : []);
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
    const r = await fetch(`${PRO_API_BASE}/staff-ops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ name: name.trim(), phone: phone.trim(), role }),
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || (r?.success ? 'Staff member added.' : 'Failed to add staff.'));
    if (r?.success) {
      setName('');
      setPhone('');
      load();
    }
  };

  const filtered = staff.filter((s) => {
    const q = search.trim().toLowerCase();
    return !q || JSON.stringify(s).toLowerCase().includes(q);
  });

  return (
    <ProfessionalPortalShell title="Staff, Stylists & Team Operations" subtitle="Manage team directory, designations, branch assignment & status">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <SectionCard title="Add Team Member">
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Staff Name *" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone *" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Designation / Role" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Add Staff
          </button>
        </form>
      </SectionCard>

      <SectionCard
        title={`Team Directory (${filtered.length})`}
        action={
          <div className="flex items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search staff..." className="w-44" />
            <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5 text-[#037166]" />
            </button>
          </div>
        }
      >
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No staff added yet" description="Add stylists, caregivers, caretakers, or pandit assistants above." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#F5F7FA] text-[#64748B] border-b border-[#E2E8F0]">
                <tr>
                  <th className="p-2.5">Name</th>
                  <th className="p-2.5">Phone</th>
                  <th className="p-2.5">Designation</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {filtered.map((s, i) => (
                  <tr key={s._id || i} className="hover:bg-slate-50">
                    <td className="p-2.5 font-semibold text-[#172B3A]">{s.name || s.staffName}</td>
                    <td className="p-2.5 text-[#64748B]">{s.phone || '—'}</td>
                    <td className="p-2.5 text-[#172B3A]">{s.role || s.designation || 'Staff'}</td>
                    <td className="p-2.5"><StatusBadge status={s.status || 'active'} /></td>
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
