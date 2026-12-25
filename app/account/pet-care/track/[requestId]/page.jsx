'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  MapPin,
  Navigation,
  PawPrint,
  Phone,
  Star,
  Store,
} from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  PetBookingHeader,
  PetStatusBadge,
  formatPetDateChip,
  formatPetDuration,
} from '@/components/pet-booking/PetBookingTheme';
import PetCancelModal from '@/components/pet-booking/PetCancelModal';

function formatTimestamp(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });
}

function PetTrackContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const requestId = params?.requestId;

  const [phone, setPhone] = useState(() => String(searchParams?.get('phone') || '').replace(/\D/g, '').slice(-10));
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelOpen, setCancelOpen] = useState(false);

  useEffect(() => {
    if (phone) return;
    let p = '';
    try { p = localStorage.getItem('dhub_last_pet_phone') || ''; } catch {}
    if (p) setPhone(String(p).replace(/\D/g, '').slice(-10));
  }, [phone]);

  const loadBooking = useCallback(async () => {
    if (!requestId) return;
    try {
      const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || localStorage.getItem('authToken') || '') : '';
      const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
      const headers = getProRequestHeaders();
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}${qs}`, { headers });
      const json = await res.json();
      if (json?.success && json?.data) {
        setBooking(json.data);
        setError('');
      } else {
        setError(json?.message || 'Unable to load appointment.');
      }
    } catch {
      setError('Network error while loading appointment.');
    } finally {
      setLoading(false);
    }
  }, [requestId, phone]);

  useEffect(() => {
    loadBooking();
    const onFocus = () => loadBooking();
    window.addEventListener('focus', onFocus);
    const timer = setInterval(loadBooking, 20000);
    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(timer);
    };
  }, [loadBooking]);

  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  const myReqHref = `/account/pet-care${phoneQs}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFAF3]">
        <PetBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-[1160px] mx-auto px-4 py-12 text-center text-sm text-[#475569]">Loading appointment status...</div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-[#FFFAF3]">
        <PetBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#0F172A]">Appointment not found</h1>
          <p className="text-sm text-[#475569]">{error}</p>
          <Link href={myReqHref} className="inline-block px-5 py-3 rounded-md bg-[#C2410C] text-white text-sm font-bold">
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const st = String(booking.status || '').toLowerCase();
  const isConfirmed = ['accepted', 'confirmed', 'reschedule_requested'].includes(st);
  const isCompleted = st === 'completed';
  const isTerminalFail = ['declined', 'cancelled'].includes(st);
  const canModify = !['completed', 'declined', 'cancelled'].includes(st);
  const dInfo = formatPetDateChip(booking.appointmentDate);
  const img = resolveProMediaUrl(booking.businessImage || '');
  const bPet = booking.verticalDetails || {};
  const hist = Array.isArray(booking.statusHistory) ? booking.statusHistory : [];
  const sentEvt = hist.find((h) => ['awaiting_confirmation', 'requested'].includes(String(h.status).toLowerCase())) || hist[0];
  const confEvt = hist.find((h) => ['accepted', 'confirmed'].includes(String(h.status).toLowerCase()));
  const compEvt = hist.find((h) => String(h.status).toLowerCase() === 'completed');

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.businessAddress || booking.businessName || '')}`;

  return (
    <div className="min-h-screen bg-[#FFFAF3] text-[#1E293B]">
      <PetBookingHeader myRequestsHref={myReqHref} customerInitial={(booking.customerName || 'A').charAt(0).toUpperCase()} />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        <Link href={myReqHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C] hover:underline">
          <ArrowLeft className="w-4 h-4" /> My requests
        </Link>

        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl sm:text-4xl font-bold text-[#0F172A]">Track appointment</h1>
          <PetStatusBadge status={booking.status} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Photo & Timeline */}
          <div className="lg:col-span-6 space-y-5">
            {img && <img src={img} alt={booking.businessName} className="w-full h-56 object-cover rounded-lg border border-[#E7DED5]" />}

            <div className="bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm">
              <ol className="space-y-5">
                <li className="flex items-start gap-4">
                  <span className="w-7 h-7 rounded-full bg-[#166534] text-white flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">Request sent</p>
                    <p className="text-xs text-[#475569]">{formatTimestamp(sentEvt?.timestamp || booking.createdAt)}</p>
                  </div>
                </li>

                <li className="flex items-start gap-4">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                      isConfirmed || isCompleted
                        ? 'bg-[#166534] text-white'
                        : isTerminalFail
                        ? 'bg-[#FEF2F2] border-2 border-[#B91C1C] text-[#B91C1C]'
                        : 'bg-[#FFF1E5] border-2 border-[#C2410C] text-[#C2410C]'
                    }`}
                  >
                    {(isConfirmed || isCompleted) ? <Check className="w-4 h-4" /> : <Clock className="w-3.5 h-3.5" />}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A]">
                      {isTerminalFail ? (st === 'declined' ? 'Salon declined' : 'Appointment cancelled') : 'Salon confirmed'}
                    </p>
                    <p className="text-xs text-[#475569]">
                      {confEvt ? formatTimestamp(confEvt.timestamp) : isTerminalFail ? formatTimestamp(booking.updatedAt) : 'Pending salon response'}
                    </p>
                  </div>
                </li>

                {!isTerminalFail && (
                  <li className={`flex items-start gap-4 ${isConfirmed ? 'rounded-md bg-[#FFF1E5] p-3 -mx-3' : ''}`}>
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${isCompleted ? 'bg-[#166534] text-white' : 'bg-[#C2410C] text-white'}`}>
                      {isCompleted ? <Check className="w-4 h-4" /> : <Calendar className="w-3.5 h-3.5" />}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">Upcoming</p>
                      <p className="text-xs text-[#475569]">{dInfo.full} at {booking.appointmentTime}</p>
                    </div>
                  </li>
                )}

                {!isTerminalFail && (
                  <li className="flex items-start gap-4">
                    <span className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${isCompleted ? 'bg-[#166534] text-white' : 'border border-[#CBD5E1] bg-white'}`}>
                      {isCompleted && <Check className="w-4 h-4" />}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#0F172A]">Completed</p>
                      <p className="text-xs text-[#475569]">
                        {compEvt ? formatTimestamp(compEvt.timestamp) : 'Service will be marked as completed after your visit.'}
                      </p>
                    </div>
                  </li>
                )}
              </ol>
            </div>
          </div>

          {/* Right Booking Summary */}
          <div className="lg:col-span-6 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-[#0F172A]">Booking summary</h2>
              <span className="px-3 py-1 rounded-lg bg-[#FFF1E5] text-xs font-bold text-[#0F172A]">Ref: {booking.referenceNo}</span>
            </div>

            <div>
              <p className="text-base font-bold text-[#0F172A] flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> {booking.businessName}</p>
              <p className="text-xs text-[#475569] pl-6">{[booking.locality, booking.cityName].filter(Boolean).join(', ')}</p>
            </div>

            {bPet.petName && (
              <div className="border-t border-[#E7DED5] pt-3 flex items-center gap-2 text-sm">
                <PawPrint className="w-4 h-4 text-[#C2410C]" />
                <span className="font-bold text-[#0F172A]">{[bPet.petName, bPet.petBreed, bPet.petSize].filter(Boolean).join(' · ')}</span>
              </div>
            )}

            <div className="border-t border-[#E7DED5] pt-3 space-y-2.5">
              {(booking.selectedServices || []).map((sv, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#0F172A]">{sv.name}</p>
                    <p className="text-xs text-[#475569]">{sv.durationMinutes || 45} min</p>
                  </div>
                  <span className="font-bold text-[#0F172A]">₹{Number(sv.price || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="rounded-md bg-[#FFF1E5] px-4 py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-sm text-[#0F172A] block">Total</span>
                <span className="text-xs text-[#475569]">{formatPetDuration(booking.totalDurationMinutes)}</span>
              </div>
              <span className="font-bold text-lg text-[#0F172A]">₹{Number(booking.estimatedTotal || 0).toLocaleString('en-IN')}</span>
            </div>

            <div className="space-y-1 text-xs text-[#1E293B]">
              <p className="flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> Pay at salon</p>
              <p className="flex items-center gap-2 font-semibold"><Calendar className="w-4 h-4 text-[#C2410C]" /> {dInfo.full} at {booking.appointmentTime}</p>
              {booking.notes && <p className="text-[#475569] pt-1">Notes: {booking.notes}</p>}
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {booking.businessPhone && (
                <a href={`tel:${booking.businessPhone}`} className="py-2.5 px-3 rounded-md border border-[#E7DED5] hover:border-[#C2410C] text-xs font-bold text-[#0F172A] inline-flex items-center justify-center gap-1.5 min-h-[44px]">
                  <Phone className="w-4 h-4 text-[#C2410C]" /> Call salon
                </a>
              )}
              <a href={directionsUrl} target="_blank" rel="noreferrer" className="py-2.5 px-3 rounded-md border border-[#E7DED5] hover:border-[#C2410C] text-xs font-bold text-[#0F172A] inline-flex items-center justify-center gap-1.5 min-h-[44px]">
                <Navigation className="w-4 h-4 text-[#C2410C]" /> Directions
              </a>
            </div>

            {canModify && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <Link
                  href={`/account/pet-care/reschedule/${encodeURIComponent(booking._id)}${phoneQs}`}
                  className="py-3 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-xs flex items-center justify-center min-h-[44px]"
                >
                  Reschedule
                </Link>
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="py-3 rounded-md border border-[#E7DED5] hover:border-[#B91C1C] text-[#B91C1C] font-bold text-xs min-h-[44px]"
                >
                  Cancel appointment
                </button>
              </div>
            )}

            {isCompleted && !booking.reviewSubmitted && (
              <Link
                href={`/account/pet-care/review/${encodeURIComponent(booking._id)}${phoneQs}`}
                className="w-full py-3.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm flex items-center justify-center gap-2 min-h-[48px]"
              >
                <Star className="w-4 h-4" /> Rate your visit
              </Link>
            )}
          </div>
        </div>
      </main>

      <PetCancelModal
        open={cancelOpen}
        booking={booking}
        phone={phone}
        onClose={() => setCancelOpen(false)}
        onCancelled={() => loadBooking()}
      />
    </div>
  );
}

export default function PetTrackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFAF3]" />}>
      <PetTrackContent />
    </Suspense>
  );
}
