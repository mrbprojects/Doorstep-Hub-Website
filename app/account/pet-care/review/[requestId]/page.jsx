'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { Check, CheckCircle2, MapPin, PawPrint, Star, Store, AlertCircle } from 'lucide-react';
import { PRO_API_BASE, resolveProMediaUrl } from '@/lib/proApiBase';
import {
  PetBookingHeader,
  formatPetDateChip,
  formatPetDuration,
} from '@/components/pet-booking/PetBookingTheme';

const PET_FEEDBACK_CHIPS = [
  'Gentle handling',
  'Friendly staff',
  'Cleanliness',
  'Grooming quality',
  'Comfortable environment',
  'Punctuality',
  'Value for money',
  'Long waiting time',
  'Poor communication',
  'Other',
];

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

function PetReviewContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const requestId = params?.requestId;

  const [phone, setPhone] = useState(() => String(searchParams?.get('phone') || '').replace(/\D/g, '').slice(-10));
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0); // Never preselected
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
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
          if (j.data.reviewSubmitted) setSubmitted(true);
        } else {
          setError(j?.message || 'Appointment not found.');
        }
      })
      .catch(() => setError('Failed to load visit details.'))
      .finally(() => setLoading(false));
  }, [requestId, phone]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const phoneQs = phone ? `?phone=${encodeURIComponent(phone)}` : '';
  const myReqHref = `/account/pet-care${phoneQs}`;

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
      if (json?.success) setSubmitted(true);
      else setError(json?.message || 'Unable to submit review.');
    } catch {
      setError('Network error while submitting review.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFFAF3]">
        <PetBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-[1160px] mx-auto px-4 py-12 text-center text-sm text-[#475569]">Loading visit details...</div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-[#FFFAF3]">
        <PetBookingHeader myRequestsHref={myReqHref} />
        <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-2xl font-bold text-[#0F172A]">Visit not found</h1>
          <p className="text-sm text-[#475569]">{error}</p>
          <Link href={myReqHref} className="inline-block px-5 py-3 rounded-md bg-[#C2410C] text-white text-sm font-bold">
            Back to My requests
          </Link>
        </div>
      </div>
    );
  }

  const dInfo = formatPetDateChip(booking.appointmentDate);
  const img = resolveProMediaUrl(booking.businessImage || '');
  const bPet = booking.verticalDetails || {};
  const petNameLabel = bPet.petName ? `${bPet.petName}’s` : 'your pet’s';
  const isCompleted = String(booking.status || '').toLowerCase() === 'completed';

  return (
    <div className="min-h-screen bg-[#FFFAF3] text-[#1E293B]">
      <PetBookingHeader myRequestsHref={myReqHref} />

      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          {/* Left Review Card */}
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#0F172A]">How was {petNameLabel} visit?</h1>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> {booking.statusLabel || booking.status}
              </span>
            </div>

            {img && <img src={img} alt={booking.businessName} className="w-full h-48 object-cover rounded-md" />}

            {submitted ? (
              <div className="rounded-md bg-[#FFF1E5] p-5 space-y-3">
                <CheckCircle2 className="w-9 h-9 text-[#166534]" />
                <h2 className="text-xl font-bold text-[#0F172A]">Thank you for sharing your feedback!</h2>
                <p className="text-sm text-[#475569]">Your review has been recorded for {booking.businessName}.</p>
                <div className="flex gap-3 pt-1">
                  <Link href={myReqHref} className="px-5 py-2.5 rounded-md bg-[#C2410C] text-white text-sm font-bold">
                    Back to My requests
                  </Link>
                  {booking.businessSlug && (
                    <Link href={`/b/${encodeURIComponent(booking.businessSlug)}`} className="px-5 py-2.5 rounded-md bg-white border border-[#E7DED5] text-sm font-bold">
                      View salon
                    </Link>
                  )}
                </div>
              </div>
            ) : !isCompleted ? (
              <div className="rounded-md bg-[#FFF1E5] p-4 space-y-2">
                <p className="text-sm font-bold text-[#0F172A]">Reviews open after your appointment is completed.</p>
                <Link href={myReqHref} className="inline-block px-4 py-2 rounded-md bg-[#C2410C] text-white text-xs font-bold">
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
                  <p className="text-sm font-bold text-[#0F172A] mb-2">Rate your experience</p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''} - ${RATING_LABELS[star]}`}
                        className="p-1.5 rounded-lg hover:bg-[#FFF1E5]"
                      >
                        <Star className={`w-8 h-8 ${star <= rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#CBD5E1]'}`} />
                      </button>
                    ))}
                    {rating > 0 && <span className="ml-2 text-sm font-bold text-[#C2410C]">{RATING_LABELS[rating]}</span>}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-bold text-[#0F172A] mb-2">What did you like?</p>
                  <div className="flex flex-wrap gap-2">
                    {PET_FEEDBACK_CHIPS.map((chip) => {
                      const active = selectedTags.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleTag(chip)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold transition ${
                            active
                              ? 'bg-[#FFF1E5] border-[#C2410C] text-[#9A3412]'
                              : 'bg-white border-[#E7DED5] text-[#1E293B] hover:border-[#C2410C]'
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
                  <label htmlFor="pet-review-text" className="block text-sm font-bold text-[#0F172A] mb-1.5">
                    Your review <span className="font-normal text-[#475569]">(optional)</span>
                  </label>
                  <textarea
                    id="pet-review-text"
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how your pet's grooming or care session went..."
                    className="w-full rounded-md border border-[#E7DED5] px-3.5 py-2.5 text-sm"
                  />
                  <span className="text-[11px] text-[#475569]">{comment.length}/1000</span>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmitReview}
                    className="flex-1 py-3.5 rounded-md bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white font-bold text-sm min-h-[48px]"
                  >
                    {submitting ? 'Submitting...' : 'Submit review'}
                  </button>
                  <Link href={myReqHref} className="px-6 py-3.5 rounded-md border border-[#E7DED5] text-sm font-bold text-[#0F172A] flex items-center justify-center min-h-[48px]">
                    Skip
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Right Visit Summary */}
          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#E7DED5] p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0F172A]">Visit summary</h2>
              <span className="px-3 py-1 rounded-lg bg-[#FFF1E5] text-xs font-bold text-[#0F172A]">Reference: {booking.referenceNo}</span>
            </div>

            <div>
              <p className="text-base font-bold text-[#0F172A] flex items-center gap-2"><Store className="w-4 h-4 text-[#C2410C]" /> {booking.businessName}</p>
              <p className="text-xs text-[#475569] pl-6 flex items-center gap-1"><MapPin className="w-3 h-3" /> {[booking.locality, booking.cityName].filter(Boolean).join(', ')}</p>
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

            <p className="text-xs text-[#475569]">{dInfo.full} at {booking.appointmentTime}</p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function PetReviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFAF3]" />}>
      <PetReviewContent />
    </Suspense>
  );
}
