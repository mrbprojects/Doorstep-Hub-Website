'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  X,
  CheckCircle2,
  Calendar,
  Clock,
  ShieldCheck,
  Navigation,
  Sparkles,
  FileCheck2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_BASE = `${PRO_API_BASE}/public/b`;

export default function ElderCareConversionModals({
  open,
  mode, // 'enquiry' | 'visit' | 'admission'
  onClose,
  onSwitchMode,
  slug,
  data,
  selectedContext = {},
  isPreviewMode = false,
  querySrc = '',
  onTrack,
}) {
  const { user, token } = useAuth() || {};

  // Shared auto-fill from authenticated customer without silently mutating account
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  useEffect(() => {
    if (user?.name && !name) setName(user.name);
    if (user?.phone && !phone) setPhone(String(user.phone).replace(/\D/g, '').slice(-10));
  }, [user]);

  // Enquiry state
  const [relationship, setRelationship] = useState('Mother');
  const [careRequirement, setCareRequirement] = useState('Assisted Living');
  const [preferredRoom, setPreferredRoom] = useState('');
  const [monthlyBudget, setMonthlyBudget] = useState('');
  const [expectedAdmission, setExpectedAdmission] = useState('');
  const [contactTime, setContactTime] = useState('Morning (9 AM - 12 PM)');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(true);

  // Visit state
  const todayStr = new Date().toISOString().slice(0, 10);
  const [visitDate, setVisitDate] = useState(todayStr);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [visitSlotsData, setVisitSlotsData] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [visitors, setVisitors] = useState(2);
  const [seniorAttending, setSeniorAttending] = useState(false);
  const [accessibilityNeed, setAccessibilityNeed] = useState('');

  // Admission 3-step state
  const [admStep, setAdmStep] = useState(1);
  const [seniorAge, setSeniorAge] = useState('');
  const [numResidents, setNumResidents] = useState(1);
  const [stayDuration, setStayDuration] = useState('Long-Term');
  const [selectedPackage, setSelectedPackage] = useState('');

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    setError('');
    setResult(null);
    setAdmStep(1);
    if (selectedContext?.roomName) setPreferredRoom(selectedContext.roomName);
    if (selectedContext?.packageName) setSelectedPackage(selectedContext.packageName);
  }, [open, mode, selectedContext?.roomName, selectedContext?.packageName]);

  useEffect(() => {
    if (!open || mode !== 'visit' || !slug) return;
    if (isPreviewMode) {
      setVisitSlotsData({
        date: visitDate,
        isHolidayOrBlocked: false,
        visitorLimit: 3,
        slots: [
          { time: '10:00 AM', period: 'Morning', remaining: 2, status: 'available' },
          { time: '10:30 AM', period: 'Morning', remaining: 1, status: 'available' },
          { time: '11:00 AM', period: 'Morning', remaining: 0, status: 'fully_booked' },
          { time: '12:00 PM', period: 'Afternoon', remaining: 2, status: 'available' },
          { time: '12:30 PM', period: 'Afternoon', remaining: 2, status: 'available' },
          { time: '04:00 PM', period: 'Evening', remaining: 2, status: 'available' },
          { time: '04:30 PM', period: 'Evening', remaining: 2, status: 'available' },
        ],
      });
      return;
    }
    setSlotsLoading(true);
    fetch(`${API_BASE}/${encodeURIComponent(slug)}/visit-slots?date=${encodeURIComponent(visitDate)}`)
      .then((r) => r.json())
      .then((j) => {
        if (j?.success) setVisitSlotsData(j.data);
      })
      .catch(() => {})
      .finally(() => setSlotsLoading(false));
  }, [open, mode, visitDate, slug, isPreviewMode]);

  if (!open) return null;

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (isPreviewMode) {
      setError('Private UI Preview Mode: Enquiry submission is disabled for synthetic preview data.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/enquiry`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name,
          phone,
          whatsappNumber: whatsapp,
          relationshipWithSenior: relationship,
          careRequirement,
          preferredRoomType: preferredRoom,
          selectedPackage,
          monthlyBudget,
          expectedAdmissionDate: expectedAdmission,
          preferredService: [careRequirement, preferredRoom].filter(Boolean).join(' • '),
          preferredContactTime: contactTime,
          requirements: message,
          consent,
          enquirySource: querySrc === 'qr' ? 'Business QR' : querySrc === 'visiting_card' ? 'Digital Visiting Card' : 'Website Facility Profile',
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || 'Unable to submit enquiry.');
      } else {
        setResult(json);
        onTrack?.('enquiry_submit');
      }
    } catch {
      setError('Network error while submitting enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    if (isPreviewMode) {
      setError('Private UI Preview Mode: Visit booking is disabled for synthetic preview data.');
      return;
    }
    if (!selectedSlot) {
      setError('Please select an available time slot.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/visit`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          name,
          phone,
          visitDate,
          visitTime: selectedSlot,
          numberOfVisitors: visitors,
          seniorAttending,
          roomPreference: preferredRoom,
          careRequirement,
          accessibilityAssistance: accessibilityNeed,
          specialRequests: message,
          consent,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || 'Unable to schedule visit.');
      } else {
        setResult(json);
        onTrack?.('visit_request');
      }
    } catch {
      setError('Network error while scheduling visit.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdmissionSubmit = async (e) => {
    e.preventDefault();
    if (isPreviewMode) {
      setError('Private UI Preview Mode: Admission requests are disabled for synthetic preview data.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/admission-request`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          applicantName: name,
          phone,
          relationshipWithSenior: relationship,
          seniorAge,
          numberOfResidents: numResidents,
          careRequirement,
          preferredRoom,
          selectedPackage,
          expectedAdmissionDate: expectedAdmission,
          stayDuration,
          budgetPreference: monthlyBudget,
          additionalAssistance: message,
          consent,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message || 'Unable to submit admission request.');
      } else {
        setResult(json);
      }
    } catch {
      setError('Network error while submitting admission request.');
    } finally {
      setSubmitting(false);
    }
  };

  const slotsByPeriod = ['Morning', 'Afternoon', 'Evening'].map((period) => ({
    period,
    items: (visitSlotsData?.slots || []).filter((s) => s.period === period),
  }));

  return (
    <div className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-xl sm:rounded-3xl rounded-t-3xl p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[#DCE9E6] pb-3">
          <div>
            <h3 className="text-lg font-bold text-[#142D2A]">
              {mode === 'visit'
                ? 'Schedule a Facility Visit'
                : mode === 'admission'
                ? 'Request Admission (3 Quick Steps)'
                : 'Send Direct Enquiry'}
            </h3>
            <p className="text-xs text-[#526663]">{data?.businessName} • ₹0 Platform Fee</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close modal" className="p-1.5 rounded-lg hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Screens */}
        {result && mode === 'enquiry' && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <CheckCircle2 className="w-5 h-5" /> Your Enquiry Has Been Submitted
              </div>
              <p className="text-xs text-emerald-900">
                Your enquiry has been shared exclusively with <strong>{result.facilityName || data?.businessName}</strong>.
              </p>
              <div className="text-xs space-y-1 pt-1 text-emerald-950">
                <div><strong>Reference:</strong> {result.enquiryNumber}</div>
                <div><strong>Care Requirement:</strong> {result.careRequirement || careRequirement}</div>
                {result.selectedRoom && <div><strong>Selected Room:</strong> {result.selectedRoom}</div>}
                <div><strong>Status:</strong> {result.status || 'Submitted'}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-bold">
              <Link href="/account/elder-care" onClick={onClose} className="py-2.5 px-3 rounded-xl bg-[#00695C] text-white text-center">
                View My Enquiries
              </Link>
              <button type="button" onClick={() => onSwitchMode?.('visit')} className="py-2.5 px-3 rounded-xl bg-[#E9F7F3] text-[#00695C] border border-[#00695C]">
                Schedule a Visit
              </button>
              <Link href="/app" onClick={onClose} className="py-2.5 px-3 rounded-xl border border-[#DCE9E6] text-[#142D2A] text-center">
                Get Customer App
              </Link>
            </div>
          </div>
        )}

        {result && mode === 'visit' && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <Calendar className="w-5 h-5" /> {result.statusLabel || 'Facility Visit Requested'}
              </div>
              <div className="text-xs space-y-1 text-emerald-950">
                <div><strong>Visit Reference:</strong> {result.visitNumber}</div>
                <div><strong>Facility:</strong> {result.facilityName}</div>
                <div><strong>Date &amp; Time:</strong> {result.visitDate} at {result.visitTime}</div>
                <div><strong>Visitors:</strong> {result.numberOfVisitors}</div>
                <div><strong>Current Status:</strong> {result.status === 'confirmed' ? 'Confirmed' : 'Awaiting Facility Confirmation'}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold">
              <Link href="/account/elder-care" onClick={onClose} className="py-2.5 px-3 rounded-xl bg-[#00695C] text-white text-center">
                View My Visits
              </Link>
              <button type="button" onClick={onClose} className="py-2.5 px-3 rounded-xl border border-[#DCE9E6] text-[#142D2A]">
                Done
              </button>
            </div>
          </div>
        )}

        {result && mode === 'admission' && (
          <div className="space-y-4 py-2">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-base">
                <FileCheck2 className="w-5 h-5" /> Admission Request Submitted
              </div>
              <p className="text-xs text-emerald-900">
                Your admission interest request is awaiting facility review. No bed has been reserved and no payment is collected online.
              </p>
              <div className="text-xs space-y-1 text-emerald-950">
                <div><strong>Request Reference:</strong> {result.requestNumber}</div>
                <div><strong>Facility:</strong> {result.facilityName}</div>
                <div><strong>Accommodation:</strong> {result.preferredRoom}</div>
                <div><strong>Expected Date:</strong> {result.expectedAdmissionDate}</div>
                <div><strong>Status:</strong> {result.status}</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold">
              <Link href="/account/elder-care" onClick={onClose} className="py-2.5 px-3 rounded-xl bg-[#00695C] text-white text-center">
                Track Request
              </Link>
              <button type="button" onClick={() => onSwitchMode?.('visit')} className="py-2.5 px-3 rounded-xl bg-[#E9F7F3] text-[#00695C] border border-[#00695C]">
                Schedule a Visit
              </button>
            </div>
          </div>
        )}

        {/* JOURNEY 1: DIRECT ENQUIRY FORM */}
        {!result && mode === 'enquiry' && (
          <form onSubmit={handleEnquirySubmit} className="space-y-3 text-xs">
            {preferredRoom && (
              <div className="px-3 py-2 rounded-xl bg-[#E9F7F3] text-[#00695C] font-semibold">
                Selected Room: {preferredRoom}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" required placeholder="Full Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
              <input type="tel" required placeholder="Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="tel" placeholder="WhatsApp Number (optional)" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
              <select aria-label="Looking for" value={relationship} onChange={(e) => setRelationship(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                {['Self', 'Father', 'Mother', 'Parents', 'Spouse', 'Relative', 'Guardian', 'Other'].map((r) => (
                  <option key={r} value={r}>Looking for: {r}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select aria-label="Care Requirement" value={careRequirement} onChange={(e) => setCareRequirement(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                {['Assisted Living', 'Old Age Home', 'Nursing Care', 'Dementia & Memory Care', 'Post-Hospital Recovery', 'Respite / Short Stay'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <select aria-label="Preferred Room" value={preferredRoom} onChange={(e) => setPreferredRoom(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                <option value="">Preferred Room (Any)</option>
                {(data?.rooms || []).map((rm) => (
                  <option key={rm.roomId || rm.roomName} value={rm.roomName}>{rm.roomName}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" placeholder="Monthly Budget (optional)" value={monthlyBudget} onChange={(e) => setMonthlyBudget(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
              <input type="date" aria-label="Expected Admission Date" value={expectedAdmission} onChange={(e) => setExpectedAdmission(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
            </div>
            <textarea rows={2} placeholder="Additional requirements (optional)..." value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
            <label className="flex items-start gap-2 text-[11px] text-[#526663] cursor-pointer">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
              <span>I consent to {data?.businessName} contacting me regarding this enquiry. (₹0 platform fee, 0% commission.)</span>
            </label>
            {error && <div className="p-2.5 rounded-xl bg-red-50 text-red-700 font-semibold">{error}</div>}
            <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm">
              {submitting ? 'Sending...' : 'Send Enquiry'}
            </button>
          </form>
        )}

        {/* JOURNEY 2: SCHEDULE A FACILITY VISIT */}
        {!result && mode === 'visit' && (
          <form onSubmit={handleVisitSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input type="text" required placeholder="Your Full Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
              <input type="tel" required placeholder="Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Preferred Visit Date *</label>
                <input type="date" required min={todayStr} value={visitDate} onChange={(e) => { setVisitDate(e.target.value); setSelectedSlot(''); }} className="w-full px-3.5 py-2 rounded-xl border border-[#DCE9E6]" />
              </div>
              <div>
                <label className="block font-semibold mb-1">Number of Visitors</label>
                <select value={visitors} onChange={(e) => setVisitors(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl border border-[#DCE9E6] bg-white">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} Visitor(s)</option>)}
                </select>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFCF7] border border-[#DCE9E6] space-y-2.5">
              <div className="font-bold text-[#142D2A] flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#00695C]" /> Select Available Time Slot
              </div>
              {slotsLoading ? (
                <div className="text-[#526663]">Loading partner visiting slots...</div>
              ) : visitSlotsData?.isHolidayOrBlocked ? (
                <div className="text-amber-800 font-semibold">This date is marked as a holiday/blocked. Please select another date.</div>
              ) : (
                slotsByPeriod.map(({ period, items }) =>
                  items.length > 0 ? (
                    <div key={period} className="space-y-1">
                      <div className="text-[11px] font-bold text-[#526663]">{period}</div>
                      <div className="flex flex-wrap gap-1.5">
                        {items.map((s) => {
                          const disabled = s.status !== 'available';
                          const active = selectedSlot === s.time;
                          return (
                            <button
                              key={s.time}
                              type="button"
                              disabled={disabled}
                              onClick={() => setSelectedSlot(s.time)}
                              className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition ${
                                disabled
                                  ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                                  : active
                                  ? 'bg-[#00695C] text-white border-[#00695C]'
                                  : 'bg-white text-[#142D2A] border-[#DCE9E6] hover:border-[#00695C]'
                              }`}
                            >
                              {s.time}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : null
                )
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={seniorAttending} onChange={(e) => setSeniorAttending(e.target.checked)} />
                <span>Senior citizen will attend</span>
              </label>
              <input type="text" placeholder="Accessibility needs (e.g. Wheelchair)" value={accessibilityNeed} onChange={(e) => setAccessibilityNeed(e.target.value)} className="px-3 py-1.5 rounded-xl border border-[#DCE9E6] w-full sm:w-56" />
            </div>

            <label className="flex items-start gap-2 text-[11px] text-[#526663] cursor-pointer">
              <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
              <span>I consent to {data?.businessName} confirming this facility visit request.</span>
            </label>
            {error && <div className="p-2.5 rounded-xl bg-red-50 text-red-700 font-semibold">{error}</div>}
            <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm">
              {submitting ? 'Requesting...' : 'Request Facility Visit'}
            </button>
          </form>
        )}

        {/* JOURNEY 3: 3-STEP ADMISSION REQUEST */}
        {!result && mode === 'admission' && (
          <form onSubmit={handleAdmissionSubmit} className="space-y-3 text-xs">
            <div className="flex items-center gap-2 text-[11px] font-bold">
              {[1, 2, 3].map((st) => (
                <div key={st} className={`flex-1 py-1.5 px-2 rounded-lg text-center ${admStep === st ? 'bg-[#00695C] text-white' : admStep > st ? 'bg-[#E9F7F3] text-[#00695C]' : 'bg-gray-100 text-gray-500'}`}>
                  {st === 1 ? '1. Basic Info' : st === 2 ? '2. Accommodation' : '3. Review & Submit'}
                </div>
              ))}
            </div>

            {admStep === 1 && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="text" required placeholder="Applicant Full Name *" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                  <input type="tel" required placeholder="Mobile Number *" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select value={relationship} onChange={(e) => setRelationship(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                    {['Father', 'Mother', 'Parents', 'Spouse', 'Self', 'Relative', 'Guardian'].map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  <input type="number" min="45" max="115" placeholder="Senior Age (approx)" value={seniorAge} onChange={(e) => setSeniorAge(e.target.value)} className="w-full px-3 py-2.5 rounded-xl border border-[#DCE9E6]" />
                  <select value={numResidents} onChange={(e) => setNumResidents(Number(e.target.value))} className="w-full px-3 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                    <option value={1}>1 Resident</option>
                    <option value={2}>2 Residents (Couple)</option>
                  </select>
                </div>
                <select value={careRequirement} onChange={(e) => setCareRequirement(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                  {['Assisted Living', 'Old Age Home', 'Nursing Care', 'Dementia & Memory Care', 'Post-Hospital Recovery', 'Palliative Care'].map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <button type="button" onClick={() => setAdmStep(2)} className="w-full py-3 rounded-xl bg-[#00695C] text-white font-bold text-sm inline-flex items-center justify-center gap-1.5">
                  Next: Accommodation <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {admStep === 2 && (
              <div className="space-y-3">
                <select value={preferredRoom} onChange={(e) => setPreferredRoom(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] bg-white">
                  <option value="">Preferred Room (Select or Discuss with Facility)</option>
                  {(data?.rooms || []).map((rm) => <option key={rm.roomId || rm.roomName} value={rm.roomName}>{rm.roomName}</option>)}
                </select>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Expected Admission Date</label>
                    <input type="date" min={todayStr} value={expectedAdmission} onChange={(e) => setExpectedAdmission(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#DCE9E6]" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Stay Duration</label>
                    <select value={stayDuration} onChange={(e) => setStayDuration(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-[#DCE9E6] bg-white">
                      <option>Long-Term</option>
                      <option>Short-Term (1–3 Months)</option>
                      <option>Respite Care (Under 30 Days)</option>
                    </select>
                  </div>
                </div>
                <input type="text" placeholder="Monthly Budget Preference (optional)" value={monthlyBudget} onChange={(e) => setMonthlyBudget(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                <textarea rows={2} placeholder="Mobility or assistance notes (no medical reports or ID needed now)" value={message} onChange={(e) => setMessage(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6]" />
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAdmStep(1)} className="px-4 py-3 rounded-xl border border-[#DCE9E6] font-bold inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back</button>
                  <button type="button" onClick={() => setAdmStep(3)} className="flex-1 py-3 rounded-xl bg-[#00695C] text-white font-bold text-sm inline-flex items-center justify-center gap-1">Next: Review <ArrowRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}

            {admStep === 3 && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-[#FFFCF7] border border-[#DCE9E6] space-y-1.5">
                  <div><strong>Applicant:</strong> {name} ({phone}) • {relationship}</div>
                  <div><strong>Facility:</strong> {data?.businessName}</div>
                  <div><strong>Care &amp; Room:</strong> {careRequirement} • {preferredRoom || 'To be finalized'}</div>
                  <div><strong>Expected Date:</strong> {expectedAdmission || 'Flexible'} ({stayDuration})</div>
                  <div><strong>Deposit Policy:</strong> {data?.admissionPolicies?.depositPolicy}</div>
                  <div className="text-[#00695C] font-bold">Platform Fee: ₹0 • No online payment collected</div>
                </div>
                <label className="flex items-start gap-2 text-[11px] text-[#526663] cursor-pointer">
                  <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
                  <span>I understand this is an admission interest request awaiting facility review and does not reserve a bed.</span>
                </label>
                {error && <div className="p-2.5 rounded-xl bg-red-50 text-red-700 font-semibold">{error}</div>}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setAdmStep(2)} className="px-4 py-3 rounded-xl border border-[#DCE9E6] font-bold inline-flex items-center gap-1"><ArrowLeft className="w-4 h-4" /> Back</button>
                  <button type="submit" disabled={submitting} className="flex-1 py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm">
                    {submitting ? 'Submitting...' : 'Submit Admission Request'}
                  </button>
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
