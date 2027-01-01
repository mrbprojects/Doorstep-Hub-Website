'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, CheckCircle, Loader2, ShieldAlert, Clock, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/context/AuthContext';
import { sendAccountDeletionOtp, submitAccountDeletionRequest } from '@/lib/accountApi';

const inputCls =
    'w-full px-3.5 py-2.5 rounded-[5px] bg-[#F8FAFB] border border-[#C6D8DA] text-[#0F172A] placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#00796B]/30 focus:border-[#064846] transition-all';
const labelCls = 'block text-[11px] font-bold text-[#334155] mb-1 uppercase tracking-wide';

export default function AccountDeletionPage() {
    const { user } = useAuth();
    const lastOtpMobile = useRef('');
    const [formData, setFormData] = useState(() => ({
        name: user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim(),
        userType: 'customer',
        email: user?.email || '',
        mobileNumber: (user?.phone || user?.mobile || '').replace(/\D/g, '').slice(-10),
        reason: '',
    }));
    const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isOtpVerified, setIsOtpVerified] = useState(false);
    const [sendingOtp, setSendingOtp] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [showVerifyWarning, setShowVerifyWarning] = useState(false);

    const otp = otpValues.join('');

    useEffect(() => {
        if (!user) return;
        setFormData((prev) => ({
            ...prev,
            name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
            email: user.email || '',
            mobileNumber: (user.phone || user.mobile || '').replace(/\D/g, '').slice(-10),
        }));
    }, [user]);

    const triggerSendOtp = async (phone) => {
        if (!phone || phone.length !== 10) return;
        setSendingOtp(true);
        setShowVerifyWarning(false);
        try {
            const data = await sendAccountDeletionOtp(phone);
            if (data.success) {
                setIsOtpSent(true);
                setIsOtpVerified(false);
                setOtpValues(['', '', '', '', '', '']);
                lastOtpMobile.current = phone;
                toast.success(data.details || data.message || 'OTP has been sent to your mobile number');
            } else {
                toast.error(data.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('Error sending OTP:', error);
            toast.error('Something went wrong. Please try again.');
        } finally {
            setSendingOtp(false);
        }
    };

    // Auto-send OTP when mobile is pre-filled from logged-in profile
    useEffect(() => {
        const phone = formData.mobileNumber;
        if (phone.length === 10 && lastOtpMobile.current !== phone && !sendingOtp) {
            triggerSendOtp(phone);
        }
    }, [formData.mobileNumber, sendingOtp]);

    const handleOtpChange = (index, value) => {
        const val = value.replace(/[^0-9]/g, '');
        const next = [...otpValues];
        next[index] = val.slice(-1);
        setOtpValues(next);
        if (val && index < 5) {
            document.getElementById(`acc-del-otp-${index + 1}`)?.focus();
        }
        if (next.join('').length === 6) {
            setIsOtpVerified(true);
            setShowVerifyWarning(false);
        } else {
            setIsOtpVerified(false);
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
            document.getElementById(`acc-del-otp-${index - 1}`)?.focus();
        }
    };

    const handleMobileChange = (e) => {
        const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 10);
        if (val !== formData.mobileNumber) {
            setIsOtpSent(false);
            setIsOtpVerified(false);
            setOtpValues(['', '', '', '', '', '']);
            if (lastOtpMobile.current !== val) {
                lastOtpMobile.current = '';
            }
        }
        setFormData((prev) => ({ ...prev, mobileNumber: val }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) return toast.error('Please enter your name');
        if (formData.mobileNumber.length !== 10) return toast.error('Please enter a valid 10-digit mobile number');
        if (!isOtpSent || !isOtpVerified || otp.length !== 6) {
            setShowVerifyWarning(true);
            toast.error('Please verify your mobile number first');
            document.getElementById('deletion-otp-section')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        if (!formData.reason.trim()) return toast.error('Please provide a reason for deletion');

        setSubmitting(true);
        try {
            const data = await submitAccountDeletionRequest({ ...formData, otp });
            if (data.success) {
                setSubmitted(true);
                toast.success('Your account deletion request has been submitted');
            } else {
                toast.error(data.message || 'Verification failed. Please check your OTP.');
                setIsOtpVerified(false);
            }
        } catch (error) {
            console.error('Error submitting request:', error);
            toast.error('Something went wrong. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const showOtpSection = formData.mobileNumber.length === 10;

    return (
        <div className="space-y-3.5">
            <div className="bg-white border border-[#C6D8DA] border-t-[3px] border-t-[#064846] rounded-[7px] px-4 py-3 shadow-xs">
                <h1 className="text-lg font-extrabold text-[#0F172A]">Account Deletion Request</h1>
                <p className="text-xs text-[#475569] mt-0.5">
                    Submit a request to permanently delete your account. Requests are stored and reviewed by our Doorstep Hub team.
                </p>
            </div>

            <AnimatePresence mode="wait">
                {submitted ? (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border border-[#C6D8DA] border-t-[3px] border-t-[#064846] rounded-[7px] p-6 text-center shadow-xs"
                    >
                        <CheckCircle className="w-12 h-12 text-[#00796B] mx-auto mb-3" />
                        <h2 className="text-xl font-bold mb-1.5 text-[#0F172A]">Request Submitted</h2>
                        <p className="text-[#475569] text-sm max-w-md mx-auto leading-relaxed">
                            Your account deletion request has been received and stored for admin review.
                            Our team will process your request within 72 hours.
                        </p>
                        <div className="inline-flex items-center gap-2 mt-4 px-3.5 py-1.5 rounded-[5px] bg-[#EAF6F4] border border-[#BFD5D7]">
                            <Clock className="w-4 h-4 text-[#064846]" />
                            <span className="text-xs text-[#064846] font-bold">
                                Processing time: within 72 hours
                            </span>
                        </div>
                    </motion.div>
                ) : (
                    <motion.form
                        key="form"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        onSubmit={handleSubmit}
                        className="bg-white border border-[#C6D8DA] rounded-[7px] p-4 sm:p-5 space-y-3.5 shadow-xs"
                    >
                        <div className="flex items-start gap-2.5 p-2.5 rounded-[5px] bg-amber-50 border border-amber-200">
                            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                            <p className="text-xs text-amber-900 font-medium leading-relaxed">
                                Account deletion is permanent. Your profile, bookings, and personal data will be removed and cannot be recovered.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div>
                                <label className={labelCls}>Full Name *</label>
                                <input type="text" className={inputCls} value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                            </div>

                            <div>
                                <label className={labelCls}>Email (optional)</label>
                                <input type="email" className={inputCls} value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                        </div>

                        <div>
                            <label className={labelCls}>Mobile Number *</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 text-sm">+91</span>
                                <input type="tel" className={`${inputCls} pl-12`} value={formData.mobileNumber} onChange={handleMobileChange} required />
                            </div>
                            {sendingOtp && (
                                <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
                                    <Loader2 className="w-3 h-3 animate-spin" /> Sending OTP to WhatsApp...
                                </p>
                            )}
                            {isOtpSent && !sendingOtp && (
                                <p className="text-xs text-[#037166] font-medium mt-2 flex items-center gap-1.5">
                                    <MessageCircle className="w-3.5 h-3.5" />
                                    OTP sent to WhatsApp. Enter it below to verify.
                                </p>
                            )}
                            {showOtpSection && !isOtpSent && !sendingOtp && (
                                <button
                                    type="button"
                                    onClick={() => triggerSendOtp(formData.mobileNumber)}
                                    className="text-xs text-[#037166] font-semibold mt-2 hover:underline"
                                >
                                    Send OTP to verify number
                                </button>
                            )}
                        </div>

                        {showOtpSection && (
                            <div id="deletion-otp-section" className={`rounded-[6px] border p-3.5 space-y-2.5 transition-colors ${showVerifyWarning && !isOtpVerified
                                    ? 'border-amber-300 bg-amber-50'
                                    : isOtpVerified
                                        ? 'border-emerald-300 bg-emerald-50'
                                        : 'border-[#C6D8DA] bg-[#F8FAFB]'
                                }`}>
                                <label className={labelCls}>Enter WhatsApp OTP *</label>
                                <div className="flex gap-2 flex-wrap">
                                    {otpValues.map((digit, index) => (
                                        <input
                                            key={index}
                                            id={`acc-del-otp-${index}`}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleOtpChange(index, e.target.value)}
                                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                                            className="w-10 h-10 text-center text-base font-bold rounded-[5px] bg-white border border-[#C6D8DA] focus:outline-none focus:ring-2 focus:ring-[#00796B]/40 focus:border-[#064846]"
                                        />
                                    ))}
                                </div>
                                {showVerifyWarning && !isOtpVerified && (
                                    <p className="text-sm text-amber-700 font-medium">
                                        Please verify your mobile number first
                                    </p>
                                )}
                                {isOtpVerified && (
                                    <p className="text-sm text-green-700 font-medium flex items-center gap-1.5">
                                        <CheckCircle className="w-4 h-4" /> Mobile number verified
                                    </p>
                                )}
                                {isOtpSent && (
                                    <button
                                        type="button"
                                        onClick={() => triggerSendOtp(formData.mobileNumber)}
                                        disabled={sendingOtp}
                                        className="text-xs text-[#037166] font-semibold hover:underline disabled:opacity-50"
                                    >
                                        Resend OTP
                                    </button>
                                )}
                            </div>
                        )}

                        <div>
                            <label className={labelCls}>Reason for Deletion *</label>
                            <textarea rows={4} className={`${inputCls} resize-none`} placeholder="Tell us why you want to delete your account" value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} required />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting || sendingOtp}
                            className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-[5px] transition-all shadow-xs flex items-center justify-center gap-2 disabled:opacity-60"
                        >
                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            Submit Deletion Request
                        </button>
                    </motion.form>
                )}
            </AnimatePresence>
        </div>
    );
}
