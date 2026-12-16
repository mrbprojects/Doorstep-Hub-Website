'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerCalendarBookingsPage() {
  const { token } = useProviderAuth();
  const [bookings, setBookings] = useState([]);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${API_BASE}/my-businesses`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then(async (j) => {
        const activeId = sessionStorage.getItem('pro_active_biz_id');
        const list = j?.data?.businesses || [];
        const active = list.find((b) => b.providerId === activeId) || list[0];
        if (!active) return;
        const ep =
          active.verticalKey === 'pg_hostels' ? `${API_BASE}/pg-hostels/dashboard`
          : active.verticalKey === 'unisex_salons' ? `${API_BASE}/unisex-salons/dashboard`
          : active.verticalKey === 'pet_care' ? `${API_BASE}/pet-care/dashboard`
          : active.verticalKey === 'religious_services' ? `${API_BASE}/religious-services/dashboard`
          : `${API_BASE}/elder-care/dashboard`;
        const d = await fetch(ep, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()).catch(() => null);
        const rows = d?.data?.appointments || d?.data?.bookings || d?.data?.ceremonies || d?.data?.tenants || [];
        setBookings(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Calendar, Bookings & Operations" subtitle="Scheduled visits, appointments, check-ins & ceremonies">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Customer / Pet / Devotee</th><th className="p-2.5">Service / Ceremony</th><th className="p-2.5">Date / Slot</th><th className="p-2.5">Status</th></tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center text-slate-500">No scheduled bookings or operations yet.</td></tr>
            ) : bookings.map((b, i) => (
              <tr key={b._id || i} className="border-t">
                <td className="p-2.5 font-semibold">{b.customerName || b.petName || b.devoteeName || b.tenantName || '—'}</td>
                <td className="p-2.5">{b.serviceName || b.poojaName || b.bookingType || 'Stay / Care'}</td>
                <td className="p-2.5">{b.slotDate || b.muhuratDate || b.moveInDate?.slice?.(0, 10) || 'Scheduled'}</td>
                <td className="p-2.5"><span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#037166] font-semibold">{b.status || 'active'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
