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
import ProfessionalCategorySection from '@/components/professional-categories/ProfessionalCategorySection';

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
  categoriesSubtitle = '',
  categories = [],
  selectedCategoryId = '',
  selectedCategoryName = '',
  onSelectCategory,
  onShowAll,
  listingMode = false,
  backToLandingHref = '',
  apiError = false,
  onRetry,
  howItWorksTitle = 'How it works',
  howItWorksSteps = [],
  canonicalPath = '',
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

      {/* Hero Section (Landing) vs Dedicated Listing Header (Category / Search Results) */}
      {listingMode ? (
        <section
          style={{
            background: `linear-gradient(95deg, ${theme.heroBg} 0%, ${theme.heroEdgeBg || theme.heroBg} 100%)`,
          }}
          className="border-b border-[#E4E7EC]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-6 space-y-3">
            <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#475467] flex items-center gap-1.5 flex-wrap">
              <Link href="/" className="hover:underline font-medium">Home</Link>
              <span>/</span>
              <Link href={backToLandingHref || canonicalPath || '/'} className="hover:underline font-medium">
                {eyebrow}
              </Link>
              <span>/</span>
              <span className="font-medium">{city}</span>
              {selectedCategoryName && (
                <>
                  <span>/</span>
                  <span className="font-bold text-[#101828]">{selectedCategoryName}</span>
                </>
              )}
            </nav>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1
                  style={{ color: theme.heading }}
                  className={`text-2xl sm:text-3xl font-extrabold leading-tight ${
                    theme.serif ? 'font-serif' : ''
                  }`}
                >
                  {selectedCategoryName ? `${selectedCategoryName} in ${city}` : listingsTitle}
                </h1>
                <p className="text-sm text-[#475467] mt-1">
                  Showing verified {selectedCategoryName ? `${selectedCategoryName.toLowerCase()} ` : ''}partners in {city} with transparent pricing and ₹0 platform fee.
                </p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {selectedCategoryId && onShowAll && (
                  <button
                    type="button"
                    onClick={onShowAll}
                    className="px-3.5 py-2 rounded bg-white border border-[#E4E7EC] text-xs sm:text-sm font-bold text-[#101828] hover:bg-gray-50"
                  >
                    Clear category filter
                  </button>
                )}
                <Link
                  href={backToLandingHref || canonicalPath || '/'}
                  style={{ color: theme.primary }}
                  className="px-3.5 py-2 rounded bg-white border border-[#E4E7EC] text-xs sm:text-sm font-bold hover:bg-gray-50"
                >
                  ← All categories
                </Link>
              </div>
            </div>

            <div className="bg-white rounded-md border border-[#E4E7EC] shadow-xs p-2.5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                <div className="md:col-span-5 flex items-center gap-2 px-3 py-2 rounded bg-[#F7F9FC] border border-[#E4E7EC]">
                  <Search className="w-4 h-4 text-[#475467] shrink-0" />
                  <input
                    type="text"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full bg-transparent text-sm text-[#101828] placeholder:text-[#667085] focus:outline-none"
                  />
                </div>
                <div className="md:col-span-4 flex items-center gap-2 px-3 py-2 rounded bg-[#F7F9FC] border border-[#E4E7EC]">
                  <MapPin className="w-4 h-4 text-[#475467] shrink-0" />
                  <input
                    type="text"
                    value={localityText}
                    onChange={(e) => setLocalityText(e.target.value)}
                    placeholder={`Locality in ${city}`}
                    className="w-full bg-transparent text-sm text-[#101828] placeholder:text-[#667085] focus:outline-none"
                  />
                </div>
                <div className="md:col-span-3">
                  <button
                    type="button"
                    onClick={() => document.getElementById('vertical-listings')?.scrollIntoView({ behavior: 'smooth' })}
                    style={{ backgroundColor: theme.primary }}
                    className="w-full h-10 px-4 rounded text-white font-bold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                  >
                    <Search className="w-4 h-4" />
                    <span>{searchLabel}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section
        style={{
          background: `linear-gradient(95deg, ${theme.heroBg} 0%, ${theme.heroEdgeBg || theme.heroBg} 100%)`,
        }}
        className="relative overflow-hidden border-b border-[#E4E7EC]"
      >
        {/* Seamless right-aligned desktop hero artwork (no box/border) */}
        <div
          className="hidden lg:block absolute right-0 top-0 bottom-0 w-[46%] pointer-events-none select-none"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 24%, black 96%, transparent 100%)',
            maskImage: 'linear-gradient(to right, transparent 0%, black 24%, black 96%, transparent 100%)',
          }}
        >
          <Image
            src={heroImage}
            alt={heroAlt}
            fill
            priority
            sizes="46vw"
            className="object-cover object-top"
          />
        </div>

        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 md:py-7 relative z-10">
          <div className="lg:max-w-[56%] space-y-2.5">
            <span
              style={{ color: theme.primary, borderColor: `${theme.primary}33` }}
              className="inline-flex items-center px-2.5 py-0.5 rounded bg-white/85 border text-[11px] sm:text-xs font-bold uppercase tracking-wider"
            >
              {eyebrow} · {city}
            </span>
            <h1
              style={{ color: theme.heading }}
              className={`text-2xl sm:text-3xl lg:text-[38px] font-extrabold leading-[1.14] tracking-tight ${
                theme.serif ? 'font-serif' : ''
              }`}
            >
              {seoH1}
            </h1>
            <p className="text-sm sm:text-[15px] text-[#1F2937] max-w-2xl leading-relaxed">
              {heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-0.5 text-xs font-semibold text-[#111827]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 style={{ color: theme.primary }} className="w-3.5 h-3.5 shrink-0" />
                Verified Partners
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 style={{ color: theme.primary }} className="w-3.5 h-3.5 shrink-0" />
                Transparent Pricing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 style={{ color: theme.primary }} className="w-3.5 h-3.5 shrink-0" />
                Zero Platform Fee
              </span>
            </div>
          </div>

          {/* Seamless mobile hero visual (no box/border) */}
          <div
            className="lg:hidden relative h-44 sm:h-52 mt-3 -mx-4 sm:mx-0 pointer-events-none select-none"
            style={{
              WebkitMaskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 90%, transparent 100%)',
              maskImage: 'linear-gradient(to bottom, transparent 0%, black 12%, black 90%, transparent 100%)',
            }}
          >
            <Image
              src={heroImage}
              alt={heroAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover object-top"
            />
          </div>

          {/* Compact Integrated Search Panel (50% reduced radii) */}
          <div className="mt-4 lg:mt-5 bg-white/95 backdrop-blur-xs rounded-md shadow-sm border border-[#D0D5DD] p-2.5 sm:p-3 relative z-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 items-center">
              <div className="lg:col-span-4 relative flex items-center">
                <Search className="w-4 h-4 text-[#475467] absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={searchPlaceholder}
                  aria-label={searchPlaceholder}
                  className="w-full h-10 pl-9 pr-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm text-[#101828] placeholder-[#667085] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                />
              </div>

              <div className="lg:col-span-3 relative flex items-center">
                <MapPin className="w-4 h-4 text-[#475467] absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={localityText}
                  onChange={(e) => setLocalityText(e.target.value)}
                  placeholder={`Locality in ${city}`}
                  aria-label="Locality"
                  className="w-full h-10 pl-9 pr-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm text-[#101828] placeholder-[#667085] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
                />
              </div>

              <div className="lg:col-span-3">
                {extraSearchSlot || (
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    aria-label="Preferred date"
                    className="w-full h-10 px-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm text-[#101828] focus:outline-none focus:ring-2 focus:ring-[#00796B]/30"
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
                  className="w-full h-10 px-4 rounded text-white font-bold text-sm hover:opacity-95 transition-opacity flex items-center justify-center gap-2"
                >
                  <Search className="w-4 h-4" />
                  <span>{searchLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Explore Categories Section (shown on landing page) */}
      {!listingMode && categories.length > 0 && (
        <ProfessionalCategorySection
          verticalKey={verticalKey}
          categories={categories}
          categoriesTitle={categoriesTitle}
          categoriesSubtitle={categoriesSubtitle}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={onSelectCategory}
          onShowAll={onShowAll}
          fallbackHeroImage={heroImage}
        />
      )}

      {/* Listings & Filters Section */}
      <section id="vertical-listings" style={{ backgroundColor: theme.lightBg }} className="border-t border-b border-[#E4E7EC] py-6 md:py-8 flex-1">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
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
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded bg-white border border-[#E4E7EC] text-sm font-semibold text-[#101828] min-h-[40px]"
                >
                  <SlidersHorizontal className="w-4 h-4" /> Filters
                </button>
              )}

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort businesses"
                className="h-10 px-3 rounded bg-white border border-[#E4E7EC] text-sm font-semibold text-[#101828]"
              >
                <option value="recommended">Recommended</option>
                <option value="price_low">Price: Low to High</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>
          </div>

          {/* Desktop Filter Chips */}
          {filterChips.length > 0 && (
            <div className="hidden lg:flex flex-wrap items-center gap-2 mb-4">
              {filterChips.map((chip) => {
                const isOn = activeFilters.includes(chip.key);
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => onToggleFilter?.(chip.key)}
                    style={isOn ? { backgroundColor: theme.primary, color: '#FFFFFF', borderColor: theme.primary } : undefined}
                    className={`px-3 py-1.5 rounded text-xs font-bold border transition-colors ${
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
                  className="px-3 py-1.5 text-xs font-bold text-[#475467] hover:text-[#101828] underline"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}

          {/* Skeleton Loading */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-md border border-[#E4E7EC] p-4 animate-pulse space-y-3">
                  <div className="h-44 bg-gray-200 rounded" />
                  <div className="h-5 bg-gray-200 rounded w-2/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : apiError ? (
            /* Explicit API / Network Error State */
            <div className="bg-white rounded-md border border-red-200 p-5 sm:p-8 text-center max-w-3xl mx-auto shadow-xs">
              <h3 className="text-xl font-extrabold text-red-700 mb-1.5">
                Unable to load verified partners right now
              </h3>
              <p className="text-sm sm:text-base text-[#475467] max-w-lg mx-auto mb-5">
                We encountered a temporary connection issue while fetching businesses in {city}. Please retry or check your selected location.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    style={{ backgroundColor: theme.primary }}
                    className="px-4 py-2.5 rounded text-white font-bold text-sm hover:opacity-95 min-h-[42px]"
                  >
                    Retry request
                  </button>
                )}
                {onShowAll && (
                  <button
                    type="button"
                    onClick={onShowAll}
                    className="px-4 py-2.5 rounded bg-white border border-[#E4E7EC] text-[#101828] font-bold text-sm hover:bg-[#F7F9FC] min-h-[42px]"
                  >
                    Browse all businesses
                  </button>
                )}
              </div>
            </div>
          ) : filteredBusinesses.length === 0 ? (
            /* Honest Empty State */
            <div className="bg-white rounded-md border border-[#E4E7EC] p-5 sm:p-8 text-center max-w-3xl mx-auto shadow-xs">
              <div
                style={{ backgroundColor: theme.heroBg, color: theme.primary }}
                className="w-12 h-12 rounded mx-auto flex items-center justify-center mb-3"
              >
                <EmptyIcon className="w-6 h-6" />
              </div>
              <h3 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold mb-1.5">
                {selectedCategoryName
                  ? `No businesses available in ${selectedCategoryName} at ${city}.`
                  : emptyHeading}
              </h3>
              <p className="text-sm sm:text-base text-[#475467] max-w-lg mx-auto mb-5">
                {emptyDescription}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenAssistance}
                  style={{ backgroundColor: theme.primary }}
                  className="px-4 py-2.5 rounded text-white font-bold text-sm hover:opacity-95 min-h-[42px]"
                >
                  Request assistance
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const altCity = MAJOR_CITIES.find((c) => c !== city) || 'Bengaluru';
                    onCityChange?.(altCity);
                  }}
                  className="px-4 py-2.5 rounded bg-white border border-[#E4E7EC] text-[#101828] font-bold text-sm hover:bg-[#F7F9FC] min-h-[42px]"
                >
                  Change location
                </button>
                {onShowAll && selectedCategoryId && (
                  <button
                    type="button"
                    onClick={onShowAll}
                    className="px-4 py-2.5 rounded bg-white border border-[#E4E7EC] text-[#101828] font-bold text-sm hover:bg-[#F7F9FC] min-h-[42px]"
                  >
                    Browse all businesses
                  </button>
                )}
                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="px-4 py-2.5 rounded bg-white border border-[#E4E7EC] text-[#101828] font-bold text-sm hover:bg-[#F7F9FC] min-h-[42px]"
                  >
                    Retry request
                  </button>
                )}
                {emptyExtras}
              </div>
            </div>
          ) : (
            /* Populated Eligible Business Cards */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredBusinesses.map((biz) => {
                const slug = biz.publicSlug || biz.slug || biz._id;
                const name = biz.businessName || biz.business_name || 'Verified Partner';
                const savedNow = isSaved?.(biz._id);
                return (
                  <article
                    key={biz._id}
                    className="bg-white rounded-md border border-[#E4E7EC] overflow-hidden shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-[#F7F9FC]">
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
                          className="absolute top-2.5 right-2.5 w-9 h-9 rounded-md bg-white/95 border border-[#E4E7EC] flex items-center justify-center text-[#101828] shadow-xs"
                        >
                          <Bookmark className={`w-4 h-4 ${savedNow ? 'fill-current text-[#00796B]' : ''}`} />
                        </button>
                        {biz.isVerified !== false && (
                          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/95 text-emerald-700 text-xs font-bold border border-emerald-200">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1.5">
                        <h3 className="text-base sm:text-lg font-extrabold text-[#101828] line-clamp-1">{name}</h3>
                        <p className="text-xs sm:text-sm text-[#475467] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{biz.area || biz.locality || city}</span>
                        </p>
                        <p className="text-xs text-[#475467] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                          <span>{biz.operatingHours || 'Business Hrs: 9:00 AM – 8:00 PM'}</span>
                        </p>
                        {biz.startingPrice > 0 && (
                          <p style={{ color: theme.primary }} className="text-sm font-extrabold pt-0.5">
                            Starting ₹{Number(biz.startingPrice).toLocaleString('en-IN')}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="p-3.5 pt-0 flex items-center gap-2">
                      <Link
                        href={`/b/${slug}`}
                        className="flex-1 text-center py-2 px-3 rounded border border-[#E4E7EC] text-sm font-bold text-[#101828] hover:bg-[#F7F9FC]"
                      >
                        View Details
                      </Link>
                      <Link
                        href={`/b/${slug}`}
                        style={{ backgroundColor: theme.primary }}
                        className="flex-1 text-center py-2 px-3 rounded text-sm font-bold text-white hover:opacity-95"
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

      {/* How It Works Section */}
      {!listingMode && howItWorksSteps.length > 0 && (
        <section className="w-full bg-white py-6 md:py-8 border-b border-[#E4E7EC]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <h2 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold mb-4">
              {howItWorksTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {howItWorksSteps.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-md border border-[#E4E7EC] bg-[#F8FAFC] p-4 flex flex-col gap-2"
                >
                  <span
                    style={{ backgroundColor: theme.heroBg, color: theme.primary }}
                    className="w-7 h-7 rounded font-extrabold text-xs inline-flex items-center justify-center"
                  >
                    0{idx + 1}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#101828]">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-[#475467] leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Partner CTA Banner */}
      {!listingMode && (
      <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div
          style={{ backgroundColor: theme.heroBg }}
          className="rounded-md border border-[#E4E7EC] p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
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
            className="px-5 py-2.5 rounded text-white font-bold text-sm hover:opacity-95 inline-flex items-center gap-2 shrink-0 min-h-[42px]"
          >
            <span>{partnerCtaLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>
      )}

      {/* FAQs Accordion */}
      {!listingMode && faqs.length > 0 && (
        <section className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-7">
          <h2 style={{ color: theme.heading }} className="text-xl sm:text-2xl font-extrabold mb-3.5">
            Frequently asked questions
          </h2>
          <div className="space-y-2">
            {faqs.map((faq, idx) => {
              const open = openFaqIdx === idx;
              return (
                <div key={idx} className="rounded-md border border-[#E4E7EC] bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(open ? -1 : idx)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#101828]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && <div className="px-4 pb-3.5 text-sm text-[#475467]">{faq.a}</div>}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <ProVerticalFooter />

      {/* On-Page Structured Data (Service, BreadcrumbList, HowTo, FAQPage) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: seoH1,
              description: heroSubtitle,
              areaServed: { '@type': 'City', name: city },
              provider: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
            },
            ...(canonicalPath
              ? [{
                  '@context': 'https://schema.org',
                  '@type': 'BreadcrumbList',
                  itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com/' },
                    { '@type': 'ListItem', position: 2, name: eyebrow, item: `https://doorstephub.com${canonicalPath}` },
                  ],
                }]
              : []),
            ...(howItWorksSteps.length > 0
              ? [{
                  '@context': 'https://schema.org',
                  '@type': 'HowTo',
                  name: howItWorksTitle,
                  step: howItWorksSteps.map((s, i) => ({
                    '@type': 'HowToStep',
                    position: i + 1,
                    name: s.title,
                    text: s.description,
                  })),
                }]
              : []),
            ...(faqs.length > 0
              ? [{
                  '@context': 'https://schema.org',
                  '@type': 'FAQPage',
                  mainEntity: faqs.map((f) => ({
                    '@type': 'Question',
                    name: f.q,
                    acceptedAnswer: { '@type': 'Answer', text: f.a },
                  })),
                }]
              : []),
          ]),
        }}
      />

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex items-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative w-full bg-white rounded-t-lg p-5 max-h-[80vh] overflow-y-auto space-y-4">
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
                    className={`px-3 py-1.5 rounded text-xs font-bold border ${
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
                className="flex-1 py-2.5 rounded border border-[#E4E7EC] font-bold text-sm"
              >
                Clear All
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                style={{ backgroundColor: theme.primary }}
                className="flex-1 py-2.5 rounded text-white font-bold text-sm"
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
