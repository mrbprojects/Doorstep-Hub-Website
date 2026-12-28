'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, Plus, QrCode, RefreshCw, TrendingUp } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  KPIStatCard,
  LoadingSkeleton,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerGrowthPage() {
  const { token } = useProviderAuth();
  const [readiness, setReadiness] = useState(null);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [offerTitle, setOfferTitle] = useState('');
  const [discountPct, setDiscountPct] = useState('10');
  const [msg, setMsg] = useState('');

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${effectiveToken}` };
      const [rRes, oRes] = await Promise.all([
        proFetchJson('/professional-growth/readiness', { headers }),
        proFetchJson('/professional-growth/offers', { headers }).catch(() => null),
      ]);
      setReadiness(rRes?.json?.data || null);
      const list = oRes?.json?.data?.offers || oRes?.json?.data || [];
      setOffers(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const publicSlug = readiness?.publicSlug || '';
  const publicUrl = typeof window !== 'undefined' && publicSlug ? `${window.location.origin}/b/${publicSlug}` : '';

  const copyLink = () => {
    if (!publicUrl) return;
    navigator.clipboard?.writeText(publicUrl);
    setMsg('Public profile URL copied to clipboard.');
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    if (!offerTitle.trim() || !effectiveToken) return;
    const r = await fetch(`${PRO_API_BASE}/professional-growth/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ title: offerTitle.trim(), discountPercent: Number(discountPct || 0), status: 'active' }),
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || (r?.success ? 'Promotional offer created.' : 'Failed to create offer.'));
    if (r?.success) {
      setOfferTitle('');
      load();
    }
  };

  return (
    <ProfessionalPortalShell title="Grow My Business & Promotions" subtitle="Share your verified public profile, QR link & promotional offers">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <KPIStatCard label="Profile Readiness" value={`${readiness?.score ?? readiness?.readinessScore ?? 0}/100`} icon={TrendingUp} />
        <KPIStatCard label="Active Offers" value={offers.filter((o) => o.status === 'active').length} icon={QrCode} accent="#15803D" />
        <KPIStatCard label="Public Slug" value={publicSlug || 'Pending'} icon={ExternalLink} />
      </div>

      <SectionCard
        title="Public Business Profile & Share Link"
        action={
          <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5 text-[#037166]" /> Refresh
          </button>
        }
      >
        {publicSlug ? (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-[8px] bg-[#F5F7FA] border border-[#E2E8F0] text-xs">
            <div className="font-mono text-[#172B3A] truncate">{publicUrl}</div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={copyLink} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] bg-[#037166] text-white font-semibold">
                <Copy className="w-3.5 h-3.5" /> Copy Link
              </button>
              <Link href={`/b/${publicSlug}`} target="_blank" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[6px] border border-[#E2E8F0] bg-white font-semibold text-[#172B3A]">
                <ExternalLink className="w-3.5 h-3.5" /> Open Profile
              </Link>
            </div>
          </div>
        ) : (
          <EmptyState title="Public profile not published yet" description="Complete KYC and publication to activate your customer-facing profile link." />
        )}
      </SectionCard>

      <SectionCard title="Promotional Offers">
        <form onSubmit={handleCreateOffer} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
          <input value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} placeholder="Offer Title (e.g. 15% Off First Visit)" required className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <input type="number" min="0" max="90" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} placeholder="Discount %" className="border border-[#E2E8F0] rounded-[6px] px-3 py-2 text-xs" />
          <button type="submit" className="inline-flex items-center justify-center gap-1.5 rounded-[6px] bg-[#037166] text-white text-xs font-semibold px-3 py-2 hover:bg-[#005A52]">
            <Plus className="w-3.5 h-3.5" /> Publish Offer
          </button>
        </form>
        {loading ? (
          <LoadingSkeleton rows={3} />
        ) : offers.length === 0 ? (
          <EmptyState title="No active offers" description="Create promotional offers above to attract more customers." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {offers.map((o, i) => (
              <div key={o._id || i} className="border border-[#E2E8F0] rounded-[8px] p-3 text-xs flex items-center justify-between">
                <div>
                  <div className="font-bold text-[#172B3A]">{o.title}</div>
                  <div className="text-[#64748B]">{o.discountPercent || 0}% discount</div>
                </div>
                <StatusBadge status={o.status || 'active'} />
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </ProfessionalPortalShell>
  );
}
