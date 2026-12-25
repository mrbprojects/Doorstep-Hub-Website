'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, BedDouble, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';
import { resolvePgImage } from './PgBookingTheme';

const PG_CANCEL_REASONS = [
  'Plans changed',
  'Found another accommodation',
  'Timing issue',
  'Moving to another location',
  'Rent exceeds budget',
  'Booked by mistake',
  'Other',
];

export default function PgCancelModal({ open, visit, phone, onClose, onCancelled }) {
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

  if (!open || !visit) return null;

  const roomLabel =
    visit.verticalDetails?.preferredRoomType ||
    (visit.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ') ||
    'General Property Visit';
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
        `${PRO_API_BASE}/public/professional/requests/${encodeURIComponent(visit._id)}/cancel`,
        {
          method: 'PATCH',
          headers: getProRequestHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            phone: phone || visit.customerPhone || '',
            reason: finalReason,
          }),
        }
      );
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        throw new Error(json?.message || 'Unable to cancel this property visit right now.');
      }
      setDone(true);
      onCancelled?.(json.data);
    } catch (err) {
      setError(err.message || 'Unable to cancel visit.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pg-cancel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose?.();
      }}
    >
      <div className="w-full sm:max-w-[500px] bg-white rounded-t-lg sm:rounded-lg border border-[#DCE5F2] shadow-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))]">
        <div className="w-10 h-1 rounded-full bg-[#DCE5F2] mx-auto mb-4 sm:hidden" />

        {done ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#166534] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 id="pg-cancel-title" className="text-2xl font-bold text-[#0F172A]">
              Property visit cancelled
            </h2>
            <p className="text-sm text-[#475569]">
              Visit reference <span className="font-semibold text-[#0F172A]">{visit.referenceNo}</span> has been cancelled and the property owner has been notified.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[44px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="pg-cancel-title" className="text-2xl font-bold text-[#0F172A]">
                  Cancel property visit?
                </h2>
                <p className="text-xs font-medium text-[#475569] mt-1">
                  Visit reference: <span className="font-semibold text-[#0F172A]">{visit.referenceNo}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                aria-label="Close cancellation dialog"
                className="w-10 h-10 rounded-md hover:bg-[#EFF6FF] flex items-center justify-center text-[#475569]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 p-3.5 rounded-md bg-[#EFF6FF] border border-[#DCE5F2] flex items-center gap-3.5">
              <img
                src={resolvePgImage(visit.businessImage)}
                alt={visit.businessName || 'PG Property'}
                className="w-16 h-16 rounded-md object-cover border border-[#DCE5F2] shrink-0"
              />
              <div className="min-w-0 space-y-1">
                <div className="text-sm font-bold text-[#0F172A] truncate">
                  {visit.businessName || 'PG Property'}
                </div>
                <div className="text-xs text-[#475569] flex items-center gap-1.5">
                  <BedDouble className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>{roomLabel}</span>
                </div>
                <div className="text-xs text-[#475569] flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  <span>
                    {visit.appointmentDate} at {visit.appointmentTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-sm font-semibold text-[#0F172A] mb-2.5">
                Reason for cancelling <span className="font-normal text-[#475569]">(optional)</span>
              </div>
              <div className="space-y-2">
                {PG_CANCEL_REASONS.map((item) => (
                  <label
                    key={item}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md border cursor-pointer transition-colors ${
                      reason === item
                        ? 'bg-[#DBEAFE] border-[#1D4ED8] text-[#0F172A]'
                        : 'bg-white border-[#DCE5F2] text-[#1E293B] hover:bg-[#F3F7FF]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="pg-cancel-reason"
                      value={item}
                      checked={reason === item}
                      onChange={() => setReason(item)}
                      className="accent-[#1D4ED8] w-4 h-4"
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
                  placeholder="Optional note for the property owner..."
                  className="mt-2.5 w-full rounded-md border border-[#DCE5F2] px-3.5 py-2.5 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/30"
                />
              )}
            </div>

            <p className="mt-4 text-xs text-[#475569] bg-[#F3F7FF] border border-[#DCE5F2] rounded-lg px-3 py-2">
              Property visits are free. Cancelling this visit does not affect any room inventory.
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
                className="min-h-[46px] rounded-md bg-[#1D4ED8] hover:bg-[#1E3A8A] text-white font-semibold text-base transition-colors"
              >
                Keep visit
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={loading}
                className="min-h-[46px] rounded-md bg-white border border-[#DCE5F2] text-[#B91C1C] hover:bg-[#FEF2F2] font-semibold text-base transition-colors disabled:opacity-60"
              >
                {loading ? 'Cancelling...' : 'Yes, cancel visit'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
