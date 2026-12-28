'use client';

import { useCallback, useEffect, useState } from 'react';
import { Flag, MessageSquare, RefreshCw, Star } from 'lucide-react';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { getProToken, PRO_API_BASE, proFetchJson } from '@/lib/proApiBase';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import {
  EmptyState,
  KPIStatCard,
  LoadingSkeleton,
  SearchInput,
  SectionCard,
  StatusBadge,
} from '@/components/partner/PartnerDesignSystem';

export default function PartnerReviewsPage() {
  const { token } = useProviderAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [replyFor, setReplyFor] = useState('');
  const [replyText, setReplyText] = useState('');
  const [msg, setMsg] = useState('');

  const effectiveToken = getProToken(token);

  const load = useCallback(async () => {
    if (!effectiveToken) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await proFetchJson('/professional-growth/reviews', {
        headers: { Authorization: `Bearer ${effectiveToken}` },
      });
      const list = r?.json?.data?.reviews || r?.json?.data || [];
      setReviews(Array.isArray(list) ? list : []);
    } finally {
      setLoading(false);
    }
  }, [effectiveToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleReply = async (reviewId) => {
    if (!replyText.trim() || !effectiveToken) return;
    const r = await fetch(`${PRO_API_BASE}/professional-growth/reviews/${reviewId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ response: replyText.trim() }),
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || 'Reply posted.');
    setReplyFor('');
    setReplyText('');
    load();
  };

  const handleReport = async (reviewId) => {
    if (!effectiveToken) return;
    const r = await fetch(`${PRO_API_BASE}/professional-growth/reviews/${reviewId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${effectiveToken}` },
      body: JSON.stringify({ reason: 'Flagged by partner for moderation' }),
    }).then((x) => x.json()).catch(() => null);
    setMsg(r?.message || 'Review flagged for Super Admin moderation.');
    load();
  };

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1)
    : '—';

  const filtered = reviews.filter((r) => {
    const q = search.trim().toLowerCase();
    return !q || JSON.stringify(r).toLowerCase().includes(q);
  });

  return (
    <ProfessionalPortalShell title="Customer Reviews & Ratings" subtitle="Respond to verified customer reviews and flag inappropriate content">
      {msg && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-[8px] px-4 py-2.5 text-xs font-semibold text-[#15803D] flex items-center justify-between">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg('')} className="underline">Close</button>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        <KPIStatCard label="Total Reviews" value={reviews.length} icon={Star} accent="#B45309" />
        <KPIStatCard label="Average Rating" value={avgRating} subtext="Out of 5.0" icon={Star} accent="#15803D" />
        <KPIStatCard label="Replied" value={reviews.filter((r) => Boolean(r.partnerResponse || r.reply)).length} icon={MessageSquare} />
      </div>

      <SectionCard
        title={`Customer Feedback (${filtered.length})`}
        action={
          <div className="flex items-center gap-2">
            <SearchInput value={search} onChange={setSearch} placeholder="Search reviews..." className="w-44" />
            <button type="button" onClick={load} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-[#E2E8F0] text-xs font-semibold">
              <RefreshCw className="w-3.5 h-3.5 text-[#037166]" />
            </button>
          </div>
        }
      >
        {loading ? (
          <LoadingSkeleton rows={4} />
        ) : filtered.length === 0 ? (
          <EmptyState title="No customer reviews yet" description="Verified customer ratings from your public profile will appear here." />
        ) : (
          <div className="space-y-3">
            {filtered.map((rev, i) => (
              <div key={rev._id || i} className="border border-[#E2E8F0] rounded-[10px] p-4 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-[#172B3A]">{rev.customerName || 'Customer'} • {rev.rating || 5} ★</div>
                  <StatusBadge status={rev.moderationStatus || 'published'} />
                </div>
                <p className="text-[#64748B]">{rev.comment || rev.review || '—'}</p>
                {(rev.partnerResponse || rev.reply) && (
                  <div className="p-2.5 rounded-[6px] bg-[#F5F7FA] border border-[#E2E8F0] text-[#172B3A]">
                    <strong>Your Reply:</strong> {rev.partnerResponse || rev.reply}
                  </div>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <button type="button" onClick={() => setReplyFor(rev._id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-[#E2E8F0] font-semibold text-[#037166]">
                    <MessageSquare className="w-3 h-3" /> Reply
                  </button>
                  <button type="button" onClick={() => handleReport(rev._id)} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] border border-red-200 font-semibold text-[#DC2626]">
                    <Flag className="w-3 h-3" /> Report
                  </button>
                </div>
                {replyFor === rev._id && (
                  <div className="flex gap-2 pt-2">
                    <input value={replyText} onChange={(e) => setReplyText(e.target.value)} placeholder="Write partner response..." className="flex-1 border border-[#E2E8F0] rounded-[6px] px-3 py-1.5 text-xs" />
                    <button type="button" onClick={() => handleReply(rev._id)} className="px-3 py-1.5 rounded-[6px] bg-[#037166] text-white font-semibold">Post</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </ProfessionalPortalShell>
  );
}
