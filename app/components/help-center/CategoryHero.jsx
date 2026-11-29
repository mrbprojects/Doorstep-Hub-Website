'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Sparkles, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';

const VERTICAL_BOOKING_LINKS = {
    'appliance-repair': { label: 'Book Appliance Repair', href: '/appliances' },
    'salon-beauty-services': { label: 'Book Salon & Spa', href: '/spa-salon' },
    'pet-care-services': { label: 'Explore Pet Care', href: '/services' },
    'pg-hostel': { label: 'Browse PGs & Hostels', href: '/pghostels' },
    'pooja-religious-services': { label: 'Book a Pandit', href: '/religious-services' },
    'buy-sell-old-things': { label: 'Explore Buy & Sell', href: '/sell-buy' },
};

export function CategoryHero({ category, articleCount = 0 }) {
    const heroImage = category?.heroImage || '/help-center/appliance-repair-hero.jpg';
    const cta = VERTICAL_BOOKING_LINKS[category?.slug] || { label: 'Explore Services', href: '/appliances' };

    return (
        <section className="relative overflow-hidden rounded-2xl border border-[#D7EAE6] bg-gradient-to-br from-[#F2FBF9] via-white to-[#ECF8F5] px-4 py-4 sm:px-6 sm:py-5 lg:px-7 lg:py-5 shadow-xs">
            {/* Subtle ambient corner glow */}
            <div className="pointer-events-none absolute -top-16 -right-16 h-64 w-64 rounded-full bg-[#037166]/8 blur-3xl" />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-center">
                {/* Left Column: Category Content */}
                <div className="lg:col-span-8 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#037166]/10 border border-[#037166]/20 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#037166]">
                            <Sparkles className="h-3 w-3" />
                            <span>{category?.badge || 'HELP CENTER'}</span>
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Expert-Verified Guides</span>
                        </span>
                    </div>

                    <h1 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-tight text-slate-900 leading-snug">
                        {category?.heroTitle || category?.name || 'Help Center Articles'}
                    </h1>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                        {category?.description ||
                            'Find expert guides, troubleshooting checklists, and step-by-step solutions verified by Doorstep Hub technicians.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200/90 px-2.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs">
                            <BookOpen className="h-3.5 w-3.5 text-[#037166]" />
                            <span>
                                {articleCount} {articleCount === 1 ? 'Guide' : 'Guides'}
                            </span>
                        </div>

                        <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200/70 px-2.5 py-1.5 text-xs font-semibold text-emerald-800">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Updated Regularly</span>
                        </div>

                        <Link
                            href={cta.href}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#037166] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#025a51] transition-colors shadow-2xs"
                        >
                            <span>{cta.label}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>

                {/* Right Column: Compact Responsive Visual */}
                <div className="lg:col-span-4">
                    <div className="relative mx-auto w-full max-w-md lg:max-w-none overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-xs group">
                        <div className="relative aspect-[16/9] sm:aspect-[16/10] w-full max-h-[165px] sm:max-h-[185px] lg:max-h-[195px] overflow-hidden bg-slate-100">
                            <Image
                                src={heroImage}
                                alt={`${category?.name || 'Doorstep Hub'} Technician Guide`}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
                                className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                                priority
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/65 via-slate-900/10 to-transparent" />

                            <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between">
                                <div className="inline-flex items-center gap-1.5 rounded-md bg-slate-900/70 backdrop-blur-sm px-2.5 py-1 border border-white/15 text-[11px] font-medium text-white">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    <span>Verified D-Hub Technicians</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
