'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerServicesPricingPage() {
  const { token } = useProviderAuth();
  const [biz, setBiz] = useState(null);
  const [items, setItems] = useState([]);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${API_BASE}/my-businesses`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then(async (j) => {
        const activeId = sessionStorage.getItem('pro_active_biz_id');
        const list = j?.data?.businesses || [];
        const active = list.find((b) => b.providerId === activeId) || list[0];
        setBiz(active);
        if (!active) return;
        const ep =
          active.verticalKey === 'pg_hostels' ? `${API_BASE}/pg-hostels/dashboard`
          : active.verticalKey === 'unisex_salons' ? `${API_BASE}/unisex-salons/dashboard`
          : active.verticalKey === 'pet_care' ? `${API_BASE}/pet-care/dashboard`
          : active.verticalKey === 'religious_services' ? `${API_BASE}/religious-services/dashboard`
          : `${API_BASE}/elder-care/dashboard`;
        const d = await fetch(ep, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()).catch(() => null);
        const listItems = d?.data?.services || d?.data?.packages || d?.data?.rooms || [];
        setItems(Array.isArray(listItems) ? listItems : []);
      })
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Services, Pricing, Packages & Amenities" subtitle={`Partner-controlled pricing for ${biz?.verticalLabel || 'your business'} • 0% commission`}>
      <div className="bg-white border border-slate-200 rounded-2xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Name / Room</th><th className="p-2.5">Category / Sharing</th><th className="p-2.5">Actual Price</th><th className="p-2.5">Offer Price</th></tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center text-slate-500">No services, rooms, or packages configured yet for this business.</td></tr>
            ) : items.map((it, i) => (
              <tr key={it._id || i} className="border-t">
                <td className="p-2.5 font-semibold">{it.name || it.poojaName || `Room ${it.roomNumber || i + 1}`}</td>
                <td className="p-2.5">{it.category || it.sharingType || it.tradition || 'Standard'}</td>
                <td className="p-2.5">₹{Number(it.actualPrice ?? it.actualRent ?? it.dakshinaInr ?? 0).toLocaleString('en-IN')}</td>
                <td className="p-2.5 font-bold text-[#037166]">₹{Number(it.offerPrice ?? it.offerRent ?? it.totalPackageInr ?? 0).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
