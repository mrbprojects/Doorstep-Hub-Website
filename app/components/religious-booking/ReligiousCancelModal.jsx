'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, MapPin, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import { LotusIcon } from './ReligiousBookingTheme';

const CANCELLATION_REASONS = [
  'Plans changed',
  'Muhurtham changed',
  'Ceremony postponed',
  'Timing issue',
  'Venue changed',
  'Booked by mistake',
  'Other',
];

export default function ReligiousCancelModal({
  open,
  booking,
  phone,
  onClose,
  onCancelled,
}) {
  const [reason, setReason] = useState('Plans changed');
  const [otherNote, setOtherNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setDone(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onClose]);

  if (!open || !booking) return null;

  const ceremonyTitle =
    (booking.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ') ||
    'Religious Ceremony';
  const panditName = booking.businessName || 'Pandit';
  const total = Number(booking.estimatedTotal || 0);
  const finalReason = reason === 'Other' && otherNote.trim() ? `Other: ${otherNote.trim()}` : reason;

  const handleConfirmCancel = async () => {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const token =
        typeof window !== 'undefined'
          ? localStorage.getItem('token') || localStorage.getItem('authToken') || ''
          : '';
      const res = await fetch(
        `${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(booking._id)}/cancel`,
        {
          method: 'PATCH',
          headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            phone: phone || booking.customerPhone || '',
            reason: finalReason,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to cancel this pooja request right now.');
      }
      setDone(true);
      onCancelled?.(json.data);
    } catch (err) {
      setError(err.message || 'Unable to cancel this booking.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#241A15]/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="religious-cancel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose?.();
      }}
    >
      <div className="w-full sm:max-w-[500px] bg-white rounded-t-lg sm:rounded-lg border border-[#E8DDC9] shadow-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
        <div className="w-10 h-1 rounded-full bg-[#E8DDC9] mx-auto mb-4 sm:hidden" />

        {done ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 id="religious-cancel-title" className="font-serif text-2xl font-bold text-[#451A0A]">
              Pooja request cancelled
            </h2>
            <p className="text-sm text-[#57534E]">
              Reference <span className="font-semibold text-[#241A15]">{booking.referenceNo}</span> has been cancelled and the pandit has been notified.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 text-center pl-8">
                <div className="flex justify-center mb-1.5">
                  <LotusIcon className="w-7 h-7" />
                </div>
                <h2 id="religious-cancel-title" className="font-serif text-2xl font-bold text-[#451A0A]">
                  Cancel pooja?
                </h2>
                <p className="text-xs font-medium text-[#57534E] mt-1">
                  Reference: <span className="font-semibold text-[#241A15]">{booking.referenceNo}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                aria-label="Close cancellation dialog"
                className="w-10 h-10 rounded-md hover:bg-[#FFF0D5] flex items-center justify-center text-[#57534E] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 p-4 rounded-md bg-[#FFF8EB] border border-[#E8DDC9] space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#943407]">Summary</div>
              <div className="text-sm font-semibold text-[#241A15]">
                {panditName} · {ceremonyTitle}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#943407]" />
                  {booking.appointmentDate} · {booking.appointmentTime}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#943407]" />
                  {booking.totalDurationMinutes || 60} mins
                </span>
                {total > 0 && <span className="font-semibold text-[#241A15]">₹{total.toLocaleString('en-IN')}</span>}
              </div>
            </div>

            <div className="mt-5">
              <div className="text-sm font-semibold text-[#241A15] mb-2.5">
                Reason for cancellation <span className="font-normal text-[#57534E]">(optional)</span>
              </div>
              <div className="space-y-2">
                {CANCELLATION_REASONS.map((item) => (
                  <label
                    key={item}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md border cursor-pointer transition-colors ${
                      reason === item
                        ? 'bg-[#FFF0D5] border-[#943407] text-[#451A0A]'
                        : 'bg-white border-[#E8DDC9] text-[#241A15] hover:bg-[#FFFBF3]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="religious-cancel-reason"
                      value={item}
                      checked={reason === item}
                      onChange={() => setReason(item)}
                      className="accent-[#943407] w-4 h-4"
                    />
                    <span className="text-sm font-medium">{item}</span>
                  </label>
                ))}
              </div>
              {reason === 'Other' && (
                <textarea
                  value={otherNote}
                  onChange={(e) => setOtherNote(e.target.value)}
                  rows={2}
                  maxLength={240}
                  placeholder="Share optional details for the pandit..."
                  className="mt-2.5 w-full rounded-md border border-[#E8DDC9] px-3.5 py-2.5 text-sm text-[#241A15] focus:outline-none focus:ring-2 focus:ring-[#943407]/30"
                />
              )}
            </div>

            <p className="mt-4 text-xs text-[#57534E] bg-[#FFF8EB] border border-[#E8DDC9] rounded-lg px-3 py-2">
              The pandit will be notified immediately. No cancellation fee applies.
            </p>

            {error && (
              <div className="mt-3 flex items-center gap-2 text-xs text-[#B91C1C] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="min-h-[46px] rounded-md bg-[#893410] hover:bg-[#702508] text-white font-semibold text-base transition-colors"
              >
                Keep booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={loading}
                className="min-h-[46px] rounded-md bg-white border border-[#B7791F] text-[#B91C1C] hover:bg-[#FEF2F2] font-semibold text-base transition-colors disabled:opacity-60"
              >
                {loading ? 'Cancelling...' : 'Yes, cancel'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
