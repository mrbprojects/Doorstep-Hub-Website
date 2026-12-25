'use client';

import { useState, useEffect, use, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Languages,
  Home,
  User,
  Info,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  ReligiousBookingHeader,
  ReligiousLotusDivider,
  LotusIcon,
  resolveReligiousImage,
} from '@/components/religious-booking/ReligiousBookingTheme';

function ReschedulePoojaContent({ requestId }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [slots, setSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  useEffect(() => {
    setNewDate(minDate);
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
        : '';
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}${qs}`, {
      headers: getProRequestHeaders(),
    })
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && j?.data) setBooking(j.data);
      })
      .finally(() => setLoading(false));
  }, [requestId, phone, minDate]);

  useEffect(() => {
    if (!booking?.businessSlug || !newDate) return;
    fetch(
      `${PRO_API_BASE}/public/b/${encodeURIComponent(booking.businessSlug)}/availability?date=${encodeURIComponent(newDate)}`
    )
      .then((r) => r.json())
      .then((j) => {
        const d = j?.data;
        if (!d) return;
        const all = [...(d.morningSlots || []), ...(d.afternoonSlots || []), ...(d.eveningSlots || [])].filter(
          (s) => s.available
        );
        setSlots(all);
        if (all.length > 0 && !all.some((s) => s.time === newTime)) {
          setNewTime(all[0].time);
        }
      })
      .catch(() => setSlots([]));
  }, [booking?.businessSlug, newDate]);

  const handleSubmit = async () => {
    if (!newDate || !newTime || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
          : '';
      const res = await fetch(
        `${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}/reschedule`,
        {
          method: 'PATCH',
          headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            appointmentDate: newDate,
            appointmentTime: newTime,
            phone: phone || booking?.customerPhone || '',
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to submit reschedule request.');
      }
      setDone(true);
    } catch (err) {
      setError(err.message || 'Reschedule request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFBF3]">
        <ReligiousBookingHeader />
        <div className="max-w-[1100px] mx-auto px-4 py-12">
          <div className="h-64 rounded-lg bg-white border border-[#E8DDC9] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#FFFBF3]">
        <ReligiousBookingHeader />
        <div className="max-w-[600px] mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold text-[#451A0A]">Booking not found</h1>
          <Link href="/account/religious-services" className="text-[#943407] font-semibold hover:underline">
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const ceremony =
    (booking.selectedServices || []).map((x) => x.name).filter(Boolean).join(', ') || 'Religious Ceremony';
  const dakshina = Number(booking.dakshinaAmount ?? (booking.estimatedTotal - (booking.samagriAmount || 0)) ?? 0);
  const samagriAmt = Number(booking.samagriAmount || 0);
  const total = Number(booking.estimatedTotal || 0);

  return (
    <div className="min-h-screen bg-[#FFFBF3] text-[#241A15] flex flex-col">
      <ReligiousBookingHeader cityName={booking.cityName} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/account/religious-services/track/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#943407] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Track Pooja
        </Link>

        <ReligiousLotusDivider label="Religious Services" />

        <div className="mt-4">
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#451A0A]">Reschedule pooja</h1>
          <p className="text-sm text-[#57534E] mt-1">
            Reference: <strong className="text-[#241A15]">{booking.referenceNo}</strong> · Current time:{' '}
            {booking.appointmentDate} at {booking.appointmentTime}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#E8DDC9] p-4 sm:p-5 shadow-sm space-y-5">
            {done ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#451A0A]">Reschedule request sent</h2>
                <p className="text-sm text-[#57534E]">
                  Proposed: <strong>{newDate} at {newTime}</strong>. Your original time remains reserved until the pandit confirms.
                </p>
                <Link
                  href={`/account/religious-services/track/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
                  className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-md bg-[#893410] text-white font-semibold"
                >
                  Back to Track Pooja
                </Link>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-xl font-bold text-[#451A0A]">Select a new date and time</h2>

                <div>
                  <label htmlFor="religious-reschedule-date" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                    New date
                  </label>
                  <input
                    id="religious-reschedule-date"
                    type="date"
                    min={minDate}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    aria-label="Choose new ceremony date"
                    className="w-full min-h-[44px] rounded-md border border-[#E8DDC9] px-3.5 text-base text-[#241A15]"
                  />
                </div>

                <div>
                  <div className="text-sm font-semibold text-[#241A15] mb-2">New time</div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setNewTime(slot.time)}
                        className={`min-h-[44px] rounded-md text-sm font-semibold border transition-colors ${
                          newTime === slot.time
                            ? 'bg-[#893410] border-[#893410] text-white'
                            : 'bg-white border-[#E8DDC9] text-[#241A15] hover:bg-[#FFF0D5]'
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-md bg-[#FFF8EB] border border-[#E8DDC9] space-y-1">
                  <div className="font-serif font-bold text-[#451A0A] text-base">
                    Proposed: {newDate} at {newTime || 'Select time'}
                  </div>
                  <div className="text-xs text-[#57534E] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#B7791F]" />
                    Your new ceremony time will be confirmed by the pandit.
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    disabled={submitting || !newTime}
                    onClick={handleSubmit}
                    className="min-h-[46px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base disabled:opacity-60"
                  >
                    {submitting ? 'Sending request...' : 'Request new time'}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="min-h-[46px] rounded-md bg-white border border-[#B7791F] text-[#451A0A] hover:bg-[#FFF0D5] font-semibold text-base"
                  >
                    Keep current time
                  </button>
                </div>
              </>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#E8DDC9] overflow-hidden shadow-sm">
            <img
              src={resolveReligiousImage(booking.businessImage)}
              alt={booking.businessName || 'Pooja'}
              className="w-full h-44 object-cover border-b border-[#E8DDC9]"
            />
            <div className="p-6 space-y-3 text-sm">
              <h2 className="font-serif text-xl font-bold text-[#451A0A]">Booking summary</h2>
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#943407]" />
                <span>{booking.businessName} · {booking.cityName}</span>
              </div>
              <div className="flex items-center gap-2">
                <LotusIcon className="w-4 h-4" />
                <span>{ceremony}</span>
              </div>
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-[#943407]" />
                <span>{booking.verticalDetails?.preferredLanguage || 'Telugu'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-[#943407]" />
                <span>{booking.verticalDetails?.venueType || 'At home'}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#943407]" />
                <span>{booking.appointmentDate} · {booking.appointmentTime}</span>
              </div>
              <div className="border-t border-[#E8DDC9] pt-3 space-y-1.5">
                <div className="flex justify-between text-[#57534E]">
                  <span>Dakshina</span>
                  <span>₹{dakshina.toLocaleString('en-IN')}</span>
                </div>
                {samagriAmt > 0 && (
                  <div className="flex justify-between text-[#57534E]">
                    <span>Samagri by pandit</span>
                    <span>₹{samagriAmt.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between px-3 py-2 rounded-lg bg-[#FFF0D5] font-bold text-[#451A0A]">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
                <div className="text-xs text-[#57534E] italic">Pay directly to pandit.</div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function ReschedulePoojaPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBF3]" />}>
      <ReschedulePoojaContent requestId={requestId} />
    </Suspense>
  );
}
