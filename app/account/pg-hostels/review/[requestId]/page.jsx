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
  BedDouble,
  AlertCircle,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  PgBookingHeader,
  resolvePgImage,
} from '@/components/pg-booking/PgBookingTheme';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

const VISIT_FEEDBACK_CHIPS = [
  'Cleanliness',
  'Room accuracy',
  'Owner helpfulness',
  'Staff behaviour',
  'Rent transparency',
  'Amenities',
  'Location',
  'Waiting time',
  'Pricing differences',
];

function ReviewPgVisitContent({ requestId }) {
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0); // Never preselect ratings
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
          setVisit(j.data);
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
    if (submitting || !visit) return;
    setSubmitting(true);
    setError('');
    try {
      const slug = visit.businessSlug || 'qa-p25b-004';
      const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: visit._id,
          reviewerName: visit.customerName || 'Visitor',
          phone: phone || visit.customerPhone || '',
          rating,
          tags: selectedTags,
          comment: comment.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to submit visit feedback.');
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
      <div className="min-h-screen bg-[#F3F7FF]">
        <PgBookingHeader />
        <div className="max-w-[1100px] mx-auto px-4 py-12">
          <div className="h-64 rounded-lg bg-white border border-[#DCE5F2] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!visit) {
    return (
      <div className="min-h-screen bg-[#F3F7FF]">
        <PgBookingHeader />
        <div className="max-w-[600px] mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-3xl font-bold text-[#0F172A]">Visit not found</h1>
          <Link href="/account/pg-hostels" className="text-[#1D4ED8] font-semibold hover:underline">
            Back to My visits
          </Link>
        </div>
      </div>
    );
  }

  const roomLabel =
    visit.verticalDetails?.preferredRoomType ||
    (visit.selectedServices || []).map((x) => x.name).filter(Boolean).join(', ') ||
    'General Property Visit';
  const rent = Number(visit.verticalDetails?.indicativeRent ?? visit.estimatedTotal ?? 0);

  return (
    <div className="min-h-screen bg-[#F3F7FF] text-[#1E293B] flex flex-col">
      <PgBookingHeader cityName={visit.cityName} />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#DCE5F2] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-bold text-[#0F172A]">How was your visit?</h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCFCE7] text-[#166534]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Visit completed
              </span>
            </div>

            {submitted ? (
              <div className="p-6 rounded-lg bg-[#EFF6FF] border border-[#DCE5F2] text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-[#0F172A]">
                  Thank you for sharing your feedback!
                </h2>
                <p className="text-sm text-[#475569]">
                  Your property tour review for {visit.businessName || 'this property'} has been recorded.
                </p>
                <div className="pt-2">
                  <Link
                    href={`/account/pg-hostels?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                    className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-md bg-[#1D4ED8] text-white font-semibold text-sm"
                  >
                    Back to My visits
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <div className="text-base font-semibold text-[#0F172A] mb-2">Rate your property tour</div>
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
                            star <= rating ? 'fill-[#F59E0B] text-[#D97706]' : 'text-[#CBD5E1]'
                          }`}
                        />
                      </button>
                    ))}
                    {rating > 0 && (
                      <span className="ml-2 text-sm font-semibold text-[#0F172A]">{RATING_LABELS[rating]}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Share your visit experience <span className="font-normal text-[#475569]">(select all that apply)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {VISIT_FEEDBACK_CHIPS.map((chip) => {
                      const active = selectedTags.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleTag(chip)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#DBEAFE] border-[#1D4ED8] text-[#1E40AF]'
                              : 'bg-white border-[#DCE5F2] text-[#1E293B] hover:bg-[#EFF6FF]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-[#1D4ED8]" />}
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="pg-review-text" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                    Add a review <span className="font-normal text-[#475569]">(optional)</span>
                  </label>
                  <textarea
                    id="pg-review-text"
                    rows={4}
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience from the property visit..."
                    className="w-full rounded-md border border-[#DCE5F2] px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                  />
                  <div className="text-right text-[11px] text-[#475569] mt-1">{comment.length}/500</div>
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
                    className="min-h-[46px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit review'}
                  </button>
                  <Link
                    href={`/account/pg-hostels?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                    className="min-h-[46px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] font-semibold text-base flex items-center justify-center"
                  >
                    Skip
                  </Link>
                </div>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-lg border border-[#DCE5F2] overflow-hidden shadow-sm">
              <img
                src={resolvePgImage(visit.businessImage)}
                alt={visit.businessName || 'PG Property'}
                className="w-full h-44 object-cover border-b border-[#DCE5F2]"
              />
              <div className="p-6 space-y-2 text-sm">
                <h2 className="text-xl font-bold text-[#0F172A]">
                  {visit.businessName} · {visit.cityName}
                </h2>
                <div className="flex items-center gap-2 text-[#475569]">
                  <BedDouble className="w-4 h-4 text-[#1D4ED8]" />
                  <span>{roomLabel}</span>
                </div>
                {rent > 0 && (
                  <div className="text-lg font-bold text-[#0F172A]">
                    ₹{rent.toLocaleString('en-IN')}/month
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-[#DCE5F2] p-6 shadow-sm space-y-2.5 text-sm">
              <h3 className="font-bold text-[#0F172A] text-base">Visit summary</h3>
              <div className="flex justify-between">
                <span className="text-[#475569]">Visit reference</span>
                <span className="font-semibold text-[#0F172A]">{visit.referenceNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Date</span>
                <span className="font-semibold text-[#0F172A]">{visit.appointmentDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#475569]">Time</span>
                <span className="font-semibold text-[#0F172A]">{visit.appointmentTime}</span>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function ReviewPgVisitPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F7FF]" />}>
      <ReviewPgVisitContent requestId={requestId} />
    </Suspense>
  );
}
