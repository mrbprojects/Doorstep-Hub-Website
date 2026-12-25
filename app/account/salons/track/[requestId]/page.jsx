'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Check,
  MapPin,
  Navigation,
  Phone,
  Scissors,
  Star,
  User,
  Clock,
} from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  SalonBookingHeader,
  SalonStatusBadge,
  formatDateChip,
  formatDurationLabel,
} from '@/components/salon-booking/SalonBookingTheme';
import SalonCancelModal from '@/components/salon-booking/SalonCancelModal';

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

function TrackContent() {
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
    try { p = localStorage.getItem('dhub_last_salon_phone') || ''; } catch {}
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
        setError(json?.message || 'Unable to load appointment details.');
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
  const myReqHref = `/account/salons${phoneQs}`;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7FA]">
        <SalonBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-[1160px] mx-auto px-4 py-12 text-center text-sm text-[#52525B]">Loading appointment status...</div>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-screen bg-[#FFF7FA]">
        <SalonBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold font-serif text-[#490F29]">Appointment not found</h1>
          <p className="text-sm text-[#52525B]">{error || 'Please check your booking reference or mobile number.'}</p>
          <Link href={myReqHref} className="inline-block px-5 py-3 rounded-md bg-[#8F003B] text-white text-sm font-bold">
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
  const dInfo = formatDateChip(booking.appointmentDate);
  const img = resolveProMediaUrl(booking.businessImage || '');
  const hist = Array.isArray(booking.statusHistory) ? booking.statusHistory : [];
  const sentEvt = hist.find((h) => ['awaiting_confirmation', 'requested'].includes(String(h.status).toLowerCase())) || hist[0];
  const confEvt = hist.find((h) => ['accepted', 'confirmed'].includes(String(h.status).toLowerCase()));
  const compEvt = hist.find((h) => String(h.status).toLowerCase() === 'completed');

  const statusSubtitle =
    st === 'confirmed' || st === 'accepted'
      ? 'Salon accepted.'
      : st === 'completed'
      ? 'Appointment completed.'
      : st === 'declined'
      ? (booking.partnerResponseNote || 'Salon declined this time slot.')
      : st === 'cancelled'
      ? (booking.cancelledReason || 'Appointment was cancelled.')
      : st === 'reschedule_requested'
      ? `Reschedule requested for ${booking.proposedDate} at ${booking.proposedTime}. Original slot protected.`
      : 'Waiting for salon confirmation.';

  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(booking.businessAddress || booking.businessName || '')}`;

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#17121A]">
      <SalonBookingHeader myRequestsHref={myReqHref} customerInitial={(booking.customerName || 'A').charAt(0).toUpperCase()} />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
        <Link href={myReqHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#8F003B] hover:underline">
          <ArrowLeft className="w-4 h-4" /> My requests
        </Link>

        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">Track appointment</h1>
          <p className="text-sm font-semibold text-[#52525B]">{booking.referenceNo}</p>
          <div className="flex items-center gap-3 flex-wrap pt-1">
            <SalonStatusBadge status={booking.status} />
            <span className="text-sm text-[#17121A]">{statusSubtitle}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Timeline */}
          <div className="lg:col-span-5 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm">
            <ol className="space-y-6 relative">
              {/* 1. Request sent */}
              <li className="flex items-start gap-4">
                <span className="w-7 h-7 rounded-full bg-[#8F003B] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#17121A]">Request sent</p>
                  <p className="text-xs text-[#52525B] mt-0.5">{formatTimestamp(sentEvt?.timestamp || booking.createdAt)}</p>
                </div>
              </li>

              {/* 2. Salon confirmed / Terminal */}
              <li className="flex items-start gap-4">
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                    isConfirmed || isCompleted
                      ? 'bg-[#8F003B] text-white'
                      : isTerminalFail
                      ? 'bg-[#FEF2F2] border-2 border-[#B91C1C] text-[#B91C1C]'
                      : 'bg-white border-2 border-[#8F003B]'
                  }`}
                >
                  {(isConfirmed || isCompleted) && <Check className="w-4 h-4" />}
                  {!isConfirmed && !isCompleted && !isTerminalFail && <Clock className="w-3.5 h-3.5 text-[#8F003B]" />}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#17121A]">
                    {isTerminalFail ? (st === 'declined' ? 'Salon declined' : 'Appointment cancelled') : 'Salon confirmed'}
                  </p>
                  <p className="text-xs text-[#52525B] mt-0.5">
                    {confEvt ? formatTimestamp(confEvt.timestamp) : isTerminalFail ? formatTimestamp(booking.updatedAt) : 'Pending salon response'}
                  </p>
                </div>
              </li>

              {/* 3. Appointment upcoming */}
              {!isTerminalFail && (
                <li className="flex items-start gap-4">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isCompleted ? 'bg-[#8F003B] text-white' : isConfirmed ? 'bg-white border-2 border-[#8F003B]' : 'bg-[#EADCE2]'
                    }`}
                  >
                    {isCompleted && <Check className="w-4 h-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#17121A]">Appointment upcoming</p>
                    <p className="text-xs text-[#52525B] mt-0.5">{dInfo.full} at {booking.appointmentTime}</p>
                  </div>
                </li>
              )}

              {/* 4. Completed */}
              {!isTerminalFail && (
                <li className="flex items-start gap-4">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      isCompleted ? 'bg-[#8F003B] text-white' : 'bg-[#EADCE2]'
                    }`}
                  >
                    {isCompleted && <Check className="w-4 h-4" />}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#17121A]">Completed</p>
                    <p className="text-xs text-[#52525B] mt-0.5">
                      {compEvt ? formatTimestamp(compEvt.timestamp) : 'Service will be marked as completed after your visit.'}
                    </p>
                  </div>
                </li>
              )}
            </ol>
          </div>

          {/* Right Summary Card */}
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              {img ? (
                <img src={img} alt={booking.businessName} className="w-28 h-20 rounded-md object-cover shrink-0" />
              ) : (
                <div className="w-28 h-20 rounded-md bg-[#FDECF2] flex items-center justify-center shrink-0">
                  <Scissors className="w-7 h-7 text-[#8F003B]" />
                </div>
              )}
              <div>
                <h2 className="text-xl font-bold text-[#17121A]">{booking.businessName}</h2>
                <p className="text-xs text-[#52525B] flex items-center gap-1 mt-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8F003B]" /> {[booking.locality, booking.cityName].filter(Boolean).join(', ')}
                </p>
              </div>
            </div>

            <div className="border-t border-[#EADCE2] pt-3 flex items-center gap-2 text-sm font-semibold text-[#17121A]">
              <Calendar className="w-4 h-4 text-[#8F003B]" />
              <span>{dInfo.full} at {booking.appointmentTime}</span>
            </div>

            <div className="border-t border-[#EADCE2] pt-3 space-y-2.5">
              {(booking.selectedServices || []).map((sv, idx) => (
                <div key={idx} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-semibold text-[#17121A]">{sv.name}</p>
                    <p className="text-xs text-[#52525B]">{sv.durationMinutes || 45} min</p>
                  </div>
                  <span className="font-bold text-[#17121A]">₹{Number(sv.price || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#EADCE2] pt-3 flex items-center justify-between">
              <div>
                <span className="text-base font-bold text-[#17121A] block">Total</span>
                <span className="text-xs text-[#52525B]">Pay at salon</span>
              </div>
              <span className="text-base font-bold text-[#17121A]">
                ₹{Number(booking.estimatedTotal || 0).toLocaleString('en-IN')} · {formatDurationLabel(booking.totalDurationMinutes)}
              </span>
            </div>

            <div className="border-t border-[#EADCE2] pt-3 flex items-center gap-2 text-sm">
              <User className="w-4 h-4 text-[#52525B]" />
              <span className="text-[#52525B]">Customer</span>
              <span className="font-bold text-[#17121A]">{booking.customerName}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {booking.businessPhone && (
                <a
                  href={`tel:${booking.businessPhone}`}
                  className="py-2.5 px-3 rounded-md border border-[#EADCE2] hover:border-[#8F003B] text-xs font-bold text-[#17121A] inline-flex items-center justify-center gap-1.5 min-h-[44px]"
                >
                  <Phone className="w-4 h-4 text-[#8F003B]" /> Call salon
                </a>
              )}
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 px-3 rounded-md border border-[#EADCE2] hover:border-[#8F003B] text-xs font-bold text-[#17121A] inline-flex items-center justify-center gap-1.5 min-h-[44px]"
              >
                <Navigation className="w-4 h-4 text-[#8F003B]" /> Directions
              </a>
            </div>

            {canModify && (
              <div className="space-y-2 pt-1">
                <Link
                  href={`/account/salons/reschedule/${encodeURIComponent(booking._id)}${phoneQs}`}
                  className="w-full py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white font-bold text-sm flex items-center justify-center min-h-[48px]"
                >
                  Reschedule
                </Link>
                <button
                  type="button"
                  onClick={() => setCancelOpen(true)}
                  className="w-full py-2 text-center text-xs font-bold text-[#8F003B] hover:underline"
                >
                  Cancel appointment
                </button>
              </div>
            )}

            {isCompleted && !booking.reviewSubmitted && (
              <Link
                href={`/account/salons/review/${encodeURIComponent(booking._id)}${phoneQs}`}
                className="w-full py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white font-bold text-sm flex items-center justify-center gap-2 min-h-[48px]"
              >
                <Star className="w-4 h-4" /> Rate your visit
              </Link>
            )}
          </div>
        </div>
      </main>

      <SalonCancelModal
        open={cancelOpen}
        booking={booking}
        phone={phone}
        onClose={() => setCancelOpen(false)}
        onCancelled={() => loadBooking()}
      />
    </div>
  );
}

export default function TrackAppointmentPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF7FA]" />}>
      <TrackContent />
    </Suspense>
  );
}
