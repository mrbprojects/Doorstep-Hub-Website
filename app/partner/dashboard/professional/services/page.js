'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';

export default function PartnerServicesPricingPage() {
  const { token } = useProviderAuth();
  const [biz, setBiz] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  // Unified creation form fields mapped per vertical
  const [title, setTitle] = useState('');
  const [actualPrice, setActualPrice] = useState('1000');
  const [offerPrice, setOfferPrice] = useState('800');
  const [durationOrBeds, setDurationOrBeds] = useState('45');
  const [extraField, setExtraField] = useState('Standard');

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) { setLoading(false); return; }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const j = await proFetchJson('/my-businesses', { headers });
      const activeId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const list = j?.json?.data?.businesses || [];
      const active = list.find((b) => b.providerId === activeId) || list[0] || null;
      setBiz(active);
      if (!active) return;

      const ep =
        active.verticalKey === 'pg_hostels' ? '/pg-hostels/dashboard'
        : active.verticalKey === 'unisex_salons' ? '/unisex-salons/dashboard'
        : active.verticalKey === 'pet_care' ? '/pet-care/dashboard'
        : active.verticalKey === 'religious_services' ? '/religious-services/dashboard'
        : '/elder-care/dashboard';

      const d = await proFetchJson(ep, { headers }).catch(() => null);
      const payload = d?.json?.data || {};
      const listItems = payload.services || payload.packages || payload.rooms || [];
      setItems(Array.isArray(listItems) ? listItems : []);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!effectiveToken || !biz) return;
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      let endpoint = '/unisex-salons/services';
      let body = {
        name: title,
        actualPrice: Number(actualPrice) || 500,
        offerPrice: Number(offerPrice) || 400,
        durationMinutes: Number(durationOrBeds) || 30,
        category: extraField,
      };

      if (biz.verticalKey === 'pet_care') {
        endpoint = '/pet-care/services';
        const regP = Number(actualPrice) || 1200;
        const offP = Math.min(Number(offerPrice) || 999, regP);
        body = {
          name: title,
          category: 'Pet Grooming & Spa',
          supportedSpecies: [extraField || 'Dog'],
          sizeCategory: 'Medium',
          regularPrice: regP,
          offerPrice: offP,
          durationMinutes: Number(durationOrBeds) || 60,
        };
      } else if (biz.verticalKey === 'religious_services') {
        endpoint = '/religious-services/packages';
        const regP = Number(actualPrice) || 3500;
        const offP = Math.min(Number(offerPrice) || 3500, regP);
        body = {
          name: title,
          ceremonyType: title,
          regularPrice: regP,
          offerPrice: offP,
          durationMinutes: Number(durationOrBeds) || 90,
          languages: [extraField || 'Telugu'],
        };
      } else if (biz.verticalKey === 'pg_hostels') {
        endpoint = '/pg-hostels/rooms';
        body = {
          roomNumber: title,
          floor: '1',
          totalBeds: Number(durationOrBeds) || 2,
          actualRent: Number(actualPrice) || 10000,
          offerRent: Number(offerPrice) || 8500,
          sharingType: extraField || 'Twin Sharing',
        };
      } else if (biz.verticalKey === 'elder_care') {
        endpoint = '/elder-care/rooms';
        body = {
          roomNumber: title,
          roomType: extraField || 'Twin Sharing',
          totalBeds: Number(durationOrBeds) || 2,
          monthlyChargeInr: Number(offerPrice) || 18000,
          securityDepositInr: Number(actualPrice) || 25000,
        };
      }

      const res = await fetch(`${PRO_API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
        body: JSON.stringify(body),
      }).then((r) => r.json()).catch(() => null);

      if (!res?.success) {
        setErr(res?.message || 'Unable to save service / pricing item.');
        return;
      }
      setTitle('');
      setMsg('Service / pricing item saved.');
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfessionalPortalShell
      title="Services, Pricing, Packages & Rooms"
      subtitle={`Partner-controlled pricing for ${biz?.verticalLabel || 'your business'} • 0% commission`}
    >
      {msg && <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#037166]">{msg}</div>}
      {err && <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">{err}</div>}

      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
        <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#037166]" /> Add Service / Package / Room
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={biz?.verticalKey === 'pg_hostels' || biz?.verticalKey === 'elder_care' ? 'Room Name / No *' : 'Service / Pooja Name *'}
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            value={extraField}
            onChange={(e) => setExtraField(e.target.value)}
            placeholder={biz?.verticalKey === 'religious_services' ? 'Language (e.g. Telugu)' : 'Category / Type'}
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            value={actualPrice}
            onChange={(e) => setActualPrice(e.target.value)}
            placeholder="Actual Price / Deposit ₹"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            value={offerPrice}
            onChange={(e) => setOfferPrice(e.target.value)}
            placeholder="Offer Price / Rent ₹"
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            value={durationOrBeds}
            onChange={(e) => setDurationOrBeds(e.target.value)}
            placeholder={biz?.verticalKey === 'pg_hostels' || biz?.verticalKey === 'elder_care' ? 'Beds' : 'Duration (mins)'}
            className="border border-slate-300 rounded-lg px-3 py-2"
          />
        </div>
        <button
          type="submit"
          disabled={saving || loading || !biz}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#037166] text-white font-semibold hover:bg-[#025a51] disabled:opacity-50"
        >
          <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save Item'}
        </button>
      </form>

      <div className="bg-white border border-slate-200 rounded-xl p-5 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr><th className="p-2.5">Name / Room</th><th className="p-2.5">Category / Type</th><th className="p-2.5">Actual / Deposit</th><th className="p-2.5">Offer / Monthly</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="p-4 text-center text-slate-500">Loading services…</td></tr>
            ) : items.length === 0 ? (
              <tr><td colSpan={4} className="p-4 text-center text-slate-500">No services, rooms, or packages configured yet for this business.</td></tr>
            ) : items.map((it, i) => (
              <tr key={it._id || i} className="border-t">
                <td className="p-2.5 font-semibold">{it.name || it.poojaName || `Room ${it.roomNumber || i + 1}`}</td>
                <td className="p-2.5">{it.category || it.roomType || it.sharingType || it.species || 'Standard'}</td>
                <td className="p-2.5">₹{Number(it.actualPrice ?? it.actualRent ?? it.securityDepositInr ?? it.dakshinaInr ?? 0).toLocaleString('en-IN')}</td>
                <td className="p-2.5 font-bold text-[#037166]">₹{Number(it.offerPrice ?? it.offerRent ?? it.monthlyChargeInr ?? it.totalPackageInr ?? 0).toLocaleString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProfessionalPortalShell>
  );
}
