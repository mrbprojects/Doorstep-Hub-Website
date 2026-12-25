'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, AlertCircle, Scissors } from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  SalonBookingHeader,
  formatDateChip,
  formatDurationLabel,
  getNextDays,
  parseSlotMinutes,
} from '@/components/salon-booking/SalonBookingTheme';

function RescheduleContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestId = params?.requestId;

  const [phone, setPhone] = useState(() => String(searchParams?.get('phone') || '').replace(/\D/g, '').slice(-10));
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [newTime, setNewTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let p = searchParams?.get('phone') || '';
    if (!p) {
      try { p = localStorage.getItem('dhub_last_salon_phone') || ''; } catch {}
    }
    setPhone(String(p).replace(/\D/g, '').slice(-10));
  }, [searchParams]);

  useEffect(() => {
    if (!requestId) return;
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}${qs}`, { headers: getProRequestHeaders() })
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && j?.data) {
          setBooking(j.data);
          const baseDate = j.data.appointmentDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
          setNewDate(baseDate);
        } else {
          setError(j?.message || 'Appointment not found');
        }
      })
      .catch(() => setError('Failed to load appointment'))
      .finally(() => setLoading(false));
  }, [requestId, phone]);

  useEffect(() => {
    if (!booking?.businessSlug || !newDate) return;
    fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(booking.businessSlug)}/availability?date=${encodeURIComponent(newDate)}`)
      .then((r) => r.json())
      .then((j) => {
        const raw = Array.isArray(j?.data?.slots)
          ? j.data.slots
          : [
              ...(Array.isArray(j?.data?.morningSlots) ? j.data.morningSlots : []),
              ...(Array.isArray(j?.data?.afternoonSlots) ? j.data.afternoonSlots : []),
              ...(Array.isArray(j?.data?.eveningSlots) ? j.data.eveningSlots : []),
            ];
        const dur = Number(booking.totalDurationMinutes || 45);
        const hrsLabel = j?.data?.operatingHours || '9:00 AM – 8:00 PM';
        const closingMatch = String(hrsLabel).match(/[–-]\s*(\d{1,2}(?::\d{2})?\s*(?:AM|PM))/i);
        const closingMins = closingMatch ? parseSlotMinutes(closingMatch[1]) : 1200;
        const filtered = raw.map((s) => {
          const sm = parseSlotMinutes(s.time);
          const fits = closingMins == null || sm == null || sm + dur <= closingMins;
          return { ...s, isAvailable: Boolean(s.available) && fits };
        });
        setSlots(filtered);
        const firstAvail = filtered.find((s) => s.isAvailable);
        setNewTime(firstAvail ? firstAvail.time : '');
      })
      .catch(() => setSlots([]));
  }, [booking, newDate]);

  const stripDays = useMemo(() => getNextDays(booking?.appointmentDate || newDate, 4), [booking, newDate]);
  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  const trackHref = `/account/salons/track/${encodeURIComponent(requestId || '')}${phoneQs}`;

  const handleSubmitReschedule = async () => {
    if (!newDate || !newTime || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const cleanPhone = phone || booking?.customerPhone || '';
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}/reschedule`, {
        method: 'PATCH',
        headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          appointmentDate: newDate,
          appointmentTime: newTime,
          phone: cleanPhone,
        }),
      });
      const json = await res.json();
      if (json?.success) {
        router.push(trackHref);
      } else {
        setError(json?.message || 'Unable to reschedule appointment.');
      }
    } catch {
      setError('Network error while requesting reschedule.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7FA]">
        <SalonBookingHeader />
        <div className="max-w-[1160px] mx-auto px-4 py-12 text-center text-sm text-[#52525B]">Loading reschedule options...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#FFF7FA]">
        <SalonBookingHeader />
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold font-serif text-[#490F29]">Appointment not found</h1>
          <p className="text-sm text-[#52525B]">{error}</p>
          <Link href={`/account/salons${phoneQs}`} className="inline-block px-5 py-3 rounded-md bg-[#8F003B] text-white text-sm font-bold">
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const currDate = formatDateChip(booking.appointmentDate);
  const propDate = formatDateChip(newDate);
  const img = resolveProMediaUrl(booking.businessImage || '');

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#17121A]">
      <SalonBookingHeader myRequestsHref={`/account/salons${phoneQs}`} />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        <Link href={trackHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8F003B] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to appointment
        </Link>

        <div>
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">Reschedule appointment</h1>
          <p className="text-sm font-semibold text-[#52525B] mt-1">{booking.referenceNo}</p>
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Selection */}
          <div className="lg:col-span-6 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="rounded-md bg-[#FDECF2] px-4 py-3 flex items-center gap-3">
              <Calendar className="w-5 h-5 text-[#8F003B] shrink-0" />
              <div>
                <span className="text-xs text-[#52525B] block">Current slot</span>
                <span className="text-sm font-bold text-[#17121A]">{currDate.full} at {booking.appointmentTime}</span>
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold font-serif text-[#490F29] mb-3">Choose a new time</h2>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {stripDays.map((d) => {
                  const active = d.iso === newDate;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setNewDate(d.iso)}
                      className={`py-2.5 px-2 rounded-md border text-center transition ${
                        active ? 'bg-[#8F003B] border-[#8F003B] text-white' : 'bg-white border-[#EADCE2] text-[#17121A]'
                      }`}
                    >
                      <span className="block text-[11px] opacity-85">{d.day}</span>
                      <span className="block text-base font-bold">{d.dateNum}</span>
                      <span className="block text-[11px] opacity-85">{d.month}</span>
                    </button>
                  );
                })}
              </div>
              <input
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={newDate}
                onChange={(e) => e.target.value && setNewDate(e.target.value)}
                aria-label="Choose new appointment date"
                className="w-full rounded-md border border-[#EADCE2] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-[#52525B] mb-2">Available slots on {propDate.full}</p>
              <div className="grid grid-cols-3 gap-2">
                {slots.slice(0, 9).map((s) => {
                  const active = newTime === s.time && s.isAvailable;
                  return (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.isAvailable}
                      onClick={() => setNewTime(s.time)}
                      className={`py-2.5 px-2 rounded-md border text-xs font-semibold min-h-[42px] ${
                        active
                          ? 'bg-[#8F003B] border-[#8F003B] text-white'
                          : s.isAvailable
                          ? 'bg-white border-[#EADCE2] text-[#17121A]'
                          : 'bg-[#F1F5F9] text-[#94A3B8] line-through cursor-not-allowed'
                      }`}
                    >
                      {s.time}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-md bg-[#FDECF2] px-3.5 py-2.5 text-xs font-medium text-[#490F29]">
              The salon needs to confirm the new time. Your current slot remains protected until confirmed.
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={submitting || !newTime}
                onClick={handleSubmitReschedule}
                className="flex-1 py-3 rounded-md bg-[#8F003B] hover:bg-[#71002F] disabled:opacity-60 text-white font-bold text-sm min-h-[46px]"
              >
                {submitting ? 'Sending request...' : 'Request new time'}
              </button>
              <Link
                href={trackHref}
                className="py-3 px-4 rounded-md border border-[#EADCE2] text-sm font-bold text-[#17121A] text-center min-h-[46px] flex items-center justify-center"
              >
                Keep current time
              </Link>
            </div>
          </div>

          {/* Right Comparison Summary */}
          <div className="lg:col-span-6 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              {img ? (
                <img src={img} alt={booking.businessName} className="w-24 h-16 rounded-md object-cover" />
              ) : (
                <div className="w-24 h-16 rounded-md bg-[#FDECF2] flex items-center justify-center">
                  <Scissors className="w-6 h-6 text-[#8F003B]" />
                </div>
              )}
              <div>
                <h2 className="text-lg font-bold text-[#17121A]">{booking.businessName}</h2>
                <p className="text-xs text-[#52525B]">{[booking.locality, booking.cityName].filter(Boolean).join(', ')}</p>
              </div>
            </div>

            <div className="border-t border-[#EADCE2] pt-3 grid grid-cols-11 gap-2 items-center">
              <div className="col-span-5">
                <span className="text-xs text-[#52525B] block">Current time</span>
                <span className="text-sm font-bold text-[#17121A]">{currDate.full} at {booking.appointmentTime}</span>
              </div>
              <div className="col-span-1 flex justify-center">
                <ArrowRight className="w-4 h-4 text-[#8F003B]" />
              </div>
              <div className="col-span-5 rounded-md bg-[#FDECF2] p-2.5">
                <span className="text-xs text-[#8F003B] font-semibold block">Proposed time</span>
                <span className="text-sm font-bold text-[#490F29]">{propDate.full}{newTime ? ` at ${newTime}` : ''}</span>
              </div>
            </div>

            <div className="border-t border-[#EADCE2] pt-3 space-y-2">
              <span className="text-xs font-bold text-[#52525B] block">Services (unchanged)</span>
              {(booking.selectedServices || []).map((sv, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-[#17121A]">{sv.name}</span>
                  <span className="font-semibold">₹{Number(sv.price || 0).toLocaleString('en-IN')} ({sv.durationMinutes || 45} min)</span>
                </div>
              ))}
            </div>

            <div className="rounded-md bg-[#FDECF2] px-4 py-3 flex justify-between items-center">
              <span className="font-bold text-sm text-[#490F29]">Total</span>
              <span className="font-bold text-sm text-[#8F003B]">
                ₹{Number(booking.estimatedTotal || 0).toLocaleString('en-IN')} · {formatDurationLabel(booking.totalDurationMinutes)}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function ReschedulePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF7FA]" />}>
      <RescheduleContent />
    </Suspense>
  );
}
