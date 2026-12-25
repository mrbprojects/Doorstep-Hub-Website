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
  Edit3,
  MapPin,
  BedDouble,
  User,
  Briefcase,
  Info,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sun,
  Sunset,
  Wifi,
  Utensils,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import {
  PgBookingHeader,
  PgStepIndicator,
  CalendarIllustration,
  PgRoomGalleryModal,
  resolvePgImage,
} from '@/components/pg-booking/PgBookingTheme';

const OCCUPATION_OPTIONS = ['Working professional', 'Student', 'Self-employed', 'Other'];
const FOOD_PREF_OPTIONS = ['No preference', 'Vegetarian', 'Non-vegetarian', 'Mixed'];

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
  return `+91 •••••• ${d.slice(-4)}`;
}

export default function PgVisitFlowClient({
  slug,
  initialData,
  initialRoomParam,
  initialDateParam,
  initialTimeParam,
  initialStepParam,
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

  const rooms = useMemo(
    () =>
      rawRooms.map((r) => ({
        _id: String(r._id || r.id || ''),
        name: r.title || r.serviceName || r.name || 'Shared Room',
        price: Number(r.price || 0),
        priceUnit: r.priceUnit || 'per month',
        durationMinutes: Number(r.durationMinutes || 30),
        sharingType: r.sharingType || r.title || r.serviceName || 'Sharing',
        acType: r.acType || (String(r.title || '').toLowerCase().includes('non-ac') ? 'Non-AC' : 'AC'),
        availableBeds: r.availableBeds,
        deposit: r.securityDeposit || r.deposit || provider.securityDeposit || '',
        image: resolvePgImage(r.image || (Array.isArray(r.images) && r.images[0]) || provider.coverImage),
        images: Array.isArray(r.images) && r.images.length > 0 ? r.images.map(resolvePgImage) : [resolvePgImage(r.image || provider.coverImage)],
      })),
    [rawRooms, provider.coverImage, provider.securityDeposit]
  );

  const propertyName = provider.businessName || provider.business_name || provider.name || 'PG & Hostel';
  const cityName = provider.cityName || provider.city || 'Hyderabad';
  const areaName = provider.area || provider.locality || '';
  const amenities = Array.isArray(provider.amenities) ? provider.amenities : [];

  const [selectedRoomId, setSelectedRoomId] = useState(() => {
    if (initialRoomParam && rooms.some((r) => r._id === initialRoomParam)) return initialRoomParam;
    return rooms[0]?._id || 'general';
  });

  const activeRoom = useMemo(
    () => rooms.find((r) => r._id === selectedRoomId) || rooms[0] || null,
    [rooms, selectedRoomId]
  );

  const todayIso = useMemo(() => getIstDateStrings(0, 1)[0].iso, []);
  const defaultMoveIn = useMemo(() => getIstDateStrings(14, 1)[0].iso, []);

  // step 1 = Choose room, 2 = Schedule visit, 3 = Details, 4 = Review, 5 = Thank you
  const [step, setStep] = useState(() => (initialStepParam >= 1 && initialStepParam <= 2 ? initialStepParam : 1));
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
  const [preferredMoveInDate, setPreferredMoveInDate] = useState(defaultMoveIn);
  const [occupation, setOccupation] = useState('Working professional');
  const [foodPreference, setFoodPreference] = useState('No preference');
  const [notes, setNotes] = useState('');

  // UI & submission
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryTitle, setGalleryTitle] = useState('');
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedVisit, setConfirmedVisit] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [idempotencyKey] = useState(() => `pg_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`dhub_pg_visit_${slug}`);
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
    fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/availability?date=${encodeURIComponent(selectedDate)}`)
      .then((r) => r.json())
      .then((j) => {
        if (!active) return;
        const d = j?.data || null;
        setAvailability(d);
        if (d) {
          const all = [...(d.morningSlots || []), ...(d.afternoonSlots || []), ...(d.eveningSlots || [])];
          const validMatch = all.find((s) => s.time === selectedTime && s.available);
          if (!validMatch) {
            const firstAvail = all.find((s) => s.available);
            setSelectedTime(firstAvail ? firstAvail.time : '');
          }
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

  const visitDurationMins = Number(activeRoom?.durationMinutes || 30);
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

  const roomPhoto = activeRoom?.image || resolvePgImage(provider.coverImage);
  const roomTitle = activeRoom?.name || 'General Property Visit';
  const monthlyRent = Number(activeRoom?.price || 0);
  const depositLabel = activeRoom?.deposit
    ? `₹${Number(activeRoom.deposit).toLocaleString('en-IN')}`
    : 'Confirm with property';

  const handleContinueFromStep2 = () => {
    setErrorMsg('');
    if (!selectedDate) {
      setErrorMsg('Please select a property visit date.');
      return;
    }
    if (!selectedTime) {
      setErrorMsg('Please select an available visit time slot (or try tomorrow).');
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
    if (preferredMoveInDate && preferredMoveInDate < todayIso) {
      setErrorMsg('Preferred move-in date cannot be in the past.');
      return;
    }
    setStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitVisit = async () => {
    if (submitting) return;
    setSubmitting(true);
    setErrorMsg('');
    try {
      const token =
        localStorage.getItem('token') ||
        localStorage.getItem('authToken') ||
        localStorage.getItem('dhub_token') ||
        '';
      const digits = customerPhone.replace(/\D/g, '').slice(-10);

      const payload = {
        providerId: provider._id || provider.id,
        verticalKey: 'pg_hostels',
        requestType: 'visit',
        customerName: customerName.trim(),
        customerPhone: digits,
        customerEmail: customerEmail.trim(),
        selectedServices: activeRoom
          ? [
              {
                serviceId: activeRoom._id,
                name: activeRoom.name,
                price: activeRoom.price,
                quantity: 1,
                durationMinutes: visitDurationMins,
                priceUnit: activeRoom.priceUnit,
              },
            ]
          : [],
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        serviceMode: 'Property Visit',
        verticalDetails: {
          preferredRoomId: activeRoom?._id || '',
          preferredRoomType: roomTitle,
          sharingType: activeRoom?.sharingType || roomTitle,
          acType: activeRoom?.acType || '',
          indicativeRent: monthlyRent,
          priceUnit: activeRoom?.priceUnit || 'per month',
          preferredMoveInDate,
          occupation,
          foodPreference,
        },
        notes: notes.trim(),
        idempotencyKey,
      };

      const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success || !json?.data) {
        throw new Error(json?.message || 'Unable to submit property visit request.');
      }

      if (json.guestToken) {
        try {
          localStorage.setItem('dhub_guest_token', json.guestToken);
          localStorage.setItem('dhub_last_pg_phone', digits);
        } catch {}
      }
      setConfirmedVisit(json.data);
      sessionStorage.setItem(
        `dhub_pg_visit_${slug}`,
        JSON.stringify({
          confirmedVisit: json.data,
          customerName: customerName.trim(),
          customerPhone: digits,
        })
      );
      setStep(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to schedule property visit.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderPropertySummary = (showPrimaryInStep1 = false) => (
    <div className="bg-white rounded-lg border border-[#DCE5F2] shadow-sm overflow-hidden">
      <div className="h-48 w-full overflow-hidden border-b border-[#DCE5F2] relative">
        <img src={roomPhoto} alt={roomTitle} className="w-full h-full object-cover" />
      </div>
      <div className="p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="text-xl font-bold text-[#0F172A]">
            {propertyName} · {areaName || cityName}
          </h2>
          <p className="text-sm text-[#475569] mt-0.5 flex items-center gap-1.5">
            <BedDouble className="w-4 h-4 text-[#1D4ED8]" />
            {roomTitle} {activeRoom?.acType ? `· ${activeRoom.acType}` : ''}
          </p>
        </div>

        <div className="text-2xl font-bold text-[#0F172A]">
          {monthlyRent > 0 ? (
            <>
              ₹{monthlyRent.toLocaleString('en-IN')}
              <span className="text-sm font-medium text-[#475569]">/{activeRoom?.priceUnit || 'month'}</span>
            </>
          ) : (
            <span className="text-lg">Rent on request</span>
          )}
        </div>

        <div className="space-y-2 text-sm text-[#1E293B] border-t border-[#DCE5F2] pt-3">
          {step >= 2 && selectedTime && (
            <div className="p-2.5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex items-center gap-2 text-xs font-semibold text-[#1E40AF]">
              <Calendar className="w-4 h-4 text-[#1D4ED8]" />
              <span>
                Visit time: {selectedDateLabel} · {selectedTime}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2 text-[#166534] font-semibold">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Free property visit · ₹0 due today</span>
          </div>
          <div className="flex items-center gap-2 text-[#475569] text-xs">
            <Info className="w-4 h-4 text-[#1D4ED8] shrink-0" />
            <span>No bed reserved until you confirm directly with the owner.</span>
          </div>
        </div>

        {step === 1 && amenities.length > 0 && (
          <div className="border-t border-[#DCE5F2] pt-3 space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[#475569]">Summary</div>
            <div className="flex flex-wrap gap-1.5">
              {amenities.slice(0, 4).map((am) => (
                <span
                  key={am}
                  className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1E40AF] text-xs font-medium"
                >
                  {am}
                </span>
              ))}
            </div>
          </div>
        )}

        {showPrimaryInStep1 && (
          <button
            type="button"
            onClick={() => {
              setStep(2);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full min-h-[48px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base transition-colors"
          >
            Schedule a free visit
          </button>
        )}
      </div>
    </div>
  );

  // SCREEN 05: Visit Request Submitted
  if (step === 5 && confirmedVisit) {
    const firstName = (customerName || confirmedVisit.customerName || 'Guest').trim().split(' ')[0];
    const refNo = confirmedVisit.referenceNo || 'DH-PG';
    const bPhone = confirmedVisit.customerPhone || customerPhone;

    return (
      <div className="min-h-screen bg-[#F3F7FF] text-[#1E293B] flex flex-col">
        <PgBookingHeader cityName={cityName} />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white rounded-lg border border-[#DCE5F2] p-5 sm:p-6 shadow-sm space-y-6">
              <div className="space-y-2">
                <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">
                  Thank you, {firstName}!
                  <span className="block text-2xl sm:text-3xl font-semibold text-[#1E293B] mt-1">
                    Visit request sent.
                  </span>
                </h1>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
                <CalendarIllustration className="w-28 h-28 shrink-0" />
                <div className="space-y-3 flex-1 w-full">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] text-sm font-semibold">
                    <Clock className="w-4 h-4" />
                    Awaiting owner confirmation
                  </div>

                  <div className="p-3.5 rounded-md bg-[#F3F7FF] border border-[#DCE5F2] flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#475569]">Visit reference</div>
                      <div className="text-base font-bold text-[#0F172A]">{refNo}</div>
                    </div>
                    <button
                      type="button"
                      aria-label="Copy visit reference"
                      onClick={() => {
                        navigator.clipboard?.writeText(refNo);
                        setCopiedRef(true);
                        setTimeout(() => setCopiedRef(false), 2000);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DCE5F2] text-xs font-semibold text-[#1D4ED8] hover:bg-[#EFF6FF]"
                    >
                      {copiedRef ? <Check className="w-3.5 h-3.5 text-[#166534]" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedRef ? 'Copied' : 'Copy'}
                    </button>
                  </div>

                  <div className="text-sm text-[#1E293B] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#1D4ED8]" />
                    <span>
                      Visit: <strong>{selectedDateLabel} · {selectedTime}</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex items-center gap-2 text-xs text-[#1E40AF]">
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  We&apos;ll notify you when the property owner responds. This request does not reserve a bed.
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  href={`/account/pg-hostels/track/${encodeURIComponent(confirmedVisit._id)}?phone=${encodeURIComponent(bPhone)}`}
                  className="min-h-[48px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base flex items-center justify-center transition-colors"
                >
                  Track visit
                </Link>
                <Link
                  href={`/account/pg-hostels?phone=${encodeURIComponent(bPhone)}`}
                  className="min-h-[48px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] font-semibold text-base flex items-center justify-center transition-colors"
                >
                  My visits
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">{renderPropertySummary(false)}</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F7FF] text-[#1E293B] flex flex-col overflow-x-hidden">
      <PgBookingHeader cityName={cityName} />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-12">
        <div className="flex items-center justify-between gap-4 mb-4">
          <Link
            href={`/b/${encodeURIComponent(slug)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {propertyName}
          </Link>
          <span className="text-xs font-medium text-[#475569] hidden sm:inline">PG &amp; Hostels</span>
        </div>

        {/* Mobile collapsible summary for Steps 2-4 */}
        {step >= 2 && (
          <div className="lg:hidden mb-4">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen((v) => !v)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-md bg-white border border-[#DCE5F2] text-sm font-semibold text-[#0F172A]"
            >
              <span>
                {roomTitle} · {monthlyRent > 0 ? `₹${monthlyRent.toLocaleString('en-IN')}/mo` : 'Free visit'}
              </span>
              {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
            {mobileSummaryOpen && <div className="mt-3">{renderPropertySummary(false)}</div>}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* SCREEN 01: CHOOSE A ROOM */}
            {step === 1 && (
              <section className="bg-white rounded-lg border border-[#DCE5F2] p-4 sm:p-5 shadow-sm space-y-5">
                <div>
                  <h1 className="text-3xl font-bold text-[#0F172A]">Choose a room</h1>
                  <p className="text-sm text-[#475569] mt-1">
                    {propertyName} · {areaName || cityName}
                  </p>
                </div>

                {rooms.length === 0 ? (
                  <div className="p-5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] space-y-2">
                    <div className="font-semibold text-[#0F172A]">General Property Visit</div>
                    <p className="text-sm text-[#475569]">
                      Room inventory is confirmed on site. Schedule a free visit to inspect available rooms and rent details.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {rooms.map((r) => {
                      const active = selectedRoomId === r._id;
                      const availText =
                        typeof r.availableBeds === 'number'
                          ? r.availableBeds > 0
                            ? `${r.availableBeds} bed${r.availableBeds > 1 ? 's' : ''} available`
                            : 'Confirm availability'
                          : 'Available for visit';
                      return (
                        <div
                          key={r._id}
                          onClick={() => setSelectedRoomId(r._id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSelectedRoomId(r._id);
                            }
                          }}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all flex flex-col sm:flex-row gap-4 items-start sm:items-center ${
                            active
                              ? 'border-[#1D4ED8] bg-[#EFF6FF]'
                              : 'border-[#DCE5F2] bg-white hover:bg-[#F3F7FF]'
                          }`}
                        >
                          <div className="relative w-full sm:w-32 h-36 sm:h-24 rounded-md overflow-hidden border border-[#DCE5F2] shrink-0">
                            <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
                            <button
                              type="button"
                              aria-label={`View photos for ${r.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setGalleryImages(r.images);
                                setGalleryTitle(r.name);
                                setGalleryOpen(true);
                              }}
                              className="absolute bottom-1.5 right-1.5 px-2 py-1 rounded-md bg-[#0F172A]/75 text-white text-[11px] font-medium flex items-center gap-1"
                            >
                              <Eye className="w-3 h-3" /> View
                            </button>
                          </div>

                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <h2 className="text-lg font-bold text-[#0F172A]">{r.name}</h2>
                              <span
                                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                                  active
                                    ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                                    : 'bg-white border-[#DCE5F2]'
                                }`}
                              >
                                {active && <Check className="w-3.5 h-3.5" />}
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#475569]">
                              <span>{r.acType}</span>
                              <span>·</span>
                              <span>{r.sharingType}</span>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                              <div className="text-base font-bold text-[#0F172A]">
                                {r.price > 0 ? `₹${r.price.toLocaleString('en-IN')}/${r.priceUnit}` : 'Rent on request'}
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534]">
                                {availText}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex items-center gap-2 text-xs text-[#1E40AF]">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Selecting a room indicates your preference. It does not reserve a bed.</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setStep(2);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="lg:hidden w-full min-h-[48px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base"
                >
                  Schedule a free visit
                </button>
              </section>
            )}

            {/* SCREEN 02: SCHEDULE A PROPERTY VISIT */}
            {step === 2 && (
              <section className="bg-white rounded-lg border border-[#DCE5F2] p-4 sm:p-5 shadow-sm space-y-6">
                <div>
                  <h1 className="text-3xl font-bold text-[#0F172A]">Schedule a property visit</h1>
                  <p className="text-sm text-[#475569] mt-1">
                    Visit the property, explore the rooms and facilities, and decide whether it suits your needs.
                  </p>
                </div>

                <PgStepIndicator currentStep={1} />

                {/* Date selection */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F172A]">Select a date</span>
                    <input
                      id="pg-visit-date-picker"
                      type="date"
                      min={todayIso}
                      value={selectedDate}
                      onChange={(e) => {
                        if (e.target.value) setSelectedDate(e.target.value);
                      }}
                      aria-label="Choose property visit date"
                      className="rounded-lg border border-[#DCE5F2] px-2.5 py-1.5 text-xs font-medium text-[#0F172A] bg-[#F3F7FF]"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      aria-label="Previous dates"
                      disabled={dateOffset === 0}
                      onClick={() => setDateOffset((d) => Math.max(0, d - 1))}
                      className="w-8 sm:w-10 h-16 rounded-md border border-[#DCE5F2] flex items-center justify-center text-[#0F172A] disabled:opacity-40 hover:bg-[#EFF6FF] shrink-0"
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
                                ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                                : 'bg-white border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF]'
                            }`}
                          >
                            <div className={`text-[11px] font-medium ${active ? 'text-[#DBEAFE]' : 'text-[#475569]'}`}>
                              {d.dayShort}
                            </div>
                            <div className="text-lg font-bold leading-tight">{d.dayNum}</div>
                            <div className={`text-[11px] ${active ? 'text-[#DBEAFE]' : 'text-[#475569]'}`}>
                              {d.monthShort}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      aria-label="Next dates"
                      onClick={() => setDateOffset((d) => d + 1)}
                      className="w-8 sm:w-10 h-16 rounded-md border border-[#DCE5F2] flex items-center justify-center text-[#0F172A] hover:bg-[#EFF6FF] shrink-0"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Time selection */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#0F172A]">Select a time</span>
                    <span className="text-xs text-[#475569]">
                      Visit hours: {availability?.operatingHours || provider.operatingHours || '9:00 AM – 7:00 PM'}
                    </span>
                  </div>

                  {loadingSlots ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="h-11 rounded-md bg-[#F1F5F9] animate-pulse" />
                      ))}
                    </div>
                  ) : !anyAvailableSlot ? (
                    <div className="p-4 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm text-[#0F172A]">No visit slots left on {selectedDateLabel}.</span>
                      <button
                        type="button"
                        onClick={() => setSelectedDate(getIstDateStrings(1, 1)[0].iso)}
                        className="px-3.5 py-2 rounded-lg bg-[#1D4ED8] text-white text-xs font-semibold hover:bg-[#1E3A8A]"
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
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
                                <Icon className="w-3.5 h-3.5 text-[#1D4ED8]" />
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
                                      className={`min-h-[44px] px-3 rounded-md text-sm font-semibold border transition-all ${
                                        active
                                          ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white shadow-sm'
                                          : allowed
                                          ? 'bg-white border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF]'
                                          : 'bg-[#F1F5F9] border-[#DCE5F2]/60 text-[#94A3B8] cursor-not-allowed'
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

                <div className="grid grid-cols-2 gap-3 p-3.5 rounded-md bg-[#F3F7FF] border border-[#DCE5F2] text-xs">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#1D4ED8]" />
                    <div>
                      <div className="text-[#475569]">Visit duration</div>
                      <div className="font-bold text-[#0F172A]">{visitDurationMins} min</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-[#1D4ED8]" />
                    <div>
                      <div className="text-[#475569]">Owner confirmation</div>
                      <div className="font-bold text-[#0F172A]">Required</div>
                    </div>
                  </div>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="min-h-[48px] px-5 rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] font-semibold text-sm hover:bg-[#EFF6FF]"
                  >
                    Change room
                  </button>
                  <button
                    type="button"
                    onClick={handleContinueFromStep2}
                    className="flex-1 min-h-[48px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </section>
            )}

            {/* SCREEN 03: CUSTOMER DETAILS & ACCOMMODATION PREFERENCES */}
            {step === 3 && (
              <form
                onSubmit={handleContinueFromStep3}
                className="bg-white rounded-lg border border-[#DCE5F2] p-4 sm:p-5 shadow-sm space-y-6"
              >
                <div>
                  <h1 className="text-3xl font-bold text-[#0F172A]">Free property visit</h1>
                  <p className="text-sm text-[#475569] mt-1">Your details</p>
                </div>

                <PgStepIndicator currentStep={2} />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pg-full-name" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Full name *
                    </label>
                    <input
                      id="pg-full-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ananya Rao"
                      className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3.5 text-base text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                    />
                  </div>
                  <div>
                    <label htmlFor="pg-mobile" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Mobile *
                    </label>
                    <input
                      id="pg-mobile"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3.5 text-base text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pg-email" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                    Email address <span className="font-normal text-[#475569]">(optional)</span>
                  </label>
                  <input
                    id="pg-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3.5 text-base text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#DCE5F2]">
                  <div>
                    <label htmlFor="pg-move-in-date" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Preferred move-in
                    </label>
                    <input
                      id="pg-move-in-date"
                      type="date"
                      min={todayIso}
                      value={preferredMoveInDate}
                      onChange={(e) => setPreferredMoveInDate(e.target.value)}
                      className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3 text-base text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pg-occupation" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                      Occupation
                    </label>
                    <select
                      id="pg-occupation"
                      value={occupation}
                      onChange={(e) => setOccupation(e.target.value)}
                      className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3 text-base text-[#0F172A] bg-white"
                    >
                      {OCCUPATION_OPTIONS.map((o) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="pg-food-pref" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                    Food preference <span className="font-normal text-[#475569]">(optional)</span>
                  </label>
                  <select
                    id="pg-food-pref"
                    value={foodPreference}
                    onChange={(e) => setFoodPreference(e.target.value)}
                    className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3 text-base text-[#0F172A] bg-white"
                  >
                    {FOOD_PREF_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pg-notes" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                    Notes <span className="font-normal text-[#475569]">(optional)</span>
                  </label>
                  <textarea
                    id="pg-notes"
                    rows={3}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share any questions about rooms, food, rent, facilities or your preferred move-in date."
                    className="w-full rounded-md border border-[#DCE5F2] px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                  />
                </div>

                <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm text-[#0F172A]">
                    <Calendar className="w-4 h-4 text-[#1D4ED8]" />
                    <span>
                      Visit time: <strong>{selectedDateLabel} · {selectedTime}</strong>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="text-xs font-semibold text-[#1D4ED8] hover:underline"
                  >
                    Change
                  </button>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                >
                  Continue to review <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* SCREEN 04: REVIEW YOUR VISIT */}
            {step === 4 && (
              <section className="space-y-6">
                <div className="bg-white rounded-lg border border-[#DCE5F2] p-4 sm:p-5 shadow-sm space-y-5">
                  <div>
                    <h1 className="text-3xl font-bold text-[#0F172A]">Review your visit.</h1>
                    <p className="text-sm text-[#475569] mt-1">
                      Check your visit details, update if needed, and send your visit request to the property.
                    </p>
                  </div>

                  <PgStepIndicator currentStep={3} />

                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-[#0F172A]">Your details</h2>
                    <div className="divide-y divide-[#DCE5F2] rounded-md border border-[#DCE5F2] px-4">
                      <div className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <User className="w-4 h-4 text-[#1D4ED8]" />
                          <span className="text-sm font-semibold text-[#0F172A]">
                            {customerName} · {maskPhone(customerPhone)}
                          </span>
                        </div>
                        <button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                          Edit
                        </button>
                      </div>
                      <div className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Calendar className="w-4 h-4 text-[#1D4ED8]" />
                          <span className="text-sm font-semibold text-[#0F172A]">
                            Visit: {selectedDateLabel} · {selectedTime} ({visitDurationMins} min)
                          </span>
                        </div>
                        <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                          Edit
                        </button>
                      </div>
                      <div className="py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-4 h-4 text-[#1D4ED8]" />
                          <span className="text-sm font-semibold text-[#0F172A]">
                            Preferred move-in: {preferredMoveInDate} · {occupation}
                          </span>
                        </div>
                        <button type="button" onClick={() => setStep(3)} className="text-xs font-semibold text-[#1D4ED8] hover:underline">
                          Edit
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Cost breakdown */}
                  <div className="space-y-3">
                    <h2 className="text-lg font-bold text-[#0F172A]">Cost breakdown</h2>
                    <div className="rounded-md border border-[#DCE5F2] p-4 space-y-2.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Monthly rent ({roomTitle})</span>
                        <span className="font-semibold text-[#0F172A]">
                          {monthlyRent > 0 ? `₹${monthlyRent.toLocaleString('en-IN')} ${activeRoom?.priceUnit}` : 'Rent on request'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Security deposit</span>
                        <span className="font-semibold text-[#0F172A]">{depositLabel}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Property visit fee</span>
                        <span className="font-semibold text-[#166534]">Free (₹0)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#475569]">Platform fee</span>
                        <span className="font-semibold text-[#166534]">₹0</span>
                      </div>
                      <div className="flex justify-between px-3 py-2.5 rounded-md bg-[#EFF6FF] font-bold text-base text-[#0F172A] mt-2">
                        <span>Amount due today</span>
                        <span className="text-[#1D4ED8]">₹0</span>
                      </div>
                    </div>
                    <p className="text-xs text-[#475569]">
                      Property visits are free. Rent and applicable deposits are paid directly to the property owner when you decide to move in.
                    </p>
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitVisit}
                    className="w-full min-h-[48px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'Sending visit request...' : 'Send visit request'}
                  </button>
                </div>
              </section>
            )}
          </div>

          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            {renderPropertySummary(step === 1)}
          </aside>
        </div>
      </main>

      <PgRoomGalleryModal
        open={galleryOpen}
        images={galleryImages}
        title={galleryTitle}
        onClose={() => setGalleryOpen(false)}
      />
    </div>
  );
}
