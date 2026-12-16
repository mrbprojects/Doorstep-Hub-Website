'use client';

import { useCallback, useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified';

export default function PartnerSubscriptionPage() {
  const { token } = useProviderAuth();
  const [overview, setOverview] = useState(null);
  const [history, setHistory] = useState([]);
  const [msg, setMsg] = useState('');

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) return;
    const [ov, hist] = await Promise.all([
      fetch(`${API_BASE}/professional-subscriptions/overview`, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()).catch(() => null),
      fetch(`${API_BASE}/professional-subscriptions/history`, { headers: { Authorization: `Bearer ${t}` } }).then((r) => r.json()).catch(() => null),
    ]);
    setOverview(ov?.data || null);
    setHistory(hist?.data?.history || []);
  }, [token]);

  useEffect(() => { load(); }, [load]);

  const activateTrial = async () => {
    const t = getTok();
    if (!t) return;
    const res = await fetch(`${API_BASE}/professional-subscriptions/activate-trial`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${t}` },
    }).then((r) => r.json()).catch(() => null);
    setMsg(res?.message || 'Trial status checked.');
    load();
  };

  return (
    <ProfessionalPortalShell title="Subscription & Plans" subtitle="Software rental plans • 90-Day Free Trial • 15-Day Grace Period">
      {msg && <div className="bg-emerald-50 border border-emerald-200 text-[#037166] text-xs font-semibold p-3 rounded-xl">{msg}</div>}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase">Current Segment: {overview?.segmentKey || 'Professional'}</div>
          <div className="text-lg font-extrabold text-slate-900 mt-0.5">
            {overview?.subscription?.status ? `Status: ${overview.subscription.status}` : '90-Day Free Trial Eligible'}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Commercial paid checkout is currently disabled pending launch approval. Enjoy 0% booking commission.
          </div>
        </div>
        <button type="button" onClick={activateTrial} className="px-4 py-2.5 rounded-xl bg-[#037166] text-white text-xs font-bold">
          Activate 90-Day Free Trial
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(overview?.plans || []).map((p) => (
          <div key={p._id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-2">
            <div className="font-bold text-slate-900">{p.planName}</div>
            <div className="text-2xl font-extrabold text-[#037166]">₹{p.offerPrice ?? p.actualPrice}</div>
            <div className="text-xs text-slate-500">Duration: {p.duration} month(s) • 0% Booking Commission</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-5">
        <h2 className="text-sm font-bold text-slate-900 mb-3">Subscription History ({history.length})</h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">No subscription history entries yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {history.map((h, i) => (
              <li key={h._id || i} className="p-2.5 border rounded-xl flex justify-between">
                <span className="font-semibold">{h.planName || h.status}</span>
                <span className="text-slate-500">{h.status}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ProfessionalPortalShell>
  );
}
