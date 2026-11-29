'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  Shield,
  Zap,
  Star,
  MessageCircle,
  Wrench,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useLocationContext } from '@/context/LocationContext';
import { useGlobalSettings } from '@/context/GlobalSettingsContext';

const DEFAULT_APP_LINKS = {
  ios: 'https://apps.apple.com/in/app/doorstep-hub/id6475340236',
  android:
    'https://play.google.com/store/apps/details?id=com.doorstephub.customer&pcampaignid=web_share',
};

const TRUST_FEATURES = [
  { icon: Shield, label: 'Verified & Insured Professionals', desc: 'All verified & Insured' },
  { icon: Zap, label: 'Same Day Service Available', desc: 'Book In 60 Seconds' },
  { icon: Star, label: '30-90 Days Service Warranty On Repairs', desc: 'On All Services' },
];

export function Hero({ onViewServices, onBookService }) {
  const { location } = useLocationContext?.() || {};
  const { globalSettings } = useGlobalSettings() || {};
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'explore'

  const currentCityName = location?.city || location?.name || 'Hyderabad';
  const whatsappNumber = globalSettings?.whatsappNumber || '918886688666';
  const whatsappUrl = `https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}?text=${encodeURIComponent(`Hi Doorstep Hub, I need an appliance repair service in ${currentCityName} at my doorstep.`)}`;

  return (
    <section className="relative overflow-hidden pt-24 sm:pt-28 lg:pt-32 xl:pt-36 pb-8 sm:pb-10 lg:pb-12 bg-gradient-to-b from-slate-50/70 via-white to-slate-50/50">
      {/* Background Subtle Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(3,113,102,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(3,113,102,0.06)_1px,transparent_1px)] bg-[size:44px_44px] pointer-events-none" />
      <div className="pointer-events-none absolute top-10 right-10 h-[450px] w-[450px] rounded-full bg-[#037166]/5 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-10 left-10 h-[450px] w-[450px] rounded-full bg-[#04a99d]/5 blur-[120px]" />

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">

        {/* Main Two-Column Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

          {/* ── LEFT COLUMN: HEADLINE, PROOF, & BOOKING CARD ── */}
          <div className="lg:col-span-7 flex flex-col justify-center">

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="text-2xl sm:text-3xl lg:text-[34px] xl:text-[40px] font-black text-[#0f172a] tracking-tight leading-[1.3] mb-4"
            >
              <span className="block">Experience the Best <span className="text-[#037166]">Appliance</span></span>
              <span className="block mt-1 sm:mt-1.5"><span className="text-[#037166]">Repair</span> at Your Doorstep.</span>
            </motion.h1>

            {/* Subheading / Value Proposition */}
            {/* <motion.p
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.15 }}
              className="text-xs sm:text-sm lg:text-[15px] text-slate-600 font-medium leading-relaxed mb-4 max-w-2xl"
            >
              Get an instant quote for your appliances. Genuine parts, certified technicians, doorstep service.{' '}
              <strong className="text-slate-900 font-bold">Service in 60 Mins @ your doorstep · Warranty included.</strong>
            </motion.p> */}

            {/* Trust Pills / Social Proof Row */}
            {/* <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex flex-wrap items-center gap-2 sm:gap-2.5 mb-5"
            >
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-[11px] sm:text-xs font-bold text-slate-800">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>4.8★ on Google · 3,200+ reviews</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-[11px] sm:text-xs font-bold text-slate-800">
                <Users className="w-3.5 h-3.5 text-[#037166]" />
                <span>50,000+ Happy Customers</span>
              </div>
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm text-[11px] sm:text-xs font-bold text-slate-800">
                <Shield className="w-3.5 h-3.5 text-blue-600" />
                <span>30-90 Days Warranty</span>
              </div>
            </motion.div> */}

            {/* Interactive Booking Widget Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/60 p-4 sm:p-5 max-w-xl"
            >
              {/* Tab Selector */}
              <div className="grid grid-cols-2 p-1 bg-slate-100/80 rounded-2xl mb-3.5">
                <button
                  onClick={() => setActiveTab('book')}
                  className={`py-2 text-xs sm:text-sm font-black rounded-xl transition-all ${activeTab === 'book'
                    ? 'bg-white text-[#037166] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Book Repair Service
                </button>
                <button
                  onClick={() => {
                    setActiveTab('explore');
                    onViewServices?.();
                  }}
                  className={`py-2 text-xs sm:text-sm font-black rounded-xl transition-all ${activeTab === 'explore'
                    ? 'bg-white text-[#037166] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  Explore All Categories
                </button>
              </div>

              {/* Service Selection / Quick Action Input */}
              <div className="space-y-2.5">
                <label className="block text-[10.5px] font-black uppercase tracking-wider text-slate-400">
                  Select Appliance or Problem
                </label>

                <div
                  onClick={onBookService}
                  className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer hover:border-[#037166]/40 hover:bg-slate-100/50 transition-colors"
                >
                  <span className="flex items-center gap-2.5 text-slate-500 truncate">
                    <Wrench className="w-4 h-4 text-[#037166] shrink-0" />
                    <span className="truncate">Choose appliance (AC, Washing Machine, Fridge, TV...)</span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </div>

                {/* Primary CTA Button */}
                <button
                  onClick={onBookService}
                  className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#037166] to-[#04a99d] text-white font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-[#037166]/30 hover:shadow-xl hover:shadow-[#037166]/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Get My Service Price & Book</span>
                </button>

                <p className="text-[10.5px] text-center text-slate-400 font-medium">
                  Instant booking · Transparent pricing · Certified technicians
                </p>
              </div>

              {/* "OR, EASIER WAY" Divider */}
              <div className="relative my-3 text-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <span className="relative bg-white px-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  OR, EASIER WAY
                </span>
              </div>

              {/* WhatsApp Quick Connect Card + Highlighted App Store / Google Play Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch gap-2.5 sm:gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex-1 min-w-0 rounded-2xl overflow-hidden border border-amber-300/80 bg-gradient-to-b from-amber-50/80 to-white shadow-sm hover:shadow-md hover:border-emerald-400 transition-all flex flex-col justify-between"
                >
                  {/* Amber Ribbon */}
                  <div className="bg-[#F59E0B] px-2.5 py-1 text-center text-[10px] font-black uppercase tracking-wider text-slate-900 flex items-center justify-center gap-1.5">
                    <span>🎁</span>
                    <span className="truncate">SAVE ₹100 EXTRA - WHATSAPP INSTANT BOOKING</span>
                  </div>

                  {/* WhatsApp Action */}
                  <div className="p-3 flex items-center justify-between gap-2.5 flex-1">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
                        <MessageCircle className="w-4.5 h-4.5 fill-white" />
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-emerald-700 transition-colors truncate">
                          Chat with us on WhatsApp
                        </h4>
                        <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1 truncate">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                          <span className="truncate">Reply within 2 mins · Instant quote</span>
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all shrink-0" />
                  </div>
                </a>

                {/* Highlighted Android & iOS App Buttons Beside WhatsApp Card */}
                <div className="grid grid-cols-2 sm:flex sm:flex-col justify-center gap-2 shrink-0 sm:w-[152px]">
                  <a
                    href={globalSettings?.playStore || globalSettings?.customerAndroidAppLink || DEFAULT_APP_LINKS.android}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-[#037166] text-white border border-slate-800 hover:border-[#037166] ring-2 ring-[#037166]/15 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 flex-1"
                    title="Get it on Google Play"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M3.608 1.636a1.442 1.442 0 0 0-.358.988v18.752c0 .385.127.733.358.988l.056.056 10.5-10.428v-.248L3.664 1.58l-.056.056Z" fill="#2196F3"/>
                      <path d="M17.664 15.492l-3.5-3.48v-.248l3.5-3.48.08.046 4.148 2.357c1.184.673 1.184 1.774 0 2.447l-4.148 2.358-.08.046Z" fill="#FFC107"/>
                      <path d="M14.244 11.764L3.608 22.364c.389.412 1.05.464 1.79.043l12.346-7.015-3.5-3.628Z" fill="#F44336"/>
                      <path d="M14.244 11.764l3.5-3.628L5.398 1.121c-.74-.421-1.401-.369-1.79.043l10.636 10.6Z" fill="#4CAF50"/>
                    </svg>
                    <div className="flex flex-col text-left leading-none">
                      <span className="text-[8px] uppercase tracking-wider text-slate-300">GET IT ON</span>
                      <span className="text-xs font-bold text-white tracking-tight mt-0.5">Google Play</span>
                    </div>
                  </a>

                  <a
                    href={globalSettings?.appStore || globalSettings?.customerIosAppLink || DEFAULT_APP_LINKS.ios}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center sm:justify-start gap-2 px-3 py-2 rounded-xl bg-[#0F172A] hover:bg-[#037166] text-white border border-slate-800 hover:border-[#037166] ring-2 ring-[#037166]/15 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5 flex-1"
                    title="Download on App Store"
                  >
                    <svg className="w-5 h-5 shrink-0 fill-current text-white" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.64-.78 1.08-1.86.96-2.84-.93.04-2.05.62-2.7 1.39-.58.67-1.08 1.76-.95 2.82 1.04.08 2.06-.59 2.69-1.37z"/>
                    </svg>
                    <div className="flex flex-col text-left leading-none">
                      <span className="text-[8px] text-slate-300">Download on the</span>
                      <span className="text-xs font-bold text-white tracking-tight mt-0.5">App Store</span>
                    </div>
                  </a>
                </div>
              </div>

            </motion.div>

          </div>

          {/* ── RIGHT COLUMN: HERO APPLIANCE TECHNICIAN ILLUSTRATION WITH FEATURE BADGES ── */}
          <div className="lg:col-span-5 flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative w-full max-w-[400px] sm:max-w-[460px] lg:max-w-[520px] xl:max-w-[560px] aspect-square flex items-center justify-center"
            >
              {/* Soft ambient back-glow behind illustration */}
              <div className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#037166]/15 via-[#04a99d]/10 to-transparent blur-3xl -z-10 pointer-events-none" />

              {/* 1st Image: Technician with Washing Machine, Refrigerator, Microwave, and Badges */}
              <Image
                src="/appliance-hero-main.png"
                alt="Doorstep Hub Verified Appliance Repair Technician & Appliances"
                className="w-full h-full object-contain drop-shadow-[0_16px_32px_rgba(3,113,102,0.12)] hover:scale-[1.02] transition-transform duration-500 select-none"
                width={560}
                height={560}
                priority
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 560px"
              />
            </motion.div>
          </div>

        </div>

        {/* ── BOTTOM TRUST FEATURES ROW (3 CARDS) ── */}
        <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4 lg:gap-5">
          {TRUST_FEATURES.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white/90 p-3.5 sm:p-4 shadow-sm backdrop-blur-sm transition-all hover:border-[#037166]/40 hover:shadow-md"
            >
              <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl border border-[#037166]/20 bg-[#037166]/10 text-[#037166]">
                <item.icon className="h-5 w-5 sm:h-6 sm:w-6 text-[#037166]" />
              </div>
              <div>
                <h6 className="text-xs sm:text-[14px] lg:text-[15px] font-bold text-slate-900 leading-snug">
                  {item.label}
                </h6>
                <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
