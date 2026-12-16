'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';
const ROLES = ['Business Manager', 'Receptionist', 'Accountant', 'Operations Staff', 'Stylist', 'Groomer', 'Facility Manager', 'Pandit'];

export default function PartnerStaffPage() {
  const { token } = useProviderAuth();
  const [staff, setStaff] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('Operations Staff');

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${API_BASE}/staff-ops`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .catch(() => null);
    setStaff(res?.data?.staff || []);
    setAttendance(res?.data?.attendance || []);
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const t = getTok();
    if (!t) return;
    await fetch(`${API_BASE}/staff-ops`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ name, phone, role }),
    });
    setName(''); setPhone('');
    load();
  };

  const markPresent = async (s) => {
    const t = getTok();
    if (!t) return;
    await fetch(`${API_BASE}/staff-ops/attendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
      body: JSON.stringify({ staffId: s._id, staffName: s.name, status: 'present' }),
    });
    load();
  };

  return (
    <ProfessionalPortalShell title="Staff, Roles & Attendance" subtitle="Manage team roles, shifts, permissions & daily attendance">
      <form onSubmit={handleAdd} className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Staff Name *" className="border rounded-xl px-3 py-2 text-xs" />
        <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number" className="border rounded-xl px-3 py-2 text-xs" />
        <select value={role} onChange={(e) => setRole(e.target.value)} className="border rounded-xl px-3 py-2 text-xs bg-white">
          {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
        <button type="submit" className="bg-[#037166] text-white font-semibold rounded-xl py-2 text-xs">+ Add Staff</button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Team Members ({staff.length})</h2>
          {staff.map((s) => (
            <div key={s._id} className="p-3 border rounded-xl flex items-center justify-between text-xs">
              <div><div className="font-bold">{s.name} ({s.role})</div><div className="text-slate-500">{s.shift}</div></div>
              <button type="button" onClick={() => markPresent(s)} className="px-3 py-1 rounded-lg bg-emerald-50 text-[#037166] font-semibold border border-emerald-200">Mark Present</button>
            </div>
          ))}
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
          <h2 className="text-sm font-bold text-slate-900">Recent Attendance ({attendance.length})</h2>
          {attendance.slice(0, 10).map((a) => (
            <div key={a._id} className="p-2.5 border rounded-xl flex items-center justify-between text-xs">
              <span className="font-semibold">{a.staffName}</span>
              <span className="text-slate-500">{a.date} • {a.status}</span>
            </div>
          ))}
        </div>
      </div>
    </ProfessionalPortalShell>
  );
}
