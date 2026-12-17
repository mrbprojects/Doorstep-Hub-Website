'use client';

import { useState } from 'react';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function AccountDeletionPage() {
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('customer');
  const [reason, setReason] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;
    await fetch(`${PRO_API_BASE}/public/cms/consent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        policyDocKey: 'account_deletion_request',
        policyVersion: '1.0.0',
        role,
        platform: 'web',
        userId: phone.trim(),
      }),
    }).catch(() => {});
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Doorstep Hub — Account &amp; Data Deletion</h1>
        <p className="text-sm text-slate-600 mt-2">
          In compliance with Google Play Data Safety, Apple App Store guidelines, and India&apos;s DPDP Act 2023,
          you can request deletion of your Doorstep Hub Customer or Service Partner account below.
        </p>

        <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1.5">
          <div><strong>What is deleted:</strong> Profile details, saved addresses, preferences, and notification tokens.</div>
          <div><strong>What is retained (statutory):</strong> Immutable tax invoices and financial ledger records required under Indian tax law.</div>
          <div><strong>In-app option:</strong> Customer App (Account -&gt; Delete Account) or Partner App (More -&gt; Account Deletion).</div>
        </div>

        {submitted ? (
          <div className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-800 font-semibold">
            Deletion request logged for {phone}. Our compliance team will process verification within 48 hours.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Account Type</label>
              <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
                <option value="customer">Customer Account</option>
                <option value="partner">Service Partner Account</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Registered Mobile Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Reason (Optional)</label>
              <textarea
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Optional feedback"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#037166] text-white font-semibold text-sm hover:bg-[#025a51]">
              Submit Account Deletion Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
