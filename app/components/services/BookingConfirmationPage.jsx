'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, MapPin, User, CheckCircle, Sparkles, CreditCard, Wallet, Info, Shield } from 'lucide-react';
import { toast } from 'sonner';

import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { BookingSteps, FLOW_TYPES } from '@/components/shared/BookingSteps';
import { generateIdempotencyKey, formatDateTimeWithTimezone, validatePrice } from '@/utils/security';
import { trackBookingCompleted, trackPaymentStarted } from '@/lib/leadTracking';
import { useAmcEligibility } from '@/hooks/useAmcEligibility';
import { AmcCoverageBanner } from '@/components/amc/AmcCoverageBanner';
import { useMounted } from '@/hooks/useMounted';
import ServiceAssistanceCard from '@/components/booking-recovery/ServiceAssistanceCard';

// Service window: 9 AM to 9 PM (9:00 to 21:00)
const SERVICE_END_HOUR = 21;
const BUFFER_HOURS = 3;

// Smart date availability logic
const getAvailableDates = () => {
  const now = new Date();
  const dates = [];

  // Check cutoff time (6 PM) for today
  const todayCutoff = new Date();
  todayCutoff.setHours(SERVICE_END_HOUR - BUFFER_HOURS, 0, 0, 0); // 18:00 (6 PM)

  // Determine starting day index (0 = Today, 1 = Tomorrow)
  const startDayIndex = (now > todayCutoff) ? 1 : 0; // If past 6 PM, start from tomorrow

  // Generate 7 days of availability
  for (let i = 0; i < 7; i++) {
    const offset = startDayIndex + i;
    const date = new Date();
    date.setDate(now.getDate() + offset);

    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const value = `${yyyy}-${mm}-${dd}`;

    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

    const dayLabel = offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : dayName;
    const dateLabel = monthDay;
    const fullLabel = offset === 0 ? `Today, ${monthDay}` : offset === 1 ? `Tomorrow, ${monthDay}` : `${dayName}, ${monthDay}`;

    dates.push({
      value,
      dayLabel,
      dateLabel,
      label: fullLabel,
    });
  }
  return dates;
};

// Smart time slot availability based on selected date
const getAvailableTimes = (selectedDateValue) => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // Time slots (2-hour windows)
  const allTimeSlots = [
    { label: '09:00 AM - 11:00 AM', value: '09:00', startHour: 9, endHour: 11 },
    { label: '11:00 AM - 01:00 PM', value: '11:00', startHour: 11, endHour: 13 },
    { label: '01:00 PM - 03:00 PM', value: '13:00', startHour: 13, endHour: 15 },
    { label: '03:00 PM - 05:00 PM', value: '15:00', startHour: 15, endHour: 17 },
    { label: '05:00 PM - 07:00 PM', value: '17:00', startHour: 17, endHour: 19 },
    { label: '07:00 PM - 09:00 PM', value: '19:00', startHour: 19, endHour: 21 },
  ];

  // If today and past cutoff time, filter available slots
  if (selectedDateValue === todayStr) {
    const currentHour = now.getHours();
    const cutoffHour = SERVICE_END_HOUR - BUFFER_HOURS; // 6 PM cutoff

    if (currentHour >= cutoffHour) {
      return []; // No slots available today
    }

    return allTimeSlots.filter(slot => slot.startHour >= currentHour + BUFFER_HOURS);
  }

  return allTimeSlots;
};
import { verifyBookingPaymentStatus } from '@/lib/accountApi';

function normalizeCityString(cityName) {
  if (!cityName) return '';
  const str = typeof cityName === 'object' ? (cityName?.name || '') : String(cityName);
  return str
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function areCitiesMatching(cityA, cityB) {
  const normA = normalizeCityString(cityA);
  const normB = normalizeCityString(cityB);

  if (!normA || !normB) return true;
  if (normA === normB) return true;

  const hyderabadGroup = ['hyderabad', 'secunderabad', 'cyberabad'];
  if (hyderabadGroup.includes(normA) && hyderabadGroup.includes(normB)) {
    return true;
  }

  if (normA.includes(normB) || normB.includes(normA)) {
    return true;
  }

  return false;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  'https://api.doorstephub.com/v1/dhubApi';

export function BookingConfirmationPage({
  address,
  onBack,
  onConfirmBooking,
}) {
  const router = useRouter();
  const { token, isAuthenticated } = useAuth();
  const { cartItems: contextCartItems, clearCart } = useCart();
  const mounted = useMounted();
  const [selectedDate, setSelectedDate] = useState(() => {
    const dates = getAvailableDates();
    if (dates.length > 0) {
      const todayValue = dates[0].value;
      const todayTimes = getAvailableTimes(todayValue);
      if (todayTimes.length > 0) return todayValue;
      if (dates.length > 1) return dates[1].value;
    }
    return '';
  });
  const [selectedTime, setSelectedTime] = useState('');
  const [prevSelectedDate, setPrevSelectedDate] = useState(selectedDate);
  if (selectedDate !== prevSelectedDate) {
    setPrevSelectedDate(selectedDate);
    setSelectedTime('');
  }
  const [technicianPreference, setTechnicianPreference] = useState('any');
  const [isConfirming, setIsConfirming] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('online');
  const [directBookingItems] = useState(() => {
    if (typeof window === 'undefined') return null;
    try {
      const stored = localStorage.getItem('booking_package_details');
      if (stored) {
        const items = JSON.parse(stored);
        return Array.isArray(items) ? items : [items];
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [walletBalance, setWalletBalance] = useState(0);
  const [walletLoading, setWalletLoading] = useState(false);
  const [, setWalletData] = useState(null);
  const [locationMismatch, setLocationMismatch] = useState(null);

  // Race condition protection
  const [isProcessing, setIsProcessing] = useState(false);
  const processingRef = useRef(false);
  const idempotencyKeyRef = useRef(null);

  const performPaymentVerification = React.useCallback(async () => {
    if (typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    const statusParam = urlParams.get('status');

    if (!statusParam) return;

    const pendingRaw = sessionStorage.getItem('pending_booking');
    if (!pendingRaw) {
      if (statusParam === 'success') {
        console.warn('[Payment] Blocked unverified success callback: No pending booking session found in storage');
      }
      return;
    }

    let pending = {};
    try {
      pending = JSON.parse(pendingRaw);
    } catch (e) {
      console.error('Failed to parse pending booking', e);
    }

    const orderRef = pending.orderId || urlParams.get('orderId');
    const txnRef = pending.txnid || urlParams.get('txnid');

    if (!orderRef && !txnRef) {
      console.warn('[Payment] Blocked unverified callback: Missing orderId and txnid references');
      return;
    }

    if (!token || !isAuthenticated) {
      return;
    }

    try {
      const verification = await verifyBookingPaymentStatus(token, { orderId: orderRef, txnid: txnRef });

      if (verification.isPaid) {
        clearCart();
        localStorage.removeItem('booking_package_details');
        localStorage.removeItem('last_service_id');
        sessionStorage.removeItem('pending_booking');
        toast.success('Payment verified! Booking confirmed.');
        if (onConfirmBooking) {
          onConfirmBooking({
            orderId: verification.orderId || orderRef,
            bookedDate: pending.bookedDate,
            bookedTime: pending.bookedTime
          });
        }
      } else if (verification.status === 'pending' || verification.status === 'payment_pending') {
        toast.info('Payment is being confirmed by your bank. Please wait a moment or click recheck.');
      } else if (verification.status === 'failed' || verification.status === 'missed' || statusParam === 'failure' || statusParam === 'cancelled') {
        toast.error('Payment was not completed by the bank. Your booking details are preserved — please try again.');
      }
    } catch (err) {
      console.error('[Payment] Verification error:', err);
    }
  }, [token, isAuthenticated, clearCart, onConfirmBooking]);

  // Fetch Wallet Balance and verify return
  useEffect(() => {
    const fetchWalletBalance = async () => {
      if (!token) return;
      setWalletLoading(true);
      try {
        const response = await fetch('https://api.doorstephub.com/v1/dhubApi/app/wallet/balance', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (data.success && data.wallet) {
          setWalletBalance(data.wallet.currentBalance || 0);
          setWalletData(data.wallet);
        }
      } catch (error) {
        console.error('Error fetching wallet balance:', error);
      } finally {
        setWalletLoading(false);
      }
    };

    if (isAuthenticated) {
      fetchWalletBalance();
    }

    performPaymentVerification();
  }, [token, isAuthenticated, performPaymentVerification]);

  const cartItems = useMemo(
    () => ((directBookingItems && directBookingItems.length > 0) ? directBookingItems : (contextCartItems || [])),
    [directBookingItems, contextCartItems]
  );
  

  const rawBookingCost = (directBookingItems && directBookingItems.length > 0)
    ? directBookingItems.reduce((acc, item) => acc + (item.bookingCost || 0), 0)
    : 0;
  const inspectionCost = (directBookingItems && directBookingItems.length > 0)
    ? directBookingItems.reduce((acc, item) => acc + (item.inspectionCost || 0), 0)
    : 0;

  const amcServiceId = useMemo(() => {
    if (typeof window === 'undefined') {
      return cartItems[0]?.serviceId || cartItems[0]?.id || cartItems[0]?._id || '';
    }
    return (
      localStorage.getItem('last_service_id') ||
      cartItems[0]?.serviceId ||
      cartItems[0]?.productId ||
      cartItems[0]?.id ||
      cartItems[0]?._id ||
      ''
    );
  }, [cartItems]);

  const { eligibility: amcEligibility, amcApplicable } = useAmcEligibility({
    serviceId: amcServiceId,
    categoryId: cartItems[0]?.categoryId,
    subcategoryId: cartItems[0]?.subcategoryId || cartItems[0]?.subCategoryId,
    enabled: Boolean(amcServiceId) && isAuthenticated,
  });

  const amcApplies = amcApplicable && paymentMethod === 'amc';
  const bookingCost = amcApplies ? 0 : rawBookingCost;
  const total = bookingCost;

  const [prevAmcApplicable, setPrevAmcApplicable] = useState(amcApplicable);
  if (prevAmcApplicable !== amcApplicable) {
    setPrevAmcApplicable(amcApplicable);
    if (!amcApplicable && paymentMethod === 'amc') {
      setPaymentMethod('online');
    }
  }

  // Service window: 9 AM to 9 PM (9:00 to 21:00)
  const availableDates = mounted ? getAvailableDates() : [];
  const availableTimesForSelectedDate = mounted ? getAvailableTimes(selectedDate) : [];

  const handleConfirm = async () => {
    // Prevent duplicate clicks (race condition protection)
    if (isProcessing || processingRef.current) {
      console.log('Booking already in progress, ignoring duplicate click');
      return;
    }

    if (!isAuthenticated) {
      toast.error('Please login to book a service');
      return;
    }
    if (!selectedDate || !selectedTime) {
      toast.error('Please select date and time');
      return;
    }

    // Validate price integrity
    const priceValidation = validatePrice(total);
    if (!priceValidation.valid) {
      toast.error('Invalid booking amount. Please refresh and try again.');
      return;
    }

    // Set processing flags
    setIsProcessing(true);
    processingRef.current = true;
    setIsConfirming(true);

    // Generate idempotency key for this booking
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = generateIdempotencyKey('booking');
    }

    try {
      const storedServiceId = localStorage.getItem('last_service_id');
      const serviceId = storedServiceId || cartItems[0]?.serviceId || cartItems[0]?.productId || cartItems[0]?.id || cartItems[0]?._id;

      if (!serviceId) {
        throw new Error('Service identifier missing. Please return to service details and try again.');
      }

      // Format date/time with timezone
      const dateTimeInfo = formatDateTimeWithTimezone(selectedDate, selectedTime);

      const getTrustedBaseUrl = () => {
        if (typeof window === 'undefined') return 'https://doorstephub.com';
        const hostname = window.location.hostname;
        if (hostname === 'localhost' || hostname === '127.0.0.1') {
          return `${window.location.protocol}//${window.location.host}`;
        }
        return 'https://doorstephub.com';
      };
      const currentUrl = `${getTrustedBaseUrl()}${typeof window !== 'undefined' ? window.location.pathname : '/services/booking'}`;

      const bookingData = {
        serviceId: serviceId,
        serviceAddressId: address._id || address.id,
        sourceOfLead: 'website',
        addMoreInfo: `Technician Preference: ${technicianPreference}. Payment: ${paymentMethod}. Packages: ${cartItems.map(i => i.packageName || i.serviceName).join(', ')}`,
        bookedDate: selectedDate,
        bookedTime: selectedTime,
        bookedDateTime: dateTimeInfo.iso, // ISO 8601 format with timezone
        timezone: dateTimeInfo.timezone,
        totalAmount: priceValidation.value.toString(),
        returnUrl: currentUrl,
        surl: `${currentUrl}?status=success`,
        furl: `${currentUrl}?status=failure`
      };

      // Preflight location verification: Verify customer address city matches provider location
      const providerCity = cartItems?.[0]?.providerCity || cartItems?.[0]?.cityName || null;
      const userCity = address?.cityName ? (typeof address.cityName === 'object' ? address.cityName?.name : address.cityName) : null;
      if (providerCity && userCity && !areCitiesMatching(userCity, providerCity)) {
        const providerName = cartItems?.[0]?.providerName || 'Selected Service Provider';
        setLocationMismatch({
          userCity: String(userCity),
          providerCity: String(providerCity),
          providerName
        });
        setIsConfirming(false);
        setIsProcessing(false);
        processingRef.current = false;
        return;
      }

      if (paymentMethod === 'amc') {
        if (!amcApplicable) throw new Error('This service is not covered under your active AMC.');
        const response = await fetch(`${API_BASE}/app/provider-flow/BookService`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Idempotency-Key': idempotencyKeyRef.current,
          },
          body: JSON.stringify({
            ...bookingData,
            amount: 0,
            totalAmount: '0',
            paymentMethod: 'AMC',
            useAmc: true,
            amcPurchaseId: amcEligibility?.purchaseId || undefined,
          }),
        });
        const data = await response.json();
        const isCreatedDespiteNotificationError = !data.success && typeof data.message === 'string' && data.message.includes('subSt');

        if (data.success || isCreatedDespiteNotificationError) {
          toast.success('AMC booking confirmed — no payment needed.');
          trackBookingCompleted(data.bookingId || data?.data?.booking?._id || 'CONFIRMED', { vertical: 'services' });
          cleanup();
          onConfirmBooking(data.bookingId ? data : { ...data, success: true, bookingId: 'CONFIRMED' });
          return;
        } else {
          if (data.code === 'LOCATION_MISMATCH') {
            setLocationMismatch({
              userCity: data.userCity || (typeof address?.cityName === 'object' ? address.cityName?.name : address?.cityName) || 'Your Location',
              providerCity: data.providerCity || 'Provider Location',
              providerName: data.providerName || 'Selected Service Provider'
            });
            return;
          }
          throw new Error(data.message || 'AMC booking failed');
        }
      } else if (paymentMethod === 'COD' || paymentMethod === 'wallet') {
        // Use provider-flow/BookService for both COD and wallet
        const response = await fetch(`${API_BASE}/app/provider-flow/BookService`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-Idempotency-Key': idempotencyKeyRef.current // Prevent duplicate bookings
          },
          body: JSON.stringify({
            ...bookingData,
            amount: priceValidation.value,
            paymentMethod: paymentMethod === 'COD' ? 'COD' : 'wallet'
          })
        });

        const data = await response.json();
        const isCreatedDespiteNotificationError = !data.success && typeof data.message === 'string' && data.message.includes('subSt');

        if (data.success || isCreatedDespiteNotificationError) {
          toast.success('Booking confirmed successfully!');
          trackBookingCompleted(data.bookingId || 'CONFIRMED', { vertical: 'services' });
          cleanup();
          onConfirmBooking(data.bookingId ? data : { ...data, success: true, bookingId: 'CONFIRMED' });
          return;
        } else {
          if (data.code === 'LOCATION_MISMATCH') {
            setLocationMismatch({
              userCity: data.userCity || (typeof address?.cityName === 'object' ? address.cityName?.name : address?.cityName) || 'Your Location',
              providerCity: data.providerCity || 'Provider Location',
              providerName: data.providerName || 'Selected Service Provider'
            });
            return;
          }
          // Handle wallet specific error if present in response
          if (paymentMethod === 'wallet' && data.required !== undefined) {
            const available = data.available || 0;
            const required = data.required;
            throw new Error(`Insufficient wallet balance. Required: ₹${required}, Available: ₹${available}`);
          }
          throw new Error(data.message || 'Booking failed');
        }
      } else if (paymentMethod === 'online') {
        if (Number(priceValidation.value) <= 0) {
          throw new Error('Payable amount is ₹0. Choose “Use AMC cover” to book without payment gateway.');
        }
        // Online payment uses separate payment gateway endpoint
        const response = await fetch(`${API_BASE}/app/applience-repairs-website/initiate-service-booking-payment`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            'X-Idempotency-Key': idempotencyKeyRef.current // Prevent duplicate payments
          },
          body: JSON.stringify(bookingData)
        });

        const data = await response.json();

        if (data.success && data.access_key) {
          trackPaymentStarted({
            vertical: 'services',
            bookingId: data.bookingId || data.orderId,
            eventData: { paymentMethod: 'online' },
          });
          toast.success('Redirecting to payment gateway...', {
            duration: 2000
          });

          // Save booking state to sessionStorage so it survives the redirect
          // DO NOT clear localStorage/cart here — data must be preserved until payment is confirmed
          sessionStorage.setItem('pending_booking', JSON.stringify({
            bookedDate: selectedDate,
            bookedTime: selectedTime,
            address,
            orderId: data.bookingId || data.orderId || null,
            txnid: data.txnid || null
          }));
          try {
            sessionStorage.setItem('last_checkout_url', currentUrl || (window.location.pathname + window.location.search));
          } catch {}

          const easebuzzUrl = `https://pay.easebuzz.in/pay/${data.access_key}`;
          window.location.assign(easebuzzUrl);
        } else {
          if (data.code === 'LOCATION_MISMATCH') {
            setLocationMismatch({
              userCity: data.userCity || (typeof address?.cityName === 'object' ? address.cityName?.name : address?.cityName) || 'Your Location',
              providerCity: data.providerCity || 'Provider Location',
              providerName: data.providerName || 'Selected Service Provider'
            });
            return;
          }
          throw new Error(data.message || 'Failed to initiate online payment');
        }
      }
    } catch (error) {
      console.error('Booking Error:', error);
      toast.error(error.message || 'Failed to confirm booking. Please try again.');

      // Reset idempotency key on error to allow retry
      idempotencyKeyRef.current = null;
    } finally {
      setIsConfirming(false);
      setIsProcessing(false);
      processingRef.current = false;
    }
  };

  const cleanup = () => {
    if (!directBookingItems) {
      clearCart();
    }
    localStorage.removeItem('booking_package_details');
    localStorage.removeItem('last_service_id');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen pt-20 pb-32"
    >
      {/* Header */}
      <section className=" top-20 z-40 bg-gradient-to-r from-[#025a51] via-[#037166] to-[#04a99d] border-b border-white/10 shadow-lg">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 py-6">
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            onClick={onBack}
            className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20 transition-all text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Address
          </motion.button>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-3xl md:text-4xl font-bold text-white flex items-center gap-3"
          >
            <Sparkles className="w-8 h-8" />
            Confirm Your Booking
          </motion.h1>
        </div>

        {/* Progress Indicator */}
        <div className="max-w-[1400px] mx-auto px-6 lg:px-8 pb-6">
          <BookingSteps
            flowType={directBookingItems ? FLOW_TYPES.NORMAL : FLOW_TYPES.SERVICE_CENTER}
            currentStep="confirm"
            serviceSlug="services"
          />
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Date Selection */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm"
            >
              <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#037166]" />
                Select Date
              </h4>
              {availableDates.length === 0 ? (
                <p className="text-slate-600 text-sm">No dates available at this time</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
                  {availableDates.map((date) => (
                    <button
                      key={date.value}
                      onClick={() => setSelectedDate(date.value)}
                      className={`p-3 rounded-md text-sm font-semibold transition-all border ${selectedDate === date.value
                        ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-300 hover:border-[#037166] hover:bg-[#F0FAF8]'
                        }`}
                    >
                      {date.label}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Time Selection */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm"
            >
              <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#037166]" />
                Select Time Slot
              </h4>
              {availableTimesForSelectedDate.length === 0 ? (
                <p className="text-slate-600 text-sm">
                  {selectedDate
                    ? 'No time slots available for selected date'
                    : 'Please select a date first'
                  }
                </p>
              ) : (
                <div className="grid md:grid-cols-2 gap-2.5">
                  {availableTimesForSelectedDate.map((time) => (
                    <button
                      key={time.value}
                      onClick={() => setSelectedTime(time.value)}
                      className={`p-3 rounded-md text-sm font-semibold transition-all border ${selectedTime === time.value
                        ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                        : 'bg-slate-50 text-slate-800 border-slate-300 hover:border-[#037166] hover:bg-[#F0FAF8]'
                        }`}
                    >
                      {time.label}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>

            {/* Technician Preference */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm"
            >
              <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-[#037166]" />
                Technician Preference (Optional)
              </h4>
              <div className="grid md:grid-cols-3 gap-2.5">
                {[
                  { value: 'any', label: 'Any Available' },
                  { value: 'senior', label: 'Senior Technician' },
                  { value: 'same', label: 'Same as Last Time' },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setTechnicianPreference(option.value)}
                    className={`p-3 rounded-md text-sm font-semibold transition-all border ${technicianPreference === option.value
                      ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                      : 'bg-slate-50 text-slate-800 border-slate-300 hover:border-[#037166] hover:bg-[#F0FAF8]'
                      }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </motion.div>

            {/* Payment Method */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm"
            >
              <h4 className="text-lg font-bold text-slate-900 mb-1 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#037166]" />
                Payment Method
              </h4>
              <p className="text-xs text-slate-600 mb-4">Select your preferred payment method</p>

              {(amcApplicable || amcEligibility?.limitExhausted) && (
                <div className="mb-4">
                  <AmcCoverageBanner eligibility={amcEligibility} compact />
                </div>
              )}

              <div className="grid gap-2.5">
                {amcApplicable && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('amc')}
                    className={`p-4 rounded-md border transition-all flex items-center gap-3.5 ${paymentMethod === 'amc'
                      ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                      : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-[#037166] hover:bg-[#F0FAF8]'
                      }`}
                  >
                    <Shield className={`w-5 h-5 shrink-0 ${paymentMethod === 'amc' ? 'text-white' : 'text-[#037166]'}`} />
                    <div className="text-left flex-1">
                      <p className={`font-semibold text-sm ${paymentMethod === 'amc' ? 'text-white' : 'text-slate-900'}`}>Use AMC cover</p>
                      <p className={`text-xs ${paymentMethod === 'amc' ? 'text-white/90' : 'text-slate-600'}`}>
                        {amcEligibility?.benefitTitle
                          ? `${amcEligibility.benefitTitle} · ₹0 · no payment gateway`
                          : '₹0 booking · no payment gateway'}
                      </p>
                    </div>
                    {paymentMethod === 'amc' && <CheckCircle className="w-5 h-5 ml-auto text-white" />}
                  </button>
                )}

                {/* Online Payment */}
                <button
                  onClick={() => setPaymentMethod('online')}
                  className={`p-4 rounded-md border transition-all flex items-center gap-3.5 ${paymentMethod === 'online'
                      ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                      : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-[#037166] hover:bg-[#F0FAF8]'
                    }`}
                >
                  <CreditCard className={`w-5 h-5 shrink-0 ${paymentMethod === 'online' ? 'text-white' : 'text-[#037166]'}`} />
                  <div className="text-left flex-1">
                    <p className={`font-semibold text-sm ${paymentMethod === 'online' ? 'text-white' : 'text-slate-900'}`}>Online Payment</p>
                    <p className={`text-xs ${paymentMethod === 'online' ? 'text-white/90' : 'text-slate-600'}`}>
                      Secure payment via UPI, Cards, or Net Banking
                    </p>
                  </div>
                  {paymentMethod === 'online' && <CheckCircle className="w-5 h-5 ml-auto text-white" />}
                </button>

                {/* Wallet Payment */}
                <button
                  onClick={() => setPaymentMethod('wallet')}
                  className={`p-4 rounded-md border transition-all flex items-center gap-3.5 ${paymentMethod === 'wallet'
                      ? 'bg-[#037166] text-white border-[#037166] shadow-sm'
                      : 'bg-slate-50 text-slate-900 border-slate-300 hover:border-[#037166] hover:bg-[#F0FAF8]'
                    }`}
                >
                  <div className="w-5 h-5 flex items-center justify-center shrink-0">
                    <Wallet className={`w-5 h-5 ${paymentMethod === 'wallet' ? 'text-white' : 'text-[#037166]'}`} />
                  </div>
                  <div className="text-left flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className={`font-semibold text-sm ${paymentMethod === 'wallet' ? 'text-white' : 'text-slate-900'}`}>D-Hub Wallet</p>
                      {!walletLoading && (
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${paymentMethod === 'wallet' ? 'bg-white/20 text-white' : 'bg-[#E6F4F1] text-[#037166]'
                          }`}>
                          Available: ₹{Number(walletBalance || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                      )}
                    </div>
                    <p className={`text-xs ${paymentMethod === 'wallet' ? 'text-white/90' : 'text-slate-600'}`}>
                      Pay using your Doorstep Hub wallet balance
                    </p>
                  </div>
                  {paymentMethod === 'wallet' && <CheckCircle className="w-5 h-5 ml-auto text-white" />}
                </button>
              </div>
            </motion.div>

            {/* Service Address */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="p-5 rounded-lg bg-white border border-slate-200 shadow-sm"
            >
              <h4 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#037166]" />
                Service Address
              </h4>
              {address ? (
                <div className="p-4 rounded-md bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                  <div>
                    <h6 className="text-slate-900 font-semibold text-sm mb-1">{address.name}</h6>
                    <p className="text-slate-700 text-sm">{address.flat}, {address.area}</p>
                    <p className="text-slate-600 text-xs mt-0.5">{address.cityName || address.city}, {address.postalCode}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => router.push('/services/address')}
                    className="text-xs font-semibold text-[#037166] hover:underline shrink-0"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <div className="p-4 rounded-md bg-slate-50 border border-slate-200 flex items-center justify-between gap-3">
                  <p className="text-slate-700 text-sm">No address selected</p>
                  <button
                    type="button"
                    onClick={() => router.push('/services/address')}
                    className="px-3.5 py-2 rounded-md bg-[#037166] text-white text-xs font-semibold hover:bg-[#025a52] transition-all shrink-0"
                  >
                    Select Address
                  </button>
                </div>
              )}
            </motion.div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-48 p-5 rounded-lg bg-white border border-slate-200 shadow-sm"
            >
              <h4 className="text-lg font-bold text-slate-900 mb-4">Order Summary</h4>

              {/* Services */}
              <div className="space-y-3 mb-4">
                {cartItems.map((item, idx) => (
                  <div key={item.id || item._id || idx} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <h6 className="text-slate-900 font-semibold">{item.serviceName || 'Service'}</h6>
                      <p className="text-[#037166] text-xs font-semibold uppercase tracking-wide mt-0.5 mb-0.5">
                        {item.packageName || item.title || 'Standard Package'}
                      </p>
                      <p className="text-slate-500 text-xs">
                        Qty: {item.quantity || 1}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="h-px bg-slate-200 mb-4" />

              {/* Price Breakdown */}
              <div className="space-y-3 mb-2">
                {(rawBookingCost > 0 || amcApplies) && (
                  <div className="flex justify-between items-start text-slate-800 text-sm">
                    <div className="flex flex-col">
                      <span className="font-medium">Platform Fee</span>
                      <div className="flex items-center gap-1 text-[#037166] text-xs font-medium mt-0.5">
                        <Info className="w-3 h-3" />
                        <span>{amcApplies ? 'covered by AMC' : 'pay online'}</span>
                      </div>
                    </div>
                    <span className="font-semibold text-slate-900">
                      {amcApplies ? (
                        <>
                          <span className="line-through text-slate-400 mr-1">₹{rawBookingCost}</span>
                          ₹0
                        </>
                      ) : (
                        <>₹{bookingCost}</>
                      )}
                    </span>
                  </div>
                )}
                {inspectionCost > 0 && (
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between items-start text-slate-800 text-sm">
                      <div className="flex flex-col">
                        <span className="font-medium">Doorstep Inspection Fee</span>
                        <div className="flex items-center gap-1 text-[#037166] text-xs font-medium mt-0.5">
                          <Info className="w-3 h-3" />
                          <span>{amcApplies ? 'covered by AMC' : 'pay at Doorstep'}</span>
                        </div>
                      </div>
                      <span className="font-semibold text-slate-900">
                        {amcApplies ? (
                          <>
                            <span className="line-through text-slate-400 mr-1">₹{inspectionCost}</span>
                            ₹0
                          </>
                        ) : (
                          <>₹{inspectionCost}</>
                        )}
                      </span>
                    </div>
                    <div className="flex items-start gap-2 text-xs text-teal-900 bg-[#F0FAF8] border border-teal-200 p-2.5 rounded">
                      <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-[#037166]" />
                      <p>
                        {amcApplies
                          ? 'AMC cover selected — booking fee ₹0 (no payment gateway). Spare parts may be extra.'
                          : amcApplicable
                            ? 'AMC is available. Choose Use AMC cover for ₹0, or pay normally.'
                            : 'Note: This is the Platform fee only. The Doorstep Inspection Fee will be collected at Doorstep.'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="h-px bg-slate-200 my-4" />

              <div className="flex justify-between text-lg font-bold text-slate-900 mb-5">
                <span>Total</span>
                <span>₹{total}</span>
              </div>

              {/* Selected Date/Time Preview */}
              {selectedDate && selectedTime && (
                <div className="p-3 rounded-md bg-[#F0FAF8] border border-teal-200 mb-4">
                  <p className="text-slate-600 text-xs font-medium mb-1">Scheduled for:</p>
                  <p className="text-slate-900 text-sm font-semibold">
                    {availableDates.find(d => d.value === selectedDate)?.label}
                  </p>
                  <p className="text-slate-900 text-sm font-semibold">
                    {availableTimesForSelectedDate.find(t => t.value === selectedTime)?.label}
                  </p>
                </div>
              )}

              {/* Confirm Button */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleConfirm}
                disabled={isConfirming || !selectedDate || !selectedTime}
                className={`w-full px-5 py-3 rounded-md font-semibold text-base transition-all ${isConfirming || !selectedDate || !selectedTime
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-[#037166] text-white hover:bg-[#025a52] shadow-sm'
                  }`}
              >
                {isConfirming ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                    Confirming...
                  </div>
                ) : amcApplies ? (
                  'Confirm AMC booking (no payment)'
                ) : (
                  'Book Now'
                )}
              </motion.button>

              <p className="text-slate-500 text-xs text-center mt-3">
                You&apos;ll receive a confirmation email and SMS
              </p>

              <ServiceAssistanceCard
                defaultName={address?.name || ''}
                defaultMobile={address?.phone || address?.mobile || ''}
                serviceName={(() => {
                  const isGeneric = (s) => /^(appliance repair|appliance service|service|standard package)$/i.test(String(s || '').trim());
                  const names = (cartItems || [])
                    .map((item) => {
                      const candidates = [item?.serviceName, item?.packageName, item?.title, item?.name, item?.categoryName]
                        .map((v) => String(v || '').trim())
                        .filter(Boolean);
                      return candidates.find((c) => !isGeneric(c)) || candidates[0] || '';
                    })
                    .filter(Boolean);
                  const unique = [...new Set(names)];
                  return (unique.length > 0 ? unique.join(', ') : 'Appliance Repair').slice(0, 120);
                })()}
                city={address?.cityName || address?.city || ''}
                source="website_booking"
              />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Location Mismatch Alert Modal */}
      <AnimatePresence>
        {locationMismatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-amber-200 relative overflow-hidden"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-4 border border-amber-200">
                <MapPin className="w-6 h-6" />
              </div>

              <h3 className="text-xl font-extrabold text-gray-900 mb-2">Location Mismatch</h3>

              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4 mb-4 space-y-2 text-xs">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-gray-500 font-semibold">Your Service Address:</span>
                  <span className="font-bold text-gray-900 text-right">{locationMismatch.userCity}</span>
                </div>
                <div className="flex justify-between items-start gap-2">
                  <span className="text-gray-500 font-semibold">Selected Provider:</span>
                  <span className="font-bold text-amber-800 text-right">
                    {locationMismatch.providerName} ({locationMismatch.providerCity})
                  </span>
                </div>
              </div>

              <p className="text-sm text-gray-600 mb-6 leading-relaxed">
                Your service address is in <strong className="text-gray-900">{locationMismatch.userCity}</strong>, but the selected provider is located in <strong className="text-gray-900">{locationMismatch.providerCity}</strong>. This provider is unable to provide service at your location.
                <br /><br />
                Kindly select a provider at your location, or choose an address in <strong className="text-gray-900">{locationMismatch.providerCity}</strong>.
              </p>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setLocationMismatch(null);
                    router.push('/services');
                  }}
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#037166] to-[#04a99d] hover:brightness-105 transition-all shadow-md flex items-center justify-center gap-2"
                >
                  Select Provider in {locationMismatch.userCity}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLocationMismatch(null);
                    if (onBack) onBack();
                  }}
                  className="w-full py-3 px-4 rounded-xl font-semibold text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all text-center"
                >
                  Choose Another Address
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
