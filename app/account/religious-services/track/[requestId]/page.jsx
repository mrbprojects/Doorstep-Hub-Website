'use client';

import { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Phone,
  Languages,
  Home,
  User,
  CheckCircle2,
  Circle,
  XCircle,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  ReligiousBookingHeader,
  ReligiousLotusDivider,
  ReligiousStatusBadge,
  LotusIcon,
  resolveReligiousImage,
} from '@/components/religious-booking/ReligiousBookingTheme';
import ReligiousCancelModal from '@/components/religious-booking/ReligiousCancelModal';

function formatTs(ts) {
  if (!ts) return '';
  try {
    return new Date(ts).toLocaleString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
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

function TrackPoojaContent({ requestId }) {
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelOpen, setCancelOpen] = useState(false);

  const loadBooking = async () => {
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
          : '';
      const qs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
      const res = await fetch(
        `${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}${qs}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      const json = await res.json().catch(() => ({}));
      if (json?.success && json?.data) {
        setBooking(json.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooking();
  }, [requestId, phone]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFBF3]">
        <ReligiousBookingHeader />
        <div className="max-w-[1200px] mx-auto px-4 py-12">
          <div className="h-64 rounded-lg bg-white border border-[#E8DDC9] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#FFFBF3]">
        <ReligiousBookingHeader />
        <div className="max-w-[680px] mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="font-serif text-3xl font-bold text-[#451A0A]">Pooja request not found</h1>
          <Link
            href="/account/religious-services"
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-[#893410] text-white font-semibold"
          >
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const s = String(booking.status || '').toLowerCase();
  const ceremony =
    (booking.selectedServices || []).map((x) => x.name).filter(Boolean).join(', ') || 'Religious Ceremony';
  const history = Array.isArray(booking.statusHistory) ? booking.statusHistory : [];
  const confirmedEntry = history.find((h) => ['confirmed', 'accepted'].includes(String(h.status).toLowerCase()));
  const completedEntry = history.find((h) => String(h.status).toLowerCase() === 'completed');
  const declinedEntry = history.find((h) => ['declined', 'rejected'].includes(String(h.status).toLowerCase()));
  const cancelledEntry = history.find((h) => String(h.status).toLowerCase() === 'cancelled');

  const canReschedule = ['awaiting_confirmation', 'confirmed', 'accepted'].includes(s);
  const canCancel = ['awaiting_confirmation', 'confirmed', 'accepted', 'reschedule_requested'].includes(s);
  const canRate = s === 'completed' && !booking.reviewSubmitted;

  const dakshina = Number(booking.dakshinaAmount ?? (booking.estimatedTotal - (booking.samagriAmount || 0)) ?? 0);
  const samagriAmt = Number(booking.samagriAmount || 0);
  const total = Number(booking.estimatedTotal || 0);

  return (
    <div className="min-h-screen bg-[#FFFBF3] text-[#241A15] flex flex-col">
      <ReligiousBookingHeader cityName={booking.cityName} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/account/religious-services?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#943407] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My requests
        </Link>

        <ReligiousLotusDivider label="Religious Services" />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#451A0A]">Track Your Pooja</h1>
            <p className="text-sm text-[#57534E] mt-1">
              Stay updated on your booking and manage your request.
            </p>
          </div>
          <ReligiousStatusBadge status={booking.status} />
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Photo + Timeline + Actions */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-lg overflow-hidden border border-[#E8DDC9] shadow-sm h-52 sm:h-64">
              <img
                src={resolveReligiousImage(booking.businessImage)}
                alt={booking.businessName || 'Religious ceremony'}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white rounded-lg border border-[#E8DDC9] p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold text-[#451A0A]">Track Pooja</h2>
                <ReligiousStatusBadge status={booking.status} />
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#166534] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#241A15]">Request sent</div>
                    <div className="text-xs text-[#57534E]">{formatTs(booking.createdAt)}</div>
                  </div>
                </div>

                {declinedEntry ? (
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-[#B91C1C] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#B91C1C]">Pandit declined</div>
                      <div className="text-xs text-[#57534E]">
                        {declinedEntry.note || formatTs(declinedEntry.at)}
                      </div>
                    </div>
                  </div>
                ) : cancelledEntry ? (
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-[#57534E] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#57534E]">Cancelled</div>
                      <div className="text-xs text-[#57534E]">
                        {cancelledEntry.note || formatTs(cancelledEntry.at)}
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      {confirmedEntry || s === 'confirmed' || s === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#166534] mt-0.5 shrink-0" />
                      ) : (
                        <Clock className="w-5 h-5 text-[#92400E] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-[#241A15]">
                          {confirmedEntry || s === 'confirmed' || s === 'completed'
                            ? 'Pandit confirmed'
                            : 'Awaiting pandit confirmation'}
                        </div>
                        <div className="text-xs text-[#57534E]">
                          {confirmedEntry ? formatTs(confirmedEntry.at) : 'Pandit will confirm shortly'}
                        </div>
                      </div>
                    </div>

                    {s === 'reschedule_requested' && (
                      <div className="flex items-start gap-3">
                        <RefreshCw className="w-5 h-5 text-[#92400E] mt-0.5 shrink-0" />
                        <div>
                          <div className="text-sm font-semibold text-[#92400E]">Reschedule requested</div>
                          <div className="text-xs text-[#57534E]">
                            Proposed: {booking.proposedDate} · {booking.proposedTime} (awaiting pandit confirmation)
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      {s === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#166534] mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#943407] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-[#241A15]">Upcoming ceremony</div>
                        <div className="text-xs text-[#57534E]">
                          {booking.appointmentDate} · {booking.appointmentTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      {s === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#166534] mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#E8DDC9] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-[#241A15]">Completed</div>
                        <div className="text-xs text-[#57534E]">
                          {completedEntry ? formatTs(completedEntry.at) : 'Pending ceremony completion'}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                {booking.businessPhone && (
                  <a
                    href={`tel:${booking.businessPhone}`}
                    className="min-h-[44px] rounded-md bg-[#893410] hover:bg-[#702508] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-4 h-4" /> Call pandit
                  </a>
                )}
                {canReschedule && (
                  <Link
                    href={`/account/religious-services/reschedule/${encodeURIComponent(booking._id)}?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
                    className="min-h-[44px] rounded-md bg-[#893410] hover:bg-[#702508] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Calendar className="w-4 h-4" /> Reschedule
                  </Link>
                )}
                {canCancel && (
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="min-h-[44px] rounded-md bg-white border border-[#B7791F] text-[#B91C1C] hover:bg-[#FEF2F2] text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    Cancel request
                  </button>
                )}
                {canRate && (
                  <Link
                    href={`/account/religious-services/review/${encodeURIComponent(booking._id)}?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
                    className="min-h-[44px] rounded-md bg-[#893410] hover:bg-[#702508] text-white text-sm font-semibold flex items-center justify-center gap-1.5 sm:col-span-3"
                  >
                    <Sparkles className="w-4 h-4" /> Rate your pooja
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right: Booking Summary */}
          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#E8DDC9] p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-xl font-bold text-[#451A0A]">Booking Summary</h2>

            <div className="space-y-2.5 text-sm text-[#241A15]">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-[#943407] mt-0.5" />
                <span>
                  {booking.businessName || 'Pandit'} · {booking.cityName || 'Hyderabad'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <LotusIcon className="w-4 h-4 mt-0.5" />
                <span>{ceremony}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Languages className="w-4 h-4 text-[#943407] mt-0.5" />
                <span>{booking.verticalDetails?.preferredLanguage || 'Telugu'}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Home className="w-4 h-4 text-[#943407] mt-0.5" />
                <span>{booking.verticalDetails?.venueType || 'At home'}</span>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#943407] mt-0.5" />
                <span>
                  {booking.appointmentDate} · {booking.appointmentTime}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#943407] mt-0.5" />
                <span>{formatDuration(booking.totalDurationMinutes)}</span>
              </div>
            </div>

            <div className="border-t border-[#E8DDC9] pt-3.5 space-y-2 text-sm">
              <div className="flex justify-between text-[#57534E]">
                <span>Dakshina</span>
                <span className="font-semibold text-[#241A15]">₹{dakshina.toLocaleString('en-IN')}</span>
              </div>
              {samagriAmt > 0 && (
                <div className="flex justify-between text-[#57534E]">
                  <span>Samagri by pandit</span>
                  <span className="font-semibold text-[#241A15]">₹{samagriAmt.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between px-3 py-2.5 rounded-md bg-[#FFF0D5] text-[#451A0A] font-bold text-base">
                <span>Total</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-xs text-[#57534E]">Pay directly to pandit.</div>
            </div>

            <div className="pt-2 border-t border-[#E8DDC9] text-xs text-[#57534E]">
              Reference: <strong className="text-[#241A15]">{booking.referenceNo}</strong>
            </div>
          </aside>
        </div>
      </main>

      <ReligiousCancelModal
        open={cancelOpen}
        booking={booking}
        phone={phone || booking.customerPhone}
        onClose={() => setCancelOpen(false)}
        onCancelled={(updated) => {
          if (updated) setBooking(updated);
          else loadBooking();
        }}
      />
    </div>
  );
}

export default function TrackPoojaPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBF3]" />}>
      <TrackPoojaContent requestId={requestId} />
    </Suspense>
  );
}
