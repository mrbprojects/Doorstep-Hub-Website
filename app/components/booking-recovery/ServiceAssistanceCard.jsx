'use client';

import React, { useState, useRef } from 'react';
import { PhoneCall, CheckCircle2, MessageSquare, HelpCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const RAW_API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  'https://api.doorstephub.com'
).replace(/\/+$/, '');
const API_ORIGIN = RAW_API_BASE.replace(/\/v1\/dhubApi$/i, '');

export default function ServiceAssistanceCard({
  defaultName = '',
  defaultMobile = '',
  serviceName = 'Appliance Repair',
  city = '',
  source = 'website_booking',
  onContinueBooking,
}) {
  const { token } = useAuth();
  const [whatsappPermission, setWhatsappPermission] = useState(false); // Unchecked by default
  const [mobile, setMobile] = useState(defaultMobile);
  const [customerName, setCustomerName] = useState(defaultName);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const idempotencyRef = useRef(
    `sr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const effectiveMobile = String(mobile || defaultMobile || '').replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(effectiveMobile)) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!city || !String(city).trim()) {
      setError('Please select your service city first.');
      return;
    }

    setSubmitting(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`${API_ORIGIN}/v1/dhubApi/web/leads/service-assistance`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName: String(customerName || defaultName || 'Customer').trim(),
          mobile: effectiveMobile,
          serviceName: String(serviceName || 'Appliance Repair').trim(),
          city: String(city).trim(),
          source,
          whatsappPermission,
          idempotencyKey: idempotencyRef.current,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setError(json?.message || 'Could not submit your assistance request. Please try again.');
        return;
      }
      setConfirmation(json.data || {});
    } catch {
      setError('Network error while submitting your request. Your normal booking is unaffected.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    const waSubmitted = confirmation.whatsappStatus === 'PROVIDER_ACCEPTED';
    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-4 rounded-md border border-teal-200 bg-[#F0FAF8] p-4 text-slate-900"
      >
        <div className="flex items-start gap-2.5">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#037166]" />
          <div className="min-w-0 flex-1">
            <h4 className="text-sm font-semibold text-[#102E2C]">Service Request Received</h4>
            <p className="mt-1 text-xs leading-relaxed text-[#334155]">
              Your request for <strong>{confirmation.serviceName || serviceName}</strong> has been registered.
            </p>
            <div className="mt-2 space-y-0.5 text-xs text-[#102E2C]">
              <div>
                <strong>Request ID:</strong> {confirmation.requestRef}
              </div>
              <div>
                <strong>Location:</strong> {confirmation.city || city}
              </div>
            </div>
            <p className="mt-2 text-xs text-[#475569]">
              Our support team will assist you with your request.
              {waSubmitted
                ? ' A WhatsApp confirmation has been submitted.'
                : ' No booking or payment has been placed automatically.'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {onContinueBooking ? (
                <button
                  type="button"
                  onClick={onContinueBooking}
                  className="rounded bg-[#037166] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#025a52]"
                >
                  Continue Booking
                </button>
              ) : null}
              <a
                href="tel:8886688666"
                className="inline-flex items-center gap-1.5 rounded border border-[#037166] bg-white px-3 py-1.5 text-xs font-semibold text-[#037166] hover:bg-[#F0FAF8]"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                Call Support
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Optional service assistance"
      className="mt-4 rounded-md border border-slate-200 bg-slate-50 p-3.5 text-slate-900"
    >
      <div className="flex items-start gap-2">
        <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#037166]" />
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-bold text-slate-900">Need help with your booking?</h4>
          <p className="mt-0.5 text-xs text-slate-600">
            Our support team can assist you with your service request.
          </p>

          <form onSubmit={handleSubmit} className="mt-3 space-y-2.5">
            {!defaultMobile ? (
              <div className="grid grid-cols-1 gap-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  aria-label="Your full name"
                  required
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#037166]"
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  aria-label="10-digit mobile number"
                  required
                  className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#037166]"
                />
              </div>
            ) : null}

            <label className="flex cursor-pointer items-start gap-2 text-xs leading-snug text-slate-700">
              <input
                type="checkbox"
                checked={whatsappPermission}
                onChange={(e) => setWhatsappPermission(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400 text-[#037166] accent-[#037166]"
              />
              <span>
                Send my service request confirmation and any callback I request on WhatsApp.
              </span>
            </label>

            {error ? (
              <p role="alert" className="text-xs font-medium text-red-600">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded border border-[#037166] bg-white px-3.5 py-2 text-xs font-semibold text-[#037166] transition hover:bg-[#037166] hover:text-white disabled:opacity-60"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              {submitting ? 'Submitting...' : 'Request Assistance'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
