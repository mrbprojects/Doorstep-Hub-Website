'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Check, CheckCircle2, MapPin, Star, Scissors, AlertCircle } from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  SalonBookingHeader,
  formatDateChip,
  formatDurationLabel,
} from '@/components/salon-booking/SalonBookingTheme';

const FEEDBACK_CHIPS = [
  'Friendly staff',
  'Great service',
  'Cleanliness',
  'Professional stylist',
  'Value for money',
  'Comfortable experience',
  'Long waiting time',
  'Service quality',
  'Other',
];

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

function ReviewContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const requestId = params?.requestId;

  const [phone, setPhone] = useState(() => String(searchParams?.get('phone') || '').replace(/\D/g, '').slice(-10));
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0); // Never preselected!
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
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
          if (j.data.reviewSubmitted) setSubmitted(true);
        } else {
          setError(j?.message || 'Appointment not found.');
        }
      })
      .catch(() => setError('Failed to load appointment details.'))
      .finally(() => setLoading(false));
  }, [requestId, phone]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  const myReqHref = `/account/salons${phoneQs}`;

  const handleSubmitReview = async () => {
    if (!booking || rating < 1 || submitting) {
      if (rating < 1) setError('Please select a star rating from 1 to 5.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(booking.businessSlug)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking._id,
          reviewerName: booking.customerName || 'Customer',
          phone: phone || booking.customerPhone,
          rating,
          tags: selectedTags,
          comment: comment.trim(),
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setSubmitted(true);
      } else {
        setError(json?.message || 'Unable to submit review.');
      }
    } catch {
      setError('Network error while submitting review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF7FA]">
        <SalonBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-[1160px] mx-auto px-4 py-12 text-center text-sm text-[#52525B]">Loading visit details...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#FFF7FA]">
        <SalonBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold font-serif text-[#490F29]">Visit not found</h1>
          <p className="text-sm text-[#52525B]">{error}</p>
          <Link href={myReqHref} className="inline-block px-5 py-3 rounded-md bg-[#8F003B] text-white text-sm font-bold">
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const dInfo = formatDateChip(booking.appointmentDate);
  const img = resolveProMediaUrl(booking.businessImage || '');
  const isCompleted = String(booking.status || '').toLowerCase() === 'completed';

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#17121A]">
      <SalonBookingHeader myRequestsHref={myReqHref} />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Review Form */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold font-serif text-[#490F29]">How was your visit?</h1>
              <p className="text-base text-[#52525B] mt-1">{booking.businessName}</p>
              <div className="flex items-center gap-3 mt-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#166534]">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {booking.statusLabel || booking.status}
                </span>
                <span className="text-[#52525B]">{dInfo.full}</span>
              </div>
            </div>

            {submitted ? (
              <div className="bg-white rounded-lg border border-[#EADCE2] p-6 space-y-4 shadow-sm">
                <CheckCircle2 className="w-10 h-10 text-[#166534]" />
                <h2 className="text-xl font-bold font-serif text-[#490F29]">Thank you for your feedback!</h2>
                <p className="text-sm text-[#52525B]">Your review has been recorded for {booking.businessName}.</p>
                <div className="flex gap-3">
                  <Link href={myReqHref} className="px-5 py-3 rounded-md bg-[#8F003B] text-white text-sm font-bold">
                    Back to My requests
                  </Link>
                  {booking.businessSlug && (
                    <Link href={`/b/${encodeURIComponent(booking.businessSlug)}`} className="px-5 py-3 rounded-md border border-[#EADCE2] text-sm font-bold">
                      View salon
                    </Link>
                  )}
                </div>
              </div>
            ) : !isCompleted ? (
              <div className="bg-white rounded-lg border border-[#EADCE2] p-6 space-y-3 shadow-sm">
                <p className="text-sm font-bold text-[#17121A]">Reviews open after your appointment is completed.</p>
                <Link href={myReqHref} className="inline-block px-4 py-2.5 rounded-md bg-[#8F003B] text-white text-xs font-bold">
                  Back to My requests
                </Link>
              </div>
            ) : (
              <div className="space-y-5">
                {error && (
                  <div role="alert" className="rounded-md border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs text-[#B91C1C] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div>
                  <p className="text-sm font-bold text-[#17121A] mb-2">Your rating</p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''} - ${RATING_LABELS[star]}`}
                        className="p-1.5 rounded-lg hover:bg-[#FDECF2] transition"
                      >
                        <Star
                          className={`w-9 h-9 ${
                            star <= rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#CBD5E1]'
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && <span className="ml-2 text-sm font-bold text-[#490F29]">{RATING_LABELS[rating]}</span>}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#17121A] mb-2">What stood out?</p>
                  <div className="flex flex-wrap gap-2">
                    {FEEDBACK_CHIPS.map((chip) => {
                      const active = selectedTags.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleTag(chip)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border text-xs font-semibold transition ${
                            active
                              ? 'bg-[#8F003B] border-[#8F003B] text-white'
                              : 'bg-white border-[#EADCE2] text-[#17121A] hover:border-[#8F003B]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="salon-review-text" className="block text-sm font-bold text-[#17121A] mb-1.5">
                    Share your experience <span className="font-normal text-[#52525B]">(optional)</span>
                  </label>
                  <textarea
                    id="salon-review-text"
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell other customers about your salon visit..."
                    className="w-full rounded-md border border-[#EADCE2] bg-white px-3.5 py-2.5 text-sm text-[#17121A] focus:outline-none focus:border-[#8F003B]"
                  />
                  <span className="text-[11px] text-[#52525B]">{comment.length}/1000</span>
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitReview}
                    className="flex-1 py-3.5 rounded-md bg-[#8F003B] hover:bg-[#71002F] disabled:opacity-60 text-white font-bold text-sm min-h-[48px]"
                  >
                    {submitting ? 'Submitting...' : 'Submit review'}
                  </button>
                  <Link
                    href={myReqHref}
                    className="px-6 py-3.5 rounded-md bg-white border border-[#EADCE2] text-sm font-bold text-[#17121A] flex items-center justify-center min-h-[48px]"
                  >
                    Skip
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Visit Details */}
          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#EADCE2] p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#17121A]">Visit details</h2>
              <span className="text-xs font-semibold text-[#52525B]">{booking.referenceNo}</span>
            </div>
            {img ? (
              <img src={img} alt={booking.businessName} className="w-full h-40 object-cover rounded-md" />
            ) : (
              <div className="w-full h-36 rounded-md bg-[#FDECF2] flex items-center justify-center">
                <Scissors className="w-8 h-8 text-[#8F003B]" />
              </div>
            )}
            <div className="space-y-1 text-sm">
              <p className="font-bold text-[#17121A]">{booking.businessName}</p>
              <p className="text-xs text-[#52525B] flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#8F003B]" /> {[booking.locality, booking.cityName].filter(Boolean).join(', ')}</p>
              <p className="text-xs text-[#17121A] font-semibold pt-1">{dInfo.full} at {booking.appointmentTime}</p>
              <p className="text-xs text-[#52525B]">Customer: {booking.customerName}</p>
            </div>
            <div className="border-t border-[#EADCE2] pt-3 space-y-2">
              {(booking.selectedServices || []).map((sv, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-[#17121A]">{sv.name}</span>
                  <span className="font-semibold">₹{Number(sv.price || 0).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
            <div className="rounded-md bg-[#FDECF2] px-4 py-3 flex justify-between items-center">
              <span className="font-bold text-sm text-[#490F29]">Total · Pay at salon</span>
              <span className="font-bold text-sm text-[#8F003B]">
                ₹{Number(booking.estimatedTotal || 0).toLocaleString('en-IN')} · {formatDurationLabel(booking.totalDurationMinutes)}
              </span>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function SalonReviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF7FA]" />}>
      <ReviewContent />
    </Suspense>
  );
}
