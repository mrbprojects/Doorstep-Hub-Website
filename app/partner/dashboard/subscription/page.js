'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'motion/react';
import { Calendar, CreditCard, Download, Loader2, Mail, RefreshCw, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { useProviderAuth } from '@/context/ProviderAuthContext';
import {
    getSubscriptionPlans,
    getSubscriptionHistory,
    purchaseSubscriptionViaWallet,
    initiateSubscriptionGateway,
    resolveProviderMediaUrl,
} from '@/lib/providerAuthApi';

function parseList(res, key = 'data') {
    if (Array.isArray(res)) return res;
    if (Array.isArray(res?.[key])) return res[key];
    if (Array.isArray(res?.history)) return res.history;
    return [];
}

function formatValidity(plan) {
    const days = Number(plan?.validDays ?? plan?.planValidityDays ?? 0);
    const name = String(plan?.name || '').toLowerCase();
    if (!days || days <= 0 || name.includes('life') || name.includes('lifetime')) {
        return 'Lifetime access';
    }
    return `${days} days validity`;
}

function cleanDescription(text = '') {
    return String(text)
        .replace(/<[^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function formatDate(value) {
    if (!value) return '--';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '--';
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function isPlanActive(plan, history = []) {
    const planName = String(plan?.name || '').toLowerCase();
    return history.some((item) => {
        const status = String(item?.status || '').toLowerCase();
        const historyName = String(item?.plansName || item?.planName || '').toLowerCase();
        return status === 'active' && (historyName === planName || historyName.includes(planName));
    });
}

export default function PartnerSubscriptionPage() {
    const { token } = useProviderAuth();
    const [tab, setTab] = useState('plans');
    const [loading, setLoading] = useState(true);
    const [purchasing, setPurchasing] = useState(null);
    const [plans, setPlans] = useState([]);
    const [history, setHistory] = useState([]);
    const [invoiceBusyId, setInvoiceBusyId] = useState(null);

    const apiOrigin = process.env.NEXT_PUBLIC_API_URL || 'https://api.doorstephub.com';

    const activeSub = history.find((h) => String(h.status || '').toLowerCase() === 'active') || null;
    const activeExpiryRaw = activeSub?.expire_date || activeSub?.expiryDate || activeSub?.endDate;
    const activeRemainingDays = activeExpiryRaw
        ? Math.max(0, Math.ceil((new Date(activeExpiryRaw).getTime() - Date.now()) / 86400000))
        : 0;
    const activeProgressPct = activeSub?.isLifetime
        ? 100
        : Math.min(100, Math.max(4, Math.round((activeRemainingDays / 365) * 100)));

    const handleDownloadInvoicePdf = async (itemId, invoiceNo) => {
        setInvoiceBusyId(itemId);
        try {
            const res = await fetch(`${apiOrigin}/v1/dhubApi/service-provider/subscription-purchase/invoice-pdf/${itemId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                toast.error(err.message || 'Unable to download PDF invoice');
                return;
            }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${invoiceNo || `DH-TECH-SUB-${itemId.slice(-6)}`}.pdf`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            toast.success('Invoice PDF downloaded');
        } catch (err) {
            toast.error(err.message || 'Failed to download PDF');
        } finally {
            setInvoiceBusyId(null);
        }
    };

    const handleResendInvoiceEmail = async (itemId) => {
        setInvoiceBusyId(itemId);
        try {
            const res = await fetch(`${apiOrigin}/v1/dhubApi/service-provider/subscription-purchase/resend-invoice/${itemId}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.success) {
                toast.success('Invoice email sent to your registered email');
            } else {
                toast.error(data.message || 'Could not send invoice email');
            }
        } catch (err) {
            toast.error(err.message || 'Failed to send invoice email');
        } finally {
            setInvoiceBusyId(null);
        }
    };

    const load = useCallback(async () => {
        if (!token) return;
        setLoading(true);
        try {
            const [plansRes, historyRes] = await Promise.all([
                getSubscriptionPlans(token),
                getSubscriptionHistory(token),
            ]);
            const rawHistory = parseList(historyRes, 'history');
            const hasActivePaid = rawHistory.some(
                (h) => String(h.status || '').toLowerCase() === 'active' &&
                       !['free', 'trial', 'welcome_bonus'].includes(String(h.type || '').toLowerCase())
            );
            const sanitizedHistory = hasActivePaid
                ? rawHistory.filter(
                      (h) => !['free', 'trial', 'welcome_bonus'].includes(String(h.type || '').toLowerCase()) &&
                             !String(h.plansName || h.planName || '').toLowerCase().includes('welcome plan')
                  )
                : rawHistory;
            setPlans(parseList(plansRes));
            setHistory(sanitizedHistory);
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (!token) return;
        let activeMount = true;
        Promise.all([
            getSubscriptionPlans(token),
            getSubscriptionHistory(token),
        ]).then(([plansRes, historyRes]) => {
            if (!activeMount) return;
            const rawHistory = parseList(historyRes, 'history');
            const hasActivePaid = rawHistory.some(
                (h) => String(h.status || '').toLowerCase() === 'active' &&
                       !['free', 'trial', 'welcome_bonus'].includes(String(h.type || '').toLowerCase())
            );
            const sanitizedHistory = hasActivePaid
                ? rawHistory.filter(
                      (h) => !['free', 'trial', 'welcome_bonus'].includes(String(h.type || '').toLowerCase()) &&
                             !String(h.plansName || h.planName || '').toLowerCase().includes('welcome plan')
                  )
                : rawHistory;
            setPlans(parseList(plansRes));
            setHistory(sanitizedHistory);
        }).finally(() => {
            if (activeMount) setLoading(false);
        });
        return () => { activeMount = false; };
    }, [token]);

    const handleWalletPurchase = async (planId) => {
        setPurchasing(planId);
        try {
            const res = await purchaseSubscriptionViaWallet(token, planId);
            if (res?.success) {
                toast.success('Subscription purchased via wallet');
                load();
            } else {
                toast.error(res?.message || 'Wallet purchase failed');
            }
        } catch (err) {
            toast.error(err.message || 'Wallet purchase failed');
        } finally {
            setPurchasing(null);
        }
    };

    const handleGatewayPurchase = async (planId) => {
        setPurchasing(planId);
        try {
            const res = await initiateSubscriptionGateway(token, planId);
            const accessKey = res?.access_key || res?.accessKey || res?.data?.access_key;
            if (accessKey) {
                const paymentUrl = `https://pay.easebuzz.in/v2/pay/${accessKey}`;
                window.location.href = paymentUrl;
            } else {
                toast.error(res?.message || 'Could not initiate payment');
            }
        } catch (err) {
            toast.error(err.message || 'Payment initiation failed');
        } finally {
            setPurchasing(null);
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-xl font-extrabold text-gray-900">Subscription</h1>
                    <p className="text-xs text-gray-500 mt-0.5">View plans and manage your subscription</p>
                </div>
                <button
                    type="button"
                    onClick={load}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-[#037166] hover:bg-[#037166]/5"
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Refresh
                </button>
            </div>

            {activeSub && !loading && (
                <div className="bg-gradient-to-r from-[#037166] to-[#025951] text-white rounded-2xl p-5 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <span className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/20">
                                Active Subscription
                            </span>
                            <h2 className="text-lg font-extrabold mt-1.5">
                                {activeSub.plansName || activeSub.planName || 'Subscription Plan'}
                            </h2>
                            <p className="text-xs text-white/85 mt-1">
                                Valid until {activeSub.isLifetime ? 'Lifetime' : formatDate(activeExpiryRaw)}
                                {!activeSub.isLifetime && ` • ${activeRemainingDays} day(s) remaining`}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setTab('plans')}
                            className="px-4 py-2 rounded-xl bg-white text-[#037166] text-xs font-extrabold hover:bg-gray-100 transition-colors"
                        >
                            Renew Now (Preserve Remaining Days)
                        </button>
                    </div>
                    {!activeSub.isLifetime && (
                        <div className="mt-4">
                            <div className="h-2 w-full rounded-full bg-white/20 overflow-hidden">
                                <div className="h-full bg-white rounded-full transition-all" style={{ width: `${activeProgressPct}%` }} />
                            </div>
                        </div>
                    )}
                </div>
            )}

            <div className="inline-flex p-1 rounded-full bg-gray-100 border border-gray-200">
                {['plans', 'history'].map((t) => (
                    <button
                        key={t}
                        type="button"
                        onClick={() => setTab(t)}
                        className={`px-5 py-2 rounded-full text-sm font-semibold capitalize transition-all ${
                            tab === t ? 'bg-[#037166] text-white shadow-sm' : 'text-gray-600 hover:text-[#037166]'
                        }`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center py-16">
                    <Loader2 className="w-7 h-7 animate-spin text-[#037166]" />
                </div>
            ) : tab === 'plans' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 items-stretch">
                    {plans.length === 0 ? (
                        <p className="text-gray-500 col-span-full text-center py-12 bg-white border border-gray-200 rounded-xl">
                            No subscription plans available for your service.
                        </p>
                    ) : (
                        plans.map((plan, idx) => {
                            const active = isPlanActive(plan, history);
                            const description = cleanDescription(plan.description);
                            const validity = formatValidity(plan);

                            return (
                                <motion.div
                                    key={plan._id}
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: idx * 0.04 }}
                                    className="flex h-full"
                                >
                                    <div className="flex flex-col h-full w-full bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                                        {plan.image ? (
                                            <div className="relative h-36 bg-gray-100 shrink-0">
                                                <Image
                                                    src={resolveProviderMediaUrl(plan.image)}
                                                    alt={plan.name}
                                                    className="w-full h-full object-cover"
                                                 width={500} height={300} />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                                            </div>
                                        ) : (
                                            <div className="h-3 bg-gradient-to-r from-[#037166] to-[#04a99d] shrink-0" />
                                        )}

                                        <div className="flex flex-col flex-1 p-4 sm:p-5">
                                            <div className="flex items-start justify-between gap-2 mb-3">
                                                <span className="inline-flex px-2.5 py-1 rounded-full bg-[#037166]/10 text-[10px] font-bold uppercase tracking-wide text-[#037166]">
                                                    {plan.serviceName || 'Service Plan'}
                                                </span>
                                                {active && (
                                                    <span className="inline-flex px-2.5 py-1 rounded-full bg-green-100 text-[10px] font-bold uppercase text-green-700">
                                                        Active
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-base font-extrabold text-gray-900 leading-snug line-clamp-2 min-h-[2.75rem]">
                                                {plan.name}
                                            </h3>

                                            <div className="mt-3 mb-4">
                                                <p className="text-2xl sm:text-3xl font-extrabold text-[#037166]">
                                                    ₹{Number(plan.price || 0).toLocaleString('en-IN')}
                                                </p>
                                                <p className="text-xs text-gray-500 mt-1">{validity}</p>
                                            </div>

                                            {description ? (
                                                <p className="text-sm text-gray-600 leading-relaxed line-clamp-4 flex-1 mb-4">
                                                    {description}
                                                </p>
                                            ) : (
                                                <div className="flex-1 mb-4" />
                                            )}

                                            <div className="grid grid-cols-1 gap-2 mt-auto pt-2 border-t border-gray-100">
                                                <button
                                                    type="button"
                                                    disabled={purchasing === plan._id}
                                                    onClick={() => handleWalletPurchase(plan._id)}
                                                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#037166] text-white text-sm font-semibold rounded-lg hover:bg-[#025951] disabled:opacity-60 transition-colors"
                                                >
                                                    {purchasing === plan._id ? (
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                    ) : (
                                                        <Wallet className="w-4 h-4" />
                                                    )}
                                                    {active ? 'Renew Early via Wallet' : 'Pay via Wallet'}
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={purchasing === plan._id}
                                                    onClick={() => handleGatewayPurchase(plan._id)}
                                                    className="inline-flex items-center justify-center gap-2 px-3 py-2.5 border border-[#037166] text-[#037166] text-sm font-semibold rounded-lg hover:bg-[#037166]/5 disabled:opacity-60 transition-colors"
                                                >
                                                    <CreditCard className="w-4 h-4" />
                                                    {active ? 'Renew Early Online' : 'Pay Online'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </div>
            ) : (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    {history.length === 0 ? (
                        <p className="text-center text-gray-500 py-12">No subscription history yet.</p>
                    ) : (
                        <div className="divide-y divide-gray-100">
                            {history.map((item) => {
                                const status = String(item.status || 'expired').toLowerCase();
                                const isActive = status === 'active';

                                return (
                                    <div key={item._id} className="p-4 sm:p-5">
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="min-w-0 flex-1">
                                                <p className="font-bold text-gray-900 truncate">
                                                    {item.plansName || item.planName || 'Subscription Plan'}
                                                </p>
                                                <p className="text-lg font-extrabold text-[#037166] mt-1">
                                                    ₹{Number(item.amount || item.price || 0).toLocaleString('en-IN')}
                                                </p>
                                            </div>
                                            <span
                                                className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 ${
                                                    isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'
                                                }`}
                                            >
                                                {item.status || 'Expired'}
                                            </span>
                                        </div>
                                        <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-500">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5" />
                                                Started: {formatDate(item.startDate || item.logCreatedDate || item.createdAt)}
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <Calendar className="w-3.5 h-3.5" />
                                                Expires: {item.isLifetime ? 'Lifetime' : formatDate(item.expire_date || item.expiryDate || item.endDate)}
                                            </span>
                                            {item.invoiceNumber && (
                                                <span className="font-semibold text-gray-700">Invoice: {item.invoiceNumber}</span>
                                            )}
                                        </div>
                                        {Number(item.amount || item.price || 0) > 0 && item.payment_status !== false && (
                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    disabled={invoiceBusyId === item._id}
                                                    onClick={() => handleDownloadInvoicePdf(item._id, item.invoiceNumber)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#037166] text-[#037166] text-xs font-semibold hover:bg-[#037166]/5 disabled:opacity-50"
                                                >
                                                    <Download className="w-3.5 h-3.5" />
                                                    Download PDF
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={invoiceBusyId === item._id}
                                                    onClick={() => handleResendInvoiceEmail(item._id)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50"
                                                >
                                                    <Mail className="w-3.5 h-3.5" />
                                                    Resend Invoice Email
                                                </button>
                                            </div>
                                        )}
                                        {status === 'pending' && (
                                            <div className="mt-3">
                                                <button
                                                    type="button"
                                                    disabled={invoiceBusyId === item._id}
                                                    onClick={async () => {
                                                        setInvoiceBusyId(item._id);
                                                        try {
                                                            const r = await fetch(`${apiOrigin}/v1/dhubApi/service-provider/subscription-purchase/status/${item._id}`, {
                                                                headers: { Authorization: `Bearer ${token}` },
                                                            });
                                                            const d = await r.json().catch(() => ({}));
                                                            toast.success(`Payment status: ${d?.data?.status || 'pending'}`);
                                                            load();
                                                        } catch {
                                                            toast.error('Failed to check payment status');
                                                        } finally {
                                                            setInvoiceBusyId(null);
                                                        }
                                                    }}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-400 bg-amber-50 text-amber-800 text-xs font-semibold hover:bg-amber-100 disabled:opacity-50"
                                                >
                                                    <RefreshCw className="w-3.5 h-3.5" />
                                                    Check Payment Status
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
