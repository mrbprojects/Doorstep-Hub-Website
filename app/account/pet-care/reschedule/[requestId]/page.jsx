'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, AlertCircle, Info, PawPrint, Store } from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  PetBookingHeader,
  PetProfileAvatar,
  formatPetDateChip,
  formatPetDuration,
  getPetNextDays,
  parsePetSlotMinutes,
} from '@/components/pet-booking/PetBookingTheme';

function PetRescheduleContent() {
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
    if (phone) return;
    let p = '';
    try { p = localStorage.getItem('dhub_last_pet_phone') || ''; } catch {}
    if (p) setPhone(String(p).replace(/\D/g, '').slice(-10));
  }, [phone]);

  useEffect(() => {
    if (!requestId) return;
    const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
    fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}${qs}`, { headers: getProRequestHeaders() })
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && j?.data) {
          setBooking(j.data);
          setNewDate(j.data.appointmentDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10));
        } else {
          setError(j?.message || 'Appointment not found.');
        }
      })
      .catch(() => setError('Failed to load appointment.'))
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
        const closingMins = closingMatch ? parsePetSlotMinutes(closingMatch[1]) : 1200;
        const filtered = raw.map((s) => {
          const sm = parsePetSlotMinutes(s.time);
          const fits = closingMins == null || sm == null || sm + dur <= closingMins;
          return { ...s, isAvailable: Boolean(s.available) && fits };
        });
        setSlots(filtered);
        const firstAvail = filtered.find((s) => s.isAvailable);
        setNewTime(firstAvail ? firstAvail.time : '');
      })
      .catch(() => setSlots([]));
  }, [booking, newDate]);

  const stripDays = useMemo(() => getPetNextDays(booking?.appointmentDate || newDate, 4), [booking, newDate]);
  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  const trackHref = `/account/pet-care/track/${encodeURIComponent(requestId || '')}${phoneQs}`;

  const handleSubmit = async () => {
    if (!newDate || !newTime || submitting) return;
    setError('');
    setSubmitting(true);
    try {
      const cleanPhone = phone || booking?.customerPhone || '';
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}/reschedule`, {
        method: 'PATCH',
        headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({ appointmentDate: newDate, appointmentTime: newTime, phone: cleanPhone }),
      });
      const json = await res.json();
      if (json?.success) router.push(trackHref);
      else setError(json?.message || 'Unable to reschedule appointment.');
    } catch {
      setError('Network error while requesting reschedule.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFAF3]">
        <PetBookingHeader />
        <div className="max-w-[1160px] mx-auto px-4 py-12 text-center text-sm text-[#475569]">Loading reschedule options...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#FFFAF3]">
        <PetBookingHeader />
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#0F172A]">Appointment not found</h1>
          <p className="text-sm text-[#475569]">{error}</p>
          <Link href={`/account/pet-care${phoneQs}`} className="inline-block px-5 py-3 rounded-md bg-[#C2410C] text-white text-sm font-bold">
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const currDate = formatPetDateChip(booking.appointmentDate);
  const propDate = formatPetDateChip(newDate);
  const img = resolveProMediaUrl(booking.businessImage || '');
  const bPet = booking.verticalDetails || {};

  return (
    <div className="min-h-screen bg-[#FFFAF3] text-[#1E293B]">
      <PetBookingHeader myRequestsHref={`/account/pet-care${phoneQs}`} />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        <Link href={trackHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to appointment
        </Link>

        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">Reschedule appointment</h1>
          <p className="text-sm text-[#475569] mt-1">Change your booking to a new date and time.</p>
        </div>

        {error && (
          <div role="alert" className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C] flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Selection */}
          <div className="lg:col-span-6 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs text-[#475569] block">Current slot</span>
                <span className="text-sm font-bold text-[#0F172A]">{currDate.full} at {booking.appointmentTime}</span>
              </div>
              <div className="text-right">
                <span className="text-xs text-[#475569] block">Reference</span>
                <span className="text-sm font-bold text-[#0F172A]">{booking.referenceNo}</span>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold text-[#0F172A] mb-2 flex items-center gap-1.5"><Calendar className="w-4 h-4 text-[#C2410C]" /> Select new date</p>
              <div className="grid grid-cols-4 gap-2 mb-3">
                {stripDays.map((d) => {
                  const active = d.iso === newDate;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setNewDate(d.iso)}
                      className={`py-2.5 px-2 rounded-md border text-center transition ${
                        active ? 'bg-[#FFF1E5] border-[#C2410C] text-[#9A3412]' : 'bg-white border-[#E7DED5] text-[#0F172A]'
                      }`}
                    >
                      <span className="block text-[11px]">{d.day}</span>
                      <span className="block text-base font-bold">{d.dateNum}</span>
                      <span className="block text-[10px]">{d.month}</span>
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
                className="w-full rounded-md border border-[#E7DED5] px-3 py-2 text-sm"
              />
            </div>

            <div>
              <p className="text-xs font-bold text-[#0F172A] mb-2">Select time</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {slots.slice(0, 8).map((s) => {
                  const active = newTime === s.time && s.isAvailable;
                  return (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.isAvailable}
                      onClick={() => setNewTime(s.time)}
                      className={`py-2.5 px-2 rounded-md border text-xs font-semibold min-h-[42px] ${
                        active
                          ? 'bg-[#C2410C] border-[#C2410C] text-white'
                          : s.isAvailable
                          ? 'bg-white border-[#E7DED5] text-[#0F172A]'
                          : 'bg-[#F1F5F9] text-[#94A3B8] line-through cursor-not-allowed'
                      }`}
                    >
                      {s.time}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-11 gap-2 items-center pt-1">
              <div className="col-span-5 rounded-md border border-[#E7DED5] p-3">
                <span className="text-[11px] text-[#475569] block">Original</span>
                <span className="text-xs font-bold text-[#0F172A]">{currDate.full} at {booking.appointmentTime}</span>
              </div>
              <div className="col-span-1 flex justify-center">
                <ArrowRight className="w-4 h-4 text-[#C2410C]" />
              </div>
              <div className="col-span-5 rounded-md bg-[#FFF1E5] border border-[#FDBA74] p-3">
                <span className="text-[11px] text-[#9A3412] font-bold block">Proposed</span>
                <span className="text-xs font-bold text-[#0F172A]">{propDate.full}{newTime ? ` at ${newTime}` : ''}</span>
              </div>
            </div>

            <div className="rounded-md bg-[#FFF1E5] px-3.5 py-2.5 text-xs text-[#9A3412] flex items-start gap-2">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Salon confirmation required. Your current slot remains protected until confirmed.</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={submitting || !newTime}
                onClick={handleSubmit}
                className="flex-1 py-3 rounded-md bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white font-bold text-sm min-h-[46px]"
              >
                {submitting ? 'Sending request...' : 'Request new time'}
              </button>
              <Link
                href={trackHref}
                className="flex-1 py-3 px-4 rounded-md border border-[#E7DED5] text-sm font-bold text-[#0F172A] text-center min-h-[46px] flex items-center justify-center"
              >
                Keep current time
              </Link>
            </div>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-6 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4">
            {img && <img src={img} alt={booking.businessName} className="w-full h-44 object-cover rounded-md" />}
            <div>
              <h2 className="text-lg font-bold text-[#0F172A] flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> {booking.businessName}</h2>
              <p className="text-xs text-[#475569] pl-6">{[booking.locality, booking.cityName].filter(Boolean).join(', ')}</p>
            </div>
            {bPet.petName && (
              <div className="border-t border-[#E7DED5] pt-3 flex items-center gap-2 text-sm">
                <PawPrint className="w-4 h-4 text-[#C2410C]" />
                <span className="font-bold text-[#0F172A]">{[bPet.petName, bPet.petBreed, bPet.petSize].filter(Boolean).join(' · ')}</span>
              </div>
            )}
            <div className="border-t border-[#E7DED5] pt-3 space-y-2">
              {(booking.selectedServices || []).map((sv, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>{sv.name} ({sv.durationMinutes || 45} min)</span>
                  <span className="font-bold">₹{Number(sv.price || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex justify-between items-center">
              <span className="font-bold text-sm text-[#0F172A]">Total · Pay at salon</span>
              <span className="font-bold text-sm text-[#0F172A]">
                ₹{Number(booking.estimatedTotal || 0).toLocaleString('en-IN')} · {formatPetDuration(booking.totalDurationMinutes)}
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function PetReschedulePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFAF3]" />}>
      <PetRescheduleContent />
    </Suspense>
  );
}
