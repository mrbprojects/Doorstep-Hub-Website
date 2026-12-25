'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Calendar, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import { formatDateChip } from '@/components/salon-booking/SalonBookingTheme';

const REASONS = [
  'Plans changed',
  'Timing issue',
  'Booked by mistake',
  'Found another salon',
  'Other',
];

export default function SalonCancelModal({ open, booking, phone = '', onClose, onCancelled }) {
  const [reason, setReason] = useState('Plans changed');
  const [otherText, setOtherText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  if (!open || !booking) return null;

  const dateInfo = formatDateChip(booking.appointmentDate);

  const handleConfirmCancel = async () => {
    if (loading) return;
    setError('');
    setLoading(true);
    try {
      const cleanPhone = String(phone || booking.customerPhone || '').replace(/\D/g, '').slice(-10);
      const finalReason = reason === 'Other' && otherText.trim() ? otherText.trim() : reason;
      const res = await fetch(`${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(booking._id)}/cancel`, {
        method: 'PATCH',
        headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          reason: finalReason,
          phone: cleanPhone,
        }),
      });
      const json = await res.json();
      if (json?.success && json?.data) {
        setDone(true);
        onCancelled?.(json.data);
      } else {
        setError(json?.message || 'Unable to cancel appointment.');
      }
    } catch {
      setError('Network error while cancelling appointment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cancel-modal-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-lg sm:rounded-lg border border-[#EADCE2] shadow-xl p-5 sm:p-6 space-y-4"
        style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="sm:hidden w-10 h-1 rounded-full bg-[#EADCE2] mx-auto mb-1" aria-hidden="true" />

        {done ? (
          <div className="text-center space-y-4 py-2">
            <CheckCircle2 className="w-12 h-12 text-[#8F003B] mx-auto" />
            <div>
              <h2 id="cancel-modal-title" className="text-2xl font-bold font-serif text-[#490F29]">
                Appointment cancelled
              </h2>
              <p className="text-sm text-[#52525B] mt-1">
                {booking.businessName} has been notified. Reference {booking.referenceNo} is preserved in your history.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => { setDone(false); onClose?.(); }}
                className="flex-1 py-3 rounded-md bg-[#8F003B] text-white font-bold text-sm"
              >
                View requests
              </button>
              {booking.businessSlug && (
                <Link
                  href={`/b/${encodeURIComponent(booking.businessSlug)}`}
                  className="flex-1 py-3 rounded-md border border-[#EADCE2] text-[#17121A] font-bold text-sm text-center"
                >
                  Book again
                </Link>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-md bg-[#FDECF2] text-[#8F003B] flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4" />
                </span>
                <h2 id="cancel-modal-title" className="text-2xl font-bold font-serif text-[#490F29]">
                  Cancel appointment?
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-lg hover:bg-[#FFF7FA] flex items-center justify-center text-[#52525B]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="border-b border-[#EADCE2] pb-3">
              <p className="text-sm font-bold text-[#17121A]">{booking.businessName}</p>
              <p className="text-xs text-[#52525B] mt-0.5">
                {dateInfo.full} at {booking.appointmentTime} · {booking.referenceNo}
              </p>
            </div>

            {error && (
              <div role="alert" className="rounded-md bg-[#FEF2F2] border border-[#FCA5A5] px-3 py-2 text-xs text-[#B91C1C] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm font-bold text-[#17121A]">
                Reason <span className="font-normal text-[#52525B]">(optional)</span>
              </p>
              <div className="space-y-2">
                {REASONS.map((r) => (
                  <label key={r} className="flex items-center gap-2.5 text-sm text-[#17121A] cursor-pointer py-0.5">
                    <input
                      type="radio"
                      name="cancel-reason"
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="accent-[#8F003B] w-4 h-4"
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </div>
              {reason === 'Other' && (
                <textarea
                  rows={2}
                  maxLength={200}
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  placeholder="Optional details..."
                  className="w-full mt-2 rounded-md border border-[#EADCE2] px-3 py-2 text-sm focus:outline-none focus:border-[#8F003B]"
                />
              )}
            </div>

            <p className="text-xs text-[#52525B]">The salon will be notified. No cancellation fee applies.</p>

            <div className="flex flex-col-reverse sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmCancel}
                className="flex-1 py-3 rounded-md border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2] font-bold text-sm transition min-h-[44px]"
              >
                {loading ? 'Cancelling...' : 'Yes, cancel'}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="flex-1 py-3 rounded-md bg-[#8F003B] hover:bg-[#71002F] text-white font-bold text-sm transition min-h-[44px]"
              >
                Keep appointment
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
