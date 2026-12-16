'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useMounted } from '@/hooks/useMounted';

// Known top-level section prefixes (not service detail slugs)
const KNOWN_SECTIONS = [
    '/appliances',
    '/services',
    '/book-appointment',
    '/appliance-repair-services',
    '/religious-services',
    '/spa-salon',
    '/pg-hostels',
    '/account',
    '/cart',
    '/address',
    '/service-list'
];

export function FloatingActionButtons() {
    const mounted = useMounted();
    const [hasBanner, setHasBanner] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        const checkBanner = () => {
            if (typeof document !== 'undefined') {
                setHasBanner(document.body.classList.contains('has-app-install-banner'));
            }
        };

        checkBanner();
        window.addEventListener('app-banner-change', checkBanner);
        return () => {
            window.removeEventListener('app-banner-change', checkBanner);
        };
    }, []);

    if (!mounted || !pathname) return null;

    const isBookingPage = pathname === '/book-appointment';
    // Hide mobile floating Book Now pill on home page and appliance repair services landing page
    const hideMobileBookNow = pathname === '/' || pathname.startsWith('/appliance-repair-services') || pathname.startsWith('/appliances');

    // Services to hide icons for
    const hideForServices = [
        '/spa-salon',
        '/pg-hostels',
        '/pghostels',
        '/salon-at-home-services',
        '/pandit-ji-for-puja-services',
        '/pg-hostel',
        '/religious-services',
        '/religious',
        '/services',
        '/professional-services',
        '/sell-buy'
    ];

    // Check if the current path should hide the floating buttons
    const shouldHide = hideForServices.some(path => pathname.includes(path)) ||
        pathname.includes('book-now') ||
        pathname.includes('/nearby/') ||
        pathname.startsWith('/service-partner') ||
        pathname.startsWith('/partner');

    // Hide global Book Now pill on service detail pages (dynamic [slug] routes at root)
    const isServiceDetailPage = (pathname.split('/').length === 2 && !KNOWN_SECTIONS.some(s => pathname.startsWith(s)) && pathname !== '/') ||
        pathname.includes('book-now') ||
        pathname.includes('/nearby/');

    // If we should hide for specific services, return null
    if (shouldHide) return null;

    // Restrict Book Appointment floating button strictly to Appliance Services section (never on homepage /)
    const isApplianceSection =
        pathname === '/appliances' ||
        pathname.startsWith('/appliances/') ||
        pathname === '/appliance-repair-services' ||
        pathname.startsWith('/appliance-repair-services/') ||
        pathname.startsWith('/appliance-repairs/') ||
        pathname.startsWith('/service-list/');

    const showDesktopBookAppointment = isApplianceSection && !isBookingPage && !isServiceDetailPage;
    const showMobileBookNow = isApplianceSection && !isBookingPage && !isServiceDetailPage && !hideMobileBookNow;

    return (
        <div
            className={`fixed right-4 sm:right-6 z-50 flex flex-col items-end gap-2.5 sm:gap-3 pointer-events-none transition-all duration-300 ease-out ${
                hasBanner ? 'bottom-[76px] sm:bottom-[86px]' : 'bottom-4 sm:bottom-6'
            }`}
        >
            {/* WhatsApp — small fixed icon, always neatly right-aligned */}
            <a
                href="https://api.whatsapp.com/send/?phone=918886688666&text=Hi&type=phone_number&app_absent=0"
                target="_blank"
                rel="noopener noreferrer"
                className="pointer-events-auto"
                aria-label="Chat on WhatsApp"
            >
                <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 sm:w-11 sm:h-11 bg-[#25D366] rounded-full flex items-center justify-center shadow-[0_4px_14px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.6)] transition-shadow cursor-pointer"
                >
                    <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
                    </svg>
                </motion.div>
            </a>

            {/* Book Appointment Button - Desktop only, visible on home page & appliance repair landing page */}
            {showDesktopBookAppointment && (
                <Link href="/book-appointment" className="hidden sm:block pointer-events-auto">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-gradient-to-r from-[#e89117] to-[#00796B] text-white px-6 py-3 rounded-full font-semibold shadow-[0_4px_14px_rgba(3,113,102,0.4)] hover:bg-[#025951] transition-all flex items-center justify-center whitespace-nowrap cursor-pointer"
                    >
                        Book Appointment
                    </motion.button>
                </Link>
            )}

            {/* Book Now — Mobile only compact pill, hidden on home page and appliance repair services landing page */}
            {showMobileBookNow && (
                <Link href="/book-appointment" className="block sm:hidden pointer-events-auto">
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="bg-[#037166] text-white px-5 py-2.5 rounded-full text-sm font-semibold shadow-[0_4px_14px_rgba(3,113,102,0.4)] hover:bg-[#025951] transition-all whitespace-nowrap cursor-pointer"
                    >
                        Book Now
                    </motion.button>
                </Link>
            )}
        </div>
    );
}
