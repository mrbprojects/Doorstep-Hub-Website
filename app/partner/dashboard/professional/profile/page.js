'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Edit3, ExternalLink, Loader2, Save, X } from 'lucide-react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson, resolveProMediaUrl } from '@/lib/proApiBase';

export default function PartnerProfileKycPage() {
  const { token, profile } = useProviderAuth();
  const [biz, setBiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [visitingConfig, setVisitingConfig] = useState(null);
  const [form, setForm] = useState({
    business_name: '',
    description: '',
    phone: '',
    email: '',
    address: '',
    cityName: '',
    area: '',
    pincode: '',
    openTime: '09:00',
    closeTime: '21:00',
    operatingHours: '',
  });

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) { setLoading(false); return; }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [bizRes, draftRes, visitRes] = await Promise.all([
        proFetchJson('/my-businesses', { headers }).catch(() => null),
        proFetchJson('/professional/draft', { headers }).catch(() => null),
        proFetchJson('/elder-care/visiting-hours', { headers }).catch(() => null),
      ]);
      const activeId = typeof window !== 'undefined' ? sessionStorage.getItem('pro_active_biz_id') : '';
      const list = bizRes?.json?.data?.businesses || [];
      const active = list.find((b) => b.providerId === activeId) || list[0] || null;
      setBiz(active);

      const d = draftRes?.json?.data || {};
      const rd = d.registrationDraft || {};
      const vc = visitRes?.json?.success ? visitRes.json.data : d.elderCareProfile?.visitingAvailability || null;
      setVisitingConfig(vc);
      const syncedHours =
        d.operatingHours ||
        d.elderCareProfile?.facilityInfo?.visitingHours ||
        d.elderCareProfile?.visitingHours ||
        vc?.existingVisitingHoursText ||
        '';
      setForm({
        business_name: d.business_name || active?.businessName || profile?.business_name || '',
        description: d.description || rd.description || '',
        phone: d.phone || profile?.phone || '',
        email: d.email || rd.email || '',
        address: d.address || rd.address || '',
        cityName: d.cityName || active?.cityName || profile?.cityName || '',
        area: d.area || rd.locality || '',
        pincode: d.pincode || rd.pincode || '',
        openTime: rd.openTime || '09:00',
        closeTime: rd.closeTime || '21:00',
        operatingHours: syncedHours,
      });
    } finally {
      setLoading(false);
    }
  }, [effectiveToken, profile]);

  useEffect(() => { load(); }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!effectiveToken) return;
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const hoursText = form.operatingHours?.trim() || `${form.openTime} - ${form.closeTime}`;
      const res = await fetch(`${PRO_API_BASE}/professional/draft`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
        body: JSON.stringify({
          segmentKey: biz?.verticalKey || 'elder_care',
          ...form,
          operatingHours: hoursText,
          registrationDraft: { ...form, operatingHours: hoursText },
        }),
      }).then((r) => r.json()).catch(() => null);

      if (!res?.success) {
        setErr(res?.message || 'Unable to update business profile.');
        return;
      }
      if (visitingConfig && (biz?.verticalKey === 'elder_care' || biz?.verticalKey === 'old_age_homes')) {
        await fetch(`${PRO_API_BASE}/elder-care/visiting-hours`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
          body: JSON.stringify(visitingConfig),
        }).catch(() => null);
      }
      setEditing(false);
      setMsg('Business profile updated.');
      await load();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ProfessionalPortalShell
      title="Business Profile Management"
      subtitle="View and edit business identity, contact details, location, and operating hours"
    >
      {msg && <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#037166]">{msg}</div>}
      {err && <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">{err}</div>}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 flex justify-center">
          <Loader2 className="w-5 h-5 animate-spin text-[#037166]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-bold text-slate-900">Business Information &amp; Location</h2>
              {!editing ? (
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#037166] text-white font-semibold"
                >
                  <Edit3 className="w-3.5 h-3.5" /> Edit Profile
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-600 font-semibold"
                >
                  <X className="w-3.5 h-3.5" /> Cancel
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Business Name</label>
                  <input required value={form.business_name} onChange={(e) => setForm((p) => ({ ...p, business_name: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Contact Phone</label>
                  <input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Email</label>
                  <input value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">City</label>
                  <input value={form.cityName} onChange={(e) => setForm((p) => ({ ...p, cityName: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Address</label>
                  <input value={form.address} onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Locality</label>
                  <input value={form.area} onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Pincode</label>
                  <input value={form.pincode} onChange={(e) => setForm((p) => ({ ...p, pincode: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Opening Time</label>
                  <input type="time" value={form.openTime} onChange={(e) => setForm((p) => ({ ...p, openTime: e.target.value, operatingHours: `${e.target.value} - ${p.closeTime}` }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Closing Time</label>
                  <input type="time" value={form.closeTime} onChange={(e) => setForm((p) => ({ ...p, closeTime: e.target.value, operatingHours: `${p.openTime} - ${e.target.value}` }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Business Hours Display</label>
                  <input value={form.operatingHours} onChange={(e) => setForm((p) => ({ ...p, operatingHours: e.target.value }))} placeholder="e.g. 09:30 - 12:30 & 16:30 - 19:30" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Description</label>
                  <textarea rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <button type="submit" disabled={saving} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#037166] text-white font-semibold">
                    <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div><strong>Business Name:</strong> {form.business_name || '—'}</div>
                <div><strong>Vertical:</strong> {biz?.verticalLabel || '—'}</div>
                <div><strong>Phone:</strong> {form.phone || '—'}</div>
                <div><strong>Email:</strong> {form.email || '—'}</div>
                <div className="sm:col-span-2"><strong>Address:</strong> {form.address || '—'}, {form.area || ''} {form.cityName || ''} {form.pincode || ''}</div>
                <div><strong>Hours:</strong> {form.operatingHours || `${form.openTime} – ${form.closeTime}`}</div>
                {visitingConfig?.weeklySchedule && (
                  <div className="sm:col-span-2 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                    <div className="font-bold text-slate-700">Synced Weekly Visiting Schedule</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                        const dCfg = visitingConfig.weeklySchedule?.[day];
                        const winText = dCfg?.isOpen && Array.isArray(dCfg.windows) && dCfg.windows.length > 0
                          ? dCfg.windows.map((w) => `${w.start}–${w.end}`).join(' & ')
                          : 'Closed';
                        return (
                          <div key={day} className="flex justify-between text-[11px] bg-white px-2.5 py-1.5 rounded border border-slate-200">
                            <span className="font-semibold text-slate-700">{day}</span>
                            <span className={dCfg?.isOpen ? 'text-[#037166] font-semibold' : 'text-slate-400'}>{winText}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
                <div className="sm:col-span-2"><strong>Description:</strong> {form.description || '—'}</div>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-xs">
            <h2 className="text-sm font-bold text-slate-900">Verification &amp; Public Profile</h2>
            <div><strong>KYC Status:</strong> <span className="capitalize font-semibold text-[#037166]">{String(biz?.kycStatus || 'pending').replace(/_/g, ' ')}</span></div>
            <div><strong>Approval Status:</strong> <span className="capitalize font-semibold">{String(biz?.verificationStatus || 'pending').replace(/_/g, ' ')}</span></div>
            <div><strong>Public Listing:</strong> {biz?.publicSlug ? `/b/${biz.publicSlug}` : 'Not published yet'}</div>
            <div className="pt-2 flex flex-col gap-2">
              <Link href="/partner/dashboard/professional/kyc" className="px-3 py-2 rounded-lg bg-[#037166] text-white text-center font-semibold">
                Manage KYC Documents
              </Link>
              <Link href="/partner/dashboard/professional/onboarding" className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 text-center font-semibold">
                Open Onboarding Wizard
              </Link>
              {biz?.publicSlug && (
                <Link href={`/b/${biz.publicSlug}`} target="_blank" className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold">
                  <ExternalLink className="w-3.5 h-3.5" /> Preview Public Profile
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </ProfessionalPortalShell>
  );
}
