'use client';

import { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Star,
  Check,
  CheckCircle2,
  Calendar,
  MapPin,
  AlertCircle,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  ElderBookingHeader,
  resolveElderImage,
} from '@/components/elder-booking/ElderBookingTheme';

const RATING_LABELS = {
  1: 'Poor',
  2: 'Fair',
  3: 'Average',
  4: 'Good',
  5: 'Excellent',
};

const ELDER_FEEDBACK_CHIPS = [
  'Welcome and hospitality',
  'Cleanliness',
  'Accessibility',
  'Staff communication',
  'Room comfort',
  'Facility environment',
  'Information provided',
];

function ReviewElderVisitContent({ requestId }) {
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0); // Never preselect stars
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
      const slug = visit.businessSlug || 'qa-p25b-005';
      const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}/review`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId: visit._id,
          reviewerName: visit.customerName || 'Family Visitor',
          phone: phone || visit.customerPhone || '',
          rating,
          tags: selectedTags,
          comment: comment.trim(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to submit feedback.');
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
      <div className="min-h-screen bg-[#FFFCF6]">
        <ElderBookingHeader />
        <div className="max-w-[1100px] mx-auto px-4 py-12">
          <div className="h-64 rounded-lg bg-white border border-[#D9E7DF] animate-pulse" />
        </div>
      </div>
    );
  }

  if (!visit) {
    return (
      <div className="min-h-screen bg-[#FFFCF6]">
        <ElderBookingHeader />
        <div className="max-w-[600px] mx-auto px-4 py-16 text-center space-y-4">
          <h1 className="text-3xl font-bold text-[#122D24]">Visit not found</h1>
          <Link href="/account/elder-care" className="text-[#00796B] font-semibold hover:underline">
            Back to My visits
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFCF6] text-[#334155] flex flex-col">
      <ElderBookingHeader cityName={visit.cityName} />

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#D9E7DF] p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-3xl font-bold text-[#122D24]">How was your visit?</h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E6F5EE] text-[#166534]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Visit completed
              </span>
            </div>

            {submitted ? (
              <div className="p-6 rounded-lg bg-[#F0F9F4] border border-[#D9E7DF] text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#E6F5EE] text-[#00796B] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-[#122D24]">
                  Thank you for sharing your feedback!
                </h2>
                <p className="text-sm text-[#52645E]">
                  Your facility tour feedback for {visit.businessName || 'this home'} has been recorded.
                </p>
                <div className="pt-2">
                  <Link
                    href={`/account/elder-care?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                    className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-md bg-[#00796B] text-white font-semibold text-sm"
                  >
                    Back to My visits
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <div className="text-base font-semibold text-[#122D24] mb-2">Rate your facility tour</div>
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
                      <span className="ml-2 text-sm font-semibold text-[#122D24]">{RATING_LABELS[rating]}</span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-sm font-semibold text-[#122D24]">
                    Feedback <span className="font-normal text-[#52645E]">(select all that apply)</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ELDER_FEEDBACK_CHIPS.map((chip) => {
                      const active = selectedTags.includes(chip);
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => toggleTag(chip)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                            active
                              ? 'bg-[#E6F5EE] border-[#00796B] text-[#122D24]'
                              : 'bg-white border-[#D9E7DF] text-[#334155] hover:bg-[#F0F9F4]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-[#00796B]" />}
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="elder-review-text" className="block text-sm font-semibold text-[#122D24] mb-1.5">
                    Tell us about your tour <span className="font-normal text-[#52645E]">(optional)</span>
                  </label>
                  <textarea
                    id="elder-review-text"
                    rows={4}
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about your facility tour."
                    className="w-full rounded-md border border-[#D9E7DF] px-3.5 py-2.5 text-sm text-[#122D24] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                  />
                  <p className="text-xs text-[#52645E] mt-1.5">
                    Please leave out personal health information and private resident details.
                  </p>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-[#B42318] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base disabled:opacity-60"
                  >
                    {submitting ? 'Submitting...' : 'Submit Review'}
                  </button>
                  <Link
                    href={`/account/elder-care?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                    className="min-h-[48px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] font-semibold text-base flex items-center justify-center"
                  >
                    Skip
                  </Link>
                </div>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#D9E7DF] overflow-hidden shadow-sm">
            <img
              src={resolveElderImage(visit.businessImage)}
              alt={visit.businessName || 'Elder Care Facility'}
              className="w-full h-48 object-cover border-b border-[#D9E7DF]"
            />
            <div className="p-6 space-y-3 text-sm">
              <h2 className="text-2xl font-bold text-[#122D24]">{visit.businessName}</h2>
              <div className="flex items-center gap-1.5 text-[#52645E]">
                <MapPin className="w-4 h-4 text-[#00796B]" />
                {visit.cityName}
              </div>
              <div className="border-t border-[#D9E7DF] pt-3 space-y-1.5">
                <div className="font-bold text-[#122D24]">Visit summary</div>
                <div className="flex justify-between text-[#52645E]">
                  <span>Date &amp; time</span>
                  <span className="font-semibold text-[#122D24]">
                    {visit.appointmentDate} · {visit.appointmentTime}
                  </span>
                </div>
                <div className="flex justify-between text-[#52645E]">
                  <span>Reference</span>
                  <span className="font-semibold text-[#122D24]">{visit.referenceNo}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function ReviewElderVisitPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFCF6]" />}>
      <ReviewElderVisitContent requestId={requestId} />
    </Suspense>
  );
}
