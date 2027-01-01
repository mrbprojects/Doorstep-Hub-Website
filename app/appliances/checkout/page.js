'use client';

import { ServiceCartCheckoutPage } from '@/components/appliances/ServiceCartCheckoutPage';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PaymentFailureModal } from '@/components/ui/PaymentFailureModal';
import { useServiceCart } from '@/context/ServiceCartContext';
import { toast } from 'sonner';

function CheckoutContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [selectedAddress] = useState(() => {
        if (typeof window === 'undefined') return null;
        try {
            const savedAddress = sessionStorage.getItem('selected_address');
            return savedAddress ? JSON.parse(savedAddress) : null;
        } catch {
            return null;
        }
    });
    const [showFailureModal, setShowFailureModal] = useState(false);
    const { clearCart } = useServiceCart();

    useEffect(() => {
        const status = searchParams.get('status');
        if (status === 'success') {
            // Retrieve pending booking details
            const pendingBooking = sessionStorage.getItem('pending_booking');
            let bookingDetails = {};
            if (pendingBooking) {
                try {
                    bookingDetails = JSON.parse(pendingBooking);
                } catch (e) { console.error(e); }
                sessionStorage.removeItem('pending_booking');
            }

            // Clear Cart only on successful payment
            clearCart();

            // Construct redirect URL
            const orderId = bookingDetails.orderId || searchParams.get('txnid') || 'ORDER-ID-MISSING';
            const date = bookingDetails.bookedDate || '';
            const time = bookingDetails.bookedTime || '';

            // Format complete address string (exclude recipient name)
            const addr = bookingDetails.address || selectedAddress || {};
            const addressStr = typeof addr === 'string'
                ? addr
                : [addr.flat, addr.houseNo, addr.street, addr.area, addr.landmark, addr.cityName || addr.city, addr.stateName || addr.state, addr.postalCode || addr.pincode]
                    .filter(Boolean)
                    .join(', ');
            const serviceName = bookingDetails.serviceName || bookingDetails.serviceTitle || bookingDetails.subcategoryName || bookingDetails.categoryName || '';

            const params = new URLSearchParams();
            if (orderId) params.set('orderId', orderId);
            if (date) params.set('date', date);
            if (time) params.set('time', time);
            if (serviceName) params.set('serviceName', serviceName);
            if (addressStr) params.set('address', addressStr);
            try {
                if (orderId) sessionStorage.setItem('last_booking_order_id', orderId);
                if (serviceName) sessionStorage.setItem('last_booking_service', serviceName);
                if (addressStr) sessionStorage.setItem('last_booking_address', addressStr);
            } catch {}

            router.push(`/appliances/thank-you?${params.toString()}`);

        } else if (status === 'failure' || status === 'cancelled') {
            toast.error('Payment was cancelled or failed. Your booking details are preserved.');
            if (typeof window !== 'undefined') {
                window.history.replaceState({}, '', window.location.pathname);
            }
        }
    }, [searchParams, router, clearCart]);

    const handleRetry = () => {
        setShowFailureModal(false);
        router.push('/appliances/cart');
    };

    return (
        <>
            <ServiceCartCheckoutPage
                selectedAddress={selectedAddress}
                onBack={() => router.push('/appliances/address')}
                onSuccess={(data) => {
                    const params = new URLSearchParams();
                    const orderId = data?.bookingId || data?.orderId || '';
                    const date = data?.bookedDate || data?.date || '';
                    const time = data?.bookedTime || data?.time || '';
                    const serviceName = data?.serviceName || data?.serviceTitle || data?.subcategoryName || data?.categoryName || '';
                    const addr = data?.address || selectedAddress || {};
                    const addressStr = typeof addr === 'string'
                        ? addr
                        : [addr.flat, addr.houseNo, addr.street, addr.area, addr.landmark, addr.cityName || addr.city, addr.stateName || addr.state, addr.postalCode || addr.pincode]
                            .filter(Boolean)
                            .join(', ');
                    if (orderId) params.set('orderId', orderId);
                    if (date) params.set('date', date);
                    if (time) params.set('time', time);
                    if (serviceName) params.set('serviceName', serviceName);
                    if (addressStr) params.set('address', addressStr);
                    try {
                        if (orderId) sessionStorage.setItem('last_booking_order_id', orderId);
                        if (serviceName) sessionStorage.setItem('last_booking_service', serviceName);
                        if (addressStr) sessionStorage.setItem('last_booking_address', addressStr);
                    } catch {}
                    router.push(`/appliances/thank-you?${params.toString()}`);
                }}
            />
            <PaymentFailureModal
                isOpen={showFailureModal}
                onRetry={handleRetry}
                onChangeMethod={handleRetry}
                onClose={() => setShowFailureModal(false)}
            />
        </>
    );
}

import { Suspense } from 'react';

export default function CheckoutRoute() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>}>
            <CheckoutContent />
        </Suspense>
    );
}
