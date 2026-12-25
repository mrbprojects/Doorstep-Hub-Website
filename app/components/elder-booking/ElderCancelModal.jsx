'use client';

import { useState, useEffect } from 'react';
import { X, Calendar, HeartHandshake, AlertCircle, CheckCircle2 } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { getProRequestHeaders } from '@/lib/proGuestAuth';

const ELDER_CANCEL_REASONS = [
  'Plans changed',
  'Family member unavailable',
  'Timing issue',
  'Found another care facility',
  'Booked by mistake',
  'Other',
];

export default function ElderCancelModal({ open, visit, phone, onClose, onCancelled }) {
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

  const tourLabel =
    visit.verticalDetails?.tourType ||
    (visit.selectedServices || []).map((s) => s.name).filter(Boolean).join(', ') ||
    'General facility tour';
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
        throw new Error(json?.message || 'Unable to cancel this facility visit right now.');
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#122D24]/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="elder-cancel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onClose?.();
      }}
    >
      <div className="w-full sm:max-w-[500px] bg-white rounded-t-lg sm:rounded-lg border border-[#D9E7DF] shadow-2xl max-h-[92vh] overflow-y-auto p-4 sm:p-5 pb-[max(20px,env(safe-area-inset-bottom,0px))]">
        <div className="w-10 h-1 rounded-full bg-[#D9E7DF] mx-auto mb-4 sm:hidden" />

        {done ? (
          <div className="text-center py-4 space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#E6F5EE] text-[#00796B] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h2 id="elder-cancel-title" className="text-2xl font-bold text-[#122D24]">
              Facility visit cancelled
            </h2>
            <p className="text-sm text-[#52645E]">
              Your scheduled facility visit (<strong className="text-[#122D24]">{visit.referenceNo}</strong>) has been cancelled. You can request another visit later.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="elder-cancel-title" className="text-2xl font-bold text-[#122D24]">
                  Cancel this visit?
                </h2>
                <p className="text-sm text-[#52645E] mt-1">
                  Your scheduled facility visit will be cancelled. You can request another visit later.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                aria-label="Close cancellation dialog"
                className="w-11 h-11 rounded-md hover:bg-[#F0F9F4] flex items-center justify-center text-[#52645E] shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 p-4 rounded-md bg-[#F0F9F4] border border-[#D9E7DF] space-y-1.5">
              <div className="text-sm font-bold text-[#122D24]">
                {visit.businessName || 'Elder Care Facility'} · {visit.referenceNo}
              </div>
              <div className="text-xs text-[#52645E] flex items-center gap-1.5">
                <HeartHandshake className="w-4 h-4 text-[#00796B]" />
                <span>{tourLabel}</span>
              </div>
              <div className="text-xs text-[#52645E] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#00796B]" />
                <span>
                  {visit.appointmentDate} at {visit.appointmentTime}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <div className="text-sm font-semibold text-[#122D24] mb-2.5">
                Reason for cancelling <span className="font-normal text-[#52645E]">(optional)</span>
              </div>
              <div className="space-y-2">
                {ELDER_CANCEL_REASONS.map((item) => (
                  <label
                    key={item}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md border cursor-pointer transition-colors ${
                      reason === item
                        ? 'bg-[#E6F5EE] border-[#00796B] text-[#122D24]'
                        : 'bg-white border-[#D9E7DF] text-[#334155] hover:bg-[#F0F9F4]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="elder-cancel-reason"
                      value={item}
                      checked={reason === item}
                      onChange={() => setReason(item)}
                      className="accent-[#00796B] w-4 h-4"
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
                  placeholder="Optional note for the care team..."
                  className="mt-2.5 w-full rounded-md border border-[#D9E7DF] px-3.5 py-2.5 text-sm text-[#122D24] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                />
              )}
            </div>

            {error && (
              <div className="mt-3 flex items-center gap-2 text-xs text-[#B42318] bg-[#FEE2E2] px-3 py-2 rounded-lg">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="min-h-[48px] rounded-md bg-[#00796B] hover:bg-[#00695C] text-white font-semibold text-base transition-colors"
              >
                Keep My Visit
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={loading}
                className="min-h-[48px] rounded-md bg-white border border-[#D9E7DF] text-[#B42318] hover:bg-[#FEF2F2] font-semibold text-base transition-colors disabled:opacity-60"
              >
                {loading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
