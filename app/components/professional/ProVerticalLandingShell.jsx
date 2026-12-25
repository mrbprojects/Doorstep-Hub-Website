'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock,
  Filter,
  HelpCircle,
  MapPin,
  Phone,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { ProConsolidatedHeader, ProVerticalFooter } from '@/components/professional/ProConsolidatedHeader';
import { MAJOR_CITIES } from '@/components/professional/VerticalCatalogBrowser';

export default function ProVerticalLandingShell({
  verticalKey,
  theme,
  city,
  onCityChange,
  eyebrow,
  seoH1,
  heroSubtitle,
  heroImage,
  heroAlt,
  searchPlaceholder = 'Search service or business...',
  searchLabel = 'Find Services',
  extraSearchSlot = null,
  categoriesTitle,
  categories = [],
  selectedCategoryId = '',
  onSelectCategory,
  listingsTitle,
  filterChips = [],
  activeFilters = [],
  onToggleFilter,
  onResetFilters,
  loading = false,
  businesses = [],
  isSaved,
  onToggleSave,
  primaryCtaLabel = 'Book Appointment',
  emptyHeading,
  emptyDescription,
  emptyIcon: EmptyIcon = Sparkles,
  emptyExtras = null,
  partnerEyebrow,
  partnerTitle,
  partnerSubtitle,
  partnerCtaLabel,
  faqs = [],
  onOpenAssistance,
  onOpenListBusiness,
  children = null,
}) {
  const [searchText, setSearchText] = useState('');
  const [localityText, setLocalityText] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [sortBy, setSortBy] = useState('recommended');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const filteredBusinesses = useMemo(() => {
    let list = [...businesses];
    const q = searchText.trim().toLowerCase();
    const loc = localityText.trim().toLowerCase();
    if (q) {
      list = list.filter((b) =>
        `${b.businessName || b.business_name || ''} ${(b.categoryNames || []).join(' ')} ${b.area || ''}`
          .toLowerCase()
          .includes(q)
      );
    }
    if (loc) {
      list = list.filter((b) =>
        `${b.area || ''} ${b.locality || ''} ${b.address || ''} ${b.cityName || ''}`
          .toLowerCase()
          .includes(loc)
      );
    }
    if (sortBy === 'price_low') {
      list.sort((a, b) => (a.startingPrice || 999999) - (b.startingPrice || 999999));
    } else if (sortBy === 'rating') {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }
    return list;
  }, [businesses, searchText, localityText, sortBy]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101828]">
      <ProConsolidatedHeader
        activeVertical={verticalKey}
        city={city}
        onCityChange={onCityChange}
        onOpenAssistance={onOpenAssistance}
      />

      {/* Hero Section */}
      <section
        style={{ backgroundColor: theme.heroBg }}
        className="relative overflow-hidden border-b border-[#E4E7EC]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3 md:space-y-4">
              <p
                style={{ color: theme.primary }}
                className="text-xs sm:text-sm font-bold uppercase tracking-wider"
              >
                {eyebrow} · {city}
              </p>
              <h1
                style={{ color: theme.heading }}
                className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight ${
                  theme.serif ? 'font-serif' : ''
                }`}
              >
                {seoH1}
              </h1>
              <p className="text-sm sm:text-base lg:text-lg text-[#475467] max-w-xl">
                {heroSubtitle}
              </p>
            </div>

            <div className="lg:col-span-5 relative h-52 sm:h-64 md:h-72 lg:h-80 rounded-lg overflow-hidden shadow-sm border border-black/5">
              <Image
                src={heroImage}
                alt={heroAlt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 45vw"
                className="object-cover object-top"
              />
            </div>
          </div>

          {/* Floating Search Panel */}
          <div className="mt-6 bg-white rounded-lg shadow-lg border border-[#E4E7EC] p-3 sm:p-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
              <div className="lg:col-span-4 relative flex items-center">
                <Search className="w-4 h-4 text-[#475467] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full h-12 pl-10 pr-3 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] text-sm text-[#101828] placeholder-[#667085] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                />
              </div>

              <div className="lg:col-span-3 relative flex items-center">
                <MapPin className="w-4 h-4 text-[#475467] absolute left-3.5 pointer-events-none" />
                <input
                  type="text"
                  value={localityText}
                  onChange={(e) => setLocalityText(e.target.value)}
                  placeholder={`Locality in ${city}`}
                  aria-label="Locality"
                  className="w-full h-12 pl-10 pr-3 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] text-sm text-[#101828] placeholder-[#667085] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                />
              </div>

              <div className="lg:col-span-3">
                {extraSearchSlot || (
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    aria-label="Preferred date"
                    className="w-full h-12 px-3.5 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                  />
                )}
              </div>

              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('vertical-listings');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  style={{ backgroundColor: theme.primary }}
                  className="w-full h-12 px-5 rounded-xl text-white font-bold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>{searchLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Categories Section */}
      {categories.length > 0 && (
        <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8 md:py-12">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold">
              {categoriesTitle}
            </h2>
            {selectedCategoryId && (
              <button
                type="button"
                onClick={() => onSelectCategory?.('')}
                style={{ color: theme.primary }}
                className="text-sm font-bold hover:underline"
              >
                Show all →
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {categories.slice(0, 10).map((cat, idx) => {
              const cid = cat._id || cat.name || String(idx);
              const active = selectedCategoryId === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => onSelectCategory?.(active ? '' : cid)}
                  style={active ? { borderColor: theme.primary, boxShadow: `0 0 0 2px ${theme.primary}33` } : undefined}
                  className="group relative h-36 sm:h-44 rounded-xl overflow-hidden border border-[#E4E7EC] bg-[#F7F9FC] text-left focus:outline-none focus:ring-2 focus:ring-[#00796B]"
                >
                  <Image
                    src={cat.imageUrl || heroImage}
                    alt={cat.name || 'Service category'}
                    fill
                    sizes="(max-width: 768px) 50vw, 20vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <span className="text-white font-bold text-sm sm:text-base leading-snug block">
                      {cat.name}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Listings & Filters Section */}
      <section id="vertical-listings" style={{ backgroundColor: theme.lightBg }} className="border-t border-b border-[#E4E7EC] py-8 md:py-12 flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold">
                {listingsTitle}
              </h2>
              <p className="text-sm text-[#475467] mt-0.5">
                {loading ? 'Loading verified partners...' : `${filteredBusinesses.length} verified partner(s) in ${city}`}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {filterChips.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#E4E7EC] text-sm font-semibold text-[#101828] min-h-[44px]"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </button>
              )}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort businesses"
                className="h-11 px-3.5 rounded-xl bg-white border border-[#E4E7EC] text-sm font-semibold text-[#101828]"
              >
                <option value="recommended">Recommended</option>
                <option value="price_low">Price: Low to High</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Desktop Filter Chips */}
          {filterChips.length > 0 && (
            <div className="hidden lg:flex flex-wrap items-center gap-2 mb-6">
              {filterChips.map((chip) => {
                const isOn = activeFilters.includes(chip.key);
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => onToggleFilter?.(chip.key)}
                    style={isOn ? { backgroundColor: theme.primary, color: '#FFFFFF', borderColor: theme.primary } : undefined}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-colors ${
                      isOn ? '' : 'bg-white border-[#E4E7EC] text-[#101828] hover:bg-gray-50'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
              {(activeFilters.length > 0 || searchText || localityText || selectedCategoryId) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText('');
                    setLocalityText('');
                    onResetFilters?.();
                  }}
                  className="px-3 py-2 text-xs font-bold text-[#475467] hover:text-[#101828] underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Skeleton Loading */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-lg border border-[#E4E7EC] p-4 animate-pulse space-y-3">
                  <div className="h-44 bg-gray-200 rounded-xl" />
                  <div className="h-5 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filteredBusinesses.length === 0 ? (
            /* Honest Empty State */
            <div className="bg-white rounded-lg border border-[#E4E7EC] p-6 sm:p-10 text-center max-w-3xl mx-auto shadow-sm">
              <div
                style={{ backgroundColor: theme.heroBg, color: theme.primary }}
                className="w-14 h-14 rounded-lg mx-auto flex items-center justify-center mb-4"
              >
                <EmptyIcon className="w-7 h-7" />
              </div>
              <h3 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold mb-2">
                {emptyHeading}
              </h3>
              <p className="text-sm sm:text-base text-[#475467] max-w-lg mx-auto mb-6">
                {emptyDescription}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={onOpenAssistance}
                  style={{ backgroundColor: theme.primary }}
                  className="px-5 py-3 rounded-xl text-white font-bold text-sm hover:opacity-95 min-h-[46px]"
                >
                  Request assistance
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const altCity = MAJOR_CITIES.find((c) => c !== city) || 'Bengaluru';
                    onCityChange?.(altCity);
                  }}
                  className="px-5 py-3 rounded-xl bg-white border border-[#E4E7EC] text-[#101828] font-bold text-sm hover:bg-[#F7F9FC] min-h-[46px]"
                >
                  Change area
                </button>
                {emptyExtras}
              </div>
            </div>
          ) : (
            /* Populated Eligible Business Cards */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBusinesses.map((biz) => {
                const slug = biz.publicSlug || biz.slug || biz._id;
                const name = biz.businessName || biz.business_name || 'Verified Partner';
                const savedNow = isSaved?.(biz._id);
                return (
                  <article
                    key={biz._id}
                    className="bg-white rounded-lg border border-[#E4E7EC] overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-48 bg-[#F7F9FC]">
                        <img
                          src={biz.coverImage || heroImage}
                          alt={name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                        <button
                          type="button"
                          onClick={() => onToggleSave?.(biz)}
                          aria-label={savedNow ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
                          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 border border-[#E4E7EC] flex items-center justify-center text-[#101828] shadow-sm"
                        >
                          <Bookmark className={`w-4 h-4 ${savedNow ? 'fill-current text-[#00796B]' : ''}`} />
                        </button>
                        {biz.isVerified !== false && (
                          <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-emerald-700 text-xs font-bold border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                      </div>

                      <div className="p-4 space-y-2">
                        <h3 className="text-lg font-extrabold text-[#101828] line-clamp-1">{name}</h3>
                        <p className="text-xs sm:text-sm text-[#475467] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{biz.area || biz.locality || city}</span>
                        </p>
                        <p className="text-xs text-[#475467] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{biz.operatingHours || 'Business Hrs: 9:00 AM – 8:00 PM'}</span>
                        </p>
                        {biz.startingPrice > 0 && (
                          <p style={{ color: theme.primary }} className="text-sm font-extrabold pt-1">
                            Starting ₹{Number(biz.startingPrice).toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-4 pt-0 flex items-center gap-2.5">
                      <Link
                        href={`/b/${slug}`}
                        className="flex-1 text-center py-2.5 px-3 rounded-xl border border-[#E4E7EC] text-sm font-bold text-[#101828] hover:bg-[#F7F9FC]"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/b/${slug}`}
                        style={{ backgroundColor: theme.primary }}
                        className="flex-1 text-center py-2.5 px-3 rounded-xl text-sm font-bold text-white hover:opacity-95"
                      >
                        {primaryCtaLabel}
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {children}
        </div>
      </section>

      {/* Partner CTA Banner */}
      <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-8">
        <div
          style={{ backgroundColor: theme.heroBg }}
          className="rounded-lg border border-[#E4E7EC] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
        >
          <div>
            <p style={{ color: theme.primary }} className="text-xs font-bold uppercase tracking-wider mb-1">
              {partnerEyebrow}
            </p>
            <h3 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold">
              {partnerTitle}
            </h3>
            <p className="text-sm text-[#475467] mt-1">{partnerSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onOpenListBusiness}
            style={{ backgroundColor: theme.primary }}
            className="px-6 py-3 rounded-xl text-white font-bold text-sm hover:opacity-95 inline-flex items-center gap-2 shrink-0 min-h-[46px]"
          >
            <span>{partnerCtaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* FAQs Accordion */}
      {faqs.length > 0 && (
        <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-10 pb-10">
          <h2 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold mb-4">
            Frequently asked questions
          </h2>
          <div className="space-y-2.5">
            {faqs.map((faq, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={idx} className="rounded-xl border border-[#E4E7EC] bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#101828]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <div className="px-5 pb-4 text-sm text-[#475467]">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <ProVerticalFooter />

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative w-full bg-white rounded-t-2xl p-5 max-h-[80vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
              <h3 className="font-extrabold text-lg text-[#101828]">Filters</h3>
              <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Close filters" className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {filterChips.map((chip) => {
                const isOn = activeFilters.includes(chip.key);
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => onToggleFilter?.(chip.key)}
                    style={isOn ? { backgroundColor: theme.primary, color: '#FFFFFF', borderColor: theme.primary } : undefined}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border ${
                      isOn ? '' : 'bg-[#F7F9FC] border-[#E4E7EC] text-[#101828]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onResetFilters?.();
                  setMobileFilterOpen(false);
                }}
                className="flex-1 py-3 rounded-xl border border-[#E4E7EC] font-bold text-sm"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                style={{ backgroundColor: theme.primary }}
                className="flex-1 py-3 rounded-xl text-white font-bold text-sm"
              >
                Apply Filters ({filteredBusinesses.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
