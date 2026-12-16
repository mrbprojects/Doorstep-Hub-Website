'use client';

import { useEffect, useState } from 'react';
import { ProfessionalPortalShell } from '@/components/partner/ProfessionalPortalShell';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import { PRO_API_BASE } from '@/lib/proApiBase';

export default function PartnerReviewsPage() {
  const { token } = useProviderAuth();
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const t = (typeof window !== 'undefined' ? sessionStorage.getItem('pro_scoped_token') : '') || token;
    if (!t) return;
    fetch(`${PRO_API_BASE}/professional-growth/reviews`, { headers: { Authorization: `Bearer ${t}` } })
      .then((r) => r.json())
      .then((j) => setReviews(Array.isArray(j?.data?.reviews) ? j.data.reviews : []))
      .catch(() => {});
  }, [token]);

  return (
    <ProfessionalPortalShell title="Customer Reviews & Moderation" subtitle="View verified customer ratings and publish authorised responses">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        {reviews.length === 0 ? (
          <p className="text-xs text-slate-500">No customer reviews recorded yet.</p>
        ) : (
          reviews.map((r, i) => (
            <div key={r._id || i} className="border border-slate-200 rounded-xl p-3 text-xs">
              <div className="font-bold text-slate-900">{r.customerName || 'Customer'} • {r.rating || 5}★</div>
              <div className="text-slate-600 mt-1">{r.comment || 'Great service'}</div>
            </div>
          ))
        )}
      </div>
    </ProfessionalPortalShell>
  );
}
