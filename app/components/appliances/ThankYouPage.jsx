'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
    CheckCircle,
    Home,
    Smartphone,
    Calendar,
    Clock,
    MapPin,
    Sparkles,
    Gift,
    Copy,
    Check,
    CalendarCheck,
    ShieldCheck,
    Wrench,
    Star,
    Radio,
    FileText
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const WhatsAppSvg = ({ className }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
);

const GooglePlaySvg = ({ className }) => (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
        <path d="M3.608 1.636a1.442 1.442 0 0 0-.358.988v18.752c0 .385.127.733.358.988l.056.056 10.5-10.428v-.248L3.664 1.58l-.056.056Z" fill="#2196F3" />
        <path d="M17.664 15.492l-3.5-3.48v-.248l3.5-3.48.08.046 4.148 2.357c1.184.673 1.184 1.774 0 2.447l-4.148 2.358-.08.046Z" fill="#FFC107" />
        <path d="M14.244 11.764L3.608 22.364c.389.412 1.05.464 1.79.043l12.346-7.015-3.5-3.628Z" fill="#F44336" />
        <path d="M14.244 11.764l3.5-3.628L5.398 1.121c-.74-.421-1.401-.369-1.79.043l10.636 10.6Z" fill="#4CAF50" />
    </svg>
);

const AppleSvg = ({ className }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.64-.78 1.08-1.86.96-2.84-.93.04-2.05.62-2.7 1.39-.58.67-1.08 1.76-.95 2.82 1.04.08 2.06-.59 2.69-1.37z" />
    </svg>
);

export function ThankYouPage({ bookingDetails }) {
    const router = useRouter();
    const { user } = useAuth();
    const [copied, setCopied] = useState(false);
    const [idCopied, setIdCopied] = useState(false);
    const [referAndEarnAmount, setReferAndEarnAmount] = useState(null);
    const [registrationBonus, setRegistrationBonus] = useState(null);
    const [referralProgramActive, setReferralProgramActive] = useState(true);

    React.useEffect(() => {
        const fetchGlobalSettings = async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/app/get_global_settings`, { cache: 'no-store' });
                const data = await res.json();
                if (data.success && data.policy) {
                    const p = data.policy;
                    if (typeof p.customerReferralProgramActive === 'boolean') {
                        setReferralProgramActive(p.customerReferralProgramActive);
                    }
                    const referrerVal = p.customerReferrerReward ?? (p.customerReferedAmount !== '' ? p.customerReferedAmount : null);
                    const refereeVal = p.customerRefereeReward ?? (p.referedAmount !== '' ? p.referedAmount : null);
                    if (referrerVal !== null && referrerVal !== undefined) setReferAndEarnAmount(String(referrerVal));
                    if (refereeVal !== null && refereeVal !== undefined) setRegistrationBonus(String(refereeVal));
                }
            } catch { /* non-blocking */ }
        };
        fetchGlobalSettings();
    }, []);

    const rawId = bookingDetails?.orderId || bookingDetails?.rawOrderId || '';
    const isMongoId = /^[a-f\d]{24}$/i.test(rawId);
    const displayBookingId = isMongoId ? `DH-${rawId.slice(-8).toUpperCase()}` : (rawId || 'DH-CONFIRMED');

    const referralCode = bookingDetails?.referalCode || user?.phone || 'DH';
    const inviteLink = `https://doorstephub.com?ref=${referralCode}`;

    const handleCopyId = () => {
        if (!displayBookingId) return;
        navigator.clipboard.writeText(displayBookingId);
        setIdCopied(true);
        toast.success(`Booking ID ${displayBookingId} copied!`);
        setTimeout(() => setIdCopied(false), 2000);
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(inviteLink);
        setCopied(true);
        toast.success('Referral link copied!');
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShareWhatsApp = () => {
        const message = `Hey! I just booked a service on Doorstep Hub. Use my link to get amazing doorstep services with verified technicians and earn rewards: ${inviteLink}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
    };

    const handleShareFacebook = () => {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(inviteLink)}`, '_blank');
    };

    const handleShareTwitter = () => {
        const text = 'Hey! I just booked a service on Doorstep Hub. Use my link to get amazing doorstep services and earn rewards!';
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(inviteLink)}`, '_blank');
    };

    const handleShareLinkedin = () => {
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(inviteLink)}`, '_blank');
    };

    return (
        <div className="thank-you-page-root min-h-screen bg-[#F4F7F8] pb-6 px-3 sm:px-5" style={{ paddingTop: '124px' }}>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="max-w-5xl mx-auto w-full space-y-3"
            >
                {/* ── Compact Corporate Confirmation Header Card ── */}
                <div className="bg-white rounded-lg border border-[#DFE7EA] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div className="flex items-start sm:items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-md bg-[#064846] text-[#5EEAD4] flex items-center justify-center shrink-0">
                            <CheckCircle className="w-6 h-6" strokeWidth={2.25} />
                        </div>
                        <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                                <h1 className="text-lg sm:text-xl font-extrabold text-[#142D3C] leading-tight">
                                    Booking Confirmed
                                </h1>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#DDF6EE] text-[#006D62] text-[10px] font-extrabold uppercase tracking-wider">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#00796B]" />
                                    Confirmed
                                </span>
                            </div>
                            <p className="text-xs text-[#526778] mt-0.5 leading-snug">
                                Your doorstep service request is confirmed. Confirmation sent to your mobile &amp; email.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 bg-[#F4F7F8] border border-[#DFE7EA] rounded-md px-3 py-2 shrink-0 self-start md:self-center">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006D62]">ID</span>
                        <span className="text-xs sm:text-sm font-black font-mono text-[#142D3C] select-all">
                            {displayBookingId}
                        </span>
                        <button
                            type="button"
                            onClick={handleCopyId}
                            className="ml-1 inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#DFE7EA] hover:border-[#00796B] text-[#00796B] text-[11px] font-bold transition-colors cursor-pointer"
                            title="Copy Booking ID"
                        >
                            {idCopied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-[#006D62]" />
                                    <span>Copied</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* ── Main 2-Column Compact Grid ── */}
                <div className={`grid grid-cols-1 gap-3 items-stretch ${referralProgramActive ? 'lg:grid-cols-12' : ''}`}>
                    {/* Left Column: Appointment Details */}
                    <div className={`${referralProgramActive ? 'lg:col-span-7' : ''} bg-white rounded-lg border border-[#DFE7EA] p-4 flex flex-col justify-between gap-3`}>
                        <div>
                            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#EEF2F5]">
                                <h2 className="text-sm font-extrabold text-[#142D3C] flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-[#00796B]" />
                                    <span>Appointment Details</span>
                                </h2>
                                <span className="px-2 py-0.5 rounded bg-[#EAF6F4] border border-[#BFE2DC] text-[#006D62] text-[10px] font-extrabold uppercase tracking-wider">
                                    Confirmed
                                </span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-2.5 p-2.5 rounded-md bg-[#F4F7F8] border border-[#E6EDF0]">
                                    <div className="w-8 h-8 rounded-md bg-[#EAF6F4] text-[#00796B] flex items-center justify-center shrink-0">
                                        <Wrench className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#526778]">Booked Service</p>
                                        <p className="text-xs sm:text-sm font-bold text-[#142D3C] truncate">
                                            {bookingDetails?.serviceName || 'Appliance Repair & Doorstep Service'}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <div className="flex items-center gap-2.5 p-2.5 rounded-md bg-[#F4F7F8] border border-[#E6EDF0]">
                                        <div className="w-8 h-8 rounded-md bg-[#EAF6F4] text-[#00796B] flex items-center justify-center shrink-0">
                                            <Calendar className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#526778]">Scheduled Date</p>
                                            <p className="text-xs sm:text-sm font-bold text-[#142D3C] truncate">
                                                {bookingDetails?.date && bookingDetails.date !== 'Confirmed'
                                                    ? bookingDetails.date
                                                    : 'Scheduled as Requested'}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 p-2.5 rounded-md bg-[#F4F7F8] border border-[#E6EDF0]">
                                        <div className="w-8 h-8 rounded-md bg-[#EAF6F4] text-[#00796B] flex items-center justify-center shrink-0">
                                            <Clock className="w-4 h-4" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-[#526778]">Preferred Slot</p>
                                            <p className="text-xs sm:text-sm font-bold text-[#00796B] truncate">
                                                {bookingDetails?.time || '2-Hour Arrival Window'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2.5 p-2.5 rounded-md bg-[#F4F7F8] border border-[#E6EDF0]">
                                    <div className="w-8 h-8 rounded-md bg-[#EAF6F4] text-[#00796B] flex items-center justify-center shrink-0">
                                        <MapPin className="w-4 h-4" />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#526778]">Doorstep Address</p>
                                        <p className="text-xs sm:text-sm font-bold text-[#142D3C] leading-snug">
                                            {bookingDetails?.address || 'Your verified doorstep service address'}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-2.5 rounded-md bg-[#EAF6F4] border border-[#BFE2DC] flex items-center gap-2.5">
                            <ShieldCheck className="w-4 h-4 text-[#006D62] shrink-0" />
                            <p className="text-xs text-[#142D3C] leading-snug">
                                <span className="font-bold text-[#064846]">Doorstep Hub Guarantee:</span>{' '}
                                Verified expert technician arrives on time with genuine tools. Pay inspection fee only after visit.
                            </p>
                        </div>
                    </div>

                    {/* Right Column: Refer & Earn Card (Dynamic from Super Admin) */}
                    {referralProgramActive && (
                        <div className="lg:col-span-5 rounded-lg overflow-hidden bg-[#064846] border border-[#0A5E5B] text-white p-4 flex flex-col justify-between gap-3">
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                        <div className="w-9 h-9 rounded-md bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                                            <Gift className="w-4.5 h-4.5 text-white" />
                                        </div>
                                        <div className="min-w-0">
                                            <h3 style={{ color: '#ffffff' }} className="text-sm sm:text-base font-extrabold leading-tight !text-white">
                                                Refer &amp; Earn
                                            </h3>
                                            <p style={{ color: '#CFEAE5' }} className="text-[11px] font-medium truncate">
                                                Share your link. Earn real rewards.
                                            </p>
                                        </div>
                                    </div>
                                    <span className="inline-flex items-center gap-1 bg-yellow-400 text-[#142D3C] px-2 py-1 rounded text-[10px] font-black shrink-0">
                                        <Sparkles className="w-3 h-3" />
                                        {registrationBonus !== null ? `₹${registrationBonus} Bonus` : 'Bonus'}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <div className="bg-white/10 rounded-md p-2.5 border border-white/20">
                                        <p style={{ color: '#CFEAE5' }} className="text-[10px] uppercase tracking-wider font-bold">You Earn</p>
                                        <p style={{ color: '#ffffff' }} className="text-2xl font-black mt-0.5 leading-none !text-white">
                                            {referAndEarnAmount !== null ? `₹${referAndEarnAmount}` : '—'}
                                        </p>
                                        <p style={{ color: '#CFEAE5' }} className="text-[10px] mt-1">after friend&apos;s 1st service</p>
                                    </div>
                                    <div className="bg-white/10 rounded-md p-2.5 border border-white/20">
                                        <p style={{ color: '#CFEAE5' }} className="text-[10px] uppercase tracking-wider font-bold">Friend Gets</p>
                                        <p style={{ color: '#ffffff' }} className="text-2xl font-black mt-0.5 leading-none !text-white">
                                            {registrationBonus !== null ? `₹${registrationBonus}` : '—'}
                                        </p>
                                        <p style={{ color: '#CFEAE5' }} className="text-[10px] mt-1">on first registration</p>
                                    </div>
                                </div>

                                <div className="bg-black/30 rounded-md p-2.5 border border-white/20 flex items-center justify-between gap-2">
                                    <div className="min-w-0 flex-1">
                                        <p style={{ color: '#CFEAE5' }} className="text-[9px] font-bold uppercase tracking-wider">Your Referral Link</p>
                                        <p style={{ color: '#ffffff' }} className="text-xs font-mono font-bold truncate mt-0.5 select-all !text-white">
                                            {inviteLink}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCopyLink}
                                        className="px-3 py-1.5 rounded bg-white hover:bg-white/90 text-[#064846] text-[11px] font-extrabold cursor-pointer shrink-0 inline-flex items-center gap-1 transition-colors"
                                    >
                                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                                        <span>{copied ? 'Copied' : 'Copy'}</span>
                                    </button>
                                </div>
                            </div>

                            <div>
                                <p style={{ color: '#CFEAE5' }} className="text-[9px] font-bold uppercase tracking-wider mb-1.5">
                                    Share Instantly Via
                                </p>
                                <div className="grid grid-cols-4 gap-1.5">
                                    <button
                                        type="button"
                                        onClick={handleShareWhatsApp}
                                        className="py-1.5 px-2 rounded-md bg-[#25D366] hover:bg-[#1FB858] text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                    >
                                        <WhatsAppSvg className="w-3.5 h-3.5" />
                                        <span className="hidden sm:inline">WhatsApp</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleShareFacebook}
                                        className="py-1.5 px-2 rounded-md bg-[#1877F2] hover:bg-[#1465CC] text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                    >
                                        <span className="font-black">f</span>
                                        <span className="hidden sm:inline">Facebook</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleShareTwitter}
                                        className="py-1.5 px-2 rounded-md bg-[#111827] hover:bg-black text-white font-bold text-[11px] flex items-center justify-center gap-1 border border-white/20 cursor-pointer transition-colors"
                                    >
                                        <span className="font-black">X</span>
                                        <span className="hidden sm:inline">Twitter</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleShareLinkedin}
                                        className="py-1.5 px-2 rounded-md bg-[#0A66C2] hover:bg-[#084E96] text-white font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                                    >
                                        <span className="font-black">in</span>
                                        <span className="hidden sm:inline">LinkedIn</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Compact App Download Banner ── */}
                <div className="rounded-lg bg-[#064846] border border-[#0A5E5B] px-4 py-3.5 sm:px-5 sm:py-4 text-white">
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
                        <div className="space-y-1.5 max-w-xl">
                            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 border border-white/20 text-[#5EEAD4] text-[10px] font-bold uppercase tracking-wider">
                                <Star className="w-3 h-3 fill-current" />
                                <span>Doorstep Hub App · 4.8</span>
                            </div>
                            <h2 style={{ color: '#ffffff' }} className="text-base sm:text-lg font-extrabold leading-tight !text-white">
                                Track Your Service Live on Mobile
                            </h2>
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <span style={{ color: '#ffffff' }} className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/10 px-2 py-0.5 rounded border border-white/15">
                                    <Radio className="w-3 h-3 text-[#5EEAD4]" /> Live GPS Tracking
                                </span>
                                <span style={{ color: '#ffffff' }} className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/10 px-2 py-0.5 rounded border border-white/15">
                                    <Smartphone className="w-3 h-3 text-[#5EEAD4]" /> Real-Time Updates
                                </span>
                                <span style={{ color: '#ffffff' }} className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/10 px-2 py-0.5 rounded border border-white/15">
                                    <FileText className="w-3 h-3 text-[#5EEAD4]" /> Tax Invoices
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 shrink-0 w-full sm:w-auto">
                            <a
                                href="https://play.google.com/store/apps/details?id=com.doorstephub.customer&pcampaignid=web_share"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-[#111827] hover:bg-black text-white border border-white/25 transition-colors justify-center"
                            >
                                <div className="w-7 h-7 rounded bg-white flex items-center justify-center p-1 shrink-0">
                                    <GooglePlaySvg className="w-5 h-5" />
                                </div>
                                <div className="text-left">
                                    <p style={{ color: '#D1D5DB' }} className="text-[9px] uppercase tracking-wider leading-none font-semibold">GET IT ON</p>
                                    <p style={{ color: '#ffffff' }} className="text-sm font-extrabold leading-tight mt-0.5">Google Play</p>
                                </div>
                            </a>
                            <a
                                href="https://apps.apple.com/in/app/doorstep-hub/id6475340236"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2.5 px-3.5 py-2 rounded-md bg-[#111827] hover:bg-black text-white border border-white/25 transition-colors justify-center"
                            >
                                <div className="w-7 h-7 rounded bg-white flex items-center justify-center p-1 shrink-0">
                                    <AppleSvg className="w-5 h-5 text-black" />
                                </div>
                                <div className="text-left">
                                    <p style={{ color: '#D1D5DB' }} className="text-[9px] uppercase tracking-wider leading-none font-semibold">Download on</p>
                                    <p style={{ color: '#ffffff' }} className="text-sm font-extrabold leading-tight mt-0.5">App Store</p>
                                </div>
                            </a>
                        </div>
                    </div>
                </div>

                {/* ── Compact Bottom Actions + Support Row ── */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-1">
                    <p className="text-xs text-[#526778]">
                        Need help?{' '}
                        <a
                            href="https://wa.me/919441457677"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#00796B] font-bold hover:underline"
                        >
                            WhatsApp Support
                        </a>
                    </p>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                        <button
                            type="button"
                            onClick={() => router.push('/')}
                            className="flex-1 sm:flex-initial h-10 px-4 bg-white border border-[#DFE7EA] hover:border-[#00796B] text-[#142D3C] rounded-md font-bold inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm cursor-pointer transition-colors"
                        >
                            <Home className="w-4 h-4 text-[#00796B]" />
                            <span>Homepage</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => router.push('/account/bookings')}
                            className="flex-1 sm:flex-initial h-10 px-5 bg-[#00796B] hover:bg-[#006D62] text-white rounded-md font-bold inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm cursor-pointer transition-colors"
                        >
                            <CalendarCheck className="w-4 h-4" />
                            <span>My Bookings</span>
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}
