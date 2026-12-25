'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Copy,
  Check,
  Edit2,
  MapPin,
  Scissors,
  ShieldCheck,
  Sparkles,
  Store,
  User,
  Phone,
  Bell,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  SalonBookingHeader,
  SalonStepIndicator,
  formatDurationLabel,
  formatDateChip,
  getNextDays,
  parseSlotMinutes,
  groupSlotsByPeriod,
} from '@/components/salon-booking/SalonBookingTheme';

const API_BASE = `${PRO_API_BASE}/public/b`;

function getTodayKolkataIso() {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

function getTomorrowKolkataIso() {
  const today = getTodayKolkataIso();
  const d = new Date(`${today}T00:00:00`);
  const next = new Date(d.getTime() + 86400000);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
}

export default function SalonBookingFlowClient({ slug, initialPayload }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const data = initialPayload?.data || null;
  const eligible = Boolean(initialPayload?.success && initialPayload?.eligible && data);

  const allServices = useMemo(() => (Array.isArray(data?.services) ? data.services : []), [data]);
  const initialServiceIds = useMemo(() => {
    const param = searchParams?.get('services') || '';
    const parsed = param.split(',').map((s) => s.trim()).filter(Boolean);
    if (parsed.length > 0) return parsed;
    if (allServices.length > 0) return [String(allServices[0]._id || allServices[0].id)];
    return [];
  }, [searchParams, allServices]);

  const [step, setStep] = useState(1); // 1=Schedule, 2=Details, 3=Review, 4=ThankYou
  const [selectedIds, setSelectedIds] = useState(initialServiceIds);
  const [date, setDate] = useState(() => searchParams?.get('date') || getTomorrowKolkataIso());
  const [stripStart, setStripStart] = useState(() => getTodayKolkataIso());
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [selectedTime, setSelectedTime] = useState(() => searchParams?.get('time') || '');

  // Customer details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [preferredStylist, setPreferredStylist] = useState('Any available stylist');
  const [notes, setNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  // Submission & confirmation
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [idempotencyKey] = useState(() => `web-${slug}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  // Hydrate authenticated customer or saved guest details
  useEffect(() => {
    try {
      const savedDraft = sessionStorage.getItem(`dhub_salon_booking_${slug}`);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed.confirmedBooking) {
          setConfirmedBooking(parsed.confirmedBooking);
          setStep(4);
        }
        if (parsed.customerName && !customerName) setCustomerName(parsed.customerName);
        if (parsed.customerPhone && !customerPhone) setCustomerPhone(parsed.customerPhone);
        if (parsed.customerEmail && !customerEmail) setCustomerEmail(parsed.customerEmail);
      }
      const rawUser = localStorage.getItem('user') || localStorage.getItem('customerUser');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        if (u?.name && !customerName) setCustomerName(u.name);
        if ((u?.phone || u?.mobile) && !customerPhone) setCustomerPhone(String(u.phone || u.mobile).replace(/\D/g, '').slice(-10));
        if (u?.email && !customerEmail) setCustomerEmail(u.email);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const selectedServices = useMemo(
    () => allServices.filter((s) => selectedIds.includes(String(s._id || s.id))),
    [allServices, selectedIds]
  );
  const totalAmount = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0),
    [selectedServices]
  );
  const totalDuration = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.durationMinutes || 45), 0) || 45,
    [selectedServices]
  );

  // Fetch live availability from backend
  useEffect(() => {
    if (!eligible) return;
    let active = true;
    setSlotsLoading(true);
    fetch(`${API_BASE}/${encodeURIComponent(slug)}/availability?date=${encodeURIComponent(date)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!active) return;
        const raw = Array.isArray(j?.data?.slots)
          ? j.data.slots
          : [
              ...(Array.isArray(j?.data?.morningSlots) ? j.data.morningSlots : []),
              ...(Array.isArray(j?.data?.afternoonSlots) ? j.data.afternoonSlots : []),
              ...(Array.isArray(j?.data?.eveningSlots) ? j.data.eveningSlots : []),
            ];
        setSlots(raw);
        setSlotsLoading(false);
      })
      .catch(() => {
        if (active) {
          setSlots([]);
          setSlotsLoading(false);
        }
      });
    return () => { active = false; };
  }, [slug, date, eligible]);

  const operatingHoursLabel = data?.operatingHours || '9:00 AM – 8:00 PM';
  const closingMatch = String(operatingHoursLabel).match(/[–-]\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
  const closingMinutes = closingMatch ? parseSlotMinutes(closingMatch[1]) : 1200; // 8:00 PM default

  // Annotate every slot with availability + combined-duration closing-time guard
  const annotatedSlots = useMemo(() => {
    return slots.map((s) => {
      const sm = parseSlotMinutes(s.time);
      const fitsDuration = closingMinutes == null || sm == null || sm + totalDuration <= closingMinutes;
      const isAvailable = Boolean(s.available) && fitsDuration;
      return {
        ...s,
        fitsDuration,
        isAvailable,
        disabledReason: !s.available ? (s.reason || 'Unavailable') : (!fitsDuration ? 'Insufficient remaining duration' : ''),
      };
    });
  }, [slots, closingMinutes, totalDuration]);

  // Keep selectedTime valid when slots or duration change
  useEffect(() => {
    if (slotsLoading) return;
    const currentValid = annotatedSlots.some((s) => s.time === selectedTime && s.isAvailable);
    if (!currentValid) {
      const firstAvail = annotatedSlots.find((s) => s.isAvailable);
      setSelectedTime(firstAvail ? firstAvail.time : '');
    }
  }, [annotatedSlots, selectedTime, slotsLoading]);

  const groupedSlots = useMemo(() => groupSlotsByPeriod(annotatedSlots), [annotatedSlots]);
  const stripDays = useMemo(() => getNextDays(stripStart, 5), [stripStart]);

  const stylistOptions = useMemo(() => {
    const raw = Array.isArray(data?.stylists) ? data.stylists : [];
    const names = raw.map((st) => (typeof st === 'string' ? st : st?.name)).filter(Boolean);
    return ['Any available stylist', ...names];
  }, [data]);

  const heroThumb = resolveProMediaUrl(data?.coverImage || (Array.isArray(data?.gallery) ? data.gallery[0] : '') || '');

  if (!data || !eligible) {
    return (
      <div className="min-h-screen bg-[#FFF7FA] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-lg border border-[#EADCE2] p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#8F003B] mx-auto mb-3" />
          <h1 className="text-xl font-bold font-serif text-[#490F29]">Salon Unavailable</h1>
          <p className="text-sm text-[#52525B] mt-2">
            This salon profile is currently unavailable for online booking requests.
          </p>
          <Link href="/spa-salon" className="inline-block mt-5 px-5 py-2.5 rounded-md bg-[#8F003B] text-white text-sm font-semibold">
            Browse Salons
          </Link>
        </div>
      </div>
    );
  }

  const handleContinueFromStep1 = () => {
    setSubmitError('');
    if (selectedServices.length === 0) {
      setSubmitError('Please select at least one salon service before scheduling.');
      return;
    }
    if (!selectedTime) {
      setSubmitError('No available slot fits your selected duration on this date. Please pick another date.');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueFromStep2 = (e) => {
    e.preventDefault();
    const errs = {};
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (!customerName.trim()) errs.customerName = 'Please enter your full name.';
    if (cleanPhone.length < 10) errs.customerPhone = 'Please enter a valid 10-digit mobile number.';
    if (customerEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      errs.customerEmail = 'Please enter a valid email address.';
    }
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRemoveService = (id) => {
    setSelectedIds((prev) => prev.filter((x) => x !== String(id)));
  };

  const handleSubmitBooking = async () => {
    if (submitting || confirmedBooking) return;
    setSubmitError('');
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (selectedServices.length === 0) {
      setSubmitError('Please keep at least one service selected.');
      return;
    }
    if (!selectedTime) {
      setStep(1);
      setSubmitError('Selected time slot is no longer available. Please pick another time.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-platform': 'website' },
        body: JSON.stringify({
          verticalKey: 'unisex_salons',
          requestType: 'appointment',
          customerName: customerName.trim(),
          customerPhone: cleanPhone,
          customerEmail: customerEmail.trim(),
          selectedServices: selectedServices.map((s) => ({
            serviceId: s._id || s.id,
            name: s.name,
            price: Number(s.price || 0),
            durationMinutes: Number(s.durationMinutes || 45),
            quantity: 1,
          })),
          appointmentDate: date,
          appointmentTime: selectedTime,
          verticalDetails: {
            preferredStylist: preferredStylist || 'Any available stylist',
          },
          notes: notes.trim().slice(0, 300),
          idempotencyKey,
        }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setConfirmedBooking(json.data);
        setStep(4);
        try {
          if (json.guestToken) localStorage.setItem('dhub_guest_token', json.guestToken);
          localStorage.setItem('dhub_last_salon_phone', cleanPhone);
          sessionStorage.setItem(
            `dhub_salon_booking_${slug}`,
            JSON.stringify({
              confirmedBooking: json.data,
              customerName: customerName.trim(),
              customerPhone: cleanPhone,
              customerEmail: customerEmail.trim(),
            })
          );
        } catch {}
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSubmitError(json?.message || 'Unable to submit appointment request.');
      }
    } catch {
      setSubmitError('Network error while sending request. Please retry safely.');
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = (customerName || 'Guest').trim().split(/\s+/)[0];
  const dateInfo = formatDateChip(date);
  const maskedPhone = customerPhone.replace(/\D/g, '').length >= 10
    ? `+91 ${customerPhone.replace(/\D/g, '').slice(-10, -8)}******${customerPhone.replace(/\D/g, '').slice(-2)}`
    : customerPhone;

  // ===========================================================================
  // SCREEN 04 — THANK YOU & AWAITING CONFIRMATION
  // ===========================================================================
  if (step === 4 && confirmedBooking) {
    const refNo = confirmedBooking.referenceNo || 'DH-PENDING';
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10) || confirmedBooking.customerPhone || '';
    const trackHref = `/account/salons/track/${encodeURIComponent(confirmedBooking._id || refNo)}${cleanPhone ? `?phone=${encodeURIComponent(cleanPhone)}` : ''}`;
    const myReqHref = `/account/salons${cleanPhone ? `?phone=${encodeURIComponent(cleanPhone)}` : ''}`;

    return (
      <div className="min-h-screen bg-[#FFF7FA] text-[#17121A]">
        <SalonBookingHeader
          city={data.cityName || 'Hyderabad'}
          customerInitial={firstName.charAt(0).toUpperCase() || 'A'}
          myRequestsHref={myReqHref}
        />

        <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left Confirmation Hero */}
            <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center justify-center lg:justify-start">
                <svg width="88" height="56" viewBox="0 0 88 56" fill="none" aria-hidden="true">
                  <path d="M8 46C18 46 22 36 32 36C40 36 42 42 48 42" stroke="#8F003B" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
                  <path d="M36 22L68 10L56 36L47 26L36 22Z" stroke="#8F003B" strokeWidth="2" strokeLinejoin="round" fill="#FDECF2" />
                  <path d="M68 10L47 26" stroke="#8F003B" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="77" cy="24" r="3" fill="#00796B" opacity="0.7" />
                  <circle cx="73" cy="34" r="2.2" fill="#8F003B" opacity="0.6" />
                </svg>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">
                  Thank you, {firstName}!
                </h1>
                <p className="text-base text-[#52525B] mt-2">
                  Your appointment request has been sent. The service partner will review your request and confirm availability.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                Awaiting salon confirmation
              </div>

              <div className="bg-white rounded-md border border-[#EADCE2] p-4 flex items-center justify-between gap-3 max-w-md mx-auto lg:mx-0 shadow-sm">
                <div className="text-left">
                  <span className="text-xs text-[#52525B] block">Reference</span>
                  <span className="text-base font-bold tracking-wide text-[#17121A]">{refNo}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(refNo).catch(() => {});
                    setCopiedRef(true);
                    setTimeout(() => setCopiedRef(false), 2000);
                  }}
                  aria-label="Copy booking reference"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#EADCE2] hover:bg-[#FFF7FA] text-xs font-semibold text-[#17121A] min-h-[40px]"
                >
                  {copiedRef ? <Check className="w-4 h-4 text-[#166534]" /> : <Copy className="w-4 h-4 text-[#8F003B]" />}
                  {copiedRef ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="flex items-start gap-3 text-left max-w-md mx-auto lg:mx-0">
                <Bell className="w-5 h-5 text-[#8F003B] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-[#17121A]">We&apos;ll notify you when the salon responds.</p>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    You can also track this request or manage it anytime under My requests.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2 max-w-md mx-auto lg:mx-0">
                <Link
                  href={trackHref}
                  className="flex-1 inline-flex items-center justify-center px-5 py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white font-bold text-sm transition"
                >
                  Track request
                </Link>
                <Link
                  href={myReqHref}
                  className="flex-1 inline-flex items-center justify-center px-5 py-3.5 rounded-md bg-white border border-[#EADCE2] hover:border-[#8F003B] text-[#8F003B] font-bold text-sm transition"
                >
                  My requests
                </Link>
              </div>

              <div className="pt-1">
                <Link href="/spa-salon" className="text-xs font-semibold text-[#52525B] underline hover:text-[#8F003B]">
                  Explore more salons
                </Link>
              </div>
            </div>

            {/* Right Booking Summary Card */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4">
              {heroThumb && (
                <img src={heroThumb} alt={data.businessName} className="w-full h-44 object-cover rounded-md" />
              )}
              <div>
                <h2 className="text-xl font-bold text-[#17121A]">{data.businessName}</h2>
                <p className="text-xs text-[#52525B] flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8F003B]" />
                  {[data.area, data.cityName].filter(Boolean).join(', ')}
                </p>
              </div>

              <div className="border-t border-[#EADCE2] pt-3 flex items-start gap-2.5 text-sm">
                <Calendar className="w-4 h-4 text-[#8F003B] mt-0.5 shrink-0" />
                <div>
                  <span className="text-xs text-[#52525B] block">Requested time</span>
                  <span className="font-bold text-[#17121A]">{dateInfo.full} at {confirmedBooking.appointmentTime || selectedTime}</span>
                </div>
              </div>

              <div className="border-t border-[#EADCE2] pt-3 space-y-2">
                <span className="text-xs text-[#52525B] block">Service details</span>
                {(confirmedBooking.selectedServices || selectedServices).map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-[#17121A] font-medium">{s.name}</span>
                    <span className="text-[#52525B]">₹{Number(s.price || 0).toLocaleString('en-IN')} ({s.durationMinutes || 45} min)</span>
                  </div>
                ))}
              </div>

              <div className="rounded-md bg-[#FDECF2] px-4 py-3 flex items-center justify-between">
                <span className="font-bold text-[#490F29] text-sm">Total</span>
                <span className="font-bold text-[#8F003B] text-base">
                  ₹{Number(confirmedBooking.estimatedTotal ?? totalAmount).toLocaleString('en-IN')} · {formatDurationLabel(confirmedBooking.totalDurationMinutes ?? totalDuration)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#52525B] pt-1">
                <Store className="w-4 h-4 text-[#8F003B]" />
                <span>Pay at salon (₹0 payable online)</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // SCREENS 01–03 (SCHEDULE -> DETAILS -> REVIEW)
  // ===========================================================================
  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#17121A] pb-24 lg:pb-12">
      <SalonBookingHeader
        city={data.cityName || 'Hyderabad'}
        customerInitial={(customerName || 'A').trim().charAt(0).toUpperCase() || 'A'}
      />

      <div className="border-b border-[#EADCE2] bg-white/70">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <SalonStepIndicator currentStep={step} />
        </div>
      </div>

      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        {/* Back link */}
        <div className="mb-4">
          {step === 1 ? (
            <Link
              href={`/b/${encodeURIComponent(slug)}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#8F003B] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to {data.businessName}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => { setSubmitError(''); setStep((s) => Math.max(1, s - 1)); }}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#8F003B] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" /> Back to previous step
            </button>
          )}
        </div>

        {submitError && (
          <div role="alert" className="mb-5 rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* STEP 1 — CHOOSE A TIME */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">Choose a time</h1>
                <p className="text-sm text-[#52525B] mt-1">{data.businessName} · {[data.area, data.cityName].filter(Boolean).join(', ')}</p>
              </div>

              <div className="rounded-md bg-[#FDECF2] border border-[#EADCE2] px-4 py-3 flex items-center gap-3">
                <Clock className="w-5 h-5 text-[#8F003B] shrink-0" />
                <div>
                  <span className="text-xs font-bold text-[#490F29] block">Business hours</span>
                  <span className="text-sm font-medium text-[#17121A]">{operatingHoursLabel}</span>
                </div>
              </div>

              {/* Date Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-base font-bold text-[#17121A]">
                    {dateInfo.month} {dateInfo.year}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const prev = new Date(`${stripStart}T00:00:00`);
                        prev.setDate(prev.getDate() - 5);
                        const today = new Date(`${getTodayKolkataIso()}T00:00:00`);
                        const target = prev < today ? today : prev;
                        setStripStart(`${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`);
                      }}
                      aria-label="Previous dates"
                      className="w-9 h-9 rounded-lg border border-[#EADCE2] bg-white flex items-center justify-center hover:border-[#8F003B]"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const next = new Date(`${stripStart}T00:00:00`);
                        next.setDate(next.getDate() + 5);
                        setStripStart(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`);
                      }}
                      aria-label="Next dates"
                      className="w-9 h-9 rounded-lg border border-[#EADCE2] bg-white flex items-center justify-center hover:border-[#8F003B]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <label htmlFor="salon-date-picker" className="sr-only">Calendar date picker</label>
                    <input
                      id="salon-date-picker"
                      type="date"
                      min={getTodayKolkataIso()}
                      value={date}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v) {
                          setDate(v);
                          setStripStart(v);
                        }
                      }}
                      className="rounded-lg border border-[#EADCE2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#17121A] min-h-[36px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {stripDays.map((d) => {
                    const active = d.iso === date;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => setDate(d.iso)}
                        className={`py-3 px-2 rounded-md border text-center transition min-h-[68px] ${
                          active
                            ? 'bg-[#8F003B] border-[#8F003B] text-white shadow-sm'
                            : 'bg-white border-[#EADCE2] text-[#17121A] hover:border-[#8F003B]'
                        }`}
                      >
                        <span className={`block text-xs ${active ? 'text-white/90' : 'text-[#52525B]'}`}>{d.day}</span>
                        <span className="block text-base font-bold mt-0.5">{d.dateNum}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Available Times */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#17121A]">Available times</h2>
                  <span className="text-xs text-[#52525B]">Duration: {formatDurationLabel(totalDuration)}</span>
                </div>

                <div className="rounded-md bg-[#FDECF2] border border-[#EADCE2] px-3.5 py-2.5 text-xs font-medium text-[#490F29] flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#8F003B] shrink-0" />
                  <span>Book at least 2 hours ahead. Slots extending past closing time are automatically excluded.</span>
                </div>

                {slotsLoading ? (
                  <div className="grid grid-cols-3 gap-2.5">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="h-11 rounded-md bg-white border border-[#EADCE2] animate-pulse" />
                    ))}
                  </div>
                ) : annotatedSlots.some((s) => s.isAvailable) ? (
                  <div className="space-y-4">
                    {[
                      { title: 'Morning', items: groupedSlots.morning },
                      { title: 'Afternoon', items: groupedSlots.afternoon },
                      { title: 'Evening', items: groupedSlots.evening },
                    ].map((grp) =>
                      grp.items.length > 0 ? (
                        <div key={grp.title} className="space-y-2">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-[#52525B]">{grp.title}</h3>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                            {grp.items.map((slot) => {
                              const active = selectedTime === slot.time && slot.isAvailable;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={!slot.isAvailable}
                                  title={slot.disabledReason || slot.time}
                                  onClick={() => setSelectedTime(slot.time)}
                                  className={`py-2.5 px-3 rounded-md border text-xs sm:text-sm font-semibold transition min-h-[44px] ${
                                    active
                                      ? 'bg-[#8F003B] border-[#8F003B] text-white shadow-sm'
                                      : slot.isAvailable
                                      ? 'bg-white border-[#EADCE2] text-[#17121A] hover:border-[#8F003B]'
                                      : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#94A3B8] line-through cursor-not-allowed'
                                  }`}
                                >
                                  {slot.time}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ) : null
                    )}
                  </div>
                ) : (
                  <div className="rounded-md bg-[#FEF3C7] border border-[#FDE68A] p-4 text-xs text-[#92400E] flex items-center justify-between gap-3">
                    <span>No slots fit your selected service duration on this date. Please select another date.</span>
                    <button
                      type="button"
                      onClick={() => setDate(getTomorrowKolkataIso())}
                      className="px-3 py-1.5 rounded-lg bg-[#92400E] text-white font-bold shrink-0"
                    >
                      Try Tomorrow
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Right Summary Card */}
            <aside className="lg:col-span-5 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4 lg:sticky lg:top-24">
              {heroThumb && (
                <img src={heroThumb} alt={data.businessName} className="w-full h-40 object-cover rounded-md" />
              )}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-[#17121A]">{data.businessName}</h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#166534] text-[11px] font-bold">
                    <CheckCircle2 className="w-3 h-3" /> Verified
                  </span>
                </div>
                <p className="text-xs text-[#52525B] flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8F003B]" />
                  {[data.area, data.cityName].filter(Boolean).join(', ')}
                </p>
              </div>

              <div className="border-t border-[#EADCE2] pt-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-[#17121A]">Your services</span>
                  <Link href={`/b/${encodeURIComponent(slug)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F003B] hover:underline">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </Link>
                </div>
                {selectedServices.map((s) => (
                  <div key={String(s._id || s.id)} className="flex items-center gap-3">
                    {resolveProMediaUrl(s.sampleImage || s.image || '') ? (
                      <img
                        src={resolveProMediaUrl(s.sampleImage || s.image || '')}
                        alt={s.name}
                        className="w-12 h-10 rounded-lg object-cover border border-[#EADCE2]"
                      />
                    ) : (
                      <div className="w-12 h-10 rounded-lg bg-[#FDECF2] flex items-center justify-center">
                        <Scissors className="w-4 h-4 text-[#8F003B]" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#17121A] truncate">{s.name}</p>
                      <p className="text-xs text-[#52525B]">₹{Number(s.price || 0).toLocaleString('en-IN')} ({s.durationMinutes || 45} min)</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#EADCE2] pt-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-[#17121A] block">Total</span>
                  <span className="text-xs text-[#52525B]">Pay at salon · ₹0 online</span>
                </div>
                <span className="text-base font-bold text-[#17121A]">
                  ₹{totalAmount.toLocaleString('en-IN')} · {formatDurationLabel(totalDuration)}
                </span>
              </div>

              <div className="rounded-md bg-[#FDECF2] px-3.5 py-2.5 text-xs font-medium text-[#490F29] flex items-center justify-between">
                <span>{dateInfo.full}{selectedTime ? ` at ${selectedTime}` : ''}</span>
              </div>

              <button
                type="button"
                onClick={handleContinueFromStep1}
                className="w-full py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white font-bold text-sm transition min-h-[48px]"
              >
                Continue to details
              </button>
            </aside>
          </div>
        )}

        {/* STEP 2 — YOUR DETAILS */}
        {step === 2 && (
          <form onSubmit={handleContinueFromStep2} className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-6 space-y-5">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">Your details</h1>
                <p className="text-sm text-[#52525B] mt-1">Confirm your details for the salon appointment.</p>
              </div>

              <div className="space-y-4 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm">
                <div>
                  <label htmlFor="salon-full-name" className="block text-sm font-semibold text-[#17121A] mb-1.5">
                    Full name *
                  </label>
                  <input
                    id="salon-full-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-md border border-[#EADCE2] px-3.5 py-3 text-base text-[#17121A] focus:outline-none focus:border-[#8F003B]"
                  />
                  {fieldErrors.customerName && <p className="text-xs text-[#B91C1C] mt-1">{fieldErrors.customerName}</p>}
                </div>

                <div>
                  <label htmlFor="salon-mobile" className="block text-sm font-semibold text-[#17121A] mb-1.5">
                    Mobile number *
                  </label>
                  <div className="relative">
                    <input
                      id="salon-mobile"
                      type="tel"
                      required
                      inputMode="tel"
                      autoComplete="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-md border border-[#EADCE2] px-3.5 py-3 text-base text-[#17121A] pr-24 focus:outline-none focus:border-[#8F003B]"
                    />
                    {customerPhone.replace(/\D/g, '').length >= 10 && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-xs font-bold text-[#166534]">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                      </span>
                    )}
                  </div>
                  {fieldErrors.customerPhone && <p className="text-xs text-[#B91C1C] mt-1">{fieldErrors.customerPhone}</p>}
                </div>

                <div>
                  <label htmlFor="salon-email" className="block text-sm font-semibold text-[#17121A] mb-1.5">
                    Email (optional)
                  </label>
                  <input
                    id="salon-email"
                    type="email"
                    autoComplete="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-md border border-[#EADCE2] px-3.5 py-3 text-base text-[#17121A] focus:outline-none focus:border-[#8F003B]"
                  />
                  {fieldErrors.customerEmail && <p className="text-xs text-[#B91C1C] mt-1">{fieldErrors.customerEmail}</p>}
                </div>

                <div>
                  <label htmlFor="salon-stylist" className="block text-sm font-semibold text-[#17121A] mb-1.5">
                    Preferred stylist
                  </label>
                  <select
                    id="salon-stylist"
                    value={preferredStylist}
                    onChange={(e) => setPreferredStylist(e.target.value)}
                    className="w-full rounded-md border border-[#EADCE2] bg-white px-3.5 py-3 text-base text-[#17121A] focus:outline-none focus:border-[#8F003B]"
                  >
                    {stylistOptions.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="salon-note" className="block text-sm font-semibold text-[#17121A] mb-1.5">
                    Note (optional)
                  </label>
                  <textarea
                    id="salon-note"
                    rows={3}
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Any preferences or special instructions for the stylist"
                    className="w-full rounded-md border border-[#EADCE2] px-3.5 py-2.5 text-base text-[#17121A] focus:outline-none focus:border-[#8F003B]"
                  />
                  <span className="text-[11px] text-[#52525B]">{notes.length}/300</span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white font-bold text-sm transition min-h-[48px]"
              >
                Continue to review
              </button>
            </div>

            {/* Right Summary Card */}
            <aside className="lg:col-span-6 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="text-xl font-bold font-serif text-[#490F29]">Appointment summary</h2>
              {heroThumb && (
                <img src={heroThumb} alt={data.businessName} className="w-full h-40 object-cover rounded-md" />
              )}
              <div className="space-y-1 text-sm">
                <p className="font-bold text-[#17121A] flex items-center gap-2"><Store className="w-4 h-4 text-[#8F003B]" /> {data.businessName}</p>
                <p className="text-xs text-[#52525B] pl-6">{[data.area, data.cityName].filter(Boolean).join(', ')}</p>
                <p className="text-sm font-medium text-[#17121A] flex items-center gap-2 pt-1">
                  <Calendar className="w-4 h-4 text-[#8F003B]" /> {dateInfo.full} at {selectedTime}
                </p>
              </div>

              <div className="border-t border-[#EADCE2] pt-3 space-y-2">
                <span className="text-xs font-bold text-[#52525B] block">Services</span>
                {selectedServices.map((s) => (
                  <div key={String(s._id || s.id)} className="flex items-center justify-between text-sm">
                    <span className="text-[#17121A] font-medium">{s.name} ({s.durationMinutes || 45} min)</span>
                    <span className="font-semibold text-[#17121A]">₹{Number(s.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#EADCE2] pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#52525B]">
                  <span>Total duration</span>
                  <span className="font-semibold text-[#17121A]">{formatDurationLabel(totalDuration)}</span>
                </div>
                <div className="flex justify-between font-bold text-base text-[#17121A]">
                  <span>Total</span>
                  <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="rounded-md bg-[#FDECF2] px-3.5 py-2.5 text-xs font-semibold text-[#490F29] flex items-center gap-2">
                <Store className="w-4 h-4 text-[#8F003B]" /> Pay at salon
              </div>
            </aside>
          </form>
        )}

        {/* STEP 3 — REVIEW YOUR REQUEST */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">Review your request</h1>

              {/* Salon & time */}
              <div className="bg-white rounded-lg border border-[#EADCE2] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold text-[#17121A]">Salon &amp; time</span>
                  <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F003B] hover:underline">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  {heroThumb && <img src={heroThumb} alt={data.businessName} className="w-24 h-16 rounded-md object-cover" />}
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-[#17121A]">{data.businessName}</p>
                    <p className="text-xs text-[#52525B] flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#8F003B]" /> {[data.area, data.cityName].filter(Boolean).join(', ')}</p>
                    <p className="text-xs font-semibold text-[#17121A] flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#8F003B]" /> {dateInfo.full} at {selectedTime}</p>
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div className="bg-white rounded-lg border border-[#EADCE2] p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#17121A]">Contact</span>
                  <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F003B] hover:underline">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
                <p className="text-sm text-[#17121A] flex items-center gap-2"><User className="w-4 h-4 text-[#52525B]" /> {customerName}</p>
                <p className="text-sm text-[#52525B] flex items-center gap-2 mt-1"><Phone className="w-4 h-4 text-[#52525B]" /> {maskedPhone}</p>
                {customerEmail && <p className="text-xs text-[#52525B] mt-1 pl-6">{customerEmail}</p>}
              </div>

              {/* Stylist */}
              <div className="bg-white rounded-lg border border-[#EADCE2] p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-[#17121A] block">Stylist</span>
                  <span className="text-sm text-[#52525B] flex items-center gap-1.5 mt-1"><Scissors className="w-4 h-4 text-[#8F003B]" /> {preferredStylist}</span>
                </div>
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F003B] hover:underline">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
              </div>

              {/* Note */}
              <div className="bg-white rounded-lg border border-[#EADCE2] p-5 shadow-sm flex items-center justify-between">
                <div>
                  <span className="text-sm font-bold text-[#17121A] block">Note</span>
                  <span className="text-sm text-[#52525B] mt-1 block">{notes.trim() || 'No special instructions'}</span>
                </div>
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#8F003B] hover:underline">
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
              </div>
            </div>

            {/* Right Estimated Total */}
            <aside className="lg:col-span-5 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4 lg:sticky lg:top-24">
              <h2 className="text-xl font-bold text-[#17121A]">Estimated total</h2>

              <div className="space-y-3">
                {selectedServices.map((s) => (
                  <div key={String(s._id || s.id)} className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#EADCE2]">
                    <div>
                      <p className="text-sm font-semibold text-[#17121A]">{s.name}</p>
                      <p className="text-xs text-[#52525B]">₹{Number(s.price || 0).toLocaleString('en-IN')} · {s.durationMinutes || 45} min</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#17121A]">₹{Number(s.price || 0).toLocaleString('en-IN')}</span>
                      {selectedServices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveService(s._id || s.id)}
                          aria-label={`Remove ${s.name}`}
                          className="text-[#52525B] hover:text-[#B91C1C] p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#52525B]">
                  <span>Platform fee</span>
                  <span>₹0</span>
                </div>
                <div className="flex justify-between text-[#52525B]">
                  <span>Payable online</span>
                  <span>₹0</span>
                </div>
                <div className="flex justify-between items-baseline pt-2 border-t border-[#EADCE2]">
                  <div>
                    <span className="text-base font-bold text-[#17121A] block">Total payable at salon</span>
                    <span className="text-xs text-[#52525B]">{formatDurationLabel(totalDuration)}</span>
                  </div>
                  <span className="text-xl font-bold text-[#17121A]">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="rounded-md bg-[#FDECF2] px-3.5 py-2.5 text-xs font-semibold text-[#490F29] flex items-center gap-2">
                <Store className="w-4 h-4 text-[#8F003B]" /> Pay at salon
              </div>

              <p className="text-xs text-[#52525B]">
                Your appointment is subject to salon confirmation. You can track your request under My requests.
              </p>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitBooking}
                className="w-full py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] disabled:opacity-60 text-white font-bold text-sm transition min-h-[48px]"
              >
                {submitting ? 'Sending request...' : 'Send request'}
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
