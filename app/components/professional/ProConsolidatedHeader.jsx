'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Bookmark,
  ChevronDown,
  HelpCircle,
  MapPin,
  Menu,
  Smartphone,
  User,
  X,
} from 'lucide-react';
import { MAJOR_CITIES } from '@/components/professional/VerticalCatalogBrowser';
import { useSavedBusinesses } from '@/components/professional/ProfessionalSharedModals';

export const PRO_VERTICAL_NAV = [
  { key: 'elder_care', label: 'Elder Care', href: '/old-age-homes-elder-care', accent: '#155C31' },
  { key: 'pg_hostels', label: 'PG & Hostels', href: '/pghostels', accent: '#164ED8' },
  { key: 'unisex_salons', label: 'Salons', href: '/spa-salon', accent: '#800B37' },
  { key: 'pet_care', label: 'Pet Care', href: '/pet-care', accent: '#D94B00' },
  { key: 'religious_services', label: 'Religious Services', href: '/religious-services', accent: '#922B12' },
];

export function ProConsolidatedHeader({
  activeVertical = '',
  city = 'Hyderabad',
  onCityChange,
  onOpenAssistance,
}) {
  const { saved } = useSavedBusinesses();
  const [cityOpen, setCityOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-[#E4E7EC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[64px] md:h-[76px] flex items-center justify-between gap-3">
          {/* Left: Logo + City Selector */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Doorstep Hub Home">
              <Image
                src="/d-hub-logo.png"
                alt="Doorstep Hub"
                width={112}
                height={36}
                className="h-8 md:h-9 w-auto object-contain"
                priority
              />
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setCityOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[#E4E7EC] bg-[#F7F9FC] hover:bg-gray-100 text-xs sm:text-sm font-semibold text-[#101828] min-h-[40px]"
              >
                <MapPin className="w-4 h-4 text-[#00796B] shrink-0" />
                <span className="truncate max-w-[100px] sm:max-w-[130px]">{city}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#475467]" />
              </button>

              {cityOpen && (
                <div className="absolute left-0 mt-2 w-48 rounded-xl bg-white border border-[#E4E7EC] shadow-lg py-1.5 z-50">
                  {MAJOR_CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        onCityChange?.(c);
                        setCityOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-[#F7F9FC] ${
                        c === city ? 'font-bold text-[#00796B]' : 'text-[#101828]'
                      }`}
                    >
                      <span>{c}</span>
                      {c === city && <span className="w-2 h-2 rounded-full bg-[#00796B]" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Centre: 5 Vertical Navigation (Desktop) */}
          <nav className="hidden lg:flex items-center gap-6" aria-label="Professional Services">
            {PRO_VERTICAL_NAV.map((item) => {
              const isActive = item.key === activeVertical;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  style={isActive ? { color: item.accent, borderBottomColor: item.accent } : undefined}
                  className={`py-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'font-bold'
                      : 'text-[#475467] border-transparent hover:text-[#101828]'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Wishlist, Become a Partner, Get the App, Profile / Mobile Hamburger */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link
              href="/account/saved"
              aria-label="Saved businesses"
              className="relative inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E4E7EC] bg-white hover:bg-[#F7F9FC] text-[#101828]"
            >
              <Bookmark className="w-4 h-4" />
              {saved.length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#00796B] text-white text-[10px] font-bold flex items-center justify-center">
                  {saved.length}
                </span>
              )}
            </Link>

            <Link
              href="/service-partner"
              className="hidden md:inline-flex items-center px-3.5 py-2 rounded-full border border-[#E4E7EC] bg-white hover:bg-[#F7F9FC] text-sm font-semibold text-[#101828] whitespace-nowrap"
            >
              Become a Partner
            </Link>

            <Link
              href="/app"
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#00796B] hover:bg-[#00695C] text-white text-sm font-semibold whitespace-nowrap"
            >
              <Smartphone className="w-4 h-4" /> Get the app
            </Link>

            <Link
              href="/account"
              aria-label="My Account"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#E4E7EC] bg-[#F7F9FC] hover:bg-gray-100 text-[#101828]"
            >
              <User className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E4E7EC] bg-white text-[#101828]"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative ml-auto w-80 max-w-[85vw] bg-white h-full shadow-2xl p-5 flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E4E7EC]">
                <Image src="/d-hub-logo.png" alt="Doorstep Hub" width={40} height={32} className="h-8 w-auto" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="w-10 h-10 rounded-lg border border-[#E4E7EC] flex items-center justify-center text-[#101828]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-[#475467] mt-5 mb-2">
                Professional Services
              </p>
              <div className="space-y-1">
                {PRO_VERTICAL_NAV.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    style={item.key === activeVertical ? { color: item.accent, backgroundColor: '#F7F9FC' } : undefined}
                    className="block px-3 py-3 rounded-lg text-sm font-semibold text-[#101828] hover:bg-[#F7F9FC]"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>

              <p className="text-xs font-bold uppercase tracking-wider text-[#475467] mt-6 mb-2">
                Account & Support
              </p>
              <div className="space-y-1 text-sm font-medium text-[#101828]">
                <Link href="/account" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC]">My Account</Link>
                <Link href="/account/bookings" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC]">My Bookings</Link>
                <Link href="/account/saved" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC]">Saved Businesses ({saved.length})</Link>
                {onOpenAssistance && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAssistance();
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC] flex items-center gap-2"
                  >
                    <HelpCircle className="w-4 h-4 text-[#00796B]" /> Request Assistance
                  </button>
                )}
                <Link href="/service-partner" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC]">Become a Partner</Link>
                <Link href="/app" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC]">Download App</Link>
                <Link href="/help-center" onClick={() => setMobileMenuOpen(false)} className="block px-3 py-2.5 rounded-lg hover:bg-[#F7F9FC]">Help & Support</Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ProVerticalFooter() {
  return (
    <footer className="bg-white border-t border-[#E4E7EC]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-[#475467]">
        <div className="flex items-center gap-3">
          <Image src="/d-hub-logo.png" alt="Doorstep Hub" width={35} height={28} className="h-7 w-auto" />
          <span className="font-semibold text-[#101828]">Doorstep Hub</span>
          <span className="hidden md:inline text-[#475467]">· Verified local services across India</span>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm font-medium">
          <Link href="/about-us" className="hover:text-[#101828]">About Us</Link>
          <Link href="/service-partner" className="hover:text-[#101828]">Partner with us</Link>
          <Link href="/help-center" className="hover:text-[#101828]">Help &amp; Support</Link>
          <Link href="/terms-conditions" className="hover:text-[#101828]">Terms</Link>
          <Link href="/privacy-policy" className="hover:text-[#101828]">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
