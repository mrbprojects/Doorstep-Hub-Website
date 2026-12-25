'use client';

import { useState, useEffect, use, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  BedDouble,
  Info,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  PgBookingHeader,
  resolvePgImage,
} from '@/components/pg-booking/PgBookingTheme';
import PgCancelModal from '@/components/pg-booking/PgCancelModal';

function ManagePgVisitContent({ requestId }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const phone = searchParams.get('phone') || '';

  const [visit, setVisit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [slots, setSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
  }, []);

  useEffect(() => {
    setNewDate(minDate);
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
  }, [requestId, phone, minDate]);

  useEffect(() => {
    if (!visit?.businessSlug || !newDate) return;
    fetch(
      `${PRO_API_BASE}/public/b/${encodeURIComponent(visit.businessSlug)}/availability?date=${encodeURIComponent(newDate)}`
    )
      .then((r) => r.json())
      .then((j) => {
        const d = j?.data;
        if (!d) return;
        const all = [...(d.morningSlots || []), ...(d.afternoonSlots || []), ...(d.eveningSlots || [])].filter(
          (s) => s.available
        );
        setSlots(all);
        if (all.length > 0 && !all.some((s) => s.time === newTime)) {
          setNewTime(all[0].time);
        }
      })
      .catch(() => setSlots([]));
  }, [visit?.businessSlug, newDate]);

  const handleReschedule = async () => {
    if (!newDate || !newTime || submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
          : '';
      const res = await fetch(
        `${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(requestId)}/reschedule`,
        {
          method: 'PATCH',
          headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            appointmentDate: newDate,
            appointmentTime: newTime,
            phone: phone || visit?.customerPhone || '',
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to request reschedule.');
      }
      setDone(true);
    } catch (err) {
      setError(err.message || 'Reschedule failed.');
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

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/account/pg-hostels/track/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Visit details
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#DCE5F2] p-4 sm:p-5 shadow-sm space-y-5">
            <div>
              <h1 className="text-3xl font-bold text-[#0F172A]">Manage your property visit</h1>
              <p className="text-sm text-[#475569] mt-1">
                Reschedule, keep or cancel your current visit.
              </p>
            </div>

            <div className="p-4 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-[#475569]">Current visit</div>
                <div className="font-bold text-[#0F172A]">
                  {visit.appointmentDate} at {visit.appointmentTime}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#475569]">Visit reference</div>
                <div className="font-bold text-[#0F172A]">{visit.referenceNo}</div>
              </div>
            </div>

            {done ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-[#0F172A]">Reschedule request sent</h2>
                <p className="text-sm text-[#475569]">
                  Proposed visit: <strong>{newDate} at {newTime}</strong>. Your current visit slot remains protected until the owner approves.
                </p>
                <Link
                  href={`/account/pg-hostels/track/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                  className="inline-flex items-center justify-center min-h-[46px] px-6 rounded-md bg-[#1D4ED8] text-white font-semibold"
                >
                  Back to Track visit
                </Link>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-[#0F172A]">Reschedule visit</h2>

                <div>
                  <label htmlFor="pg-reschedule-date" className="block text-sm font-semibold text-[#0F172A] mb-1.5">
                    Select a new date
                  </label>
                  <input
                    id="pg-reschedule-date"
                    type="date"
                    min={minDate}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-md border border-[#DCE5F2] px-3.5 text-base text-[#0F172A]"
                  />
                </div>

                <div>
                  <div className="text-sm font-semibold text-[#0F172A] mb-2">Select a time</div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setNewTime(slot.time)}
                        className={`min-h-[44px] rounded-md text-sm font-semibold border transition-colors ${
                          newTime === slot.time
                            ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                            : 'bg-white border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF]'
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] space-y-1">
                  <div className="font-bold text-sm text-[#0F172A]">
                    Proposed visit: {newDate} at {newTime || 'Select time'}
                  </div>
                  <div className="text-xs text-[#475569] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    Owner approval required.
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-[#B91C1C] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting || !newTime}
                    onClick={handleReschedule}
                    className="min-h-[46px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Request new time'}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="min-h-[46px] rounded-md bg-white border border-[#DCE5F2] text-[#0F172A] hover:bg-[#EFF6FF] font-semibold text-base"
                  >
                    Keep current visit
                  </button>
                </div>

                <div className="pt-2 border-t border-[#DCE5F2]">
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="text-sm font-semibold text-[#B91C1C] hover:underline"
                  >
                    Cancel visit
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Right Summary WITHOUT redundant Manage visit button */}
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
                <div className="text-xl font-bold text-[#0F172A]">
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

      <PgCancelModal
        open={cancelOpen}
        visit={visit}
        phone={phone || visit.customerPhone}
        onClose={() => setCancelOpen(false)}
        onCancelled={(updated) => {
          if (updated) setVisit(updated);
        }}
      />
    </div>
  );
}

export default function ManagePgVisitPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F3F7FF]" />}>
      <ManagePgVisitContent requestId={requestId} />
    </Suspense>
  );
}
