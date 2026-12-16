'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Building2,
  CheckCircle2,
  HelpCircle,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';

const SAVED_KEY = 'dhub_saved_pro_businesses_v1';

export function useSavedBusinesses() {
  const [saved, setSaved] = useState([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) setSaved(JSON.parse(raw));
    } catch {}
  }, []);

  const toggleSave = (biz) => {
    setSaved((prev) => {
      const exists = prev.some((x) => x._id === biz._id);
      const next = exists ? prev.filter((x) => x._id !== biz._id) : [biz, ...prev];
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const isSaved = (id) => saved.some((x) => x._id === id);
  return { saved, toggleSave, isSaved };
}

export function getCustomerToken() {
  if (typeof window === 'undefined') return '';
  return (
    localStorage.getItem('dhub_customer_token') ||
    localStorage.getItem('auth_token') ||
    localStorage.getItem('token') ||
    ''
  );
}

export function ProMarketplaceNav({ verticalLabel, accentClass = 'text-[#037166]', bgTint = 'bg-[#037166]/5', accountHref = '/account', savedCount = 0, onOpenAssist, onOpenList }) {
  return (
    <div className={`pt-[68px] sm:pt-[74px] border-b border-gray-200 ${bgTint}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Link href="/" className="font-extrabold text-lg tracking-tight text-gray-900">
            Doorstep <span className={accentClass}>Hub</span>
          </Link>
          <span className="text-gray-300">|</span>
          <span className={`text-sm font-bold ${accentClass}`}>{verticalLabel}</span>
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <ShieldCheck className="w-3.5 h-3.5" /> 0% Commission • ₹0 Platform Fee
          </span>
        </div>
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap text-xs sm:text-sm font-semibold">
          <Link href="/old-age-homes-elder-care" className="px-2.5 py-1.5 rounded-lg hover:bg-white text-gray-700">Elder Care</Link>
          <Link href="/pghostels" className="px-2.5 py-1.5 rounded-lg hover:bg-white text-gray-700">PG & Hostels</Link>
          <Link href="/spa-salon" className="px-2.5 py-1.5 rounded-lg hover:bg-white text-gray-700">Salons</Link>
          <Link href="/pet-care" className="px-2.5 py-1.5 rounded-lg hover:bg-white text-gray-700">Pet Care</Link>
          <Link href="/religious-services" className="px-2.5 py-1.5 rounded-lg hover:bg-white text-gray-700">Religious</Link>
          <Link href="/account/saved" className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700">
            <Bookmark className="w-3.5 h-3.5" /> Saved ({savedCount})
          </Link>
          <Link href={accountHref} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-800">
            <UserCheck className="w-3.5 h-3.5" /> My Account
          </Link>
          {onOpenAssist && (
            <button type="button" onClick={onOpenAssist} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-gray-300 text-gray-800 hover:bg-gray-50">
              <HelpCircle className="w-3.5 h-3.5" /> Request Assistance
            </button>
          )}
          {onOpenList && (
            <button type="button" onClick={onOpenList} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#008C80] text-white hover:bg-[#006D65] shadow-xs transition">
              <Building2 className="w-3.5 h-3.5" /> List Your Business
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function RequestAssistanceModal({ open, onClose, verticalKey, verticalLabel, defaultCity = 'Hyderabad' }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState(defaultCity);
  const [locality, setLocality] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [budget, setBudget] = useState('');
  const [requirements, setRequirements] = useState('');
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [doneRef, setDoneRef] = useState('');
  const [err, setErr] = useState('');

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!name.trim() || !phone.trim() || !consent) {
      setErr('Name, contact number, and consent are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/public/professional/${verticalKey}/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: name.trim(),
          phone: phone.trim(),
          details: { assistanceRequest: true, verticalLabel, city, locality, preferredDate, budget, requirements, consent },
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setDoneRef(json.data?.referenceNumber || 'ASSIST-OK');
      } else {
        setErr(json?.message || 'Unable to submit request');
      }
    } catch {
      setErr('Network error while submitting assistance request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Request Assistance — {verticalLabel}</h3>
            <p className="text-xs text-gray-500">Doorstep Hub team will help match eligible verified partners. ₹0 fee.</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>
        {doneRef ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="font-bold text-emerald-900">Assistance Request Received</p>
            <p className="text-sm text-emerald-800">Reference: <span className="font-mono font-bold">{doneRef}</span></p>
            <button type="button" onClick={() => { setDoneRef(''); onClose(); }} className="mt-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-bold">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            {err && <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">{err}</div>}
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Full Name *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={locality} onChange={(e) => setLocality(e.target.value)} placeholder="Preferred Locality" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
              <input value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Budget (optional)" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
            </div>
            <input value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} placeholder="Preferred Date / Move-in" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
            <textarea value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Specific requirements..." rows={3} className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
            <label className="flex items-start gap-2 text-xs text-gray-600">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
              <span>I consent to Doorstep Hub contacting me regarding this {verticalLabel} assistance request.</span>
            </label>
            <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800">
              {submitting ? 'Submitting...' : 'Submit Assistance Request (₹0 Fee)'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export function ListYourBusinessModal({ open, onClose, verticalLabel, businessCategory, ctaTitle }) {
  const [form, setForm] = useState({
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    city: 'Hyderabad',
    area: '',
    preferredContactTime: 'Morning (9 AM - 12 PM)',
    consent: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [doneRef, setDoneRef] = useState('');
  const [err, setErr] = useState('');

  if (!open) return null;

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!form.businessName.trim() || !form.contactPerson.trim() || !form.phone.trim() || !form.consent) {
      setErr('Business name, owner name, mobile number, and consent are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/public/elder-care/vendor-lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          businessCategory,
          source: ctaTitle || `List Your ${verticalLabel}`,
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setDoneRef(json.data?.leadId || json.data?.referenceNumber || 'LEAD-SUBMITTED');
      } else {
        setErr(json?.message || 'Unable to submit onboarding lead');
      }
    } catch {
      setErr('Network error while submitting business enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">{ctaTitle || `List Your ${verticalLabel} Business`}</h3>
            <p className="text-xs text-gray-500">0% booking commission • Direct customer payments • Subscription CRM</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
        </div>
        {doneRef ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
            <p className="font-bold text-emerald-900">Onboarding Lead Submitted</p>
            <p className="text-xs text-emerald-800">Reference: {doneRef}. Our team will verify KYC & onboard your business.</p>
            <button type="button" onClick={() => { setDoneRef(''); onClose(); }} className="mt-2 px-4 py-2 rounded-lg bg-emerald-700 text-white text-sm font-bold">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            {err && <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">{err}</div>}
            <input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} placeholder="Business Name *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} placeholder="Owner / Manager Name *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Mobile Number *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
              <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
            </div>
            <input value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="Locality / Area" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
            <label className="flex items-start gap-2 text-xs text-gray-600">
              <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5" />
              <span>I agree to Doorstep Hub contacting me for KYC verification & Partner onboarding.</span>
            </label>
            <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-gray-900 text-white font-bold text-sm hover:bg-gray-800">
              {submitting ? 'Submitting...' : 'Submit Partner Onboarding Request'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
