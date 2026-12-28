'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, MapPin, Save, Send, Upload } from 'lucide-react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { SUPPORTED_VERTICALS } from '@/components/partner/professionalNavConfig';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson, resolveProMediaUrl } from '@/lib/proApiBase';

const STEPS = [
  'Business Info',
  'Location & Hours',
  'Services & Categories',
  'Photos & KYC',
  'Review & Submit',
];

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ProfessionalOnboardingWizardPage() {
  const { token, profile } = useProviderAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [master, setMaster] = useState(null);

  const [form, setForm] = useState({
    segmentKey: 'unisex_salons',
    serviceId: '',
    business_name: '',
    ownerName: '',
    phone: '',
    alternatePhone: '',
    email: '',
    description: '',
    businessType: 'Proprietorship',
    experienceYears: '',
    address: '',
    stateName: '',
    cityName: '',
    locality: '',
    pincode: '',
    landmark: '',
    latitude: '',
    longitude: '',
    serviceAreas: '',
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    openTime: '09:00',
    closeTime: '21:00',
    weeklyHoliday: 'Sunday',
    categoryIds: [],
    subcategoryIds: [],
    amenityIds: [],
    verticalConfig: {},
    logoUrl: '',
    coverUrl: '',
    gallery: [],
    kycDocuments: {
      panNumber: '',
      aadhaarNumber: '',
      registrationNumber: '',
      panFrontUrl: '',
      aadhaarFrontUrl: '',
      aadhaarBackUrl: '',
      licenceUrl: '',
      addressProofUrl: '',
    },
    consentAccepted: false,
  });

  const effectiveToken = getProToken(token);

  const loadMaster = useCallback(async (segKey) => {
    const res = await proFetchJson(`/professional/master-data?segmentKey=${encodeURIComponent(segKey)}`).catch(() => null);
    if (res?.json?.success) {
      setMaster(res.json.data);
      setForm((prev) => ({
        ...prev,
        serviceId: res.json.data?.service?._id || prev.serviceId,
      }));
    }
  }, []);

  const loadDraft = useCallback(async () => {
    setLoading(true);
    try {
      const headers = effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {};
      const draftRes = await proFetchJson('/professional/draft', { headers }).catch(() => null);
      const d = draftRes?.json?.data;
      if (d) {
        const rd = d.registrationDraft || {};
        const seg = d.segmentKey || rd.segmentKey || 'unisex_salons';
        await loadMaster(seg);
        setForm((prev) => ({
          ...prev,
          segmentKey: seg,
          serviceId: d.serviceId || prev.serviceId,
          business_name: d.business_name || rd.business_name || '',
          ownerName: d.name || rd.ownerName || '',
          phone: d.phone || profile?.phone || '',
          alternatePhone: rd.alternatePhone || '',
          email: d.email || rd.email || '',
          description: d.description || rd.description || '',
          businessType: rd.businessType || 'Proprietorship',
          experienceYears: rd.experienceYears || '',
          address: d.address || rd.address || '',
          stateName: d.stateName || rd.stateName || '',
          cityName: d.cityName || rd.cityName || '',
          locality: d.area || rd.locality || '',
          pincode: d.pincode || rd.pincode || '',
          landmark: rd.landmark || '',
          latitude: d.latitude ? String(d.latitude) : '',
          longitude: d.longitude ? String(d.longitude) : '',
          workingDays: rd.workingDays || prev.workingDays,
          openTime: rd.openTime || prev.openTime,
          closeTime: rd.closeTime || prev.closeTime,
          weeklyHoliday: rd.weeklyHoliday || prev.weeklyHoliday,
          categoryIds: Array.isArray(d.categoryId) ? d.categoryId : (rd.categoryIds || []),
          subcategoryIds: Array.isArray(d.subcategoryId) ? d.subcategoryId : (rd.subcategoryIds || []),
          amenityIds: rd.amenityIds || [],
          verticalConfig: rd.verticalConfig || {},
          logoUrl: d.logo || rd.logoUrl || '',
          coverUrl: d.banner || rd.coverUrl || '',
          gallery: Array.isArray(d.gallery) ? d.gallery : (rd.gallery || []),
          kycDocuments: {
            ...prev.kycDocuments,
            ...(rd.kycDocuments || {}),
            panNumber: d.documents?.pan_number || rd.kycDocuments?.panNumber || '',
            aadhaarNumber: d.documents?.aadhar_number || rd.kycDocuments?.aadhaarNumber || '',
            panFrontUrl: d.documents?.pan_card_front || rd.kycDocuments?.panFrontUrl || '',
            aadhaarFrontUrl: d.documents?.aadhar_card_front || rd.kycDocuments?.aadhaarFrontUrl || '',
            aadhaarBackUrl: d.documents?.aadhar_card_back || rd.kycDocuments?.aadhaarBackUrl || '',
          },
        }));
        if (d.registrationStep && d.registrationStep >= 1 && d.registrationStep <= 5) {
          setStep(d.registrationStep);
        }
      } else {
        await loadMaster('unisex_salons');
      }
    } finally {
      setLoading(false);
    }
  }, [effectiveToken, profile, loadMaster]);

  useEffect(() => {
    loadDraft();
  }, [loadDraft]);

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const updateField = (patch) => {
    setDirty(true);
    setForm((prev) => ({ ...prev, ...patch }));
  };

  const detectGps = () => {
    if (!navigator.geolocation) {
      setErr('Geolocation is not supported in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateField({
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        });
        setMsg('GPS coordinates detected.');
      },
      () => setErr('Unable to read GPS coordinates. Please enter manually or allow location permission.')
    );
  };

  const uploadDocFile = async (file, docCategory, docType) => {
    if (!file || !effectiveToken) return '';
    const fd = new FormData();
    fd.append('file', file);
    fd.append('docCategory', docCategory);
    fd.append('docType', docType);
    const res = await fetch(`${PRO_API_BASE}/my-businesses/documents/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${effectiveToken}` },
      body: fd,
    }).then((r) => r.json()).catch(() => null);
    return res?.data?.storagePath ? `/${res.data.storagePath}` : (res?.data?.url || '');
  };

  const handleSaveDraft = async (nextStep = step) => {
    setSaving(true);
    setMsg('');
    setErr('');
    try {
      const draftPath = form.segmentKey === 'elder_care' ? '/elder-care/draft' : '/professional/draft';
      const res = await fetch(`${PRO_API_BASE}${draftPath}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          registrationStep: nextStep,
          registrationDraft: form,
        }),
      }).then((r) => r.json()).catch(() => null);

      if (!res?.success) {
        setErr(res?.message || 'Failed to save draft.');
        return false;
      }
      setDirty(false);
      setMsg('Draft saved to backend.');
      return true;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!form.business_name.trim()) {
      setErr('Business name is required.');
      setStep(1);
      return;
    }
    if (!form.consentAccepted) {
      setErr('Please accept the Partner Terms & Verification Consent before submitting.');
      return;
    }
    setSubmitting(true);
    setErr('');
    setMsg('');
    try {
      const submitPath = form.segmentKey === 'elder_care' ? '/elder-care/submit' : '/professional/submit';
      const res = await fetch(`${PRO_API_BASE}${submitPath}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : {}),
        },
        body: JSON.stringify({
          ...form,
          registrationStep: 5,
          registrationDraft: form,
        }),
      }).then((r) => r.json()).catch(() => null);

      if (!res?.success) {
        setErr(res?.message || 'Submission failed.');
        return;
      }
      setDirty(false);
      setMsg(res.alreadySubmitted ? 'Registration already submitted and under verification.' : 'Business submitted for Super Admin verification!');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleId = (field, id) => {
    const arr = form[field] || [];
    updateField({
      [field]: arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id],
    });
  };

  return (
    <ProfessionalPortalShell
      title="Professional Business Onboarding Wizard"
      subtitle="Complete all 5 steps to submit your business for Super Admin verification & publication"
    >
      {/* Stepper */}
      <div className="bg-white border border-slate-200 rounded-xl p-4">
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = step > num;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(num)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold text-left flex items-center gap-2 border transition ${
                  active
                    ? 'bg-[#037166] text-white border-[#037166]'
                    : done
                    ? 'bg-emerald-50 text-[#037166] border-emerald-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold bg-white/20 border border-current shrink-0">
                  {done ? '✓' : num}
                </span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {msg && <div className="px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#037166]">{msg}</div>}
      {err && <div className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">{err}</div>}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 flex items-center justify-center gap-2 text-xs text-slate-500">
          <Loader2 className="w-4 h-4 animate-spin text-[#037166]" /> Loading onboarding draft…
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
          {step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Business Vertical *</label>
                <select
                  value={form.segmentKey}
                  onChange={async (e) => {
                    const seg = e.target.value;
                    updateField({ segmentKey: seg, categoryIds: [], subcategoryIds: [] });
                    await loadMaster(seg);
                  }}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                >
                  {Object.values(SUPPORTED_VERTICALS).map((v) => (
                    <option key={v.key} value={v.key}>{v.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Business Name *</label>
                <input value={form.business_name} onChange={(e) => updateField({ business_name: e.target.value })} placeholder="Registered Business Name" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Owner / Authorized Person Name *</label>
                <input value={form.ownerName} onChange={(e) => updateField({ ownerName: e.target.value })} placeholder="Full Name" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Registered Mobile *</label>
                <input value={form.phone} onChange={(e) => updateField({ phone: e.target.value })} placeholder="10-digit Mobile" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Email Address</label>
                <input type="email" value={form.email} onChange={(e) => updateField({ email: e.target.value })} placeholder="business@example.com" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Business Type</label>
                <select value={form.businessType} onChange={(e) => updateField({ businessType: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white">
                  <option value="Proprietorship">Proprietorship</option>
                  <option value="Partnership">Partnership</option>
                  <option value="Private Limited">Private Limited</option>
                  <option value="LLP">LLP</option>
                  <option value="Trust / NGO">Trust / NGO</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-600 mb-1">Business Description</label>
                <textarea rows={3} value={form.description} onChange={(e) => updateField({ description: e.target.value })} placeholder="Describe your services, expertise, and facility highlights" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-bold text-slate-600 mb-1">Full Address *</label>
                  <input value={form.address} onChange={(e) => updateField({ address: e.target.value })} placeholder="Building, Street, Area" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">City *</label>
                  <input value={form.cityName} onChange={(e) => updateField({ cityName: e.target.value })} placeholder="Bengaluru / Hyderabad" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Locality / Area *</label>
                  <input value={form.locality} onChange={(e) => updateField({ locality: e.target.value })} placeholder="Locality" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Pincode *</label>
                  <input value={form.pincode} onChange={(e) => updateField({ pincode: e.target.value })} placeholder="560001" className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">GPS Coordinates (Lat / Lng)</label>
                  <div className="flex gap-2">
                    <input value={form.latitude} onChange={(e) => updateField({ latitude: e.target.value })} placeholder="Lat" className="w-1/2 border border-slate-300 rounded-lg px-2.5 py-2" />
                    <input value={form.longitude} onChange={(e) => updateField({ longitude: e.target.value })} placeholder="Lng" className="w-1/2 border border-slate-300 rounded-lg px-2.5 py-2" />
                    <button type="button" onClick={detectGps} className="px-3 py-2 rounded-lg bg-[#037166] text-white font-semibold shrink-0 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> GPS
                    </button>
                  </div>
                </div>
              </div>

              <div className="border-t pt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Opening Time</label>
                  <input type="time" value={form.openTime} onChange={(e) => updateField({ openTime: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Closing Time</label>
                  <input type="time" value={form.closeTime} onChange={(e) => updateField({ closeTime: e.target.value })} className="w-full border border-slate-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Working Days</label>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS.map((d) => {
                      const active = form.workingDays.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleId('workingDays', d)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold border ${active ? 'bg-[#037166] text-white border-[#037166]' : 'bg-slate-50 text-slate-600 border-slate-200'}`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div>
                <div className="font-bold text-slate-700 mb-2">Select Active Categories ({master?.categories?.length || 0} available)</div>
                <div className="flex flex-wrap gap-2">
                  {(master?.categories || []).map((c) => {
                    const selected = form.categoryIds.includes(c._id);
                    return (
                      <button
                        key={c._id}
                        type="button"
                        onClick={() => toggleId('categoryIds', c._id)}
                        className={`px-3 py-1.5 rounded-lg border font-semibold ${selected ? 'bg-[#037166] text-white border-[#037166]' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                  {(!master?.categories || master.categories.length === 0) && (
                    <span className="text-slate-500">Categories load from `/professional/master-data` when connected to backend.</span>
                  )}
                </div>
              </div>

              <div>
                <div className="font-bold text-slate-700 mb-2">Select Amenities ({master?.amenities?.length || 0} available)</div>
                <div className="flex flex-wrap gap-2">
                  {(master?.amenities || []).map((a) => {
                    const selected = form.amenityIds.includes(a._id);
                    return (
                      <button
                        key={a._id}
                        type="button"
                        onClick={() => toggleId('amenityIds', a._id)}
                        className={`px-3 py-1.5 rounded-lg border font-semibold ${selected ? 'bg-[#037166] text-white border-[#037166]' : 'bg-slate-50 text-slate-700 border-slate-200'}`}
                      >
                        {a.title || a.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">PAN Number</label>
                <input
                  value={form.kycDocuments.panNumber}
                  onChange={(e) => updateField({ kycDocuments: { ...form.kycDocuments, panNumber: e.target.value } })}
                  placeholder="ABCDE1234F"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 uppercase"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Aadhaar Number</label>
                <input
                  value={form.kycDocuments.aadhaarNumber}
                  onChange={(e) => updateField({ kycDocuments: { ...form.kycDocuments, aadhaarNumber: e.target.value } })}
                  placeholder="12-digit Aadhaar"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">PAN Document Upload (JPG/PNG/PDF)</label>
                <label className="flex items-center gap-2 border border-dashed border-slate-300 rounded-lg p-3 cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4 text-[#037166]" />
                  <span>{form.kycDocuments.panFrontUrl ? 'Uploaded — Replace file' : 'Choose PAN file'}</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const path = await uploadDocFile(e.target.files?.[0], 'kyc', 'pan_card_front');
                      if (path) updateField({ kycDocuments: { ...form.kycDocuments, panFrontUrl: path } });
                    }}
                  />
                </label>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Aadhaar Front Upload</label>
                <label className="flex items-center gap-2 border border-dashed border-slate-300 rounded-lg p-3 cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4 text-[#037166]" />
                  <span>{form.kycDocuments.aadhaarFrontUrl ? 'Uploaded — Replace file' : 'Choose Aadhaar file'}</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const path = await uploadDocFile(e.target.files?.[0], 'kyc', 'aadhar_card_front');
                      if (path) updateField({ kycDocuments: { ...form.kycDocuments, aadhaarFrontUrl: path } });
                    }}
                  />
                </label>
              </div>
              <div className="md:col-span-2">
                <label className="block font-bold text-slate-600 mb-1">Business Gallery Photograph Upload</label>
                <label className="flex items-center gap-2 border border-dashed border-slate-300 rounded-lg p-3 cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4 text-[#037166]" />
                  <span>Add Gallery Photo ({form.gallery.length} uploaded)</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const path = await uploadDocFile(e.target.files?.[0], 'gallery', 'business_gallery');
                      if (path) updateField({ gallery: [...form.gallery, path] });
                    }}
                  />
                </label>
                {form.gallery.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {form.gallery.map((g, i) => (
                      <img key={i} src={resolveProMediaUrl(g)} alt={`Gallery ${i + 1}`} className="w-16 h-16 object-cover rounded-lg border" />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#037166]" /> Onboarding Summary
                </div>
                <div><strong>Vertical:</strong> {SUPPORTED_VERTICALS[form.segmentKey]?.label}</div>
                <div><strong>Business Name:</strong> {form.business_name || '—'}</div>
                <div><strong>Location:</strong> {form.address || '—'}, {form.cityName || '—'} {form.pincode || ''}</div>
                <div><strong>Hours:</strong> {form.openTime} – {form.closeTime} ({form.workingDays.join(', ')})</div>
                <div><strong>Categories Selected:</strong> {form.categoryIds.length}</div>
                <div><strong>Gallery Photos:</strong> {form.gallery.length}</div>
              </div>

              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consentAccepted}
                  onChange={(e) => updateField({ consentAccepted: e.target.checked })}
                  className="mt-0.5"
                />
                <span className="text-slate-700">
                  I confirm all business details and verification documents are genuine and authorise Doorstep Hub to verify this business prior to publication.
                </span>
              </label>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200">
            <div className="flex gap-2">
              {step > 1 && (
                <button type="button" onClick={() => setStep((s) => s - 1)} className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700">
                  Previous
                </button>
              )}
              <button type="button" disabled={saving} onClick={() => handleSaveDraft(step)} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#037166] text-[#037166] text-xs font-semibold">
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save Draft'}
              </button>
            </div>

            {step < 5 ? (
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  const ok = await handleSaveDraft(step + 1);
                  if (ok || !effectiveToken) setStep((s) => s + 1);
                }}
                className="px-5 py-2 rounded-lg bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a51]"
              >
                Save &amp; Continue →
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a51]"
              >
                <Send className="w-3.5 h-3.5" /> {submitting ? 'Submitting…' : 'Submit for Approval'}
              </button>
            )}
          </div>
        </div>
      )}
    </ProfessionalPortalShell>
  );
}
