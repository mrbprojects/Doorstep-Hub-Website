'use client';

import { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Star,
  Check,
  CheckCircle2,
  Calendar,
  Clock,
  Languages,
  Home,
  User,
  AlertCircle,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  ReligiousBookingHeader,
  ReligiousLotusDivider,
  LotusIcon,
  resolveReligiousImage,
} from '@/components/religious-booking/ReligiousBookingTheme';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

const FEEDBACK_CHIPS = [
  'Punctuality',
  'Clear guidance',
  'Ceremony preparation',
  'Language clarity',
  'Samagri arrangements',
  'Pricing transparency',
  'Delayed arrival',
];

function ReviewPoojaContent({ requestId }) {
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0); // Never preselect a positive rating
  const [selectedTags, setSelectedTags] = useState([]);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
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
        if (j?.success && j?.data) {
          setBooking(j.data);
          if (j.data.reviewSubmitted) setSubmitted(true);
        }
      })
      .finally(() => setLoading(false));
  }, [requestId, phone]);

  const toggleTag = (tag) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setError('Please select a star rating from 1 to 5.');
      return;
    }
    if (submitting || !booking) return;
    setSubmitting(true);
    setError('');
    try {
      const slug = booking.businessSlug || 'qa-p25b-003';
      const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: booking._id,
          reviewerName: booking.customerName || 'Devotee',
          phone: phone || booking.customerPhone || '',
          rating,
          tags: selectedTags,
          comment: comment.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to submit review.');
      }
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Review submission failed.');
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
          <h1 className="font-serif text-3xl font-bold text-[#451A0A]">Pooja visit not found</h1>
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

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <ReligiousLotusDivider label="Religious Services" centered />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Review Form */}
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#E8DDC9] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="font-serif text-3xl font-bold text-[#451A0A]">How was your pooja?</h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completed
              </span>
            </div>

            {submitted ? (
              <div className="p-6 rounded-lg bg-[#FFF8EB] border border-[#E8DDC9] text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="font-serif text-2xl font-bold text-[#451A0A]">
                  Thank you for sharing your feedback!
                </h2>
                <p className="text-sm text-[#57534E]">
                  Your review for {booking.businessName || 'the pandit'} has been recorded.
                </p>
                <div className="pt-2">
                  <Link
                    href={`/account/religious-services?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
                    className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-[#893410] text-white font-semibold text-sm"
                  >
                    Back to My requests
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        aria-label={`Rate ${star} star${star > 1 ? 's' : ''} - ${RATING_LABELS[star]}`}
                        onClick={() => setRating(star)}
                        className="p-1.5 rounded-lg hover:scale-110 transition-transform"
                      >
                        <Star
                          className={`w-8 h-8 ${
                            star <= rating ? 'fill-[#D4A13B] text-[#B7791F]' : 'text-[#D4A13B]/50'
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && (
                      <span className="ml-2 text-sm font-semibold text-[#451A0A]">{RATING_LABELS[rating]}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-sm font-semibold text-[#241A15]">Share your feedback</div>
                  <div className="flex flex-wrap gap-2">
                    {FEEDBACK_CHIPS.map((chip) => {
                      const active = selectedTags.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleTag(chip)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#FFF0D5] border-[#943407] text-[#451A0A]'
                              : 'bg-white border-[#E8DDC9] text-[#241A15] hover:bg-[#FFF8EB]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-[#943407]" />}
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="religious-review-text" className="block text-sm font-semibold text-[#241A15] mb-1.5">
                    Optional review
                  </label>
                  <textarea
                    id="religious-review-text"
                    rows={4}
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about your experience (optional)"
                    className="w-full rounded-md border border-[#E8DDC9] px-3.5 py-2.5 text-sm text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                  />
                  <div className="text-right text-[11px] text-[#57534E] mt-1">{comment.length}/500</div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[46px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit review'}
                  </button>
                  <Link
                    href={`/account/religious-services?phone=${encodeURIComponent(phone || booking.customerPhone || '')}`}
                    className="min-h-[46px] rounded-md bg-white border border-[#B7791F] text-[#451A0A] hover:bg-[#FFF0D5] font-semibold text-base flex items-center justify-center"
                  >
                    Skip
                  </Link>
                </div>
              </form>
            )}
          </div>

          {/* Right: Booking Summary & Visit Summary */}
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
              <div className="border-t border-[#E8DDC9] pt-3">
                <div className="font-serif font-bold text-[#451A0A] mb-1">Visit summary</div>
                <div className="text-xs text-[#57534E]">
                  Reference: <strong className="text-[#241A15]">{booking.referenceNo}</strong>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function ReviewPoojaPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFBF3]" />}>
      <ReviewPoojaContent requestId={requestId} />
    </Suspense>
  );
}
