'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { X, Phone, ShieldCheck, Mail, User, LogOut, Camera, Chrome, Pencil, ChevronRight, Gift, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { fetchOtpGateway, getOtpGatewayCopy, resolveOtpGateway } from '@/lib/otpGateway';

export function AuthModal({ isOpen, onClose, onContinue, theme = {} }) {
    const router = useRouter();
    const { user, loginWithWhatsApp, verifyOtp, loginWithGoogle, loginWithApple, updateProfile, logout, isAuthenticated } = useAuth();
    const [step, setStep] = useState('login'); // login, otp, profile
    const [mobile, setMobile] = useState('');
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [otpCopy, setOtpCopy] = useState(() => getOtpGatewayCopy('whatsapp'));

    // Profile Edit State
    const [isEditing, setIsEditing] = useState(false);
    const [profileData, setProfileData] = useState({ name: '', email: '', phone: '' });
    const [previewImage, setPreviewImage] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [resendTimer, setResendTimer] = useState(0);
    const [referralCode, setReferralCode] = useState(() => {
        if (typeof window === 'undefined') return '';
        try {
            const params = new URLSearchParams(window.location.search);
            return params.get('ref') || '';
        } catch {
            return '';
        }
    });
    const [profileSavedForBooking, setProfileSavedForBooking] = useState(false);
    const [showRequiredErrors, setShowRequiredErrors] = useState(false);
    const fileInputRef = React.useRef(null);
    const profileToastShown = React.useRef(false);

    const normalizePhone = React.useCallback((value) => {
        const digits = String(value || '').replace(/\D/g, '');
        return digits.length >= 10 ? digits.slice(-10) : digits;
    }, []);

    const resetModalState = React.useCallback(() => {
        setStep('login');
        setMobile('');
        setOtp('');
        setLoading(false);
        setIsEditing(false);
        setProfileData({ name: '', email: '', phone: '' });
        setSelectedFile(null);
        setPreviewImage(null);
        setResendTimer(0);
        setProfileSavedForBooking(false);
        setShowRequiredErrors(false);
        profileToastShown.current = false;
    }, []);

    const handleClose = React.useCallback(() => {
        resetModalState();
        onClose?.();
    }, [onClose, resetModalState]);

    React.useEffect(() => {
        if (!isOpen) return;
        let mounted = true;
        (async () => {
            const copy = await fetchOtpGateway();
            if (mounted) setOtpCopy(copy);
        })();
        return () => {
            mounted = false;
        };
    }, [isOpen, resetModalState]);

    React.useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') handleClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, handleClose]);

    const trimmedName = (profileData.name || '').trim();
    const trimmedEmail = (profileData.email || '').trim();
    const trimmedPhone = (profileData.phone || '').trim();
    const hasCompletedRequiredProfile =
        /^[A-Za-z][A-Za-z\s.'-]{1,49}$/.test(trimmedName) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) &&
        /^[6-9]\d{9}$/.test(trimmedPhone);

    const handleLogout = React.useCallback((e) => {
        e?.preventDefault?.();
        e?.stopPropagation?.();
        onClose?.();
        logout();
    }, [logout, onClose]);

    const handleContinueToBooking = React.useCallback((e) => {
        e?.preventDefault?.();
        e?.stopPropagation?.();

        if (!hasCompletedRequiredProfile && !profileSavedForBooking) {
            setShowRequiredErrors(true);
            setIsEditing(true);
            toast.error('Please complete your profile to continue booking');
            return;
        }

        onClose?.();
        onContinue?.();
    }, [hasCompletedRequiredProfile, onClose, onContinue, profileSavedForBooking]);

    const handleGoToDashboard = React.useCallback((e) => {
        e?.preventDefault?.();
        e?.stopPropagation?.();
        onClose?.();
        router.push('/account');
    }, [onClose, router]);

    // Timer logic for Resend OTP
    React.useEffect(() => {
        let interval;
        if (resendTimer > 0) {
            interval = setInterval(() => {
                setResendTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [resendTimer]);

    // Initial load of profile data
    const [prevUser, setPrevUser] = useState(user);
    if (user && user !== prevUser) {
        setPrevUser(user);
        setProfileData({
            name: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim(),
            email: user.email || '',
            phone: normalizePhone(user.phone || user.mobile || '')
        });
    }

    // Default Dark Theme (Fallback)
    const defaultTheme = {
        bgMobile: 'bg-white/80',
        textMain: 'text-[#0f172a]',
        textHover: 'text-[#037166]', // Accent
        border: 'border-[#037166]/30',
        buttonBg: 'bg-[#111111]', // Input bg
        accentGradientFrom: 'from-[#037166]',
        accentGradientTo: 'to-[#04a99d]',
        accent: 'bg-[#037166]'
    };

    const t = typeof theme === 'object' && Object.keys(theme).length > 0 ? theme : defaultTheme;

    // Derived colors for cleaner JSX
    const inputBg = t.buttonBg;
    const borderColor = t.border;
    const accentText = t.textHover;
    const isValidIndianMobile = (value) => /^[6-9]\d{9}$/.test((value || '').trim());
    const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((value || '').trim());
    const isValidName = (value) => /^[A-Za-z][A-Za-z\s.'-]{1,49}$/.test((value || '').trim());
    const isValidReferralCode = (value) => /^[A-Z0-9_-]{3,20}$/.test((value || '').trim());

    const handleSendOtp = async (e) => {
        if (e) e.preventDefault();
        if (!isValidIndianMobile(mobile)) {
            toast.error(otpCopy.invalidMessage);
            return;
        }

        setLoading(true);
        try {
            const data = await loginWithWhatsApp(mobile);
            if (data.success || data.status === 'success') {
                const gateway = resolveOtpGateway(data.gateway || otpCopy.gateway);
                const copy = getOtpGatewayCopy(gateway);
                setOtpCopy(copy);
                if (step !== 'otp') setStep('otp');
                setResendTimer(30);
                toast.success(data.details || data.message || copy.otpSentMessage);
            } else {
                toast.error(data.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleResendOtp = () => {
        if (resendTimer === 0) {
            handleSendOtp();
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (!/^\d{6}$/.test(otp)) {
            toast.error('Please enter 6-digit OTP');
            return;
        }
        setLoading(true);
        try {
            const data = await verifyOtp(mobile, otp);
            if (data.success || data.status === 'success') {
                // Seed profile data immediately from the API response so fields
                // are pre-filled for existing users BEFORE the step changes.
                const returnedUser = data.data || data.user || null;
                if (returnedUser) {
                    const hasProfile = returnedUser.name || returnedUser.firstName || returnedUser.lastName;
                    setProfileData({
                        name: returnedUser.name || `${returnedUser.firstName || ''} ${returnedUser.lastName || ''}`.trim(),
                        email: returnedUser.email || '',
                        phone: normalizePhone(returnedUser.phone || returnedUser.mobile || mobile),
                    });
                    // Existing user → view mode; new user → edit mode
                    setIsEditing(!hasProfile);
                } else {
                    // Fallback: will be handled by useEffect once user loads
                    setIsEditing(false);
                }
                setStep('profile');
            } else {
                toast.error(data.message || 'Invalid OTP');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const [prevStep, setPrevStep] = useState(step);
    if (prevStep !== step) {
        setPrevStep(step);
        if (isAuthenticated && user && step === 'profile') {
            const hasProfile = (user.name || user.firstName || user.lastName) && (user.phone || user.mobile);
            if (!hasProfile && !profileSavedForBooking) {
                setIsEditing(true);
            }
        }
    }

    React.useEffect(() => {
        if (isAuthenticated && user && step === 'profile') {
            const hasProfile = (user.name || user.firstName || user.lastName) && (user.phone || user.mobile);
            if (!hasProfile && !profileSavedForBooking) {
                if (!profileToastShown.current) {
                    toast.info('Please complete your profile to continue');
                    profileToastShown.current = true;
                }
            } else {
                // Existing user — ensure we're NOT in edit mode on first open
                if (!profileToastShown.current) {
                    profileToastShown.current = true;
                }
            }
        }
    }, [isAuthenticated, user, step, profileSavedForBooking]);

    const handleGoogleLogin = async () => {
        setLoading(true);
        try {
            const data = await loginWithGoogle();
            if (data.success || data.status === 'success') {
                setStep('profile');
            }
        } catch (error) {
            console.error('Google login error:', error);
            // Error toast is already shown in AuthContext
        } finally {
            setLoading(false);
        }
    };

    const handleProfileSave = async () => {
        const trimmedName = (profileData.name || '').trim();
        const trimmedEmail = (profileData.email || '').trim();
        const trimmedPhone = (profileData.phone || '').trim();
        const trimmedReferral = referralCode.trim();

        if (!trimmedName || !trimmedEmail || !trimmedPhone) {
            toast.error('Please fill in phone, email and full name');
            return false;
        }
        if (!isValidName(trimmedName)) {
            toast.error('Please enter a valid full name (min 2 characters)');
            return false;
        }
        if (!isValidEmail(trimmedEmail)) {
            toast.error('Please enter a valid email address');
            return false;
        }
        if (!isValidIndianMobile(trimmedPhone)) {
            toast.error('Please enter a valid 10-digit phone number starting with 6-9');
            return false;
        }
        if (trimmedReferral && !isValidReferralCode(trimmedReferral)) {
            toast.error('Referral code should be 3-20 characters (A-Z, 0-9, _ or -)');
            return false;
        }

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('name', trimmedName);
            formData.append('email', trimmedEmail);
            formData.append('mobile', trimmedPhone);
            if (selectedFile) {
                formData.append('image', selectedFile);
            }
            if (trimmedReferral) {
                formData.append('referalCode', trimmedReferral);
            }

            await updateProfile(formData);
            setProfileSavedForBooking(true);
            setShowRequiredErrors(false);
            setIsEditing(false);
            setSelectedFile(null);
            return true;
        } catch (error) {
            console.error(error);
            return false;
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const isFirstTimeUser = isAuthenticated && user && !((user.name || user.firstName || user.lastName) && (user.phone || user.mobile));

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleClose}
                className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm cursor-pointer"
                aria-hidden="true"
            />

            <motion.div
                initial={{ scale: 0.96, opacity: 0, y: 16 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.96, opacity: 0, y: 16 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                onClick={(e) => e.stopPropagation()}
                className="relative z-10 w-full max-w-[430px] max-h-[90vh] flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_24px_64px_-12px_rgba(15,23,42,0.28)]"
            >
                <div className="h-1 w-full bg-gradient-to-r from-[#037166] via-[#04a99d] to-[#025951] shrink-0" />
                {/* Header */}
                <div className="relative px-6 py-4 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-[#037166]" aria-hidden="true" />
                        <h2 className="text-base font-bold tracking-tight text-slate-900">
                            {!isAuthenticated
                                ? 'Sign In'
                                : isFirstTimeUser
                                    ? 'Complete Profile'
                                    : isEditing
                                        ? 'Edit Profile'
                                        : 'Your Profile'}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={handleClose}
                        aria-label="Close"
                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative z-20"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="relative flex-1 overflow-y-auto p-6 bg-white">
                    {!isAuthenticated ? (
                        step === 'login' ? (
                            <div className="space-y-5">
                                <div className="text-center">
                                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 bg-[#037166]/10 border border-[#037166]/20">
                                        <Phone className="w-5 h-5 text-[#037166]" />
                                    </div>
                                    <h3 className="text-xl font-bold tracking-tight text-slate-900">{otpCopy.loginTitle}</h3>
                                    <p className="text-slate-500 text-sm mt-1">{otpCopy.loginSubtitle}</p>
                                </div>

                                <form onSubmit={handleSendOtp} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                                            {otpCopy.label}
                                        </label>
                                        <div className="relative">
                                            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                type="tel"
                                                placeholder={otpCopy.placeholder}
                                                value={mobile}
                                                onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                                maxLength={10}
                                                className="auth-modal-input w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/10 transition-all outline-none"
                                                required
                                            />
                                        </div>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading || mobile.length !== 10}
                                        className="w-full py-3.5 bg-gradient-to-r from-[#037166] to-[#025951] hover:from-[#025951] hover:to-[#024740] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#037166]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        {loading ? 'Sending...' : 'Send OTP'}
                                    </button>
                                </form>

                                <div className="relative py-1">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-slate-200" />
                                    </div>
                                    <div className="relative flex justify-center">
                                        <span className="px-3 bg-white text-slate-400 text-xs font-medium uppercase tracking-wider">
                                            or continue with
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2.5">
                                    <button
                                        type="button"
                                        onClick={handleGoogleLogin}
                                        className="w-full py-3 px-4 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-semibold rounded-xl flex items-center justify-center gap-3 shadow-2xs transition-all"
                                    >
                                        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                                            <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                                        </svg>
                                        Sign in with Google
                                    </button>

                                    <button
                                        type="button"
                                        onClick={async () => {
                                            setLoading(true);
                                            try {
                                                const data = await loginWithApple();
                                                if (data.success || data.status === 'success') {
                                                    setStep('profile');
                                                }
                                            } catch (error) {
                                                console.error('Apple login error:', error);
                                            } finally {
                                                setLoading(false);
                                            }
                                        }}
                                        className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-3 shadow-2xs transition-all"
                                    >
                                        <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" fill="currentColor" aria-hidden="true">
                                            <path d="M17.05 20.28c-.98.95-2.05 1.78-3.19 1.76-1.14-.02-1.5-.72-2.82-.72-1.32 0-1.74.7-2.82.74-1.14.04-2.26-.88-3.26-1.87-2.02-1.99-3.57-5.59-1.55-9.1C4.4 9.1 6.5 7.85 8.42 7.82c1.44-.03 2.8.96 3.68.96.88 0 2.54-1.2 4.26-1.03.72.03 2.73.29 4.02 2.18-.1.06-2.4 1.4-2.38 4.19.03 3.32 2.92 4.51 2.95 4.52-.02.05-.46 1.58-1.6 3.2v-.01zM12.03 7.25c-.02-2.3 2.12-4.26 4.38-4.25-.01 2.37-2.22 4.36-4.38 4.25z" />
                                        </svg>
                                        Sign in with Apple
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="text-center">
                                    <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3 bg-[#037166]/10 border border-[#037166]/20">
                                        <ShieldCheck className="w-6 h-6 text-[#037166]" />
                                    </div>
                                    <h3 className="text-xl font-bold tracking-tight text-slate-900">Enter Verification Code</h3>
                                    <p className="text-slate-500 text-sm mt-1">
                                        {otpCopy.otpScreenSubtitle(mobile)}
                                    </p>
                                </div>

                                <form onSubmit={handleVerifyOtp} className="space-y-5">
                                    <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                                        {[0, 1, 2, 3, 4, 5].map((index) => (
                                            <input
                                                key={index}
                                                id={`otp-${index}`}
                                                type="text"
                                                inputMode="numeric"
                                                maxLength={1}
                                                value={otp[index] || ''}
                                                onChange={(e) => {
                                                    const val = e.target.value.replace(/\D/g, '');
                                                    const newOtp = otp.split('');
                                                    newOtp[index] = val ? val[val.length - 1] : '';
                                                    const finalOtp = newOtp.join('').slice(0, 6);
                                                    setOtp(finalOtp);
                                                    if (val && index < 5) {
                                                        document.getElementById(`otp-${index + 1}`).focus();
                                                    }
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Backspace') {
                                                        if (otp[index]) {
                                                            // Current box has a digit — clear it, stay here
                                                            const newOtp = otp.split('');
                                                            newOtp[index] = '';
                                                            setOtp(newOtp.join(''));
                                                        } else if (index > 0) {
                                                            // Current box is empty — go back and clear previous
                                                            const newOtp = otp.split('');
                                                            newOtp[index - 1] = '';
                                                            setOtp(newOtp.join(''));
                                                            document.getElementById(`otp-${index - 1}`).focus();
                                                        }
                                                        e.preventDefault();
                                                    }
                                                }}
                                                className={`w-11 h-13 sm:w-12 sm:h-14 border-2 rounded-xl !text-slate-900 caret-[#037166] text-center text-xl font-bold shadow-xs outline-none transition-all ${
                                                    otp[index]
                                                        ? 'bg-emerald-50/40 border-[#037166]/60'
                                                        : 'bg-slate-50 border-slate-300 hover:border-slate-400'
                                                } focus:bg-white focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/15`}
                                            />
                                        ))}
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={loading || otp.length !== 6}
                                        className="w-full py-3.5 bg-gradient-to-r from-[#037166] to-[#025951] hover:from-[#025951] hover:to-[#024740] text-white text-sm font-semibold rounded-xl shadow-sm shadow-[#037166]/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                    >
                                        {loading ? 'Verifying...' : 'Verify OTP'}
                                    </button>

                                    <div className="flex flex-col items-center gap-2 pt-1">
                                        {resendTimer > 0 ? (
                                            <p className="text-slate-500 text-sm">
                                                Resend code in <span className="font-semibold text-slate-800">{resendTimer}s</span>
                                            </p>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={handleResendOtp}
                                                disabled={loading}
                                                className="text-sm font-semibold text-[#037166] hover:text-[#025951] hover:underline disabled:opacity-50 transition-all"
                                            >
                                                Resend OTP
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStep('login');
                                                setOtp('');
                                            }}
                                            className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
                                        >
                                            Back to Mobile Login
                                        </button>
                                    </div>
                                </form>
                            </div>
                        )
                    ) : (
                        // Profile View
                        <div className="space-y-5">
                            <div className="relative flex items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                                <div className="relative group shrink-0">
                                    <div className="w-16 h-16 rounded-full border-2 border-white shadow-md overflow-hidden bg-[#037166]/10">
                                        {previewImage || user?.image ? (
                                            <Image
                                                src={previewImage || (user.image?.startsWith('http') ? user.image : `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/${user.image}`)}
                                                alt={user?.name || 'User Profile'}
                                                width={64}
                                                height={64}
                                                unoptimized
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-xl font-bold text-[#037166]">
                                                {user?.firstName?.[0] || user?.name?.[0] || 'U'}
                                            </div>
                                        )}
                                    </div>
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        className="hidden"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files[0];
                                            if (file) {
                                                setSelectedFile(file);
                                                setPreviewImage(URL.createObjectURL(file));
                                                // Auto-enable edit mode if image is changed
                                                setIsEditing(true);
                                            }
                                        }}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        aria-label="Upload profile photo"
                                        className="absolute -bottom-1 -right-1 p-1.5 bg-[#037166] hover:bg-[#025951] rounded-full text-white shadow-sm ring-2 ring-white transition-transform group-hover:scale-105 cursor-pointer"
                                    >
                                        <Camera className="w-3.5 h-3.5" />
                                    </button>
                                </div>

                                <div className="min-w-0 flex-1">
                                    <h3 className="text-base font-bold text-slate-900 truncate">
                                        {user?.name || `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User'}
                                    </h3>
                                    <p className="text-slate-500 text-xs font-medium mt-0.5 select-none">
                                        {profileData.phone || user?.phone || user?.mobile || 'No phone'}
                                    </p>
                                    <span className="inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-[#037166] border border-[#037166]/15">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#037166]" />
                                        {isEditing ? 'Editing Mode' : 'Verified Account'}
                                    </span>
                                </div>

                                {!isEditing && (
                                    <motion.button
                                        type="button"
                                        whileHover={{ scale: 1.05 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => setIsEditing(true)}
                                        aria-label="Edit profile"
                                        className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#037166] hover:border-[#037166]/30 hover:bg-emerald-50/50 transition-all shadow-2xs shrink-0"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </motion.button>
                                )}
                            </div>

                            <form
                                className="space-y-3.5"
                                onSubmit={async (e) => {
                                    e.preventDefault();
                                    await handleProfileSave();
                                }}
                            >
                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="tel"
                                            placeholder="Phone Number"
                                            value={profileData.phone}
                                            disabled={!isEditing}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))}
                                            maxLength={10}
                                            required
                                            className={`auth-modal-input w-full pl-10 pr-4 py-3 border rounded-xl text-sm font-medium transition-all outline-none ${
                                                showRequiredErrors && !/^[6-9]\d{9}$/.test((profileData.phone || '').trim())
                                                    ? 'border-red-500 bg-red-50/30 text-slate-900 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                                                    : isEditing
                                                        ? 'bg-white border-slate-300 text-slate-900 focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/10'
                                                        : 'bg-slate-50 border-slate-200 text-slate-700 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="email"
                                            placeholder="Email Address"
                                            value={profileData.email}
                                            disabled={!isEditing}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value.trimStart() }))}
                                            required
                                            className={`auth-modal-input w-full pl-10 pr-4 py-3 border rounded-xl text-sm font-medium transition-all outline-none ${
                                                showRequiredErrors && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((profileData.email || '').trim())
                                                    ? 'border-red-500 bg-red-50/30 text-slate-900 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                                                    : isEditing
                                                        ? 'bg-white border-slate-300 text-slate-900 focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/10'
                                                        : 'bg-slate-50 border-slate-200 text-slate-700 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                        <input
                                            type="text"
                                            placeholder="Full Name"
                                            value={profileData.name}
                                            disabled={!isEditing}
                                            onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value.replace(/[^A-Za-z\s.'-]/g, '').slice(0, 50) }))}
                                            required
                                            className={`auth-modal-input w-full pl-10 pr-4 py-3 border rounded-xl text-sm font-medium transition-all outline-none ${
                                                showRequiredErrors && !/^[A-Za-z][A-Za-z\s.'-]{1,49}$/.test((profileData.name || '').trim())
                                                    ? 'border-red-500 bg-red-50/30 text-slate-900 focus:border-red-500 focus:ring-4 focus:ring-red-500/10'
                                                    : isEditing
                                                        ? 'bg-white border-slate-300 text-slate-900 focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/10'
                                                        : 'bg-slate-50 border-slate-200 text-slate-700 cursor-not-allowed'
                                            }`}
                                        />
                                    </div>
                                </div>

                                {showRequiredErrors && (
                                    <p className="text-red-600 text-xs font-medium px-1">Phone, email and full name are required.</p>
                                )}

                                {/* Referral Code — only shown on first-time profile completion */}
                                {isFirstTimeUser && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Referral Code (Optional)</label>
                                        <div className="relative">
                                            <Gift className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                            <input
                                                type="text"
                                                placeholder="Referral Code (optional)"
                                                value={referralCode}
                                                onChange={(e) => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20))}
                                                maxLength={20}
                                                className="auth-modal-input w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-sm font-mono tracking-widest text-slate-900 placeholder:text-slate-400 focus:border-[#037166] focus:ring-4 focus:ring-[#037166]/10 transition-all outline-none"
                                            />
                                        </div>
                                    </div>
                                )}

                                {isEditing && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-3.5 bg-gradient-to-r from-[#037166] to-[#025951] hover:from-[#025951] hover:to-[#024740] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm shadow-[#037166]/20 transition-all disabled:opacity-50"
                                    >
                                        {loading ? 'Saving...' : 'Save'}
                                    </motion.button>
                                )}
                            </form>

                            {!isEditing && (
                                <div className="relative z-20 flex flex-col gap-2.5 pt-1 border-t border-slate-100">
                                    {hasCompletedRequiredProfile && (
                                        <button
                                            type="button"
                                            onClick={handleGoToDashboard}
                                            className="w-full py-3.5 bg-gradient-to-r from-[#037166] to-[#025951] hover:from-[#025951] hover:to-[#024740] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2.5 shadow-sm shadow-[#037166]/20 transition-all"
                                        >
                                            <LayoutDashboard className="w-4 h-4" />
                                            Go to Dashboard
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        onClick={handleContinueToBooking}
                                        className="w-full py-3 bg-white border border-[#037166]/30 text-[#037166] hover:bg-[#037166]/5 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
                                    >
                                        Continue to Booking
                                        <ChevronRight className="w-4 h-4" />
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        className="w-full py-3 bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
            <style jsx global>{`
                .auth-modal-input:-webkit-autofill,
                .auth-modal-input:-webkit-autofill:hover,
                .auth-modal-input:-webkit-autofill:focus,
                .auth-modal-input:-webkit-autofill:active {
                    -webkit-text-fill-color: #0f172a !important;
                    caret-color: #0f172a !important;
                    box-shadow: 0 0 0 1000px #f8fafc inset !important;
                    -webkit-box-shadow: 0 0 0 1000px #f8fafc inset !important;
                    transition: background-color 9999s ease-in-out 0s;
                }
            `}</style>
        </div>
    );
}
