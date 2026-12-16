'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PRO_API_BASE } from '@/lib/proApiBase';
import {
  CheckCircle2,
  ShieldCheck,
  Building2,
  QrCode,
  Calendar,
  BedDouble,
  BarChart3,
  Receipt,
  Users,
  ChevronRight,
  Smartphone,
} from 'lucide-react';

const BENEFITS = [
  { icon: ShieldCheck, title: 'Zero Booking Commission', desc: 'Keep 100% of your accommodation and care charges with direct-to-partner customer payments.' },
  { icon: Building2, title: 'Digital Business Profile', desc: 'Verified facility showcase with room photos, pricing, amenities, visiting hours and Google Maps.' },
  { icon: Calendar, title: 'Enquiries & Visit Scheduling', desc: 'Receive direct customer enquiries and manage morning, afternoon & evening facility visit slots.' },
  { icon: BedDouble, title: 'Room & Bed Management', desc: 'Track single, twin, triple and couple rooms, individual bed occupancy and transparent pricing.' },
  { icon: Users, title: 'Admissions & Residents', desc: 'Structured 5-step admission workflow, resident profiles, temporary leave and discharge tracking.' },
  { icon: Receipt, title: 'Monthly Billing & Receipts', desc: 'Automated resident invoicing, security deposit tracking, payment receipts and ageing reports.' },
  { icon: QrCode, title: 'Business QR & Marketing', desc: 'Dedicated QR standee, digital visiting card and direct enquiry link with zero competitor ads.' },
  { icon: BarChart3, title: 'Reports & Analytics', desc: 'Track occupancy, enquiries, visit conversions, collections and growth insights in real time.' },
];

export default function ListYourFacilityClient() {
  const [form, setForm] = useState({
    businessName: '',
    contactPerson: '',
    phone: '',
    city: '',
    area: '',
    businessCategory: 'Old Age Homes',
    preferredContactTime: 'Morning (9 AM - 12 PM)',
    consent: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/public/elder-care/vendor-lead`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, source: 'List Your Facility' }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) setError(json.message || 'Unable to submit onboarding request.');
      else setResult(json);
    } catch {
      setError('Network error while submitting request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full max-w-full bg-[#FFFCF7] text-[#142D2A] pt-20 pb-20 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#526663] flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-[#00695C] font-medium">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link href="/old-age-homes-elder-care" className="hover:text-[#00695C] font-medium">Old Age Homes &amp; Elder Care</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#142D2A] font-semibold">List Your Facility</span>
        </nav>
      </div>

      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <div className="rounded-3xl bg-gradient-to-br from-[#E9F7F3] via-[#F4FBF9] to-[#FFFCF7] border border-[#DCE9E6] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DCE9E6] text-xs font-bold text-[#00695C]">
              90-Day Free Trial for Eligible Partners • 0% Booking Commission
            </span>
            <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#142D2A] leading-tight">
              Grow Your Elder Care Business with Doorstep Hub
            </h1>
            <p className="text-sm sm:text-base text-[#526663] leading-relaxed">
              Receive direct customer enquiries, showcase your facility, schedule visits, and manage rooms, beds, admissions, residents and monthly billing through one dedicated Service Partner application.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/partner" className="px-5 py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm">
                Register Your Facility
              </Link>
              <a
                href="https://play.google.com/store/apps/details?id=com.doorstephub.partner"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#00695C] text-[#00695C] font-bold text-sm"
              >
                <Smartphone className="w-4 h-4" /> Download Service Partner App
              </a>
            </div>
            <p className="text-[11px] text-[#526663]">
              * 90-day free trial applies to eligible verified partners during onboarding. Direct customer payments with 0% booking or admission commission.
            </p>
          </div>

          {/* Vendor Onboarding Assistance Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE9E6] p-5 sm:p-6 shadow-md space-y-3">
            <h2 className="text-lg font-bold text-[#142D2A]">Request Onboarding Assistance</h2>
            <p className="text-xs text-[#526663]">Share your facility details and our partner team will help you register and verify your listing.</p>
            {result ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1.5">
                <div className="font-bold text-sm flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Request Received ({result.leadNumber})
                </div>
                <p>{result.message}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2.5 text-xs">
                <input type="text" required placeholder="Facility / Business Name *" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input type="text" required placeholder="Contact Person *" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                  <input type="tel" required placeholder="Mobile Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input type="text" required placeholder="City (e.g. Hyderabad) *" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                  <input type="text" placeholder="Area / Locality" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                </div>
                <select value={form.businessCategory} onChange={(e) => setForm({ ...form, businessCategory: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                  {['Old Age Homes', 'Senior Living & Retirement Homes', 'Assisted Living Homes', 'Nursing & Medical Care Homes', 'Specialised Elder Care', 'Physiotherapy & Rehabilitation Centres', 'Post-Hospital & Recovery Care', 'Palliative & Supportive Care'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <label className="flex items-start gap-2 text-[11px] text-[#526663] cursor-pointer">
                  <input type="checkbox" required checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} className="mt-0.5" />
                  <span>I consent to Doorstep Hub contacting me regarding facility onboarding and verification.</span>
                </label>
                {error && <div className="p-2 rounded-xl bg-red-50 text-red-700 font-semibold">{error}</div>}
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm">
                  {submitting ? 'Submitting...' : 'Request Onboarding Assistance'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Platform Benefits */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="text-2xl font-bold text-[#142D2A] mb-5">Built for Elder Care Facility Operations</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="p-5 rounded-2xl bg-white border border-[#DCE9E6] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#E9F7F3] text-[#00695C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#142D2A]">{b.title}</h3>
                <p className="text-xs text-[#526663] leading-relaxed">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
