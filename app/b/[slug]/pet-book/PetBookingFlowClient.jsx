'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Check,
  Edit2,
  MapPin,
  PawPrint,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Store,
  Sun,
  Sunset,
  User,
  Phone,
  AlertCircle,
  Info,
  Send,
} from 'lucide-react';
import { API_ORIGIN, PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  AddPetModal,
  PetBookingHeader,
  PetProfileAvatar,
  PetSelectorModal,
  PetStepIndicator,
  formatPetDateChip,
  formatPetDuration,
  getPetNextDays,
  groupPetSlots,
  parsePetSlotMinutes,
} from '@/components/pet-booking/PetBookingTheme';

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

export default function PetBookingFlowClient({ slug, initialPayload }) {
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

  const [step, setStep] = useState(1);
  const [selectedIds, setSelectedIds] = useState(initialServiceIds);
  const [date, setDate] = useState(() => searchParams?.get('date') || getTomorrowKolkataIso());
  const [stripStart, setStripStart] = useState(() => getTodayKolkataIso());
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [selectedTime, setSelectedTime] = useState(() => searchParams?.get('time') || '');

  // Pets state (synced with /app/user/pets + localStorage guest pets)
  const [pets, setPets] = useState([]);
  const [selectedPet, setSelectedPet] = useState(null);
  const [petSelectOpen, setPetSelectOpen] = useState(false);
  const [addPetOpen, setAddPetOpen] = useState(false);

  // Owner & grooming notes
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [groomingNotes, setGroomingNotes] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [idempotencyKey] = useState(() => `web-pet-${slug}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    try {
      const savedDraft = sessionStorage.getItem(`dhub_pet_booking_${slug}`);
      if (savedDraft) {
        const parsed = JSON.parse(savedDraft);
        if (parsed.confirmedBooking) {
          setConfirmedBooking(parsed.confirmedBooking);
          setStep(4);
        }
        if (parsed.customerName) setCustomerName(parsed.customerName);
        if (parsed.customerPhone) setCustomerPhone(parsed.customerPhone);
        if (parsed.customerEmail) setCustomerEmail(parsed.customerEmail);
      }
      const rawUser = localStorage.getItem('user') || localStorage.getItem('customerUser');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        if (u?.name) setCustomerName((prev) => prev || u.name);
        if (u?.phone || u?.mobile) setCustomerPhone((prev) => prev || String(u.phone || u.mobile).replace(/\D/g, '').slice(-10));
        if (u?.email) setCustomerEmail((prev) => prev || u.email);
      }
    } catch {}

    // Load customer pets (API when authenticated + local guest pets fallback)
    const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || localStorage.getItem('authToken') || '') : '';
    const guestPets = (() => {
      try { return JSON.parse(localStorage.getItem('dhub_guest_pets') || '[]'); } catch { return []; }
    })();

    const requestedPetId = searchParams?.get('petId') || '';

    if (token) {
      fetch(`${API_ORIGIN}/v1/dhubApi/app/user/pets`, { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => r.json())
        .then((j) => {
          const apiPets = Array.isArray(j?.data) ? j.data : [];
          const combined = [...apiPets, ...guestPets];
          setPets(combined);
          const match = (requestedPetId && combined.find((p) => String(p._id) === requestedPetId)) || combined[0] || null;
          setSelectedPet(match);
        })
        .catch(() => {
          setPets(guestPets);
          setSelectedPet(guestPets[0] || null);
        });
    } else {
      setPets(guestPets);
      const match = (requestedPetId && guestPets.find((p) => String(p._id) === requestedPetId)) || guestPets[0] || null;
      setSelectedPet(match);
    }
  }, [slug, searchParams]);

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

  // Check if selected pet species has any compatibility warning with selected services
  const compatibilityNotice = useMemo(() => {
    if (!selectedPet) return '';
    const petSpecies = String(selectedPet.species || selectedPet.type || '').toLowerCase();
    if (!petSpecies) return '';
    const incompatible = selectedServices.filter((sv) => {
      const n = String(sv.name || '').toLowerCase();
      if (petSpecies === 'cat' && n.includes('dog')) return true;
      if (petSpecies === 'dog' && n.includes('cat')) return true;
      return false;
    });
    if (incompatible.length > 0) {
      return `${incompatible.map((x) => x.name).join(', ')} may be specific to another pet type. Please confirm with ${data?.businessName || 'the salon'}.`;
    }
    return '';
  }, [selectedPet, selectedServices, data]);

  // Live availability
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
  const closingMinutes = closingMatch ? parsePetSlotMinutes(closingMatch[1]) : 1200;

  const annotatedSlots = useMemo(() => {
    return slots.map((s) => {
      const sm = parsePetSlotMinutes(s.time);
      const fitsDuration = closingMinutes == null || sm == null || sm + totalDuration <= closingMinutes;
      const isAvailable = Boolean(s.available) && fitsDuration;
      return {
        ...s,
        isAvailable,
        disabledReason: !s.available ? (s.reason || 'Unavailable') : (!fitsDuration ? 'Exceeds closing time' : ''),
      };
    });
  }, [slots, closingMinutes, totalDuration]);

  useEffect(() => {
    if (slotsLoading) return;
    const valid = annotatedSlots.some((s) => s.time === selectedTime && s.isAvailable);
    if (!valid) {
      const firstAvail = annotatedSlots.find((s) => s.isAvailable);
      setSelectedTime(firstAvail ? firstAvail.time : '');
    }
  }, [annotatedSlots, selectedTime, slotsLoading]);

  const groupedSlots = useMemo(() => groupPetSlots(annotatedSlots), [annotatedSlots]);
  const stripDays = useMemo(() => getPetNextDays(stripStart, 4), [stripStart]);
  const heroThumb = resolveProMediaUrl(data?.coverImage || (Array.isArray(data?.gallery) ? data.gallery[0] : '') || '');

  if (!data || !eligible) {
    return (
      <div className="min-h-screen bg-[#FFFAF3] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-lg border border-[#E7DED5] p-8 text-center shadow-sm">
          <ShieldCheck className="w-12 h-12 text-[#C2410C] mx-auto mb-3" />
          <h1 className="text-xl font-bold text-[#0F172A]">Pet Care Centre Unavailable</h1>
          <p className="text-sm text-[#475569] mt-2">This business profile is currently unavailable for online requests.</p>
          <Link href="/pet-care" className="inline-block mt-5 px-5 py-2.5 rounded-md bg-[#C2410C] text-white text-sm font-semibold">
            Browse Pet Care
          </Link>
        </div>
      </div>
    );
  }

  const handleContinueFromStep1 = () => {
    setSubmitError('');
    if (selectedServices.length === 0) {
      setSubmitError('Please select at least one Pet Care service.');
      return;
    }
    if (!selectedTime) {
      setSubmitError('Please choose an available date and time slot.');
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

  const handleSubmitBooking = async () => {
    if (submitting || confirmedBooking) return;
    setSubmitError('');
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10);
    if (!selectedTime) {
      setStep(1);
      setSubmitError('Selected slot is no longer available. Please pick another slot.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/${encodeURIComponent(slug)}/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-platform': 'website' },
        body: JSON.stringify({
          verticalKey: 'pet_care_salons',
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
          verticalDetails: selectedPet
            ? {
                petId: String(selectedPet._id || ''),
                petName: selectedPet.name || '',
                petType: selectedPet.species || selectedPet.type || 'Dog',
                petBreed: selectedPet.breed || '',
                petSize: selectedPet.size || '',
                petAge: selectedPet.age || '',
                petPhoto: selectedPet.photo || '',
              }
            : {},
          notes: groomingNotes.trim().slice(0, 300),
          idempotencyKey,
        }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setConfirmedBooking(json.data);
        setStep(4);
        try {
          if (json.guestToken) localStorage.setItem('dhub_guest_token', json.guestToken);
          localStorage.setItem('dhub_last_pet_phone', cleanPhone);
          sessionStorage.setItem(
            `dhub_pet_booking_${slug}`,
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
      setSubmitError('Network error while sending request. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = (customerName || 'Guest').trim().split(/\s+/)[0];
  const dateInfo = formatPetDateChip(date);
  const maskedPhone = customerPhone.replace(/\D/g, '').length >= 10
    ? `+91 ${customerPhone.replace(/\D/g, '').slice(-10, -8)}******${customerPhone.replace(/\D/g, '').slice(-2)}`
    : customerPhone;

  // ===========================================================================
  // SCREEN 04 — REQUEST SENT / THANK YOU
  // ===========================================================================
  if (step === 4 && confirmedBooking) {
    const refNo = confirmedBooking.referenceNo || 'DH-PENDING';
    const cleanPhone = customerPhone.replace(/\D/g, '').slice(-10) || confirmedBooking.customerPhone || '';
    const trackHref = `/account/pet-care/track/${encodeURIComponent(confirmedBooking._id || refNo)}${cleanPhone ? `?phone=${encodeURIComponent(cleanPhone)}` : ''}`;
    const myReqHref = `/account/pet-care${cleanPhone ? `?phone=${encodeURIComponent(cleanPhone)}` : ''}`;
    const bPet = confirmedBooking.verticalDetails || {};

    return (
      <div className="min-h-screen bg-[#FFFAF3] text-[#1E293B]">
        <PetBookingHeader
          city={data.cityName || 'Hyderabad'}
          customerInitial={firstName.charAt(0).toUpperCase() || 'A'}
          myRequestsHref={myReqHref}
        />

        <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left Confirmation Card */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-[#E7DED5] p-6 sm:p-8 text-center space-y-5 shadow-sm">
              <div className="flex justify-center">
                <svg width="110" height="58" viewBox="0 0 110 58" fill="none" aria-hidden="true">
                  <path d="M12 46C22 46 28 34 38 34C46 34 50 42 58 42" stroke="#C2410C" strokeWidth="1.8" strokeDasharray="4 4" strokeLinecap="round" />
                  <path d="M26 22L54 10L44 34L36 26L26 22Z" stroke="#C2410C" strokeWidth="2" strokeLinejoin="round" fill="#FFF1E5" />
                  <path d="M54 10L36 26" stroke="#C2410C" strokeWidth="1.8" strokeLinecap="round" />
                  <circle cx="80" cy="18" r="3" fill="#C2410C" />
                  <circle cx="88" cy="14" r="3" fill="#C2410C" />
                  <circle cx="96" cy="18" r="3" fill="#C2410C" />
                  <path d="M82 26C82 22 94 22 94 26C94 31 91 33 88 33C85 33 82 31 82 26Z" stroke="#C2410C" strokeWidth="1.8" fill="#FFF1E5" />
                </svg>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  Request sent.<br />Thank you, {firstName}!
                </h1>
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                Awaiting salon confirmation
              </div>

              <p className="text-sm text-[#475569]">We&apos;ll notify you when the salon responds.</p>

              <div className="rounded-md bg-[#FFF1E5] border border-[#E7DED5] px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-sm text-[#1E293B]">
                  Reference: <strong className="text-[#0F172A]">{refNo}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(refNo).catch(() => {});
                    setCopiedRef(true);
                    setTimeout(() => setCopiedRef(false), 2000);
                  }}
                  aria-label="Copy booking reference"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E7DED5] text-xs font-bold text-[#C2410C]"
                >
                  {copiedRef ? <Check className="w-3.5 h-3.5 text-[#166534]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedRef ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Link
                  href={trackHref}
                  className="py-3.5 px-4 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm text-center"
                >
                  Track request
                </Link>
                <Link
                  href={myReqHref}
                  className="py-3.5 px-4 rounded-md bg-white border border-[#E7DED5] hover:border-[#C2410C] text-[#C2410C] font-bold text-sm text-center"
                >
                  My requests
                </Link>
              </div>
            </div>

            {/* Right Booking Summary */}
            <div className="lg:col-span-6 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4">
              <h2 className="text-xl font-bold text-[#0F172A]">Booking summary</h2>
              {heroThumb && <img src={heroThumb} alt={data.businessName} className="w-full h-44 object-cover rounded-md" />}
              <div>
                <h3 className="text-lg font-bold text-[#0F172A] flex items-center gap-2">
                  <Store className="w-4 h-4 text-[#C2410C]" /> {data.businessName}
                </h3>
                <p className="text-xs text-[#475569] pl-6 mt-0.5">{[data.area, data.cityName].filter(Boolean).join(', ')}</p>
              </div>

              {bPet.petName && (
                <div className="border-t border-[#E7DED5] pt-3 flex items-center gap-2 text-sm">
                  <PawPrint className="w-4 h-4 text-[#C2410C]" />
                  <span className="font-bold text-[#0F172A]">
                    {[bPet.petName, bPet.petBreed, bPet.petSize].filter(Boolean).join(' · ')}
                  </span>
                </div>
              )}

              <div className="border-t border-[#E7DED5] pt-3 space-y-2">
                {(confirmedBooking.selectedServices || selectedServices).map((s, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#0F172A]">{s.name}</p>
                      <p className="text-xs text-[#475569]">{s.durationMinutes || 45} min</p>
                    </div>
                    <span className="font-bold text-[#0F172A]">₹{Number(s.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex items-center justify-between">
                <span className="font-bold text-sm text-[#0F172A]">Total</span>
                <span className="font-bold text-sm text-[#0F172A]">
                  ₹{Number(confirmedBooking.estimatedTotal ?? totalAmount).toLocaleString('en-IN')} · {formatPetDuration(confirmedBooking.totalDurationMinutes ?? totalDuration)}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-[#1E293B]">
                <p className="flex items-center gap-2 font-semibold"><Calendar className="w-4 h-4 text-[#C2410C]" /> {dateInfo.full} at {confirmedBooking.appointmentTime || selectedTime}</p>
                <p className="flex items-center gap-2 text-[#475569]"><Store className="w-4 h-4 text-[#C2410C]" /> Pay at salon</p>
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
    <div className="min-h-screen bg-[#FFFAF3] text-[#1E293B] pb-24 lg:pb-12">
      <PetBookingHeader
        city={data.cityName || 'Hyderabad'}
        customerInitial={(customerName || 'A').trim().charAt(0).toUpperCase() || 'A'}
      />

      <div className="border-b border-[#E7DED5] bg-white/80">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
          <PetStepIndicator currentStep={step} />
        </div>
      </div>

      <main className="max-w-[1240px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8">
        <div className="mb-4">
          {step === 1 ? (
            <Link href={`/b/${encodeURIComponent(slug)}`} className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#C2410C] hover:underline">
              <ArrowLeft className="w-4 h-4" /> Back to {data.businessName}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => { setSubmitError(''); setStep((s) => Math.max(1, s - 1)); }}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#C2410C] hover:underline"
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

        {compatibilityNotice && (
          <div className="mb-5 rounded-md border border-[#FDBA74] bg-[#FFF7ED] px-4 py-3 text-xs font-medium text-[#9A3412] flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0" />
            <span>{compatibilityNotice}</span>
          </div>
        )}

        {/* STEP 1 — CHOOSE A TIME */}
        {step === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-5">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">Choose a time</h1>
                <p className="text-sm text-[#475569] mt-1">Select your preferred date and time for the pet care service.</p>
              </div>

              {/* Selected Pet Card */}
              <div className="rounded-md bg-[#FFF1E5] border border-[#E7DED5] p-3.5 flex items-center justify-between gap-3">
                {selectedPet ? (
                  <div className="flex items-center gap-3 min-w-0">
                    <PetProfileAvatar pet={selectedPet} sizeClass="w-12 h-12" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F172A] truncate">{selectedPet.name}</p>
                      <p className="text-xs text-[#475569] truncate">
                        {[selectedPet.breed || selectedPet.species || 'Pet', selectedPet.size].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 min-w-0">
                    <PetProfileAvatar pet={null} sizeClass="w-12 h-12" />
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">No pet selected</p>
                      <p className="text-xs text-[#475569]">Add your pet profile for tailored care</p>
                    </div>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => (pets.length > 0 ? setPetSelectOpen(true) : setAddPetOpen(true))}
                  className="px-3 py-2 rounded-md bg-white border border-[#E7DED5] hover:border-[#C2410C] text-xs font-bold text-[#9A3412] inline-flex items-center gap-1.5 shrink-0 min-h-[38px]"
                >
                  {pets.length > 0 ? <><RefreshCw className="w-3.5 h-3.5" /> Change pet</> : <><Plus className="w-3.5 h-3.5" /> Add pet</>}
                </button>
              </div>

              {/* Date Selection */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#C2410C]" /> Select a date
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#475569]">{dateInfo.month} {dateInfo.year}</span>
                    <input
                      id="pet-date-picker"
                      type="date"
                      min={getTodayKolkataIso()}
                      value={date}
                      onChange={(e) => {
                        const v = e.target.value;
                        if (v) { setDate(v); setStripStart(v); }
                      }}
                      aria-label="Choose date"
                      className="rounded-lg border border-[#E7DED5] px-2 py-1 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous dates"
                    onClick={() => {
                      const prev = new Date(`${stripStart}T00:00:00`);
                      prev.setDate(prev.getDate() - 4);
                      const today = new Date(`${getTodayKolkataIso()}T00:00:00`);
                      const target = prev < today ? today : prev;
                      setStripStart(`${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, '0')}-${String(target.getDate()).padStart(2, '0')}`);
                    }}
                    className="w-9 h-9 rounded-lg border border-[#E7DED5] flex items-center justify-center shrink-0 hover:border-[#C2410C]"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <div className="grid grid-cols-4 gap-2 flex-1">
                    {stripDays.map((d) => {
                      const active = d.iso === date;
                      return (
                        <button
                          key={d.iso}
                          type="button"
                          onClick={() => setDate(d.iso)}
                          className={`py-2.5 px-2 rounded-md border text-center transition min-h-[66px] ${
                            active
                              ? 'bg-[#FFF1E5] border-[#C2410C] text-[#9A3412]'
                              : 'bg-white border-[#E7DED5] text-[#0F172A] hover:border-[#C2410C]'
                          }`}
                        >
                          <span className="block text-[11px]">{d.day}</span>
                          <span className="block text-base font-bold">{d.dateNum}</span>
                          <span className="block text-[10px] opacity-80">{d.month}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    aria-label="Next dates"
                    onClick={() => {
                      const next = new Date(`${stripStart}T00:00:00`);
                      next.setDate(next.getDate() + 4);
                      setStripStart(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`);
                    }}
                    className="w-9 h-9 rounded-lg border border-[#E7DED5] flex items-center justify-center shrink-0 hover:border-[#C2410C]"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Time Slots */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#475569]">
                  <span className="text-sm font-bold text-[#0F172A]">Select a time</span>
                  <span>Hours: {operatingHoursLabel} · {formatPetDuration(totalDuration)}</span>
                </div>

                {slotsLoading ? (
                  <div className="grid grid-cols-3 gap-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-11 rounded-md bg-[#FFF1E5] animate-pulse" />)}
                  </div>
                ) : annotatedSlots.some((s) => s.isAvailable) ? (
                  <div className="space-y-3">
                    {[
                      { title: 'Morning', icon: Sun, items: groupedSlots.morning },
                      { title: 'Afternoon', icon: Sunset, items: groupedSlots.afternoon },
                      { title: 'Evening', icon: Clock, items: groupedSlots.evening },
                    ].map((grp) =>
                      grp.items.length > 0 ? (
                        <div key={grp.title} className="space-y-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FFF1E5] text-[#9A3412] text-xs font-bold">
                            <grp.icon className="w-3.5 h-3.5" /> {grp.title}
                          </span>
                          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                            {grp.items.map((slot) => {
                              const active = selectedTime === slot.time && slot.isAvailable;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  disabled={!slot.isAvailable}
                                  title={slot.disabledReason || slot.time}
                                  onClick={() => setSelectedTime(slot.time)}
                                  className={`py-2.5 px-2 rounded-md border text-xs font-semibold min-h-[42px] transition ${
                                    active
                                      ? 'bg-[#C2410C] border-[#C2410C] text-white'
                                      : slot.isAvailable
                                      ? 'bg-white border-[#E7DED5] text-[#0F172A] hover:border-[#C2410C]'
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
                  <div className="rounded-md bg-[#FEF3C7] border border-[#FDE68A] p-3.5 text-xs text-[#92400E] flex items-center justify-between gap-2">
                    <span>No slots fit the selected duration on this date.</span>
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

              <button
                type="button"
                onClick={handleContinueFromStep1}
                className="w-full py-3.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm inline-flex items-center justify-center gap-2 min-h-[48px]"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right Booking Summary */}
            <aside className="lg:col-span-5 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4 lg:sticky lg:top-24">
              <h2 className="text-xl font-bold text-[#0F172A]">Booking summary</h2>
              {heroThumb && <img src={heroThumb} alt={data.businessName} className="w-full h-40 object-cover rounded-md" />}
              <div>
                <h3 className="text-base font-bold text-[#0F172A]">{data.businessName}</h3>
                <p className="text-xs text-[#475569] flex items-center gap-1 mt-0.5"><MapPin className="w-3.5 h-3.5 text-[#C2410C]" /> {[data.area, data.cityName].filter(Boolean).join(', ')}</p>
              </div>

              {selectedPet && (
                <div className="flex items-center gap-3 pt-2 border-t border-[#E7DED5]">
                  <PetProfileAvatar pet={selectedPet} sizeClass="w-10 h-10" />
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{selectedPet.name}</p>
                    <p className="text-xs text-[#475569]">{[selectedPet.breed || selectedPet.species, selectedPet.size].filter(Boolean).join(' · ')}</p>
                  </div>
                </div>
              )}

              <div className="border-t border-[#E7DED5] pt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#475569]">Selected services</span>
                  <Link href={`/b/${encodeURIComponent(slug)}`} className="text-xs font-bold text-[#C2410C] hover:underline">Edit</Link>
                </div>
                {selectedServices.map((s) => (
                  <div key={String(s._id || s.id)} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-[#0F172A]">{s.name}</p>
                      <p className="text-xs text-[#475569]">{s.durationMinutes || 45} min</p>
                    </div>
                    <span className="font-bold text-[#0F172A]">₹{Number(s.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex items-center justify-between">
                <span className="font-bold text-sm text-[#0F172A]">Total</span>
                <span className="font-bold text-sm text-[#0F172A]">
                  ₹{totalAmount.toLocaleString('en-IN')} · {formatPetDuration(totalDuration)}
                </span>
              </div>

              <div className="space-y-1 text-xs text-[#475569]">
                <p className="flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> Pay at salon</p>
                <p className="flex items-center gap-2 text-[#0F172A] font-medium"><Calendar className="w-4 h-4 text-[#C2410C]" /> {dateInfo.full}{selectedTime ? ` at ${selectedTime}` : ''}</p>
              </div>
            </aside>
          </div>
        )}

        {/* STEP 2 — YOUR DETAILS */}
        {step === 2 && (
          <form onSubmit={handleContinueFromStep2} className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-6 space-y-5">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">Your details.</h1>

              <div className="bg-white rounded-lg border border-[#E7DED5] p-5 space-y-4 shadow-sm">
                <h2 className="text-base font-bold text-[#0F172A]">Owner details</h2>
                <div>
                  <label htmlFor="pet-owner-name" className="block text-xs font-bold text-[#1E293B] mb-1">Full name *</label>
                  <input
                    id="pet-owner-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-md border border-[#E7DED5] px-3.5 py-2.5 text-base"
                  />
                  {fieldErrors.customerName && <p className="text-xs text-[#B91C1C] mt-1">{fieldErrors.customerName}</p>}
                </div>

                <div>
                  <label htmlFor="pet-owner-phone" className="block text-xs font-bold text-[#1E293B] mb-1">Mobile *</label>
                  <input
                    id="pet-owner-phone"
                    type="tel"
                    required
                    inputMode="tel"
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-md border border-[#E7DED5] px-3.5 py-2.5 text-base"
                  />
                  {fieldErrors.customerPhone && <p className="text-xs text-[#B91C1C] mt-1">{fieldErrors.customerPhone}</p>}
                </div>

                <div>
                  <label htmlFor="pet-owner-email" className="block text-xs font-bold text-[#1E293B] mb-1">Email (optional)</label>
                  <input
                    id="pet-owner-email"
                    type="email"
                    autoComplete="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="w-full rounded-md border border-[#E7DED5] px-3.5 py-2.5 text-base"
                  />
                  {fieldErrors.customerEmail && <p className="text-xs text-[#B91C1C] mt-1">{fieldErrors.customerEmail}</p>}
                </div>
              </div>

              {/* Selected Pet Card */}
              <div className="bg-white rounded-lg border border-[#E7DED5] p-4 flex items-center justify-between gap-3 shadow-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <PetProfileAvatar pet={selectedPet} sizeClass="w-12 h-12" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0F172A] truncate">{selectedPet?.name || 'Select pet'}</p>
                    <p className="text-xs text-[#475569] truncate">
                      {selectedPet ? [selectedPet.breed || selectedPet.species, selectedPet.size].filter(Boolean).join(' · ') : 'Add or choose a pet'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => (pets.length > 0 ? setPetSelectOpen(true) : setAddPetOpen(true))}
                  className="px-3 py-2 rounded-md border border-[#E7DED5] hover:border-[#C2410C] text-xs font-bold text-[#C2410C]"
                >
                  {pets.length > 0 ? 'Change' : 'Add pet'}
                </button>
              </div>

              {/* Grooming Notes */}
              <div className="bg-white rounded-lg border border-[#E7DED5] p-5 space-y-2 shadow-sm">
                <label htmlFor="pet-grooming-notes" className="block text-sm font-bold text-[#0F172A]">Grooming notes</label>
                <textarea
                  id="pet-grooming-notes"
                  rows={3}
                  maxLength={300}
                  value={groomingNotes}
                  onChange={(e) => setGroomingNotes(e.target.value)}
                  placeholder="Tell us about your pet's grooming preferences or anything the groomer should know."
                  className="w-full rounded-md border border-[#E7DED5] px-3.5 py-2.5 text-sm"
                />
                <span className="text-[11px] text-[#475569]">{groomingNotes.length}/300</span>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm inline-flex items-center justify-center gap-2 min-h-[48px]"
              >
                Continue to review <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Right Summary */}
            <aside className="lg:col-span-6 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4">
              {heroThumb && <img src={heroThumb} alt={data.businessName} className="w-full h-44 object-cover rounded-md" />}
              <div>
                <h2 className="text-lg font-bold text-[#0F172A]">{data.businessName}</h2>
                <p className="text-xs text-[#475569]">{[data.area, data.cityName].filter(Boolean).join(', ')}</p>
              </div>
              <div className="border-t border-[#E7DED5] pt-3 space-y-2">
                {selectedServices.map((s) => (
                  <div key={String(s._id || s.id)} className="flex justify-between text-sm">
                    <span>{s.name} ({s.durationMinutes || 45} min)</span>
                    <span className="font-bold">₹{Number(s.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex justify-between items-center">
                <span className="font-bold text-sm">Total</span>
                <span className="font-bold text-sm">₹{totalAmount.toLocaleString('en-IN')} · {formatPetDuration(totalDuration)}</span>
              </div>
              <p className="text-xs text-[#1E293B] flex items-center gap-2"><Calendar className="w-4 h-4 text-[#C2410C]" /> {dateInfo.full} at {selectedTime}</p>
              <p className="text-xs text-[#475569] flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> Pay at salon</p>
            </aside>
          </form>
        )}

        {/* STEP 3 — REVIEW YOUR REQUEST */}
        {step === 3 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-7 space-y-4">
              <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">Review your request.</h1>

              <div className="bg-white rounded-lg border border-[#E7DED5] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-md bg-[#FFF1E5] text-[#C2410C] flex items-center justify-center"><Scissors className="w-5 h-5" /></span>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">{data.businessName}</p>
                    <p className="text-xs text-[#475569]">{[data.area, data.cityName].filter(Boolean).join(', ')}</p>
                  </div>
                </div>
                <Link href={`/b/${encodeURIComponent(slug)}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]"><Edit2 className="w-3.5 h-3.5" /> Edit</Link>
              </div>

              <div className="bg-white rounded-lg border border-[#E7DED5] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-[#C2410C]" />
                  <div>
                    <span className="text-xs text-[#475569] block">Appointment date and time</span>
                    <span className="text-sm font-bold text-[#0F172A]">{dateInfo.full} at {selectedTime}</span>
                  </div>
                </div>
                <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]"><Edit2 className="w-3.5 h-3.5" /> Edit</button>
              </div>

              <div className="bg-white rounded-lg border border-[#E7DED5] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <PetProfileAvatar pet={selectedPet} sizeClass="w-11 h-11" />
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      {selectedPet ? [selectedPet.name, selectedPet.breed, selectedPet.size].filter(Boolean).join(' · ') : 'No pet specified'}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={() => setPetSelectOpen(true)} className="inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]"><Edit2 className="w-3.5 h-3.5" /> Edit</button>
              </div>

              <div className="bg-white rounded-lg border border-[#E7DED5] p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-[#475569] block">Grooming notes</span>
                  <span className="text-sm font-semibold text-[#0F172A]">{groomingNotes.trim() || 'No special grooming instructions'}</span>
                </div>
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]"><Edit2 className="w-3.5 h-3.5" /> Edit</button>
              </div>

              <div className="bg-white rounded-lg border border-[#E7DED5] p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-[#475569] block">Owner</span>
                  <p className="text-sm font-bold text-[#0F172A] flex items-center gap-1.5 mt-0.5"><User className="w-3.5 h-3.5 text-[#C2410C]" /> {customerName}</p>
                  <p className="text-xs text-[#475569] flex items-center gap-1.5 mt-0.5"><Phone className="w-3.5 h-3.5 text-[#C2410C]" /> {maskedPhone}</p>
                </div>
                <button type="button" onClick={() => setStep(2)} className="inline-flex items-center gap-1 text-xs font-bold text-[#C2410C]"><Edit2 className="w-3.5 h-3.5" /> Edit</button>
              </div>
            </div>

            {/* Right Cost Summary */}
            <aside className="lg:col-span-5 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4 lg:sticky lg:top-24">
              {heroThumb && <img src={heroThumb} alt={data.businessName} className="w-full h-40 object-cover rounded-md" />}
              <h2 className="text-xl font-bold text-[#0F172A]">Cost summary</h2>

              <div className="space-y-2.5 text-sm">
                {selectedServices.map((s) => (
                  <div key={String(s._id || s.id)} className="flex justify-between">
                    <div>
                      <p className="font-semibold text-[#0F172A]">{s.name}</p>
                      <p className="text-xs text-[#475569]">{s.durationMinutes || 45} min</p>
                    </div>
                    <span className="font-bold">₹{Number(s.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                <div className="flex justify-between text-[#475569] pt-2 border-t border-[#E7DED5]">
                  <span>Platform fee</span>
                  <span>₹0</span>
                </div>
                <div className="flex justify-between text-[#475569]">
                  <span>Payable online</span>
                  <span>₹0</span>
                </div>
              </div>

              <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex justify-between items-center">
                <span className="font-bold text-base text-[#0F172A]">Total</span>
                <span className="font-bold text-base text-[#0F172A]">₹{totalAmount.toLocaleString('en-IN')} · {formatPetDuration(totalDuration)}</span>
              </div>

              <p className="text-xs text-[#475569] flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> Pay at salon</p>

              <div className="rounded-md bg-[#FFF1E5] border border-[#FDBA74] px-3.5 py-2.5 text-xs font-semibold text-[#9A3412] flex items-center gap-2">
                <Info className="w-4 h-4 shrink-0" />
                <span>Salon confirmation required. Payment will be made directly at the salon.</span>
              </div>

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitBooking}
                className="w-full py-3.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 min-h-[48px]"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Sending request...' : 'Send appointment request'}
              </button>
            </aside>
          </div>
        )}
      </main>

      <PetSelectorModal
        open={petSelectOpen}
        pets={pets}
        selectedPetId={selectedPet?._id}
        onSelect={(p) => setSelectedPet(p)}
        onOpenAdd={() => setAddPetOpen(true)}
        onClose={() => setPetSelectOpen(false)}
      />

      <AddPetModal
        open={addPetOpen}
        onClose={() => setAddPetOpen(false)}
        onSaved={(newPet) => {
          setPets((prev) => [newPet, ...prev]);
          setSelectedPet(newPet);
        }}
      />
    </div>
  );
}
