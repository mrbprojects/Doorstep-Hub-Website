'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, CreditCard, Download, Lock, RefreshCw, ShieldCheck } from 'lucide-react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

const fmtDate = (v) => {
  if (!v) return '--';
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? '--' : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export default function PartnerSubscriptionPage() {
  const { token } = useProviderAuth();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);
  const [history, setHistory] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [autoRenew, setAutoRenew] = useState(null);
  const [branchPrev, setBranchPrev] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [orderPreview, setOrderPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const getTok = () => (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;

  const load = useCallback(async () => {
    const t = getTok();
    if (!t) { setLoading(false); return; }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${t}` };
      const [ov, hist, ar, br] = await Promise.all([
        fetch(`${PRO_API_BASE}/professional-subscriptions/overview`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${PRO_API_BASE}/professional-subscriptions/history`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${PRO_API_BASE}/professional-subscriptions/auto-renewal`, { headers }).then((r) => r.json()).catch(() => null),
        fetch(`${PRO_API_BASE}/professional-subscriptions/branch-addon/preview`, { headers }).then((r) => r.json()).catch(() => null),
      ]);
      const ovData = ov?.data || null;
      setOverview(ovData);
      setHistory(hist?.data?.history || []);
      setInvoices(hist?.data?.invoices || ovData?.recentInvoices || []);
      setAutoRenew(ar?.data || null);
      setBranchPrev(br?.data || null);
      if (ovData?.plans?.length && !selectedPlanId) {
        const annual = ovData.plans.find((p) => Number(p.duration) === 12) || ovData.plans[0];
        if (annual) setSelectedPlanId(annual._id);
      }
    } finally {
      setLoading(false);
    }
  }, [token, selectedPlanId]);

  useEffect(() => { load(); }, [load]);

  const handleReviewPlan = async () => {
    const t = getTok();
    if (!t || !selectedPlanId) return;
    setBusy(true);
    try {
      const res = await fetch(`${PRO_API_BASE}/professional-subscriptions/orders/preview`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlanId }),
      }).then((r) => r.json());
      if (res?.success) {
        setOrderPreview(res.data);
        setTab('review');
      } else {
        setMsg(res?.message || 'Unable to preview plan.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handlePaySandbox = async () => {
    const t = getTok();
    if (!t || !selectedPlanId) return;
    setBusy(true);
    setMsg('');
    try {
      const ord = await fetch(`${PRO_API_BASE}/professional-subscriptions/orders`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId: selectedPlanId, sandboxMode: true }),
      }).then((r) => r.json());
      if (!ord?.success) {
        setMsg(ord?.message || 'Unable to create order.');
        return;
      }
      const ver = await fetch(`${PRO_API_BASE}/professional-subscriptions/orders/verify-payment`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: ord.data._id,
          paidAmount: ord.data.finalPayableAmount,
          providerPaymentRef: `EBZ-WEB-${Date.now().toString().slice(-6)}`,
        }),
      }).then((r) => r.json());
      setMsg(ver?.message || 'Subscription activated.');
      setTab('overview');
      load();
    } finally {
      setBusy(false);
    }
  };

  const toggleAutoRenew = async (enable) => {
    const t = getTok();
    if (!t) return;
    setBusy(true);
    try {
      const url = enable
        ? `${PRO_API_BASE}/professional-subscriptions/auto-renewal/setup`
        : `${PRO_API_BASE}/professional-subscriptions/auto-renewal/disable`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(enable ? { explicitConsent: true, sandboxMode: true } : {}),
      }).then((r) => r.json());
      setMsg(res?.message || (enable ? 'AutoPay setup updated.' : 'Auto-renewal disabled.'));
      load();
    } finally {
      setBusy(false);
    }
  };

  const downloadInvoice = async (inv) => {
    const t = getTok();
    if (!t || !inv?._id) return;
    const res = await fetch(`${PRO_API_BASE}/professional-subscriptions/invoices/${inv._id}/pdf`, {
      headers: { Authorization: `Bearer ${t}` },
    });
    if (!res.ok) { setMsg('Failed to download invoice PDF.'); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${inv.invoiceNumber || 'subscription_invoice'}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const sub = overview?.subscription || {};
  const isTrial = sub.status === 'free_trial';
  const isPaid = sub.status === 'active';
  const remainingDays = Number(sub.remainingDays || 0);
  const totalDays = isTrial ? Number(sub.trialDurationDays || 90) : Math.max(30, Number(sub.durationMonths || 12) * 30);
  const pct = Math.min(100, Math.max(0, Math.round((remainingDays / Math.max(1, totalDays)) * 100)));
  const radius = 44;
  const circ = 2 * Math.PI * radius;
  const dashOffset = circ - (pct / 100) * circ;

  return (
    <ProfessionalPortalShell title="Subscription & Plans" subtitle="0% Booking Commission • Direct Customer Payments">
      {msg && (
        <div className="bg-[#E6F5EE] border border-[#DCE5E9] text-[#00695C] text-xs font-semibold p-3 rounded-lg">
          {msg}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DCE5E9] pb-2">
        {[
          { id: 'overview', label: 'Current Subscription' },
          { id: 'plans', label: 'Subscription Plans' },
          ...(orderPreview ? [{ id: 'review', label: 'Review Upgrade' }] : []),
          { id: 'autorenew', label: 'Auto-Renewal' },
          { id: 'invoices', label: `Invoices & History (${invoices.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              tab === t.id ? 'bg-[#00796B] text-white' : 'bg-white border border-[#DCE5E9] text-[#334155] hover:bg-[#F5F7FA]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white border border-[#DCE5E9] rounded-xl p-8 text-center text-sm text-[#475569]">
          Loading subscription details...
        </div>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="space-y-4">
              <div className="bg-[#E6F5EE] border border-[#DCE5E9] rounded-xl p-6 flex flex-wrap items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90">
                      <circle cx="56" cy="56" r={radius} stroke="#DCE5E9" strokeWidth="8" fill="none" />
                      <circle
                        cx="56"
                        cy="56"
                        r={radius}
                        stroke="#00796B"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={circ}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <div className="text-2xl font-extrabold text-[#0F172A]">{remainingDays}</div>
                      <div className="text-[11px] font-semibold text-[#334155]">days left</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide text-[#00695C]">
                      {isPaid ? sub.planName : isTrial ? 'Your 90-Day Free Trial' : 'Trial Eligible'}
                    </div>
                    <div className="text-lg font-extrabold text-[#0F172A] mt-1">
                      {sub.startDate ? `${fmtDate(sub.startDate)} – ${fmtDate(sub.endDate)}` : 'Activates automatically on KYC + Activation'}
                    </div>
                    <p className="text-xs text-[#334155] mt-1 max-w-md">
                      {isTrial
                        ? 'Unlock additional branches, independent pricing, and grow your business with a paid plan.'
                        : '0% booking commission • Customers pay your business directly.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setTab('plans')}
                      className="mt-3 px-4 py-2 rounded-lg bg-[#00796B] hover:bg-[#00695C] text-white text-xs font-bold"
                    >
                      Explore plans
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-white border border-[#DCE5E9] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0F172A]">Business status</h3>
                <div className="divide-y divide-[#DCE5E9] text-xs">
                  <div className="py-2.5 flex items-center gap-2 text-[#0F172A]">
                    <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                    <span>{isPaid || isTrial ? 'KYC approved & Business active' : 'Complete KYC & Business Activation to start 90-day trial'}</span>
                  </div>
                  <div className="py-2.5 flex items-center gap-2 text-[#0F172A]">
                    {branchPrev?.eligible ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                        <span>Additional branches eligible (50% of main plan: ₹{branchPrev?.branchCatalog?.sixMonths} / 6M • ₹{branchPrev?.branchCatalog?.annual} / yr)</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 text-[#475569]" />
                        <span>Additional branches require a 6-month or annual paid plan.</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-[#E6F5EE] border border-[#DCE5E9] rounded-lg px-4 py-2.5 text-xs font-medium text-[#0F172A]">
                No automatic charges during free trial. Auto-renewal is optional and off by default.
              </div>
            </div>
          )}

          {tab === 'plans' && (
            <div className="space-y-4">
              {isTrial && (
                <div className="bg-[#E6F5EE] border border-[#DCE5E9] text-[#00695C] text-xs font-bold px-4 py-2.5 rounded-lg">
                  90-day trial • {remainingDays} days left (unused trial days are preserved when you upgrade early)
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(overview?.plans || []).map((p) => {
                  const selected = selectedPlanId === p._id;
                  const isBest = Number(p.duration) === 12;
                  return (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => setSelectedPlanId(p._id)}
                      className={`text-left rounded-xl p-5 border transition ${
                        selected ? 'bg-[#E6F5EE] border-[#00796B] ring-1 ring-[#00796B]' : 'bg-white border-[#DCE5E9] hover:border-[#00796B]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-[#0F172A]">
                          {Number(p.duration) === 1 ? 'Monthly' : Number(p.duration) === 6 ? '6 months' : 'Annual'}
                        </span>
                        {isBest && (
                          <span className="px-2 py-0.5 rounded bg-[#00796B] text-white text-[10px] font-bold">Best value</span>
                        )}
                      </div>
                      <div className="text-2xl font-extrabold text-[#0F172A] mt-2">
                        ₹{Number(p.offerPrice ?? p.actualPrice).toLocaleString('en-IN')}
                      </div>
                      <div className="text-xs text-[#475569] mt-0.5">
                        {Number(p.duration) === 1 ? 'per month' : Number(p.duration) === 6 ? 'for 6 months' : 'per year'} (excl. 18% GST)
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="bg-white border border-[#DCE5E9] rounded-xl p-5 text-xs text-[#334155] space-y-1.5">
                <div className="font-bold text-sm text-[#0F172A] mb-2">Included benefits</div>
                <div>• One main business location (additional branches sold separately at 50%)</div>
                <div>• Unlimited customer enquiries &amp; booking requests</div>
                <div>• 0% booking commission — customers pay you directly</div>
              </div>
              <button
                type="button"
                disabled={busy || !selectedPlanId}
                onClick={handleReviewPlan}
                className="w-full md:w-auto px-6 py-3 rounded-lg bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-bold disabled:opacity-50"
              >
                Review selected plan
              </button>
            </div>
          )}

          {tab === 'review' && orderPreview && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="bg-white border border-[#DCE5E9] rounded-xl p-5">
                  <div className="text-xs font-bold text-[#475569] uppercase">Your selection</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-[#0F172A]">{orderPreview.plan?.planName} • 1 location</span>
                    <button type="button" onClick={() => setTab('plans')} className="text-xs font-bold text-[#00796B] underline">
                      Edit
                    </button>
                  </div>
                </div>
                {orderPreview.remainingTrialDaysPreserved > 0 && (
                  <div className="bg-[#E6F5EE] border border-[#DCE5E9] rounded-xl p-4 text-xs text-[#00695C] font-semibold">
                    Keep your {orderPreview.remainingTrialDaysPreserved} trial days — paid features start immediately, valid through {fmtDate(orderPreview.projectedValidityEnd)}.
                  </div>
                )}
              </div>
              <div className="bg-white border border-[#DCE5E9] rounded-xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-[#0F172A]">Order summary</h3>
                <div className="flex justify-between text-xs text-[#334155]">
                  <span>Plan base price</span>
                  <span>₹{Number(orderPreview.offerPrice).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#334155]">
                  <span>GST (18%)</span>
                  <span>₹{Number(orderPreview.taxAmount).toFixed(2)}</span>
                </div>
                <div className="border-t border-[#DCE5E9] pt-2 flex justify-between text-sm font-extrabold text-[#0F172A]">
                  <span>Total due today</span>
                  <span>₹{Number(orderPreview.finalPayableAmount).toFixed(2)}</span>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePaySandbox}
                  className="w-full py-3 rounded-lg bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-bold disabled:opacity-50"
                >
                  Pay ₹{Number(orderPreview.finalPayableAmount).toFixed(2)}
                </button>
                <div className="text-center text-[11px] text-[#475569]">One-time payment via Easebuzz</div>
              </div>
            </div>
          )}

          {tab === 'autorenew' && (
            <div className="bg-white border border-[#DCE5E9] rounded-xl p-5 space-y-4 max-w-2xl">
              <div className="bg-[#E6F5EE] border border-[#DCE5E9] rounded-lg p-4">
                <div className="font-bold text-sm text-[#0F172A]">{autoRenew?.planName || 'No Active Paid Plan'}</div>
                <div className="text-xs text-[#334155] mt-1">
                  {autoRenew?.remainingDays ?? 0} days left • Valid through {fmtDate(autoRenew?.validThrough)}
                </div>
              </div>
              <div className="flex items-center justify-between border border-[#DCE5E9] rounded-lg p-4">
                <div>
                  <div className="font-bold text-sm text-[#0F172A]">Auto-renewal</div>
                  <div className="text-xs text-[#475569]">
                    Status: {autoRenew?.autoRenewEnabled ? 'Enabled' : 'Off'} • Mandate: {autoRenew?.mandateStatus || 'NOT_ENABLED'}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => toggleAutoRenew(!autoRenew?.autoRenewEnabled)}
                  className="px-4 py-2 rounded-lg bg-[#00796B] text-white text-xs font-bold"
                >
                  {autoRenew?.autoRenewEnabled ? 'Disable Auto-Renewal' : 'Review AutoPay setup'}
                </button>
              </div>
              <div className="text-xs text-[#334155] space-y-1">
                <div className="font-bold text-[#0F172A]">How it works</div>
                <div>1. Review the renewal amount</div>
                <div>2. Authorise an explicit payment mandate</div>
                <div>3. Receive reminders before renewal</div>
              </div>
            </div>
          )}

          {tab === 'invoices' && (
            <div className="bg-white border border-[#DCE5E9] rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#0F172A]">Subscription Invoices ({invoices.length})</h3>
              {invoices.length === 0 ? (
                <p className="text-xs text-[#475569]">No subscription invoices generated yet.</p>
              ) : (
                <div className="divide-y divide-[#DCE5E9]">
                  {invoices.map((inv) => (
                    <div key={inv._id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="font-bold text-[#0F172A]">{inv.invoiceNumber} — {inv.planName}</div>
                        <div className="text-[#475569]">Date: {inv.invoiceDate} • Total: ₹{inv.totalAmount}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => downloadInvoice(inv)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DCE5E9] text-[#00796B] font-bold hover:bg-[#E6F5EE]"
                      >
                        <Download className="w-3.5 h-3.5" /> Download PDF
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </ProfessionalPortalShell>
  );
}
