'use client';

import React, { useState } from 'react';
import { ShieldCheck, KeyRound } from 'lucide-react';
import { requestGuestVerificationOtp, verifyGuestVerificationOtp } from '@/lib/proGuestAuth';

export default function GuestOtpLookupBar({
  accentColor = '#00695C',
  borderColor = '#D9E7DF',
  onVerified,
}) {
  const [phoneInput, setPhoneInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const clean = phoneInput.replace(/\D/g, '').slice(-10);
    if (clean.length < 10) {
      setErr('Enter a valid 10-digit mobile number.');
      return;
    }
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      const res = await requestGuestVerificationOtp(clean);
      if (res?.success) {
        setOtpSent(true);
        setMsg(res.qaHint ? `${res.message} (${res.qaHint})` : res.message);
      } else {
        setErr(res?.message || 'Unable to send OTP.');
      }
    } catch {
      setErr('Network error while sending OTP.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const clean = phoneInput.replace(/\D/g, '').slice(-10);
    if (clean.length < 10 || otpInput.trim().length < 4) {
      setErr('Enter the verification OTP.');
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const res = await verifyGuestVerificationOtp(clean, otpInput.trim());
      if (res?.success && res?.guestToken) {
        setOtpSent(false);
        setOtpInput('');
        setMsg('Mobile verified.');
        onVerified?.(clean);
      } else {
        setErr(res?.message || 'Invalid OTP.');
      }
    } catch {
      setErr('Network error while verifying OTP.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-lg p-3.5 border space-y-2" style={{ borderColor }}>
      <div className="flex items-center gap-2 text-xs font-semibold text-gray-800">
        <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: accentColor }} />
        <span>Verify your booking mobile number via OTP to view private requests</span>
      </div>
      {!otpSent ? (
        <form onSubmit={handleSendOtp} className="flex flex-wrap gap-2">
          <input
            type="tel"
            value={phoneInput}
            onChange={(e) => setPhoneInput(e.target.value)}
            placeholder="10-digit mobile number"
            aria-label="Booking mobile number"
            className="flex-1 min-w-[180px] h-9 px-3 rounded-md border text-xs outline-none"
            style={{ borderColor }}
          />
          <button
            type="submit"
            disabled={busy}
            className="h-9 px-4 rounded-md text-xs font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
          >
            {busy ? 'Sending...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="flex flex-wrap gap-2">
          <div className="flex items-center gap-1.5 flex-1 min-w-[160px] h-9 px-3 rounded-md border" style={{ borderColor }}>
            <KeyRound className="w-3.5 h-3.5 text-gray-500 shrink-0" />
            <input
              type="text"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              placeholder="Enter 6-digit OTP"
              aria-label="Enter verification OTP"
              className="w-full text-xs outline-none bg-transparent"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="h-9 px-4 rounded-md text-xs font-bold text-white disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
          >
            {busy ? 'Verifying...' : 'Verify & View'}
          </button>
          <button
            type="button"
            onClick={() => {
              setOtpSent(false);
              setOtpInput('');
              setErr('');
            }}
            className="h-9 px-3 rounded-md border text-xs font-semibold text-gray-700"
            style={{ borderColor }}
          >
            Change
          </button>
        </form>
      )}
      {msg && <p className="text-[11px] font-medium" style={{ color: accentColor }}>{msg}</p>}
      {err && <p className="text-[11px] font-medium text-red-600">{err}</p>}
    </div>
  );
}
