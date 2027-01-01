'use client';

import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { useState, Suspense } from 'react';

const BookingConfirmationPage = dynamic(
    () => import('@/components/appliances/BookingConfirmationPage').then((mod) => mod.BookingConfirmationPage),
    {
        ssr: false,
        loading: () => <div className="min-h-screen bg-white" />
    }
);

function BookingContent() {
    const router = useRouter();
    const [address] = useState(() => {
        if (typeof window === 'undefined') return null;
        try {
            const savedAddress = sessionStorage.getItem('selected_address');
            return savedAddress ? JSON.parse(savedAddress) : null;
        } catch {
            return null;
        }
    });

    return (
        <BookingConfirmationPage
            address={address}
            onBack={() => {
                if (typeof window !== 'undefined' && window.history.length > 2) {
                    router.back();
                } else {
                    router.push('/appliances/address');
                }
            }}
            onChangeAddress={() => router.push('/appliances/address')}
            onConfirmBooking={(data) => {
                const params = new URLSearchParams();
                const orderId = data?.bookingId || data?.orderId || '';
                const date = data?.bookedDate || data?.date || '';
                const time = data?.bookedTime || data?.time || '';
                const serviceName = data?.serviceName || data?.serviceTitle || data?.subcategoryName || data?.categoryName || '';
                const addrObj = data?.address || address || {};
                const fullAddress = typeof addrObj === 'string'
                    ? addrObj
                    : [addrObj.flat, addrObj.houseNo, addrObj.street, addrObj.area, addrObj.landmark, addrObj.cityName || addrObj.city, addrObj.stateName || addrObj.state, addrObj.postalCode || addrObj.pincode]
                        .filter(Boolean)
                        .join(', ');

                if (orderId) params.set('orderId', orderId);
                if (date) params.set('date', date);
                if (time) params.set('time', time);
                if (serviceName) params.set('serviceName', serviceName);
                if (fullAddress) params.set('address', fullAddress);
                try {
                    if (orderId) sessionStorage.setItem('last_booking_order_id', orderId);
                    if (serviceName) sessionStorage.setItem('last_booking_service', serviceName);
                    if (fullAddress) sessionStorage.setItem('last_booking_address', fullAddress);
                } catch {}
                router.push(`/appliances/thank-you?${params.toString()}`);
            }}
        />
    );
}

export default function BookingRoute() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-white" />}>
            <BookingContent />
        </Suspense>
    );
}
