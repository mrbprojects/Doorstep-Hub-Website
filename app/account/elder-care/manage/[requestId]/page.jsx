'use client';

import { useState, useEffect, use, useMemo, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Info,
  AlertCircle,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import {
  ElderBookingHeader,
  resolveElderImage,
} from '@/components/elder-booking/ElderBookingTheme';
import ElderCancelModal from '@/components/elder-booking/ElderCancelModal';

function ManageElderVisitContent({ requestId }) {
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

      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <Link
          href={`/account/elder-care/track/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00796B] hover:underline mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Track visit
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 bg-white rounded-lg border border-[#D9E7DF] p-4 sm:p-5 shadow-sm space-y-5">
            <h1 className="text-3xl font-bold text-[#122D24]">Manage visit</h1>

            <div className="p-4 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-[#52645E]">Visit reference</div>
                <div className="font-bold text-[#122D24]">{visit.referenceNo}</div>
              </div>
              <div>
                <div className="text-xs text-[#52645E]">Current visit</div>
                <div className="font-bold text-[#122D24]">
                  {visit.appointmentDate} at {visit.appointmentTime}
                </div>
              </div>
            </div>

            {done ? (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#E6F5EE] text-[#00796B] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-[#122D24]">Reschedule request sent</h2>
                <p className="text-sm text-[#52645E]">
                  Proposed visit: <strong>{newDate} at {newTime}</strong>. Your current visit slot remains protected until the facility confirms.
                </p>
                <Link
                  href={`/account/elder-care/track/${encodeURIComponent(requestId)}?phone=${encodeURIComponent(phone || visit.customerPhone || '')}`}
                  className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-md bg-[#00796B] text-white font-semibold"
                >
                  Back to Track visit
                </Link>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-[#122D24]">Reschedule visit</h2>

                <div>
                  <label htmlFor="elder-reschedule-date" className="block text-sm font-semibold text-[#122D24] mb-1.5">
                    Select a new date
                  </label>
                  <input
                    id="elder-reschedule-date"
                    type="date"
                    min={minDate}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full min-h-[48px] rounded-md border border-[#D9E7DF] px-3.5 text-base text-[#122D24]"
                  />
                </div>

                <div>
                  <div className="text-sm font-semibold text-[#122D24] mb-2">Choose a time</div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {slots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        onClick={() => setNewTime(slot.time)}
                        className={`min-h-[48px] rounded-md text-sm font-semibold border transition-colors ${
                          newTime === slot.time
                            ? 'bg-[#00796B] border-[#00796B] text-white'
                            : 'bg-white border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4]'
                        }`}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] space-y-1">
                  <div className="font-bold text-sm text-[#122D24]">
                    Proposed visit: {newDate} at {newTime || 'Select time'}
                  </div>
                  <div className="text-xs text-[#52645E] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-[#00796B]" />
                    Facility confirmation required.
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-sm text-[#B42318] bg-[#FEE2E2] px-3.5 py-2.5 rounded-md">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={submitting || !newTime}
                    onClick={handleReschedule}
                    className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base disabled:opacity-60"
                  >
                    {submitting ? 'Sending...' : 'Request New Time'}
                  </button>
                  <button
                    type="button"
                    onClick={() => router.back()}
                    className="min-h-[48px] rounded-md bg-white border border-[#D9E7DF] text-[#122D24] hover:bg-[#F0F9F4] font-semibold text-base"
                  >
                    Keep Current Visit
                  </button>
                </div>

                <div className="pt-2 border-t border-[#D9E7DF] text-center">
                  <button
                    type="button"
                    onClick={() => setCancelOpen(true)}
                    className="text-sm font-semibold text-[#B42318] hover:underline"
                  >
                    Cancel visit
                  </button>
                </div>
              </>
            )}
          </div>

          <aside className="lg:col-span-5 bg-white rounded-lg border border-[#D9E7DF] overflow-hidden shadow-sm">
            <img
              src={resolveElderImage(visit.businessImage)}
              alt={visit.businessName || 'Elder Care Facility'}
              className="w-full h-52 object-cover border-b border-[#D9E7DF]"
            />
            <div className="p-6 space-y-2 text-sm">
              <h2 className="text-2xl font-bold text-[#122D24]">{visit.businessName}</h2>
              <div className="flex items-center gap-1.5 text-[#52645E]">
                <MapPin className="w-4 h-4 text-[#00796B]" />
                {visit.cityName}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <ElderCancelModal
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

export default function ManageElderVisitPage({ params }) {
  const { requestId } = use(params);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFCF6]" />}>
      <ManageElderVisitContent requestId={requestId} />
    </Suspense>
  );
}
