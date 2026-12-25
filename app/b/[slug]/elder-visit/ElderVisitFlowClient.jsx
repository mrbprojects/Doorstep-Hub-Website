'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  Check,
  Copy,
  MapPin,
  BedDouble,
  Users,
  Info,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sun,
  Sunset,
  ShieldCheck,
  Utensils,
  HeartHandshake,
  MessageCircle,
  Accessibility,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import {
  ElderBookingHeader,
  ElderStepIndicator,
  CalendarHeartIllustration,
  resolveElderImage,
} from '@/components/elder-booking/ElderBookingTheme';

function getIstDateStrings(startOffset = 0, count = 4) {
  const out = [];
  const now = new Date();
  const istNow = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  for (let i = 0; i < count; i++) {
    const d = new Date(istNow);
    d.setDate(d.getDate() + startOffset + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    const dayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
    out.push({ iso, dayShort, dayNum: dd, monthShort });
  }
  return out;
}

function parseTimeToMins(label) {
  const m = String(label || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
  if (!m) return null;
  let h = Number(m[1]) % 12;
  if (m[3].toUpperCase() === 'PM') h += 12;
  return h * 60 + Number(m[2] || 0);
}

function maskPhone(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length < 4) return d;
  return `******${d.slice(-4)}`;
}

export default function ElderVisitFlowClient({
  slug,
  initialData,
  initialRoomParam,
  initialDateParam,
  initialTimeParam,
}) {
  const provider = initialData?.provider || initialData || {};
  const rawRooms = useMemo(
    () =>
      Array.isArray(initialData?.services)
        ? initialData.services
        : Array.isArray(initialData?.rateCards)
        ? initialData.rateCards
        : [],
    [initialData]
  );

  const facilityName = provider.businessName || provider.business_name || provider.name || 'Elder Care Facility';
  const cityName = provider.cityName || provider.city || 'Hyderabad';
  const areaName = provider.area || provider.locality || '';
  const facilityPhoto = resolveElderImage(provider.coverImage || provider.logo);

  const tourOptions = useMemo(() => {
    const published = rawRooms.map((r) => ({
      id: String(r._id || r.id || ''),
      title: r.title || r.serviceName || r.name || 'Room Tour',
      description: r.description || 'See the room layout, attached bathroom, comfort and care support.',
      price: Number(r.price || 0),
      durationMinutes: Number(r.durationMinutes || 30),
      image: resolveElderImage(r.image || (Array.isArray(r.images) && r.images[0]) || provider.coverImage),
    }));
    return [
      ...published,
      {
        id: 'general_tour',
        title: 'General facility tour',
        description: 'Get a complete feel of the home — living areas, dining, activities and care support.',
        price: 0,
        durationMinutes: 30,
        image: facilityPhoto,
      },
    ];
  }, [rawRooms, facilityPhoto, provider.coverImage]);

  const [selectedTourId, setSelectedTourId] = useState(() => {
    if (initialRoomParam && tourOptions.some((t) => t.id === initialRoomParam)) return initialRoomParam;
    return tourOptions[0]?.id || 'general_tour';
  });

  const activeTour = useMemo(
    () => tourOptions.find((t) => t.id === selectedTourId) || tourOptions[tourOptions.length - 1],
    [tourOptions, selectedTourId]
  );

  const todayIso = useMemo(() => getIstDateStrings(0, 1)[0].iso, []);
  // step 1 = What would you like to see, 2 = Schedule, 3 = Details, 4 = Review, 5 = Thank you
  const [step, setStep] = useState(1);
  const [dateOffset, setDateOffset] = useState(0);
  const visibleDays = useMemo(() => getIstDateStrings(dateOffset, 4), [dateOffset]);

  const [selectedDate, setSelectedDate] = useState(() =>
    initialDateParam && initialDateParam >= todayIso ? initialDateParam : todayIso
  );
  const [selectedTime, setSelectedTime] = useState(initialTimeParam || '');
  const [availability, setAvailability] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Step 3 details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [visitorCount, setVisitorCount] = useState('2');
  const [bookingFor, setBookingFor] = useState('Myself or Family member');
  const [notes, setNotes] = useState('');

  // Step 4 consent (never preselected)
  const [consentChecked, setConsentChecked] = useState(false);

  // UI & submission
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedVisit, setConfirmedVisit] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [idempotencyKey] = useState(() => `ec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`dhub_elder_visit_${slug}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.confirmedVisit?._id) {
          setConfirmedVisit(parsed.confirmedVisit);
          if (parsed.customerName) setCustomerName(parsed.customerName);
          if (parsed.customerPhone) setCustomerPhone(parsed.customerPhone);
          setStep(5);
        }
      }
    } catch {}
  }, [slug]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('user') || localStorage.getItem('dhub_user');
      if (raw) {
        const u = JSON.parse(raw);
        if (u?.name && !customerName) setCustomerName(u.name);
        if (u?.phone && !customerPhone) setCustomerPhone(String(u.phone).replace(/\D/g, '').slice(-10));
        if (u?.email && !customerEmail) setCustomerEmail(u.email);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingSlots(true);
    fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/visit-slots?date=${encodeURIComponent(selectedDate)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!active) return;
        const d = j?.data || null;
        if (d && Array.isArray(d.slots)) {
          const normalized = d.slots.map((s) => ({
            ...s,
            available: s.status === 'available' && Number(s.remaining ?? 1) > 0,
          }));
          const morningSlots = normalized.filter((s) => String(s.period).toLowerCase() === 'morning');
          const afternoonSlots = normalized.filter((s) => String(s.period).toLowerCase() === 'afternoon');
          const eveningSlots = normalized.filter((s) => String(s.period).toLowerCase() === 'evening');
          setAvailability({
            ...d,
            morningSlots,
            afternoonSlots,
            eveningSlots,
            closeTime: provider?.elderCareProfile?.visitingConfig?.visitingHours?.split(/[–-]/)[1]?.trim() || '7:00 PM',
          });
          const validMatch = normalized.find((s) => s.time === selectedTime && s.available);
          if (!validMatch) {
            const firstAvail = normalized.find((s) => s.available);
            setSelectedTime(firstAvail ? firstAvail.time : '');
          }
        } else {
          setAvailability(null);
        }
      })
      .catch(() => {
        if (active) setAvailability(null);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => {
      active = false;
    };
  }, [slug, selectedDate]);

  const visitDurationMins = Number(activeTour?.durationMinutes || 30);
  const closingMins = useMemo(() => parseTimeToMins(availability?.closeTime || '7:00 PM') ?? 1140, [availability]);

  const isSlotAllowed = (slot) => {
    if (!slot?.available) return false;
    const startMins = parseTimeToMins(slot.time);
    if (startMins == null) return true;
    return startMins + visitDurationMins <= closingMins;
  };

  const morningSlots = availability?.morningSlots || [];
  const afternoonSlots = availability?.afternoonSlots || [];
  const eveningSlots = availability?.eveningSlots || [];

  const anyAvailableSlot = useMemo(() => {
    return [...morningSlots, ...afternoonSlots, ...eveningSlots].some((s) => isSlotAllowed(s));
  }, [morningSlots, afternoonSlots, eveningSlots, visitDurationMins, closingMins]);

  const selectedDateLabel = useMemo(() => {
    const d = new Date(`${selectedDate}T00:00:00`);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }, [selectedDate]);

  const monthlyRateText =
    activeTour?.price > 0 ? `₹${activeTour.price.toLocaleString('en-IN')} / month` : 'Price on request';

  const handleContinueFromStep2 = () => {
    setErrorMsg('');
    if (!selectedDate) {
      setErrorMsg('Please select a visiting date.');
      return;
    }
    if (!selectedTime) {
      setErrorMsg('Please select an available visiting time slot (or try tomorrow).');
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueFromStep3 = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const digits = customerPhone.replace(/\D/g, '');
    if (!customerName.trim() || customerName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitVisit = async () => {
    if (submitting) return;
    if (!consentChecked) {
      setErrorMsg(`Please confirm that you agree to share your visit details with ${facilityName}.`);
      return;
    }
    setSubmitting(true);
    setErrorMsg('');
    try {
      const token =
        localStorage.getItem('auth_token') ||
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('dhub_token') ||
        '';
      const digits = customerPhone.replace(/\D/g, '').slice(-10);

      const payload = {
        name: customerName.trim(),
        phone: digits,
        visitDate: selectedDate,
        visitTime: selectedTime,
        numberOfVisitors: Number(visitorCount || 1),
        seniorAttending: bookingFor === 'myself_or_family',
        roomPreference: activeTour.id !== 'general_tour' ? activeTour.title : 'General facility tour',
        careRequirement: activeTour.id !== 'general_tour' ? activeTour.title : 'Facility Tour',
        specialRequests: notes.trim(),
        consent: true,
        idempotencyKey,
      };

      const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/visit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success || !json?.visitNumber) {
        throw new Error(json?.message || 'Unable to submit facility visit request.');
      }

      const normalizedVisit = {
        _id: json._id || json.visitNumber,
        referenceNo: json.visitNumber,
        visitNumber: json.visitNumber,
        status: json.status || 'requested',
        statusLabel: json.statusLabel || 'Facility Visit Requested',
        visitDate: json.visitDate || selectedDate,
        visitTime: json.visitTime || selectedTime,
        facilityName: json.facilityName || facilityName,
      };

      if (json.guestToken) {
        try {
          localStorage.setItem('dhub_guest_token', json.guestToken);
          localStorage.setItem('dhub_last_elder_phone', digits);
        } catch {}
      }

      setConfirmedVisit(normalizedVisit);
      sessionStorage.setItem(
        `dhub_elder_visit_${slug}`,
        JSON.stringify({
          confirmedVisit: normalizedVisit,
          customerName: customerName.trim(),
          customerPhone: digits,
        })
      );
      setStep(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to schedule facility visit.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderFacilityCard = () => (
    <div className="bg-white rounded-lg border border-[#D9E7DF] shadow-sm overflow-hidden">
      <div className="h-52 w-full overflow-hidden border-b border-[#D9E7DF]">
        <img src={facilityPhoto} alt={facilityName} className="w-full h-full object-cover" />
      </div>
      <div className="p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-2xl font-bold text-[#122D24]">{facilityName}</h2>
          <p className="text-sm text-[#52645E] mt-1 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#00796B]" />
            {areaName ? `${areaName}, ` : ''}
            {cityName}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#D9E7DF] text-center text-xs text-[#334155]">
          <div className="p-2 rounded-md bg-[#F0F9F4]">
            <BedDouble className="w-4 h-4 text-[#00796B] mx-auto mb-1" />
            <span>Comfortable rooms</span>
          </div>
          <div className="p-2 rounded-md bg-[#F0F9F4]">
            <Utensils className="w-4 h-4 text-[#00796B] mx-auto mb-1" />
            <span>Home-style meals</span>
          </div>
          <div className="p-2 rounded-md bg-[#F0F9F4]">
            <HeartHandshake className="w-4 h-4 text-[#00796B] mx-auto mb-1" />
            <span>24×7 elder care</span>
          </div>
        </div>

        {step >= 2 && (
          <div className="p-3.5 rounded-md bg-[#E6F5EE] border border-[#D9E7DF] space-y-1 text-sm text-[#122D24]">
            <div className="font-semibold flex items-center gap-2">
              <BedDouble className="w-4 h-4 text-[#00796B]" />
              {activeTour.title}
            </div>
            {selectedTime && (
              <div className="text-xs text-[#334155] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#00796B]" />
                {selectedDateLabel} · {selectedTime}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  // SCREEN 05: Visit Request Submitted
  if (step === 5 && confirmedVisit) {
    const firstName = (customerName || confirmedVisit.customerName || 'Guest').trim().split(' ')[0];
    const refNo = confirmedVisit.referenceNo || 'VST-EC';
    const bPhone = confirmedVisit.customerPhone || customerPhone;

    return (
      <div className="min-h-screen bg-[#FFFCF6] text-[#334155] flex flex-col">
        <ElderBookingHeader cityName={cityName} />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white rounded-lg border border-[#D9E7DF] p-5 sm:p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <CalendarHeartIllustration className="w-16 h-16 shrink-0" />
                <div className="text-center sm:text-left space-y-2">
                  <h1 className="text-3xl sm:text-4xl font-bold text-[#122D24]">
                    Thank you, {firstName}!
                    <span className="block text-2xl sm:text-3xl font-bold mt-1">Visit request sent.</span>
                  </h1>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-sm font-semibold">
                    <Clock className="w-4 h-4" />
                    Awaiting facility confirmation
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-[#52645E]">Visit reference</div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-lg bg-[#E6F5EE] font-bold text-[#122D24] text-base">
                    {refNo}
                  </span>
                  <button
                    type="button"
                    aria-label="Copy visit reference"
                    onClick={() => {
                      navigator.clipboard?.writeText(refNo);
                      setCopiedRef(true);
                      setTimeout(() => setCopiedRef(false), 2000);
                    }}
                    className="w-10 h-10 rounded-lg bg-white border border-[#D9E7DF] flex items-center justify-center text-[#00796B] hover:bg-[#E6F5EE]"
                  >
                    {copiedRef ? <Check className="w-4 h-4 text-[#166534]" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm text-[#122D24]">
                <div className="flex items-center gap-2.5">
                  <BedDouble className="w-4 h-4 text-[#00796B]" />
                  <span className="font-semibold">{activeTour.title}</span>
                  <span className="text-[#52645E]">· {visitorCount} visitor(s)</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Calendar className="w-4 h-4 text-[#00796B]" />
                  <span>
                    {selectedDateLabel} · {selectedTime}
                  </span>
                </div>
                <div className="flex items-center gap-2.5 text-[#52645E]">
                  <Info className="w-4 h-4 text-[#00796B]" />
                  <span>We&apos;ll let you know when the facility responds.</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  href={`/account/elder-care/track/${encodeURIComponent(confirmedVisit._id)}?phone=${encodeURIComponent(bPhone)}`}
                  className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base flex items-center justify-center transition-colors"
                >
                  Track visit
                </Link>
                <Link
                  href={`/account/elder-care?phone=${encodeURIComponent(bPhone)}`}
                  className="min-h-[48px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] font-semibold text-base flex items-center justify-center transition-colors"
                >
                  My visits
                </Link>
              </div>

              <div className="p-3 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] text-xs font-medium text-[#123D32]">
                No bed reserved. Admission and monthly charges are handled separately with the facility.
              </div>
            </div>

            <div className="lg:col-span-5">{renderFacilityCard()}</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF6] text-[#334155] flex flex-col overflow-x-hidden">
      <ElderBookingHeader cityName={cityName} />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-12">
        <div className="flex items-center justify-between gap-4 mb-4">
          <Link
            href={`/b/${encodeURIComponent(slug)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00796B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {facilityName}
          </Link>
          <span className="text-xs font-semibold text-[#123D32] hidden sm:inline">Old Age Homes &amp; Elder Care</span>
        </div>

        {/* Mobile collapsible facility summary */}
        {step >= 2 && (
          <div className="lg:hidden mb-4">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-md bg-white border border-[#D9E7DF] text-sm font-semibold text-[#122D24]"
            >
              <span>
                {facilityName} · {activeTour.title}
              </span>
              {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {mobileSummaryOpen && <div className="mt-3">{renderFacilityCard()}</div>}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* SCREEN 01: WHAT WOULD YOU LIKE TO SEE? */}
            {step === 1 && (
              <section className="bg-white rounded-lg border border-[#D9E7DF] p-4 sm:p-5 shadow-sm space-y-5">
                <div>
                  <h1 className="text-3xl font-bold text-[#122D24]">What would you like to see?</h1>
                  <p className="text-base text-[#52645E] mt-1">
                    Choose a room tour or a general facility tour to explore {facilityName}.
                  </p>
                </div>

                <div className="space-y-3">
                  {tourOptions.map((opt) => {
                    const active = selectedTourId === opt.id;
                    return (
                      <div
                        key={opt.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedTourId(opt.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedTourId(opt.id);
                          }
                        }}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex items-center gap-4 ${
                          active
                            ? 'bg-[#E6F5EE] border-[#00796B]'
                            : 'bg-white border-[#D9E7DF] hover:bg-[#F0F9F4]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            active ? 'border-[#00796B] bg-[#00796B]' : 'border-[#94A3B8] bg-white'
                          }`}
                        >
                          {active && <span className="w-2.5 h-2.5 rounded-full bg-white" />}
                        </span>
                        <img
                          src={opt.image}
                          alt={opt.title}
                          className="w-20 h-16 rounded-md object-cover border border-[#D9E7DF] shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-bold text-[#122D24]">{opt.title}</h2>
                            <span className="text-xs font-semibold text-[#00796B]">
                              {opt.price > 0 ? `₹${opt.price.toLocaleString('en-IN')}/mo` : 'Price on request'}
                            </span>
                          </div>
                          <p className="text-sm text-[#52645E] mt-0.5">{opt.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#52645E] pt-1">
                  <span className="font-medium text-[#122D24]">{monthlyRateText}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#00796B]" />
                    A visit does not reserve a bed.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(2);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    <Calendar className="w-4 h-4" /> Schedule a free visit
                  </button>
                  <Link
                    href={`/b/${encodeURIComponent(slug)}#enquiry`}
                    className="min-h-[48px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#00796B]" /> Ask a question
                  </Link>
                </div>
              </section>
            )}

            {/* SCREEN 02: SCHEDULE A FACILITY VISIT */}
            {step === 2 && (
              <section className="bg-white rounded-lg border border-[#D9E7DF] p-4 sm:p-5 shadow-sm space-y-6">
                <div>
                  <h1 className="text-3xl font-bold text-[#122D24]">Schedule a facility visit</h1>
                  <p className="text-sm text-[#52645E] mt-1">
                    Choose a convenient date and visiting time for your family tour.
                  </p>
                </div>

                <ElderStepIndicator currentStep={1} />

                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#122D24]">Select date</span>
                    <input
                      id="elder-visit-date-picker"
                      type="date"
                      min={todayIso}
                      value={selectedDate}
                      onChange={(e) => {
                        if (e.target.value) setSelectedDate(e.target.value);
                      }}
                      aria-label="Choose facility visiting date"
                      className="rounded-lg border border-[#D9E7DF] px-2.5 py-1.5 text-xs font-medium text-[#122D24] bg-[#F0F9F4]"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      aria-label="Previous dates"
                      disabled={dateOffset === 0}
                      onClick={() => setDateOffset((d) => Math.max(0, d - 1))}
                      className="w-9 sm:w-10 h-16 rounded-md border border-[#D9E7DF] flex items-center justify-center text-[#122D24] disabled:opacity-40 hover:bg-[#F0F9F4] shrink-0"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-4 gap-1.5 sm:gap-2 flex-1 min-w-0">
                      {visibleDays.map((d) => {
                        const active = selectedDate === d.iso;
                        return (
                          <button
                            key={d.iso}
                            type="button"
                            onClick={() => setSelectedDate(d.iso)}
                            className={`rounded-md py-2.5 px-1 sm:px-2 border text-center transition-all min-h-[64px] min-w-0 ${
                              active
                                ? 'bg-[#E6F5EE] border-[#00796B] text-[#122D24] shadow-sm'
                                : 'bg-white border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4]'
                            }`}
                          >
                            <div className="text-[11px] font-medium text-[#52645E]">{d.dayShort}</div>
                            <div className="text-lg font-bold leading-tight">{d.dayNum}</div>
                            <div className="text-[11px] text-[#52645E]">{d.monthShort}</div>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      aria-label="Next dates"
                      onClick={() => setDateOffset((d) => d + 1)}
                      className="w-9 sm:w-10 h-16 rounded-md border border-[#D9E7DF] flex items-center justify-center text-[#122D24] hover:bg-[#F0F9F4] shrink-0"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#122D24]">Select a time</span>
                    <span className="text-xs text-[#52645E]">
                      Visiting hours: {availability?.operatingHours || provider.operatingHours || '9:00 AM – 7:00 PM'}
                    </span>
                  </div>

                  {loadingSlots ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="h-12 rounded-md bg-[#F0F9F4] animate-pulse" />
                      ))}
                    </div>
                  ) : !anyAvailableSlot ? (
                    <div className="p-4 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm text-[#122D24]">No visiting slots left on {selectedDateLabel}.</span>
                      <button
                        type="button"
                        onClick={() => setSelectedDate(getIstDateStrings(1, 1)[0].iso)}
                        className="px-4 py-2 rounded-lg bg-[#00796B] text-white text-xs font-semibold hover:bg-[#00695C]"
                      >
                        Try Tomorrow
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {[
                        { label: 'Morning', icon: Sun, list: morningSlots },
                        { label: 'Afternoon', icon: Sun, list: afternoonSlots },
                        { label: 'Evening', icon: Sunset, list: eveningSlots },
                      ]
                        .filter((g) => g.list.length > 0)
                        .map((group) => {
                          const Icon = group.icon;
                          return (
                            <div key={group.label} className="space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#52645E]">
                                <Icon className="w-3.5 h-3.5 text-[#00796B]" />
                                <span>{group.label}</span>
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                {group.list.map((slot) => {
                                  const allowed = isSlotAllowed(slot);
                                  const active = selectedTime === slot.time;
                                  return (
                                    <button
                                      key={slot.time}
                                      type="button"
                                      disabled={!allowed}
                                      onClick={() => setSelectedTime(slot.time)}
                                      className={`min-h-[48px] px-3 rounded-md text-sm font-semibold border transition-all ${
                                        active
                                          ? 'bg-[#00796B] border-[#00796B] text-white shadow-sm'
                                          : allowed
                                          ? 'bg-white border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4]'
                                          : 'bg-[#F1F5F9] border-[#D9E7DF]/60 text-[#94A3B8] cursor-not-allowed'
                                      }`}
                                    >
                                      {slot.time}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] text-xs text-[#122D24]">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#00796B]" />
                    <span>{visitDurationMins} minutes · Free visit</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BedDouble className="w-4 h-4 text-[#00796B]" />
                    <span>{activeTour.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#00796B]" />
                    <span>Facility confirmation required</span>
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B42318] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[48px] px-5 rounded-md bg-white border border-[#D9E7DF] text-[#122D24] font-semibold text-sm hover:bg-[#F0F9F4]"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueFromStep2}
                    className="flex-1 min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* SCREEN 03: VISITOR AND FAMILY DETAILS */}
            {step === 3 && (
              <form
                onSubmit={handleContinueFromStep3}
                className="bg-white rounded-lg border border-[#D9E7DF] p-4 sm:p-5 shadow-sm space-y-6"
              >
                <div>
                  <h1 className="text-3xl font-bold text-[#122D24]">Your visit details</h1>
                  <p className="text-sm text-[#52645E] mt-1">
                    Share basic visitor details so the facility can welcome you comfortably.
                  </p>
                </div>

                <ElderStepIndicator currentStep={2} />

                <div>
                  <label htmlFor="elder-full-name" className="block text-sm font-semibold text-[#122D24] mb-1.5">
                    Full name *
                  </label>
                  <input
                    id="elder-full-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Ananya Rao"
                    className="w-full min-h-[48px] rounded-md border border-[#D9E7DF] px-3.5 text-base text-[#122D24] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="elder-mobile" className="block text-sm font-semibold text-[#122D24] mb-1.5">
                      Mobile number *
                    </label>
                    <input
                      id="elder-mobile"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[48px] rounded-md border border-[#D9E7DF] px-3.5 text-base text-[#122D24] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                    />
                  </div>
                  <div>
                    <label htmlFor="elder-visitors" className="block text-sm font-semibold text-[#122D24] mb-1.5">
                      Visitors *
                    </label>
                    <select
                      id="elder-visitors"
                      value={visitorCount}
                      onChange={(e) => setVisitorCount(e.target.value)}
                      className="w-full min-h-[48px] rounded-md border border-[#D9E7DF] px-3.5 text-base text-[#122D24] bg-white"
                    >
                      {['1', '2', '3', '4', '5'].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-semibold text-[#122D24]">Booking for *</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {['Myself or Family member', 'Someone else'].map((opt) => (
                      <label
                        key={opt}
                        className={`flex items-center gap-3 px-4 py-3 rounded-md border cursor-pointer transition-colors min-h-[48px] ${
                          bookingFor === opt
                            ? 'bg-[#E6F5EE] border-[#00796B] text-[#122D24]'
                            : 'bg-white border-[#D9E7DF] text-[#334155]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="elder-booking-for"
                          checked={bookingFor === opt}
                          onChange={() => setBookingFor(opt)}
                          className="accent-[#00796B] w-4 h-4"
                        />
                        <span className="text-sm font-medium">{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="elder-notes" className="block text-sm font-semibold text-[#122D24] mb-1.5">
                    Visit requests <span className="font-normal text-[#52645E]">(optional)</span>
                  </label>
                  <textarea
                    id="elder-notes"
                    rows={3}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Please show us the step-free entrance during our visit."
                    className="w-full rounded-md border border-[#D9E7DF] px-3.5 py-2.5 text-base text-[#122D24] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B42318] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                >
                  Continue to review <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* SCREEN 04: REVIEW YOUR VISIT */}
            {step === 4 && (
              <section className="bg-white rounded-lg border border-[#D9E7DF] p-4 sm:p-5 shadow-sm space-y-5">
                <div>
                  <h1 className="text-3xl font-bold text-[#122D24]">Review your visit</h1>
                </div>

                <ElderStepIndicator currentStep={3} />

                <div className="divide-y divide-[#D9E7DF] rounded-md border border-[#D9E7DF] px-4">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-sm font-medium text-[#122D24]">
                      <BedDouble className="w-4 h-4 text-[#00796B]" />
                      <span>{activeTour.title}</span>
                    </div>
                    <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-[#00796B] hover:underline">
                      Edit
                    </button>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-sm font-medium text-[#122D24]">
                      <Calendar className="w-4 h-4 text-[#00796B]" />
                      <span>
                        {selectedDateLabel} · {selectedTime}
                      </span>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#00796B] hover:underline">
                      Edit
                    </button>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-sm font-medium text-[#122D24]">
                      <Clock className="w-4 h-4 text-[#00796B]" />
                      <span>{visitDurationMins} minutes</span>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#00796B] hover:underline">
                      Edit
                    </button>
                  </div>
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-sm font-medium text-[#122D24]">
                      <Users className="w-4 h-4 text-[#00796B]" />
                      <span>
                        {customerName} ({maskPhone(customerPhone)}) · {visitorCount} visitor(s)
                      </span>
                    </div>
                    <button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-[#00796B] hover:underline">
                      Edit
                    </button>
                  </div>
                  {notes && (
                    <div className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 text-sm text-[#334155]">
                        <Accessibility className="w-4 h-4 text-[#00796B]" />
                        <span>{notes}</span>
                      </div>
                      <button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-[#00796B] hover:underline">
                        Edit
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-4 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] space-y-1 text-sm text-[#122D24]">
                  <div className="font-bold">Visit fee: Free (₹0) · Doorstep Hub platform fee: ₹0</div>
                  <div className="text-[#52645E]">Monthly accommodation: {monthlyRateText} · Payable now: ₹0</div>
                </div>

                <div className="flex items-start gap-2.5 text-xs text-[#52645E]">
                  <Info className="w-4 h-4 text-[#00796B] shrink-0 mt-0.5" />
                  <span>
                    This visit does not reserve a bed or confirm admission. Accommodation charges will be discussed directly with the facility.
                  </span>
                </div>

                <label className="flex items-start gap-3 p-3.5 rounded-md border border-[#D9E7DF] bg-white cursor-pointer">
                  <input
                    id="elder-consent"
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    className="accent-[#00796B] w-5 h-5 mt-0.5 shrink-0"
                  />
                  <span className="text-sm font-medium text-[#122D24]">
                    I agree to share my visit details with {facilityName} so they can contact me regarding this request.
                  </span>
                </label>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B42318] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitVisit}
                  className="w-full min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Sending visit request...' : 'Send Visit Request'}
                </button>
              </section>
            )}
          </div>

          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            {renderFacilityCard()}
          </aside>
        </div>
      </main>
    </div>
  );
}
