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
  Languages,
  Sparkles,
  User,
  Wallet,
  Info,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Sun,
  Sunrise,
  Sunset,
  Leaf,
  Home,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import {
  ReligiousBookingHeader,
  ReligiousLotusDivider,
  ReligiousStepIndicator,
  DiyaIllustration,
  LotusIcon,
  resolveReligiousImage,
  fetchCustomerSavedAddresses,
} from '@/components/religious-booking/ReligiousBookingTheme';

const DEFAULT_LANGUAGES = ['Telugu', 'Hindi', 'Tamil', 'Kannada', 'Sanskrit', 'English'];
const TRADITION_OPTIONS = ['No preference', 'Smartha', 'Vaishnava', 'Shaiva', 'Other'];
const MUHURTHAM_OPTIONS = [
  { id: 'selected', label: 'I have already selected a muhurtham' },
  { id: 'need_guidance', label: 'I need guidance from the pandit' },
  { id: 'flexible', label: 'I am flexible with the timing' },
];
const VENUE_TYPES = [
  'At my home',
  'Apartment / Gated community',
  'New house',
  'Office / Commercial premises',
  'Function hall',
  'Temple / Approved venue',
];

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
    const fullLabel = d.toLocaleDateString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    out.push({ iso, dayShort, dayNum: dd, monthShort, fullLabel });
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

function formatMinsToTime(totalMins) {
  const mins = ((totalMins % 1440) + 1440) % 1440;
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const ap = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${ap}`;
}

function formatDuration(mins) {
  const m = Number(mins || 60);
  if (m >= 60) {
    const hrs = Math.floor(m / 60);
    const rem = m % 60;
    return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} ${hrs === 1 ? 'hour' : 'hours'}`;
  }
  return `${m} min`;
}

function maskPhone(phone) {
  const d = String(phone || '').replace(/\D/g, '');
  if (d.length < 4) return d;
  return `+91 •••••• ${d.slice(-4)}`;
}

export default function ReligiousBookingFlowClient({
  slug,
  initialData,
  initialServicesParam,
  initialDateParam,
  initialTimeParam,
}) {
  const provider = initialData?.provider || initialData || {};
  const rateCards = useMemo(
    () => (Array.isArray(initialData?.services) ? initialData.services : Array.isArray(initialData?.rateCards) ? initialData.rateCards : []),
    [initialData]
  );

  const selectedServices = useMemo(() => {
    const ids = initialServicesParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    let matched = [];
    if (ids.length > 0) {
      matched = rateCards.filter((r) => ids.includes(String(r._id || r.id)));
    }
    if (matched.length === 0 && rateCards.length > 0) {
      matched = [rateCards[0]];
    }
    return matched.map((r) => ({
      serviceId: String(r._id || r.id || ''),
      name: r.title || r.serviceName || r.name || 'Pooja Ceremony',
      price: Number(r.price || 0),
      durationMinutes: Number(r.durationMinutes || 60),
      samagriIncluded: Boolean(r.samagriIncluded),
    }));
  }, [rateCards, initialServicesParam]);

  const panditName = provider.businessName || provider.business_name || provider.name || 'Veda Pandit';
  const cityName = provider.cityName || provider.city || 'Hyderabad';
  const areaName = provider.area || provider.locality || '';
  const bannerImg = resolveReligiousImage(provider.coverImage || provider.logo);
  const availableLanguages = useMemo(() => {
    const raw = Array.isArray(provider.languages) && provider.languages.length > 0
      ? provider.languages
      : DEFAULT_LANGUAGES;
    return raw;
  }, [provider.languages]);

  const configuredSamagriPrice = provider.samagriPrice != null && Number.isFinite(Number(provider.samagriPrice)) ? Number(provider.samagriPrice) : 0;
  const allIncludedSamagri = selectedServices.length > 0 && selectedServices.every((s) => s.samagriIncluded);

  const todayIso = useMemo(() => getIstDateStrings(0, 1)[0].iso, []);
  const [dateOffset, setDateOffset] = useState(0);
  const visibleDays = useMemo(() => getIstDateStrings(dateOffset, 4), [dateOffset]);

  const [step, setStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(() =>
    initialDateParam && initialDateParam >= todayIso ? initialDateParam : todayIso
  );
  const [selectedTime, setSelectedTime] = useState(initialTimeParam || '');
  const [availability, setAvailability] = useState(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Step 2 details
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [venueType, setVenueType] = useState('At my home');
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('custom');
  const [venueAddress, setVenueAddress] = useState('');
  const [venueLocality, setVenueLocality] = useState(areaName || '');
  const [venuePincode, setVenuePincode] = useState('');
  const [venueLandmark, setVenueLandmark] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState(availableLanguages[0] || 'Telugu');
  const [traditionPreference, setTraditionPreference] = useState('No preference');
  const [muhurthamPreference, setMuhurthamPreference] = useState('selected');
  const [samagriOption, setSamagriOption] = useState(allIncludedSamagri ? 'included' : 'pandit_brings');
  const [notes, setNotes] = useState('');

  // UI & submission state
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [idempotencyKey] = useState(() => `rel_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);

  // Restore session booking if refreshed on Thank You screen
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(`dhub_religious_booking_${slug}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed?.confirmedBooking?._id) {
          setConfirmedBooking(parsed.confirmedBooking);
          if (parsed.customerName) setCustomerName(parsed.customerName);
          if (parsed.customerPhone) setCustomerPhone(parsed.customerPhone);
          setStep(4);
        }
      }
    } catch {}
  }, [slug]);

  // Pre-fill logged-in customer profile & saved addresses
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
    fetchCustomerSavedAddresses().then((addrs) => {
      if (addrs.length > 0) {
        setSavedAddresses(addrs);
        const def = addrs.find((a) => a.defaultAddress) || addrs[0];
        if (def) {
          setSelectedAddressId(String(def._id));
          setVenueAddress([def.flat, def.area, def.cityName].filter(Boolean).join(', '));
          setVenueLocality(def.area || areaName || '');
          setVenuePincode(def.postalCode || '');
        }
      }
    });
  }, []);

  // Load real-time availability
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

  const totalDurationMinutes = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.durationMinutes || 60), 0) || 60,
    [selectedServices]
  );
  const dakshinaTotal = useMemo(
    () => selectedServices.reduce((sum, s) => sum + Number(s.price || 0), 0),
    [selectedServices]
  );
  const samagriCharge =
    samagriOption === 'pandit_brings' && !allIncludedSamagri && dakshinaTotal > 0
      ? configuredSamagriPrice
      : 0;
  const grandTotal = dakshinaTotal + samagriCharge;

  const closingMins = useMemo(() => {
    const closeStr = availability?.closeTime || '7:00 PM';
    return parseTimeToMins(closeStr) ?? 1140;
  }, [availability]);

  const isSlotAllowed = (slot) => {
    if (!slot?.available) return false;
    const startMins = parseTimeToMins(slot.time);
    if (startMins == null) return true;
    return startMins + totalDurationMinutes <= closingMins;
  };

  const earlyMorningSlots = (availability?.morningSlots || []).filter((s) => (parseTimeToMins(s.time) ?? 600) < 540);
  const morningSlots = (availability?.morningSlots || []).filter((s) => (parseTimeToMins(s.time) ?? 600) >= 540);
  const afternoonSlots = availability?.afternoonSlots || [];
  const eveningSlots = availability?.eveningSlots || [];

  const anyAvailableSlot = useMemo(() => {
    const all = [...earlyMorningSlots, ...morningSlots, ...afternoonSlots, ...eveningSlots];
    return all.some((s) => isSlotAllowed(s));
  }, [earlyMorningSlots, morningSlots, afternoonSlots, eveningSlots, totalDurationMinutes, closingMins]);

  const selectedDateLabel = useMemo(() => {
    const d = new Date(`${selectedDate}T00:00:00`);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }, [selectedDate]);

  const estimatedEndTime = useMemo(() => {
    const st = parseTimeToMins(selectedTime);
    if (st == null) return '';
    return formatMinsToTime(st + totalDurationMinutes);
  }, [selectedTime, totalDurationMinutes]);

  const ceremonySummaryLabel = selectedServices.map((s) => s.name).join(' + ') || 'Religious Ceremony';
  const samagriLabel =
    samagriOption === 'included'
      ? 'Included in package'
      : samagriOption === 'pandit_brings'
      ? 'By pandit'
      : 'Customer arranges';

  const handleContinueFromStep1 = () => {
    setErrorMsg('');
    if (!selectedDate) {
      setErrorMsg('Please select a ceremony date.');
      return;
    }
    if (!selectedTime) {
      setErrorMsg('Please select an available time slot (or switch to tomorrow if today is full).');
      return;
    }
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueFromStep2 = (e) => {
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
    if (!venueAddress.trim() || venueAddress.trim().length < 5) {
      setErrorMsg('Please enter the ceremony venue address.');
      return;
    }
    if (venuePincode && !/^\d{6}$/.test(venuePincode.trim())) {
      setErrorMsg('Please enter a valid 6-digit PIN code.');
      return;
    }
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitBooking = async () => {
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
      const fullAddress = [venueAddress.trim(), venueLocality.trim(), cityName, venuePincode.trim(), venueLandmark.trim()]
        .filter(Boolean)
        .join(', ');

      const payload = {
        providerId: provider._id || provider.id,
        verticalKey: 'religious_services',
        requestType: 'appointment',
        customerName: customerName.trim(),
        customerPhone: digits,
        customerEmail: customerEmail.trim(),
        customerAddress: fullAddress,
        locality: venueLocality.trim() || areaName || cityName,
        selectedServices: selectedServices.map((s) => ({
          serviceId: s.serviceId,
          name: s.name,
          price: s.price,
          quantity: 1,
          durationMinutes: s.durationMinutes,
        })),
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        serviceMode: venueType === 'Temple / Approved venue' ? 'At Venue' : 'At Customer Venue',
        samagriOption,
        verticalDetails: {
          ceremonyType: ceremonySummaryLabel,
          preferredLanguage,
          traditionPreference: traditionPreference !== 'No preference' ? traditionPreference : '',
          muhurthamPreference,
          samagriOption,
          samagriLabel,
          samagriCharge,
          venueType,
          venueAddress: fullAddress,
          venuePincode: venuePincode.trim(),
          venueLandmark: venueLandmark.trim(),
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
        throw new Error(json?.message || 'Unable to submit pooja request. Please check your details.');
      }

      if (json.guestToken) {
        try {
          localStorage.setItem('dhub_guest_token', json.guestToken);
          localStorage.setItem('dhub_last_religious_phone', digits);
        } catch {}
      }
      setConfirmedBooking(json.data);
      sessionStorage.setItem(
        `dhub_religious_booking_${slug}`,
        JSON.stringify({
          confirmedBooking: json.data,
          customerName: customerName.trim(),
          customerPhone: digits,
        })
      );
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderBookingSummary = (compact = false) => (
    <div className="bg-white rounded-lg border border-[#E8DDC9] shadow-sm overflow-hidden">
      {!compact && step !== 1 && (
        <div className="h-40 w-full overflow-hidden border-b border-[#E8DDC9]">
          <img src={bannerImg} alt={panditName} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-[#451A0A]">Booking Summary</h2>
          {step === 1 && (
            <Link href={`/b/${encodeURIComponent(slug)}`} className="text-xs font-semibold text-[#943407] hover:underline">
              Edit pooja
            </Link>
          )}
        </div>

        <div className="space-y-2.5 text-sm text-[#241A15]">
          <div className="flex items-start gap-2.5">
            <User className="w-4 h-4 text-[#943407] mt-0.5 shrink-0" />
            <span>
              <strong className="font-semibold">{panditName}</strong> · {cityName}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <LotusIcon className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{ceremonySummaryLabel}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Languages className="w-4 h-4 text-[#943407] mt-0.5 shrink-0" />
            <span>{preferredLanguage}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Home className="w-4 h-4 text-[#943407] mt-0.5 shrink-0" />
            <span>{venueType}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-[#943407] mt-0.5 shrink-0" />
            <span>
              {selectedDateLabel} {selectedTime ? `· ${selectedTime}` : ''}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-[#943407] mt-0.5 shrink-0" />
            <span>
              {formatDuration(totalDurationMinutes)}
              {estimatedEndTime ? ` (ends ~${estimatedEndTime})` : ''}
            </span>
          </div>
        </div>

        <div className="border-t border-[#E8DDC9] pt-3.5 space-y-2 text-sm">
          <div className="flex items-center justify-between text-[#57534E]">
            <span>Pandit dakshina</span>
            <span className="font-semibold text-[#241A15]">
              {dakshinaTotal > 0 ? `₹${dakshinaTotal.toLocaleString('en-IN')}` : 'Quote on request'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#57534E]">
            <span>Samagri ({samagriLabel})</span>
            <span className="font-semibold text-[#241A15]">
              {samagriCharge > 0 ? `₹${samagriCharge.toLocaleString('en-IN')}` : '₹0'}
            </span>
          </div>
          <div className="flex items-center justify-between text-[#57534E]">
            <span>Platform fee</span>
            <span className="font-semibold text-[#166534]">₹0</span>
          </div>
          <div className="flex items-center justify-between px-3 py-2.5 rounded-md bg-[#FFF0D5] text-[#451A0A] font-bold text-base mt-2">
            <span>Total</span>
            <span>{grandTotal > 0 ? `₹${grandTotal.toLocaleString('en-IN')}` : 'Quote on request'}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#57534E] pt-1">
          <Wallet className="w-4 h-4 text-[#943407] shrink-0" />
          <span>Pay directly to pandit.</span>
        </div>
      </div>
    </div>
  );

  // Screen 04 — Thank you & Request Submitted
  if (step === 4 && confirmedBooking) {
    const firstName = (customerName || confirmedBooking.customerName || 'Devotee').trim().split(' ')[0];
    const refNo = confirmedBooking.referenceNo || 'DH-PUJ';
    const bPhone = confirmedBooking.customerPhone || customerPhone;

    return (
      <div className="min-h-screen bg-[#FFFBF3] text-[#241A15] flex flex-col">
        <ReligiousBookingHeader cityName={cityName} />
        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-5 sm:py-6">
          <ReligiousLotusDivider label="Religious Services" />

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
            <div className="lg:col-span-7 bg-white rounded-lg border border-[#E8DDC9] p-5 sm:p-6 shadow-sm relative overflow-hidden">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-lg overflow-hidden border border-[#E8DDC9] shrink-0 shadow-sm">
                  <img src={bannerImg} alt="Pooja kalash and brass diya" className="w-full h-full object-cover" />
                </div>
                <div className="text-center sm:text-left space-y-3">
                  <div className="inline-flex sm:flex justify-center sm:justify-start">
                    <DiyaIllustration className="w-12 h-10" />
                  </div>
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#451A0A] leading-tight">
                    Thank you, {firstName}!
                    <span className="block text-2xl sm:text-3xl mt-1">Request sent.</span>
                  </h1>
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FEF3C7] text-[#92400E] border border-[#D4A13B]/40 text-sm font-semibold">
                    <Clock className="w-4 h-4" />
                    Awaiting pandit confirmation.
                  </div>
                  <p className="text-sm text-[#57534E]">We&apos;ll notify you when the pandit responds.</p>
                </div>
              </div>

              <div className="mt-7 p-4 rounded-md bg-[#FFF8EB] border border-[#E8DDC9] flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm text-[#57534E]">
                  Booking reference:{' '}
                  <span className="font-bold text-[#451A0A] text-base tracking-wide">{refNo}</span>
                </div>
                <button
                  type="button"
                  aria-label="Copy booking reference"
                  onClick={() => {
                    navigator.clipboard?.writeText(refNo);
                    setCopiedRef(true);
                    setTimeout(() => setCopiedRef(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E8DDC9] text-xs font-semibold text-[#943407] hover:bg-[#FFF0D5]"
                >
                  {copiedRef ? <Check className="w-3.5 h-3.5 text-[#166534]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedRef ? 'Copied' : 'Copy'}
                </button>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  href={`/account/religious-services/track/${encodeURIComponent(confirmedBooking._id)}?phone=${encodeURIComponent(bPhone)}`}
                  className="min-h-[46px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base flex items-center justify-center transition-colors"
                >
                  Track request
                </Link>
                <Link
                  href={`/account/religious-services?phone=${encodeURIComponent(bPhone)}`}
                  className="min-h-[46px] rounded-md bg-white border border-[#B7791F] text-[#451A0A] hover:bg-[#FFF0D5] font-semibold text-base flex items-center justify-center transition-colors"
                >
                  My requests
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">{renderBookingSummary(true)}</div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFBF3] text-[#241A15] flex flex-col overflow-x-hidden">
      <ReligiousBookingHeader cityName={cityName} />

      <main className="flex-1 max-w-[1240px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 pb-24 lg:pb-12">
        <div className="flex items-center justify-between gap-4 mb-3">
          <Link
            href={`/b/${encodeURIComponent(slug)}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#943407] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to {panditName}
          </Link>
          <span className="text-xs font-medium text-[#57534E] hidden sm:inline">Religious Services</span>
        </div>

        <ReligiousLotusDivider label="Religious Services" centered />

        <div className="text-center mt-3 mb-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#451A0A]">
            {step === 1
              ? 'Book Religious Service'
              : step === 2
              ? 'Book Pooja & Pandit Services'
              : 'Review your request.'}
          </h1>
          {step === 1 && (
            <p className="text-sm sm:text-base text-[#57534E] mt-1.5">
              Poojas and rituals at your doorstep in {cityName}.
            </p>
          )}
        </div>

        {step === 1 && (
          <div className="mb-6 rounded-lg overflow-hidden border border-[#E8DDC9] shadow-sm h-40 sm:h-52 relative">
            <img src={bannerImg} alt="Traditional brass diya and kalash" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#241A15]/40 via-transparent to-transparent" />
          </div>
        )}

        <ReligiousStepIndicator currentStep={step} />

        {/* Mobile collapsible booking summary */}
        <div className="lg:hidden mt-4 mb-5">
          <button
            type="button"
            onClick={() => setMobileSummaryOpen((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-md bg-white border border-[#E8DDC9] text-sm font-semibold text-[#451A0A]"
          >
            <span>
              {ceremonySummaryLabel} · {grandTotal > 0 ? `₹${grandTotal.toLocaleString('en-IN')}` : 'Quote'}
            </span>
            {mobileSummaryOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {mobileSummaryOpen && <div className="mt-3">{renderBookingSummary(true)}</div>}
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* SCREEN 01: SCHEDULE */}
            {step === 1 && (
              <section className="bg-white rounded-lg border border-[#E8DDC9] p-4 sm:p-5 shadow-sm space-y-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#451A0A]">Choose a time.</h2>
                  <p className="text-sm text-[#57534E] mt-1">Select your preferred date and ceremony time.</p>
                </div>

                {/* Date Selection */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#241A15]">Select date</span>
                    <div className="flex items-center gap-2">
                      <input
                        id="religious-date-picker"
                        type="date"
                        min={todayIso}
                        value={selectedDate}
                        onChange={(e) => {
                          if (e.target.value) setSelectedDate(e.target.value);
                        }}
                        aria-label="Choose ceremony date"
                        className="rounded-lg border border-[#E8DDC9] px-2.5 py-1.5 text-xs font-medium text-[#241A15] bg-[#FFFBF3]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <button
                      type="button"
                      aria-label="Previous dates"
                      disabled={dateOffset === 0}
                      onClick={() => setDateOffset((d) => Math.max(0, d - 1))}
                      className="w-8 sm:w-10 h-16 rounded-md border border-[#E8DDC9] flex items-center justify-center text-[#451A0A] disabled:opacity-40 hover:bg-[#FFF0D5] shrink-0"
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
                                ? 'bg-[#893410] border-[#893410] text-white shadow-sm'
                                : 'bg-white border-[#E8DDC9] text-[#241A15] hover:bg-[#FFF8EB]'
                            }`}
                          >
                            <div className={`text-[11px] font-medium ${active ? 'text-[#FFF0D5]' : 'text-[#57534E]'}`}>
                              {d.dayShort}
                            </div>
                            <div className="text-lg font-bold leading-tight">{d.dayNum}</div>
                            <div className={`text-[11px] ${active ? 'text-[#FFF0D5]' : 'text-[#57534E]'}`}>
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
                      className="w-10 h-16 rounded-md border border-[#E8DDC9] flex items-center justify-center text-[#451A0A] hover:bg-[#FFF0D5]"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Time Selection */}
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#241A15]">Select time</span>
                    <span className="text-xs text-[#57534E]">
                      Hours: {availability?.operatingHours || provider.operatingHours || '9:00 AM – 7:00 PM'} ·{' '}
                      {formatDuration(totalDurationMinutes)}
                    </span>
                  </div>

                  {loadingSlots ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <div key={n} className="h-11 rounded-md bg-[#F5F5F4] animate-pulse" />
                      ))}
                    </div>
                  ) : !anyAvailableSlot ? (
                    <div className="p-4 rounded-md bg-[#FFF8EB] border border-[#E8DDC9] flex flex-wrap items-center justify-between gap-3">
                      <span className="text-sm text-[#451A0A]">
                        No eligible slots left for this ceremony duration on {selectedDateLabel}.
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedDate(getIstDateStrings(1, 1)[0].iso)}
                        className="px-3.5 py-2 rounded-lg bg-[#893410] text-white text-xs font-semibold hover:bg-[#702508]"
                      >
                        Try Tomorrow
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {[
                        { label: 'Early Morning', icon: Sunrise, list: earlyMorningSlots },
                        { label: 'Morning', icon: Sun, list: morningSlots },
                        { label: 'Afternoon', icon: Sun, list: afternoonSlots },
                        { label: 'Evening', icon: Sunset, list: eveningSlots },
                      ]
                        .filter((g) => g.list.length > 0)
                        .map((group) => {
                          const Icon = group.icon;
                          return (
                            <div key={group.label} className="space-y-2">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#57534E]">
                                <Icon className="w-3.5 h-3.5 text-[#B7791F]" />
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
                                          ? 'bg-[#893410] border-[#893410] text-white shadow-sm'
                                          : allowed
                                          ? 'bg-white border-[#E8DDC9] text-[#241A15] hover:bg-[#FFF0D5]'
                                          : 'bg-[#F5F5F4] border-[#E8DDC9]/60 text-[#A8A29E] cursor-not-allowed'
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

                  <p className="text-xs text-[#57534E] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#B7791F] shrink-0" />
                    Preferred time subject to pandit confirmation.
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
                  onClick={handleContinueFromStep1}
                  className="w-full min-h-[48px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                >
                  Continue <ArrowRight className="w-4 h-4" />
                </button>
              </section>
            )}

            {/* SCREEN 02: DETAILS */}
            {step === 2 && (
              <form
                onSubmit={handleContinueFromStep2}
                className="bg-white rounded-lg border border-[#E8DDC9] p-4 sm:p-5 shadow-sm space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-[#451A0A]">Your details</h2>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-xs font-semibold text-[#943407] hover:underline"
                  >
                    Change date/time
                  </button>
                </div>

                {/* Customer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="religious-full-name" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                      Full name *
                    </label>
                    <input
                      id="religious-full-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Ananya Rao"
                      className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3.5 text-base text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                    />
                  </div>
                  <div>
                    <label htmlFor="religious-mobile" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                      Mobile number *
                    </label>
                    <input
                      id="religious-mobile"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3.5 text-base text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="religious-email" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                    Email address <span className="font-normal text-[#57534E]">(optional)</span>
                  </label>
                  <input
                    id="religious-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3.5 text-base text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                  />
                </div>

                {/* Venue Selection */}
                <div className="space-y-3 pt-2 border-t border-[#E8DDC9]">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="religious-venue-type" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                        Ceremony venue type
                      </label>
                      <select
                        id="religious-venue-type"
                        value={venueType}
                        onChange={(e) => setVenueType(e.target.value)}
                        className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3 text-base text-[#241A15] bg-white"
                      >
                        {VENUE_TYPES.map((vt) => (
                          <option key={vt} value={vt}>
                            {vt}
                          </option>
                        ))}
                      </select>
                    </div>
                    {savedAddresses.length > 0 && (
                      <div>
                        <label htmlFor="religious-saved-address" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                          Saved address
                        </label>
                        <select
                          id="religious-saved-address"
                          value={selectedAddressId}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSelectedAddressId(val);
                            const found = savedAddresses.find((a) => String(a._id) === val);
                            if (found) {
                              setVenueAddress([found.flat, found.area, found.cityName].filter(Boolean).join(', '));
                              setVenueLocality(found.area || '');
                              setVenuePincode(found.postalCode || '');
                            }
                          }}
                          className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3 text-base text-[#241A15] bg-white"
                        >
                          {savedAddresses.map((a) => (
                            <option key={a._id} value={String(a._id)}>
                              {a.type || 'Saved'}: {[a.flat, a.area].filter(Boolean).join(', ')}
                            </option>
                          ))}
                          <option value="custom">Enter a different ceremony venue</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="religious-venue-address" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                      Venue address *
                    </label>
                    <textarea
                      id="religious-venue-address"
                      rows={2}
                      required
                      value={venueAddress}
                      onChange={(e) => setVenueAddress(e.target.value)}
                      placeholder="H.No / Flat, Building, Street, Locality"
                      className="w-full rounded-md border border-[#E8DDC9] px-3.5 py-2.5 text-base text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label htmlFor="religious-locality" className="block text-xs font-semibold text-[#57534E] mb-1">
                        Locality
                      </label>
                      <input
                        id="religious-locality"
                        type="text"
                        value={venueLocality}
                        onChange={(e) => setVenueLocality(e.target.value)}
                        placeholder="e.g. Madhapur"
                        className="w-full min-h-[42px] rounded-md border border-[#E8DDC9] px-3 text-sm text-[#241A15]"
                      />
                    </div>
                    <div>
                      <label htmlFor="religious-pincode" className="block text-xs font-semibold text-[#57534E] mb-1">
                        PIN code
                      </label>
                      <input
                        id="religious-pincode"
                        type="text"
                        maxLength={6}
                        value={venuePincode}
                        onChange={(e) => setVenuePincode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="500081"
                        className="w-full min-h-[42px] rounded-md border border-[#E8DDC9] px-3 text-sm text-[#241A15]"
                      />
                    </div>
                    <div>
                      <label htmlFor="religious-landmark" className="block text-xs font-semibold text-[#57534E] mb-1">
                        Landmark (optional)
                      </label>
                      <input
                        id="religious-landmark"
                        type="text"
                        value={venueLandmark}
                        onChange={(e) => setVenueLandmark(e.target.value)}
                        placeholder="Near temple / park"
                        className="w-full min-h-[42px] rounded-md border border-[#E8DDC9] px-3 text-sm text-[#241A15]"
                      />
                    </div>
                  </div>
                </div>

                {/* Language, Tradition, Muhurtham */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#E8DDC9]">
                  <div>
                    <label htmlFor="religious-language" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                      Language *
                    </label>
                    <select
                      id="religious-language"
                      value={preferredLanguage}
                      onChange={(e) => setPreferredLanguage(e.target.value)}
                      className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3 text-base text-[#241A15] bg-white"
                    >
                      {availableLanguages.map((lang) => (
                        <option key={lang} value={lang}>
                          {lang}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="religious-tradition" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                      Tradition <span className="font-normal text-[#57534E]">(optional)</span>
                    </label>
                    <select
                      id="religious-tradition"
                      value={traditionPreference}
                      onChange={(e) => setTraditionPreference(e.target.value)}
                      className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3 text-base text-[#241A15] bg-white"
                    >
                      {TRADITION_OPTIONS.map((tr) => (
                        <option key={tr} value={tr}>
                          {tr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Muhurtham Preference */}
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-[#241A15]">Muhurtham preference</label>
                  <div className="grid grid-cols-1 gap-2">
                    {MUHURTHAM_OPTIONS.map((opt) => (
                      <label
                        key={opt.id}
                        className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md border cursor-pointer transition-colors ${
                          muhurthamPreference === opt.id
                            ? 'bg-[#FFF0D5] border-[#943407] text-[#451A0A]'
                            : 'bg-white border-[#E8DDC9] text-[#241A15]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="muhurtham-pref"
                          checked={muhurthamPreference === opt.id}
                          onChange={() => setMuhurthamPreference(opt.id)}
                          className="accent-[#943407] w-4 h-4"
                        />
                        <span className="text-sm font-medium">{opt.label}</span>
                      </label>
                    ))}
                  </div>
                  <p className="text-xs text-[#57534E]">
                    Your preferred ceremony time will be confirmed by the pandit.
                  </p>
                </div>

                {/* Samagri Radio Cards */}
                <div className="space-y-2 pt-2 border-t border-[#E8DDC9]">
                  <label className="block text-sm font-semibold text-[#241A15]">
                    Samagri (pooja materials)
                  </label>
                  {allIncludedSamagri ? (
                    <div className="p-3.5 rounded-md bg-[#FFF0D5] border border-[#943407] text-sm font-semibold text-[#451A0A]">
                      Included in package (₹0 additional)
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`flex items-center gap-3 p-3.5 rounded-md border cursor-pointer transition-colors ${
                          samagriOption === 'pandit_brings'
                            ? 'bg-[#FFF0D5] border-[#943407] text-[#451A0A]'
                            : 'bg-white border-[#E8DDC9] text-[#241A15]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="samagri-opt"
                          checked={samagriOption === 'pandit_brings'}
                          onChange={() => setSamagriOption('pandit_brings')}
                          className="accent-[#943407] w-4 h-4"
                        />
                        <div>
                          <div className="text-sm font-semibold">
                            {configuredSamagriPrice > 0
                              ? `Pandit brings kit (₹${configuredSamagriPrice.toLocaleString('en-IN')})`
                              : 'Pandit brings kit (Confirm with pandit)'}
                          </div>
                          <div className="text-xs text-[#57534E]">Supplied by pandit</div>
                        </div>
                      </label>
                      <label
                        className={`flex items-center gap-3 p-3.5 rounded-md border cursor-pointer transition-colors ${
                          samagriOption === 'customer_arranges'
                            ? 'bg-[#FFF0D5] border-[#943407] text-[#451A0A]'
                            : 'bg-white border-[#E8DDC9] text-[#241A15]'
                        }`}
                      >
                        <input
                          type="radio"
                          name="samagri-opt"
                          checked={samagriOption === 'customer_arranges'}
                          onChange={() => setSamagriOption('customer_arranges')}
                          className="accent-[#943407] w-4 h-4"
                        />
                        <div>
                          <div className="text-sm font-semibold">I will arrange (₹0)</div>
                          <div className="text-xs text-[#57534E]">No additional kit charge</div>
                        </div>
                      </label>
                    </div>
                  )}
                </div>

                {/* Optional Notes */}
                <div>
                  <label htmlFor="religious-notes" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                    Optional notes
                  </label>
                  <textarea
                    id="religious-notes"
                    rows={3}
                    maxLength={400}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share any ceremony requirements, preferred timings or special instructions for the pandit."
                    className="w-full rounded-md border border-[#E8DDC9] px-3.5 py-2.5 text-sm text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                  />
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base flex items-center justify-center gap-2 transition-colors"
                >
                  Continue to review <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* SCREEN 03: REVIEW */}
            {step === 3 && (
              <section className="bg-white rounded-lg border border-[#E8DDC9] p-4 sm:p-5 shadow-sm space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-2xl font-bold text-[#451A0A]">Request details</h2>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#943407] hover:underline"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </button>
                </div>

                <div className="divide-y divide-[#E8DDC9]">
                  <div className="py-3 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <LotusIcon className="w-5 h-5 mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#57534E]">Ceremony</div>
                        <div className="text-sm font-semibold text-[#241A15]">{ceremonySummaryLabel}</div>
                      </div>
                    </div>
                  </div>

                  <div className="py-3 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-[#943407] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#57534E]">Date and time</div>
                        <div className="text-sm font-semibold text-[#241A15]">
                          {selectedDateLabel} · {selectedTime}
                        </div>
                        <div className="text-xs text-[#57534E]">{formatDuration(totalDurationMinutes)}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(1)} className="text-xs font-semibold text-[#943407] hover:underline">
                      Edit
                    </button>
                  </div>

                  <div className="py-3 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-[#943407] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#57534E]">Venue ({venueType})</div>
                        <div className="text-sm font-semibold text-[#241A15]">
                          {[venueAddress, venueLocality, venuePincode].filter(Boolean).join(', ')}
                        </div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#943407] hover:underline">
                      Edit
                    </button>
                  </div>

                  <div className="py-3 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Languages className="w-5 h-5 text-[#943407] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#57534E]">Language & Tradition</div>
                        <div className="text-sm font-semibold text-[#241A15]">
                          {preferredLanguage}
                          {traditionPreference !== 'No preference' ? ` · ${traditionPreference}` : ''}
                        </div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#943407] hover:underline">
                      Edit
                    </button>
                  </div>

                  <div className="py-3 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <Leaf className="w-5 h-5 text-[#943407] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#57534E]">Samagri</div>
                        <div className="text-sm font-semibold text-[#241A15]">{samagriLabel}</div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#943407] hover:underline">
                      Edit
                    </button>
                  </div>

                  <div className="py-3 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <User className="w-5 h-5 text-[#943407] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-xs font-medium text-[#57534E]">Contact</div>
                        <div className="text-sm font-semibold text-[#241A15]">
                          {customerName} · {maskPhone(customerPhone)}
                        </div>
                      </div>
                    </div>
                    <button type="button" onClick={() => setStep(2)} className="text-xs font-semibold text-[#943407] hover:underline">
                      Edit
                    </button>
                  </div>
                </div>

                <div className="p-3.5 rounded-md bg-[#FFF8EB] border border-[#E8DDC9] flex items-center gap-2.5 text-sm text-[#451A0A]">
                  <Info className="w-4 h-4 text-[#B7791F] shrink-0" />
                  <span>Pandit confirmation required. Payment will be made directly to the pandit.</span>
                </div>

                {errorMsg && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-sm font-semibold text-[#166534]">₹0 platform fee · Pay ₹0 online</span>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitBooking}
                    className="w-full sm:w-auto min-w-[220px] min-h-[48px] px-6 rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base transition-colors disabled:opacity-60"
                  >
                    {submitting ? 'Sending request...' : 'Send request'}
                  </button>
                </div>
              </section>
            )}
          </div>

          <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24">
            {renderBookingSummary(false)}
          </aside>
        </div>
      </main>
    </div>
  );
}
