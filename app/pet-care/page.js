'use client';

import { useState } from 'react';
import { PawPrint, ShieldCheck, CheckCircle2 } from 'lucide-react';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PetCareLandingPage() {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [petDetails, setPetDetails] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const res = await fetch(`${API_BASE}/public/professional/pet_care/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerName, phone, details: { petDetails } }),
    });
    const json = await res.json().catch(() => null);
    if (json?.success) {
      setStatusMsg(`Request submitted (${json.data?.referenceNumber}). ₹0 platform fee — direct partner contact.`);
      setCustomerName('');
      setPhone('');
      setPetDetails('');
    } else {
      setStatusMsg(json?.message || 'Unable to submit request.');
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-[#037166] text-white rounded-2xl p-8 mb-8">
          <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold mb-3">
            <PawPrint className="w-4 h-4" /> Strictly Isolated Pet Care &amp; Grooming
          </div>
          <h1 className="text-3xl font-bold">Pet Grooming, Spa &amp; Boarding</h1>
          <p className="text-emerald-100 mt-2 max-w-2xl">
            Breed &amp; size-transparent grooming, vaccination-verified boarding, and direct booking with ₹0 customer platform fee and 0% commission.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#037166]" /> Pet-First Standards
            </h2>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166]" /> Dedicated pet grooming &amp; boarding (isolated from human salons)</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166]" /> Breed &amp; size-based transparent pricing</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166]" /> Owner-authorised check-in &amp; photo updates</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166]" /> Direct partner payment • ₹0 Doorstep Hub fee</li>
            </ul>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-900">Book Pet Grooming / Boarding</h2>
            <input
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Pet Owner Name"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Mobile Number"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <textarea
              rows={3}
              value={petDetails}
              onChange={(e) => setPetDetails(e.target.value)}
              placeholder="Pet breed, size, vaccination status & preferred date"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            />
            <button type="submit" className="w-full bg-[#037166] text-white font-semibold py-2.5 rounded-lg hover:bg-[#025a51]">
              Send Free Request (₹0 Fee)
            </button>
            {statusMsg && <p className="text-xs font-semibold text-[#037166]">{statusMsg}</p>}
          </form>
        </div>
      </div>
    </main>
  );
}
