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
  Users,
  CheckCircle2,
  Circle,
  Clock,
  XCircle,
  Info,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  ElderBookingHeader,
  ElderStatusBadge,
  resolveElderImage,
} from '@/components/elder-booking/ElderBookingTheme';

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

function TrackElderVisitContent({ requestId }) {
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);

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
      <div className="min-h-screen bg-[#FFFCF6]">
        <ElderBookingHeader />
        <div className="max-w-[1160px] mx-auto px-4 py-12">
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
          <h1 className="text-3xl font-bold text-[#122D24]">Facility visit not found</h1>
          <Link href="/account/elder-care" className="text-[#00796B] font-semibold hover:underline">
            Back to My visits
          </Link>
        </div>
      </div>
    );
  }

  const s = String(visit.status || '').toLowerCase();
  const tourLabel =
    visit.verticalDetails?.tourType ||
    (visit.selectedServices || []).map((x) => x.name).filter(Boolean).join(', ') ||
    'General facility tour';
  const visitors = Number(visit.verticalDetails?.visitorCount || 1);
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
    <div className="min-h-screen bg-[#FFFCF6] text-[#334155] flex flex-col">
      <ElderBookingHeader cityName={visit.cityName} />

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/account/elder-care?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00796B] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My visits
        </Link>

        <h1 className="text-3xl sm:text-4xl font-bold text-[#122D24] mb-5">Track your visit</h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#D9E7DF] p-4 sm:p-5 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-[#D9E7DF]">
              <ElderStatusBadge status={visit.status} />
              <span className="text-sm font-semibold text-[#122D24]">{visit.referenceNo}</span>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#00796B] mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-[#122D24]">Request sent</div>
                  <div className="text-xs text-[#52645E]">{formatTs(visit.createdAt)}</div>
                </div>
              </div>

              {declinedEntry ? (
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-[#B42318] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#B42318]">Facility declined</div>
                    <div className="text-xs text-[#52645E]">{declinedEntry.note || formatTs(declinedEntry.at)}</div>
                  </div>
                </div>
              ) : cancelledEntry ? (
                <div className="flex items-start gap-3">
                  <XCircle className="w-5 h-5 text-[#52645E] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-sm font-semibold text-[#52645E]">Visit cancelled</div>
                    <div className="text-xs text-[#52645E]">{cancelledEntry.note || formatTs(cancelledEntry.at)}</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-start gap-3">
                    {confirmedEntry || s === 'confirmed' || s === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00796B] mt-0.5 shrink-0" />
                    ) : (
                      <Clock className="w-5 h-5 text-[#92400E] mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-[#122D24]">
                        {confirmedEntry || s === 'confirmed' || s === 'completed'
                          ? 'Facility confirmed'
                          : 'Awaiting facility confirmation'}
                      </div>
                      <div className="text-xs text-[#52645E]">
                        {confirmedEntry ? formatTs(confirmedEntry.at) : 'Facility will respond shortly'}
                      </div>
                    </div>
                  </div>

                  {s === 'reschedule_requested' && (
                    <div className="flex items-start gap-3">
                      <RefreshCw className="w-5 h-5 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <div>
                        <div className="text-sm font-semibold text-[#1E40AF]">Reschedule requested</div>
                        <div className="text-xs text-[#52645E]">
                          Proposed: {visit.proposedDate} · {visit.proposedTime}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3">
                    {s === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#00796B] mt-0.5 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#00796B] mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-[#122D24]">Upcoming visit</div>
                      <div className="text-xs text-[#52645E]">
                        {visit.appointmentDate} · {visit.appointmentTime}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    {s === 'completed' ? (
                      <CheckCircle2 className="w-5 h-5 text-[#166534] mt-0.5 shrink-0" />
                    ) : (
                      <Circle className="w-5 h-5 text-[#D9E7DF] mt-0.5 shrink-0" />
                    )}
                    <div>
                      <div className="text-sm font-semibold text-[#122D24]">Visit completed</div>
                      <div className="text-xs text-[#52645E]">
                        {completedEntry ? formatTs(completedEntry.at) : 'Pending visit completion'}
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm text-[#334155] pt-2 border-t border-[#D9E7DF]">
              <Users className="w-4 h-4 text-[#00796B]" />
              <span>
                {tourLabel} · {visitors} visitor{visitors > 1 ? 's' : ''}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <a
                href={`https://maps.google.com/?q=${mapsQuery}`}
                target="_blank"
                rel="noreferrer"
                className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-4 h-4" /> Directions
              </a>
              {visit.businessPhone && (
                <a
                  href={`tel:${visit.businessPhone}`}
                  className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-4 h-4" /> Call facility
                </a>
              )}
              {canManage && (
                <Link
                  href={`/account/elder-care/manage/${encodeURIComponent(visit._id)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                  className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <Settings className="w-4 h-4" /> Manage visit
                </Link>
              )}
              {canRate && (
                <Link
                  href={`/account/elder-care/review/${encodeURIComponent(visit._id)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                  className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold flex items-center justify-center gap-1.5 sm:col-span-3"
                >
                  <Sparkles className="w-4 h-4" /> Rate your visit
                </Link>
              )}
            </div>

            <div className="p-3.5 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] flex items-center gap-2 text-xs text-[#123D32]">
              <Info className="w-4 h-4 text-[#00796B] shrink-0" />
              <span>Admission is a separate process.</span>
            </div>
          </div>

          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#D9E7DF] overflow-hidden shadow-sm">
            <img
              src={resolveElderImage(visit.businessImage)}
              alt={visit.businessName || 'Elder Care Facility'}
              className="w-full h-52 object-cover border-b border-[#D9E7DF]"
            />
            <div className="p-6 space-y-2.5 text-sm">
              <h2 className="text-2xl font-bold text-[#122D24]">{visit.businessName}</h2>
              <div className="text-[#52645E]">{visit.cityName}</div>
              <div className="pt-2 border-t border-[#D9E7DF] text-xs text-[#52645E]">
                Old Age Home · Elder Care · Free facility visit
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function TrackElderVisitPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFCF6]" />}>
      <TrackElderVisitContent requestId={requestId} />
    </Suspense>
  );
}
