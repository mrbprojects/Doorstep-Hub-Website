'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { CheckCircle2, Loader2, Shield } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { fetchAmcPlans, fetchMyAmcPurchases, formatInr } from '@/lib/amcApi';
import { getImageUrl } from '@/config/env';

function formatDate(value) {
  if (!value) return null;
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return null;
  }
}

export default function AccountAmcPage() {
  const { user, token, isAuthenticated, loading: authLoading } = useAuth();
  const [plans, setPlans] = useState([]);
  const [myAmc, setMyAmc] = useState({ active: [], purchases: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const userId = user?._id || user?.id || null;
  const phone = String(user?.phone || user?.mobile || '')
    .replace(/\D/g, '')
    .slice(-10);

  useEffect(() => {
    // Wait until auth finishes so we don't refetch on every token/user settle step
    if (authLoading) return undefined;
    // Logged in but profile not ready yet — wait (avoids duplicate /my + /plans calls)
    if (isAuthenticated && !userId && !phone) return undefined;

    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const list = await fetchAmcPlans();
        let purchases = { active: [], purchases: [] };
        if (isAuthenticated && (userId || phone)) {
          purchases = await fetchMyAmcPurchases({ userId, phone, token });
        }
        if (!cancelled) {
          setPlans(list);
          setMyAmc(purchases);
          setError('');
        }
      } catch (e) {
        if (!cancelled) setError(e?.message || 'Failed to load Book AMC Services');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authLoading, isAuthenticated, userId, phone, token]);

  const activeByPlanId = useMemo(() => {
    const map = new Map();
    (myAmc.active || []).forEach((p) => {
      if (p?.amcPlanId) map.set(String(p.amcPlanId), p);
    });
    return map;
  }, [myAmc]);

  const hasAnyActive = (myAmc.active || []).length > 0;

  return (
    <div className="space-y-3.5">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border border-[#C6D8DA] border-t-[3px] border-t-[#064846] rounded-[7px] px-4 py-3 shadow-xs"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-[5px] bg-[#EAF6F4] border border-[#BFD5D7] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4 text-[#064846]" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#0F172A]">Book AMC Services</h1>
            <p className="text-[#475569] text-xs">
              {hasAnyActive
                ? 'Your active AMC is highlighted below. Browse other plans anytime.'
                : 'Browse annual maintenance packages and enquire for activation.'}
            </p>
          </div>
        </div>
      </motion.div>

      {hasAnyActive ? (
        <div className="rounded-[6px] border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900">
          You already have an <span className="font-bold">active AMC</span>
          {(myAmc.active[0]?.planName && (
            <>
              : <span className="font-semibold">{myAmc.active[0].planName}</span>
            </>
          )) ||
            null}
          {myAmc.active[0]?.expireDate ? (
            <> · valid till {formatDate(myAmc.active[0].expireDate)}</>
          ) : null}
        </div>
      ) : null}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-[#00796B]" />
        </div>
      ) : error ? (
        <div className="bg-white border border-red-200 rounded-[7px] p-4 text-red-600 text-sm">{error}</div>
      ) : plans.length === 0 ? (
        <div className="bg-white border border-[#C6D8DA] rounded-[7px] p-4 text-[#475569] text-sm">
          No Book AMC Services available yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {plans.map((plan) => {
            const mrp = Number(plan.mrp ?? 0);
            const offer = Number(plan.offerPrice ?? 0);
            const save = Math.max(0, mrp - offer);
            const purchase = activeByPlanId.get(String(plan._id));
            const isActive = !!purchase;

            return (
              <Link
                key={plan._id || plan.slug}
                href={`/amc/${plan.slug}`}
                className={`relative bg-white rounded-[7px] overflow-hidden transition-all flex flex-col ${isActive
                  ? 'border-2 border-emerald-500 shadow-sm'
                  : 'border border-[#C6D8DA] hover:border-[#00796B] hover:shadow-sm'
                  }`}
              >
                {isActive ? (
                  <span className="absolute right-2.5 top-2.5 inline-flex items-center rounded-[4px] bg-emerald-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white z-10">
                    Active
                  </span>
                ) : null}

                {/* Banner Image */}
                <div className="w-full h-36 bg-[#F8FAFB] relative border-b border-[#DCE6E8] flex-shrink-0">
                  <Image
                    src={getImageUrl(plan.image)}
                    alt={plan.name}
                    className="w-full h-full object-contain"
                   width={500} height={300} />
                </div>

                <div className="p-3.5 flex-grow flex flex-col">
                  <p className="font-bold text-[#0F172A] text-sm line-clamp-1">{plan.name}</p>
                  {plan.description ? (
                    <p className="mt-1 text-xs text-[#475569] line-clamp-2">{plan.description}</p>
                  ) : null}

                  {isActive && purchase?.expireDate ? (
                    <p className="mt-1.5 text-xs font-semibold text-emerald-800">
                      Valid till {formatDate(purchase.expireDate)}
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex items-end gap-2">
                    <span className="text-lg font-extrabold text-[#064846]">{formatInr(offer)}</span>
                    {mrp > offer ? (
                      <span className="text-xs text-gray-400 line-through pb-0.5">{formatInr(mrp)}</span>
                    ) : null}
                    {save > 0 ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[4px] px-1.5 py-0.5 ml-auto">
                        Save {formatInr(save)}
                      </span>
                    ) : null}
                  </div>

                  <ul className="mt-3 space-y-1 flex-grow">
                    {(isActive && purchase?.entitlements?.length
                      ? purchase.entitlements
                      : plan.benefits || []
                    )
                      .slice(0, 4)
                      .map((b) => {
                        const title = b.title;
                        const unlimited = !!b.unlimited;
                        const remaining =
                          b.remainingQty != null ? b.remainingQty : b.quantityPerYear;
                        const total = b.totalQty != null ? b.totalQty : b.quantityPerYear;
                        return (
                          <li key={b._id || title} className="flex gap-1.5 text-xs text-[#334155]">
                            <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 text-[#00796B] shrink-0" />
                            <span>
                              {title}
                              {unlimited
                                ? ' (Unlimited)'
                                : isActive && remaining != null && total != null
                                  ? ` (${remaining}/${total} left)`
                                  : total
                                    ? ` (${total}/yr)`
                                    : ''}
                            </span>
                          </li>
                        );
                      })}
                  </ul>

                  <span
                    className={`mt-3 inline-flex items-center justify-center w-full py-2 rounded-[5px] text-xs font-bold text-white transition-colors ${isActive ? 'bg-emerald-600' : 'bg-[#064846]'
                      }`}
                  >
                    {isActive ? 'See Details →' : 'View Details →'}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
