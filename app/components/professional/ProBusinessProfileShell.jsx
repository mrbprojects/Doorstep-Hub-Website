'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  MapPin,
  Navigation,
  PawPrint,
  Phone,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { ProConsolidatedHeader, ProVerticalFooter } from '@/components/professional/ProConsolidatedHeader';
import { resolveProMediaUrl } from '@/lib/proApiBase';

export const PROFILE_THEMES = {
  unisex_salons: {
    key: 'unisex_salons',
    label: 'Salons',
    landingPath: '/spa-salon',
    primary: '#800B37',
    secondary: '#A3144D',
    selectedBg: '#FFF0F3',
    heading: '#421020',
    border: '#EBCDD6',
    serif: true,
    primaryTab: 'Services & Rates',
    catalogueTitle: 'Services & rates',
    summaryTitle: 'Appointment summary',
    ctaLabel: 'Review request',
    mobileCtaLabel: 'Choose time',
    payNote: 'Pay at salon',
  },
  pet_care_salons: {
    key: 'pet_care_salons',
    label: 'Pet Care',
    landingPath: '/pet-care',
    primary: '#C2410C',
    secondary: '#09265D',
    selectedBg: '#EAF7FF',
    heading: '#09265D',
    border: '#BAE6FD',
    serif: false,
    primaryTab: 'Packages',
    catalogueTitle: 'Packages',
    summaryTitle: 'Your appointment',
    ctaLabel: 'Review request',
    mobileCtaLabel: 'Choose time',
    payNote: 'Pay at centre',
  },
  religious_services: {
    key: 'religious_services',
    label: 'Religious Services',
    landingPath: '/religious-services',
    primary: '#922B12',
    secondary: '#B84312',
    selectedBg: '#FFF6E9',
    heading: '#561B12',
    border: '#F3D9B1',
    serif: true,
    primaryTab: 'Pujas & Rates',
    catalogueTitle: 'Pujas & Rates',
    summaryTitle: 'Your Puja Request',
    ctaLabel: 'Request puja',
    mobileCtaLabel: 'Request puja',
    payNote: 'Direct dakshina settlement',
  },
  pg_hostels: {
    key: 'pg_hostels',
    label: 'PG & Hostels',
    landingPath: '/pghostels',
    primary: '#164ED8',
    secondary: '#2563EB',
    selectedBg: '#EAF2FF',
    heading: '#0B2050',
    border: '#BFDBFE',
    serif: false,
    primaryTab: 'Rooms & Rent',
    catalogueTitle: 'Rooms & rent',
    summaryTitle: 'Schedule a Property Visit',
    ctaLabel: 'Schedule visit',
    mobileCtaLabel: 'Schedule visit',
    payNote: 'Property visit is free. Monthly rent is payable directly to the property.',
  },
  elder_care: {
    key: 'elder_care',
    label: 'Elder Care',
    landingPath: '/old-age-homes-elder-care',
    primary: '#155C31',
    secondary: '#287346',
    selectedBg: '#F0F6E9',
    heading: '#103D25',
    border: '#D3E5C3',
    serif: true,
    primaryTab: 'Rooms & Care',
    catalogueTitle: 'Rooms & care',
    summaryTitle: 'Schedule a visit',
    ctaLabel: 'Schedule visit',
    mobileCtaLabel: 'Schedule visit',
    payNote: 'Scheduling a visit does not reserve a bed or confirm admission.',
  },
};

export function getProfileTheme(segmentKey) {
  if (segmentKey === 'pet_care') return PROFILE_THEMES.pet_care_salons;
  return PROFILE_THEMES[segmentKey] || PROFILE_THEMES.unisex_salons;
}

export default function ProBusinessProfileShell({
  slug,
  data,
  theme,
  items = [],
  selectedIds = [],
  onToggleSelect,
  gallery = [],
  tabs = [],
  activeTab,
  onTabChange,
  saved = false,
  onToggleSave,
  onShare,
  extraBanner = null,
  summarySlot = null,
  mobileStickySlot = null,
  children = null,
}) {
  const router = useRouter();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);
  const [mobileSlide, setMobileSlide] = useState(0);
  const [previewItem, setPreviewItem] = useState(null);
  const [previewSlide, setPreviewSlide] = useState(0);

  const resolvedGallery = useMemo(
    () => gallery.map(resolveProMediaUrl).filter(Boolean),
    [gallery]
  );

  useEffect(() => {
    if (!lightboxOpen && !previewItem) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setPreviewItem(null);
      } else if (lightboxOpen && e.key === 'ArrowRight' && resolvedGallery.length > 1) {
        setLightboxIdx((i) => (i + 1) % resolvedGallery.length);
      } else if (lightboxOpen && e.key === 'ArrowLeft' && resolvedGallery.length > 1) {
        setLightboxIdx((i) => (i - 1 + resolvedGallery.length) % resolvedGallery.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxOpen, previewItem, resolvedGallery.length]);

  const cityDisplay = data?.cityName || 'Hyderabad';
  const phoneDisplay = data?.publicContact?.phone || '';
  const mapQuery = encodeURIComponent(
    [data?.businessName, data?.address, data?.area, cityDisplay].filter(Boolean).join(', ')
  );
  const directionsUrl =
    data?.latitude && data?.longitude
      ? `https://www.google.com/maps/dir/?api=1&destination=${data.latitude},${data.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  const previewPhotos = useMemo(() => {
    if (!previewItem) return [];
    const list = [
      ...(Array.isArray(previewItem.images) ? previewItem.images : []),
      ...(Array.isArray(previewItem.photos) ? previewItem.photos : []),
      previewItem.image,
    ]
      .map(resolveProMediaUrl)
      .filter(Boolean);
    return Array.from(new Set(list));
  }, [previewItem]);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#101828]">
      <ProConsolidatedHeader activeVertical={theme.key} city={cityDisplay} />

      {/* Mobile Swipeable Hero Gallery */}
      <div className="md:hidden relative w-full h-[210px] bg-[#F1F5F9] overflow-hidden">
        {resolvedGallery.length > 0 ? (
          <img
            src={resolvedGallery[mobileSlide % resolvedGallery.length]}
            alt={data?.businessName || 'Business photo'}
            className="w-full h-full object-cover"
            onClick={() => {
              setLightboxIdx(mobileSlide % resolvedGallery.length);
              setLightboxOpen(true);
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-[#64748B] gap-1.5">
            <Camera className="w-7 h-7" />
            <span className="text-xs font-medium">Photos coming soon</span>
          </div>
        )}
        <button
          type="button"
          aria-label="Go back"
          onClick={() => router.back()}
          className="absolute top-3 left-3 w-10 h-10 rounded-full bg-white/95 border border-[#E2E8F0] flex items-center justify-center shadow-sm"
        >
          <ArrowLeft className="w-5 h-5 text-[#101828]" />
        </button>
        <button
          type="button"
          aria-label="Save business"
          onClick={onToggleSave}
          className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/95 border border-[#E2E8F0] flex items-center justify-center shadow-sm"
        >
          <Bookmark
            className={`w-5 h-5 ${saved ? 'fill-[#00796B] text-[#00796B]' : 'text-[#101828]'}`}
          />
        </button>
        {resolvedGallery.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() => setMobileSlide((s) => (s - 1 + resolvedGallery.length) % resolvedGallery.length)}
              className="absolute left-3 bottom-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setMobileSlide((s) => (s + 1) % resolvedGallery.length)}
              className="absolute right-14 bottom-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {resolvedGallery.slice(0, 5).map((_, idx) => (
                <span
                  key={idx}
                  className={`w-2 h-2 rounded-full ${idx === mobileSlide % resolvedGallery.length ? 'bg-white' : 'bg-white/50'}`}
                />
              ))}
            </div>
            <span className="absolute bottom-3 right-3 px-2 py-0.5 rounded-md bg-black/65 text-white text-xs font-semibold">
              {(mobileSlide % resolvedGallery.length) + 1} / {resolvedGallery.length}
            </span>
          </>
        )}
      </div>

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 md:px-8 lg:px-10 pt-4 md:pt-6 pb-28 md:pb-12">
        {/* Desktop Breadcrumbs */}
        <nav className="hidden md:flex items-center gap-2 text-xs text-[#475467] mb-3">
          <Link href="/" className="hover:text-[#00796B]">Home</Link>
          <span>›</span>
          <Link href={theme.landingPath} className="hover:text-[#00796B]">{theme.label}</Link>
          <span>›</span>
          <span className="text-[#101828] font-medium">{data?.businessName}</span>
        </nav>

        {/* Business Identity Header */}
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 pb-4 border-b border-[#E2E8F0] md:border-b-0">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1
                style={{ color: theme.heading }}
                className={`text-[26px] md:text-[38px] leading-tight font-bold ${theme.serif ? 'font-serif' : ''}`}
              >
                {data?.businessName}
              </h1>
              {data?.isVerified && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#DDF5EF] text-[#00695C] text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#475467]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-4 h-4 text-[#00796B]" />
                {[data?.area, cityDisplay].filter(Boolean).join(', ')}
              </span>
              {data?.operatingHours && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-4 h-4 text-[#00796B]" />
                  {data.operatingHours}
                </span>
              )}
              {data?.rating ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#101828]">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {Number(data.rating).toFixed(1)} ({data.reviewCount || 0})
                </span>
              ) : (
                <span className="text-xs text-[#64748B]">No reviews yet</span>
              )}
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {phoneDisplay && (
              <a
                href={`tel:${phoneDisplay}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
              >
                <Phone className="w-4 h-4 text-[#00796B]" /> Call
              </a>
            )}
            <a
              href={directionsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
            >
              <Navigation className="w-4 h-4 text-[#00796B]" /> Directions
            </a>
            <button
              type="button"
              onClick={onToggleSave}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
            >
              <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#00796B] text-[#00796B]' : 'text-[#00796B]'}`} />
              {saved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={onShare}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
            >
              <Share2 className="w-4 h-4 text-[#00796B]" /> Share
            </button>
          </div>
        </div>

        {/* Desktop 50% / 25% / 25% Gallery */}
        <div className="hidden md:block mt-4 mb-6">
          {resolvedGallery.length === 0 ? (
            <div className="h-[140px] rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center gap-2 text-sm text-[#64748B]">
              <Camera className="w-5 h-5" />
              <span>Partner gallery photos will appear here once uploaded.</span>
            </div>
          ) : resolvedGallery.length === 1 ? (
            <button
              type="button"
              onClick={() => { setLightboxIdx(0); setLightboxOpen(true); }}
              className="relative w-full h-[280px] rounded-xl overflow-hidden border border-[#E2E8F0] block"
            >
              <img src={resolvedGallery[0]} alt={data?.businessName} fetchPriority="high" loading="eager" decoding="sync" className="w-full h-full object-cover" />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 border border-[#E2E8F0] text-xs font-semibold text-[#101828] shadow-sm">
                <Camera className="w-3.5 h-3.5" /> View photos (1)
              </span>
            </button>
          ) : resolvedGallery.length === 2 ? (
            <div className="grid grid-cols-2 gap-3 h-[280px]">
              {resolvedGallery.slice(0, 2).map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => { setLightboxIdx(i); setLightboxOpen(true); }}
                  className="relative rounded-xl overflow-hidden border border-[#E2E8F0] h-full"
                >
                  <img src={img} alt={`${data?.businessName} ${i + 1}`} className="w-full h-full object-cover" />
                  {i === 1 && (
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 border border-[#E2E8F0] text-xs font-semibold text-[#101828] shadow-sm">
                      <Camera className="w-3.5 h-3.5" /> View photos ({resolvedGallery.length})
                    </span>
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-3 h-[280px]">
              <button
                type="button"
                onClick={() => { setLightboxIdx(0); setLightboxOpen(true); }}
                className="col-span-2 rounded-xl overflow-hidden border border-[#E2E8F0] h-full"
              >
                <img src={resolvedGallery[0]} alt={`${data?.businessName} main`} fetchPriority="high" loading="eager" decoding="sync" className="w-full h-full object-cover" />
              </button>
              <button
                type="button"
                onClick={() => { setLightboxIdx(1); setLightboxOpen(true); }}
                className="col-span-1 rounded-xl overflow-hidden border border-[#E2E8F0] h-full"
              >
                <img src={resolvedGallery[1]} alt={`${data?.businessName} 2`} className="w-full h-full object-cover" />
              </button>
              <button
                type="button"
                onClick={() => { setLightboxIdx(2); setLightboxOpen(true); }}
                className="col-span-1 relative rounded-xl overflow-hidden border border-[#E2E8F0] h-full"
              >
                <img src={resolvedGallery[2]} alt={`${data?.businessName} 3`} className="w-full h-full object-cover" />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 border border-[#E2E8F0] text-xs font-semibold text-[#101828] shadow-sm">
                  <Camera className="w-3.5 h-3.5" /> View photos ({resolvedGallery.length})
                </span>
              </button>
            </div>
          )}
        </div>

        {/* 65% Left Content + 35% Right Sticky Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start mt-4 md:mt-0">
          <div className="lg:col-span-8 space-y-6">
            {/* Business-Specific Navigation Tabs */}
            <div className="flex items-center gap-6 border-b border-[#E2E8F0] overflow-x-auto no-scrollbar">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => onTabChange(tab.key)}
                    style={isActive ? { borderBottomColor: theme.primary, color: theme.heading } : {}}
                    className={`pb-3 text-[15px] whitespace-nowrap font-semibold border-b-2 transition ${
                      isActive ? '' : 'border-transparent text-[#475467] hover:text-[#101828]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {extraBanner}

            {/* Primary Catalogue / Vertical Content */}
            {children}

            {/* Service / Package / Room Cards (when rendered by shared shell) */}
            {activeTab === 'catalogue' && items.length > 0 && (
              <div className="space-y-3">
                <h2
                  style={{ color: theme.heading }}
                  className={`text-xl md:text-2xl font-bold ${theme.serif ? 'font-serif' : ''}`}
                >
                  {theme.catalogueTitle}
                </h2>
                {items.map((item) => {
                  const id = item._id || item.id || item.roomId || item.name;
                  const isSelected = selectedIds.includes(id);
                  const thumb = resolveProMediaUrl(
                    item.image || (Array.isArray(item.images) ? item.images[0] : '') || (Array.isArray(item.photos) ? item.photos[0] : '')
                  );
                  const priceVal = Number(item.offerPrice ?? item.price ?? 0);
                  return (
                    <div
                      key={id}
                      style={
                        isSelected
                          ? { backgroundColor: theme.selectedBg, borderColor: theme.primary }
                          : { borderColor: '#E2E8F0' }
                      }
                      className="rounded-xl border p-3.5 md:p-4 flex items-center gap-3.5 md:gap-4 transition"
                    >
                      <button
                        type="button"
                        onClick={() => { setPreviewSlide(0); setPreviewItem(item); }}
                        className="relative w-24 h-20 md:w-36 md:h-24 rounded-lg overflow-hidden bg-[#F1F5F9] shrink-0 border border-[#E2E8F0]"
                        aria-label={`Preview ${item.name || item.roomName}`}
                      >
                        {thumb ? (
                          <img src={thumb} alt={item.name || item.roomName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                            <Camera className="w-5 h-5" />
                          </div>
                        )}
                        <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-semibold">
                          Preview
                        </span>
                      </button>

                      <div className="flex-1 min-w-0">
                        <h3 className="text-[16px] md:text-[18px] font-bold text-[#101828] leading-snug">
                          {item.name || item.roomName}
                        </h3>
                        {item.description ? (
                          <p className="text-xs md:text-sm text-[#475467] mt-0.5 line-clamp-2">
                            {item.description}
                          </p>
                        ) : null}
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#475467]">
                          {item.durationMinutes ? (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" /> {item.durationMinutes} min
                            </span>
                          ) : null}
                          {item.priceUnit && <span>{item.priceUnit}</span>}
                        </div>
                      </div>

                      <div className="flex flex-col md:flex-row items-end md:items-center gap-2.5 shrink-0">
                        <span className="text-[16px] md:text-[19px] font-bold text-[#101828]">
                          {priceVal > 0 ? `₹${priceVal.toLocaleString('en-IN')}` : 'Price on request'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onToggleSelect?.(id)}
                          style={
                            isSelected
                              ? { backgroundColor: theme.primary, borderColor: theme.primary, color: '#FFFFFF' }
                              : { borderColor: '#CBD5E1', color: '#101828' }
                          }
                          className="min-h-[38px] px-3.5 py-1.5 rounded-lg border text-xs md:text-sm font-semibold inline-flex items-center gap-1.5"
                        >
                          {isSelected ? <><Check className="w-3.5 h-3.5" /> Selected</> : 'Select'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Desktop Right Sticky Summary (35%) */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-sm space-y-4">
              {summarySlot}
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Sticky Bottom Booking Bar */}
      {mobileStickySlot && (
        <div
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 12px)' }}
          className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-[#E2E8F0] px-4 pt-3 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]"
        >
          {mobileStickySlot}
        </div>
      )}

      <div className="hidden md:block">
        <ProVerticalFooter />
      </div>

      {/* Fullscreen Gallery Modal */}
      {lightboxOpen && resolvedGallery.length > 0 && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col justify-between p-4">
          <div className="flex items-center justify-between text-white">
            <span className="text-sm font-semibold">
              {data?.businessName} • {(lightboxIdx % resolvedGallery.length) + 1} / {resolvedGallery.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"
              aria-label="Close gallery"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
          <div className="relative flex-1 flex items-center justify-center my-4">
            <img
              src={resolvedGallery[lightboxIdx % resolvedGallery.length]}
              alt={`Gallery ${lightboxIdx + 1}`}
              className="max-h-[75vh] max-w-full object-contain rounded-lg"
            />
            {resolvedGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((i) => (i - 1 + resolvedGallery.length) % resolvedGallery.length)}
                  className="absolute left-2 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxIdx((i) => (i + 1) % resolvedGallery.length)}
                  className="absolute right-2 w-10 h-10 rounded-full bg-white/20 text-white flex items-center justify-center"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Rate-Card Photo Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg sm:rounded-xl rounded-t-xl overflow-hidden border border-[#E2E8F0] shadow-xl">
            <div className="relative h-56 bg-[#F1F5F9]">
              {previewPhotos.length > 0 ? (
                <img
                  src={previewPhotos[previewSlide % previewPhotos.length]}
                  alt={previewItem.name || previewItem.roomName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#94A3B8]">
                  <Camera className="w-8 h-8" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 flex items-center justify-center border border-[#E2E8F0]"
                aria-label="Close preview"
              >
                <X className="w-4 h-4 text-[#101828]" />
              </button>
              {previewPhotos.length > 1 && (
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-semibold">
                  {(previewSlide % previewPhotos.length) + 1} / {previewPhotos.length}
                </span>
              )}
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-[#101828]">{previewItem.name || previewItem.roomName}</h3>
                <span className="text-lg font-bold text-[#101828]">
                  {Number(previewItem.offerPrice ?? previewItem.price ?? 0) > 0
                    ? `₹${Number(previewItem.offerPrice ?? previewItem.price).toLocaleString('en-IN')}`
                    : 'Price on request'}
                </span>
              </div>
              {previewItem.description && (
                <p className="text-sm text-[#475467]">{previewItem.description}</p>
              )}
              {previewItem.durationMinutes && (
                <p className="text-xs text-[#64748B] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Duration: {previewItem.durationMinutes} min
                </p>
              )}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="flex-1 py-2.5 rounded-lg border border-[#CBD5E1] text-sm font-semibold text-[#334155]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const id = previewItem._id || previewItem.id || previewItem.roomId || previewItem.name;
                    if (!selectedIds.includes(id)) onToggleSelect?.(id);
                    setPreviewItem(null);
                  }}
                  style={{ backgroundColor: theme.primary }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white"
                >
                  Select
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
