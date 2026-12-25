'use client';

import { useState, useEffect, use, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Phone,
  Navigation,
  Settings,
  BedDouble,
  CheckCircle2,
  Circle,
  Clock,
  XCircle,
  Info,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  PgBookingHeader,
  PgStatusBadge,
  resolvePgImage,
} from '@/components/pg-booking/PgBookingTheme';

const VISIT_CHECKLIST = [
  'Inspect the room and bed condition',
  'Confirm monthly rent and billing cycle',
  'Understand security deposit terms',
  'Check food timings and meal arrangements',
  'Confirm electricity & Wi-Fi charges',
  'Review notice period & house rules',
  'Confirm actual move-in availability',
];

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

function TrackPgVisitContent({ requestId }) {
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checklistOpen, setChecklistOpen] = useState(false);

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
        if (j?.success && j?.data) setVisit(j.data);
      })
      .finally(() => setLoading(false));
  }, [requestId, phone]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F7FF]">
        <PgBookingHeader />
        <div className="max-w-[1160px] mx-auto px-4 py-12">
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
          <h1 className="text-3xl font-bold text-[#0F172A]">Property visit not found</h1>
          <Link href="/account/pg-hostels" className="text-[#1D4ED8] font-semibold hover:underline">
            Back to My visits
          </Link>
        </div>
      </div>
    );
  }

  const s = String(visit.status || '').toLowerCase();
  const roomLabel =
    visit.verticalDetails?.preferredRoomType ||
    (visit.selectedServices || []).map((x) => x.name).filter(Boolean).join(', ') ||
    'General Property Visit';
  const rent = Number(visit.verticalDetails?.indicativeRent ?? visit.estimatedTotal ?? 0);
  const history = Array.isArray(visit.statusHistory) ? visit.statusHistory : [];
  const confirmedEntry = history.find((h) => ['confirmed', 'accepted'].includes(String(h.status).toLowerCase()));
  const completedEntry = history.find((h) => String(h.status).toLowerCase() === 'completed');
  const declinedEntry = history.find((h) => ['declined', 'rejected'].includes(String(h.status).toLowerCase()));
  const cancelledEntry = history.find((h) => String(h.status).toLowerCase() === 'cancelled');

  const canManage = ['visit_requested', 'awaiting_confirmation', 'confirmed', 'accepted', 'reschedule_requested'].includes(s);
  const canRate = s === 'completed' && !visit.reviewSubmitted;
  const mapsQuery = encodeURIComponent(
    [visit.businessName, visit.businessAddress, visit.cityName].filter(Boolean).join(', ')
  );

  return (
    <div className="min-h-screen bg-[#F3F7FF] text-[#1E293B] flex flex-col">
      <PgBookingHeader cityName={visit.cityName} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/account/pg-hostels?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My visits
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Timeline & Actions */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white rounded-lg border border-[#DCE5F2] p-4 sm:p-5 shadow-sm space-y-6">
              <div>
                <h1 className="text-3xl font-bold text-[#0F172A]">Your property visit</h1>
                <p className="text-sm text-[#475569] mt-1">
                  Track and manage your visit to this property.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-[#DCE5F2]">
                <PgStatusBadge status={visit.status} />
                <span className="text-sm text-[#475569]">
                  Visit reference: <strong className="text-[#0F172A]">{visit.referenceNo}</strong>
                </span>
              </div>

              {/* Dynamic Timeline */}
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#0F172A]">Request sent</div>
                    <div className="text-xs text-[#475569]">{formatTs(visit.createdAt)}</div>
                  </div>
                </div>

                {declinedEntry ? (
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-[#B91C1C] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#B91C1C]">Owner declined</div>
                      <div className="text-xs text-[#475569]">{declinedEntry.note || formatTs(declinedEntry.at)}</div>
                    </div>
                  </div>
                ) : cancelledEntry ? (
                  <div className="flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-[#475569] mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-[#475569]">Visit cancelled</div>
                      <div className="text-xs text-[#475569]">{cancelledEntry.note || formatTs(cancelledEntry.at)}</div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      {confirmedEntry || s === 'confirmed' || s === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
                      ) : (
                        <Clock className="w-5 h-5 text-[#92400E] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-[#0F172A]">
                          {confirmedEntry || s === 'confirmed' || s === 'completed'
                            ? 'Owner confirmed'
                            : 'Awaiting owner confirmation'}
                        </div>
                        <div className="text-xs text-[#475569]">
                          {confirmedEntry ? formatTs(confirmedEntry.at) : 'Owner will respond shortly'}
                        </div>
                      </div>
                    </div>

                    {s === 'reschedule_requested' && (
                      <div className="flex items-start gap-3">
                        <RefreshCw className="w-5 h-5 text-[#92400E] mt-0.5 shrink-0" />
                        <div>
                          <div className="text-sm font-semibold text-[#92400E]">Reschedule pending</div>
                          <div className="text-xs text-[#475569]">
                            Proposed: {visit.proposedDate} at {visit.proposedTime} (awaiting owner approval)
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      {s === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-[#0F172A]">Upcoming visit</div>
                        <div className="text-xs text-[#475569]">
                          {visit.appointmentDate} at {visit.appointmentTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      {s === 'completed' ? (
                        <CheckCircle2 className="w-5 h-5 text-[#166534] mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#DCE5F2] mt-0.5 shrink-0" />
                      )}
                      <div>
                        <div className="text-sm font-semibold text-[#0F172A]">Visited</div>
                        <div className="text-xs text-[#475569]">
                          {completedEntry ? formatTs(completedEntry.at) : 'Pending visit completion'}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                <a
                  href={`https://maps.google.com/?q=${mapsQuery}`}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-[44px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-4 h-4" /> Directions
                </a>
                {visit.businessPhone && (
                  <a
                    href={`tel:${visit.businessPhone}`}
                    className="min-h-[44px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Phone className="w-4 h-4 text-[#1D4ED8]" /> Call owner
                  </a>
                )}
                {canManage && (
                  <Link
                    href={`/account/pg-hostels/manage/${encodeURIComponent(visit._id)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                    className="min-h-[44px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Settings className="w-4 h-4 text-[#1D4ED8]" /> Manage visit
                  </Link>
                )}
                {canRate && (
                  <Link
                    href={`/account/pg-hostels/review/${encodeURIComponent(visit._id)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                    className="min-h-[44px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white text-sm font-semibold flex items-center justify-center gap-1.5 sm:col-span-3"
                  >
                    <Sparkles className="w-4 h-4" /> Rate your visit
                  </Link>
                )}
              </div>

              <div className="p-3 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex items-center gap-2 text-xs text-[#1E40AF]">
                <Info className="w-4 h-4 shrink-0" />
                <span>A confirmed property visit does not reserve a room or bed.</span>
              </div>
            </div>

            {/* Collapsible general visit checklist */}
            <div className="bg-white rounded-lg border border-[#DCE5F2] p-5 shadow-sm">
              <button
                type="button"
                onClick={() => setChecklistOpen((v) => !v)}
                className="w-full flex items-center justify-between text-sm font-bold text-[#0F172A]"
              >
                <span>Things to check during your visit (general guide)</span>
                {checklistOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {checklistOpen && (
                <ul className="mt-3 space-y-1.5 text-xs text-[#475569] list-disc pl-5">
                  {VISIT_CHECKLIST.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Right Property Summary */}
          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#DCE5F2] overflow-hidden shadow-sm">
            <img
              src={resolvePgImage(visit.businessImage)}
              alt={visit.businessName || 'PG Property'}
              className="w-full h-48 object-cover border-b border-[#DCE5F2]"
            />
            <div className="p-6 space-y-3 text-sm">
              <h2 className="text-xl font-bold text-[#0F172A]">
                {visit.businessName} · {visit.cityName}
              </h2>
              <div className="flex items-center gap-2 text-[#475569]">
                <BedDouble className="w-4 h-4 text-[#1D4ED8]" />
                <span>{roomLabel}</span>
              </div>
              {rent > 0 && (
                <div className="text-2xl font-bold text-[#0F172A]">
                  ₹{rent.toLocaleString('en-IN')}
                  <span className="text-sm font-medium text-[#475569]">/month</span>
                </div>
              )}
              <div className="text-xs text-[#475569] pt-2 border-t border-[#DCE5F2]">
                Free property visit · Visit reference: <strong className="text-[#0F172A]">{visit.referenceNo}</strong>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function TrackPgVisitPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F7FF]" />}>
      <TrackPgVisitContent requestId={requestId} />
    </Suspense>
  );
}
