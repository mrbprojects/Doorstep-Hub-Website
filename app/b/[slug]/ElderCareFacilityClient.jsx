'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ProConsolidatedHeader, ProVerticalFooter } from '@/components/professional/ProConsolidatedHeader';
import { resolveProMediaUrl } from '@/lib/proApiBase';
import { useAuth } from '@/context/AuthContext';
import ElderCareConversionModals from './ElderCareConversionModals';
import {
  MapPin,
  ShieldCheck,
  Phone,
  MessageCircle,
  Share2,
  Bookmark,
  Navigation,
  Star,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  X,
  BedDouble,
  HeartPulse,
  Utensils,
  Clock,
  FileText,
  Sparkles,
  Camera,
  Calendar,
  Building2,
  Info,
} from 'lucide-react';

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_BASE = `${PRO_API_BASE}/public/b`;
const API_SHORTLIST_SYNC = `${PRO_API_BASE}/public/elder-care/shortlist/sync`;
const SHORTLIST_KEY = 'dhub_ec_shortlist';

const ELDER_CARE_HEADER_THEME = {
  bgScrolled: 'bg-[#FFFCF7]/95',
  bgMobile: 'bg-[#FFFCF7]/95',
  textMain: 'text-[#142D2A]',
  textHover: 'text-[#00695C]',
  border: 'border-[#DCE9E6]',
  accent: 'bg-[#00695C]',
  accentGradientFrom: 'from-[#00695C]',
  accentGradientTo: 'to-[#004D40]',
  buttonBg: 'bg-white',
  isLight: true,
};

const ELDER_CARE_FOOTER_THEME = {
  bg: 'from-[#071F1C] to-[#041210]',
  borderTop: 'border-[#00695C]/30',
  accentGlow: '#00695C',
  accentColor: '#2DD4BF',
  accentHover: '#5EEAD4',
  accentGradientFrom: 'from-[#00695C]',
  accentGradientTo: 'to-[#004D40]',
  headingGradient: 'from-[#5EEAD4] via-[#E9F7F3] to-[#5EEAD4]',
  textMain: 'text-white',
  textMuted: 'text-white/70',
  textSubtle: 'text-white/50',
  textLink: 'text-[#E9F7F3]/80',
  textLinkHover: 'hover:text-[#5EEAD4]',
  groupNameColor: 'text-[#E9F7F3]',
  dividerColor: 'text-[#00695C]/40',
  socialBg: 'bg-white/5',
  socialBorder: 'border-[#00695C]/30',
  tooltipBg: 'bg-[#071F1C] border-[#00695C]/50',
  tooltipText: 'text-white',
  iconBg: 'bg-white/5',
  iconHoverBg: 'group-hover:bg-[#00695C]/25',
  isLight: false,
};

function formatBillingUnit(unit, scope) {
  const u = unit === 'per_day' || unit === 'day' ? 'day' : 'mo';
  const s = scope === 'per_room' ? 'per room' : scope === 'per_couple' ? 'per couple' : 'per bed';
  return `/${u} (${s})`;
}

export default function ElderCareFacilityClient({
  slug,
  data,
  isPreviewMode = false,
  querySrc = '',
  queryStyle = '',
  queryAction = '',
}) {
  const { token, isAuthenticated } = useAuth() || {};
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryCat, setGalleryCat] = useState('All');
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [amenitiesExpanded, setAmenitiesExpanded] = useState(false);
  const [selectedRoomForPrice, setSelectedRoomForPrice] = useState(null);
  const [selectedRoomForDetails, setSelectedRoomForDetails] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [reviewSort, setReviewSort] = useState('latest');
  const [openFaq, setOpenFaq] = useState(0);
  const [showMapEmbed, setShowMapEmbed] = useState(false);

  // Enquiry / Visit / Admission modal state
  const [enquiryOpen, setEnquiryOpen] = useState(queryAction === 'enquire' || queryAction === 'visit' || queryAction === 'admission');
  const [enquiryIntent, setEnquiryIntent] = useState(
    queryAction === 'visit' ? 'visit' : queryAction === 'admission' ? 'admission' : 'enquiry'
  );
  const [selectedContext, setSelectedContext] = useState({ roomName: '', packageName: '' });

  const track = (eventType) => {
    if (isPreviewMode || !slug) return;
    fetch(`${API_BASE}/${encodeURIComponent(slug)}/track`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType,
        source: querySrc || 'direct_link',
        qrStyle: queryStyle || null,
        isInternalPreview: false,
      }),
    }).catch(() => {});
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SHORTLIST_KEY);
      if (raw) setSavedSlugs(JSON.parse(raw));
    } catch {}
    if (!isPreviewMode) {
      track(querySrc === 'qr' ? 'qr_scan' : 'link_open');
      track('profile_view');
    }
  }, [slug, isPreviewMode]);

  useEffect(() => {
    if (!isAuthenticated || !token || isPreviewMode) return;
    let localSlugs = [];
    try {
      const raw = localStorage.getItem(SHORTLIST_KEY);
      if (raw) localSlugs = JSON.parse(raw);
    } catch {}
    fetch(API_SHORTLIST_SYNC, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ slugs: localSlugs, mode: 'merge' }),
    })
      .then((r) => r.json())
      .then((j) => {
        if (j?.success && Array.isArray(j.data)) {
          setSavedSlugs(j.data);
          try { localStorage.setItem(SHORTLIST_KEY, JSON.stringify(j.data)); } catch {}
        }
      })
      .catch(() => {});
  }, [isAuthenticated, token, isPreviewMode]);

  const isSaved = savedSlugs.includes(data?.publicSlug || slug);
  const toggleSave = () => {
    const targetSlug = data?.publicSlug || slug;
    setSavedSlugs((prev) => {
      const next = prev.includes(targetSlug) ? prev.filter((s) => s !== targetSlug) : [...prev, targetSlug];
      try { localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next)); } catch {}
      if (isAuthenticated && token && !isPreviewMode) {
        fetch(API_SHORTLIST_SYNC, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ slugs: next, mode: 'replace' }),
        }).catch(() => {});
      }
      return next;
    });
    track('facility_save');
  };

  const allPhotos = useMemo(() => {
    const items = [];
    const seen = new Set();
    const pushPhoto = (rawUrl, category = 'Facility') => {
      const url = resolveProMediaUrl(rawUrl);
      if (!url || seen.has(url)) return;
      seen.add(url);
      items.push({ url, category });
    };
    if (data?.coverImage) pushPhoto(data.coverImage, 'Exterior');
    (data?.galleryCategorized || []).forEach((g) => pushPhoto(g.url || g.image, g.category || 'Facility'));
    (data?.gallery || []).forEach((u) => pushPhoto(u, 'Facility'));
    (data?.rooms || []).forEach((r) => (r.photos || []).forEach((u) => pushPhoto(u, 'Rooms')));
    return items;
  }, [data]);

  const photoCategories = useMemo(() => {
    const cats = Array.from(new Set(allPhotos.map((p) => p.category)));
    return ['All', ...cats];
  }, [allPhotos]);

  const filteredGalleryPhotos = useMemo(() => {
    if (galleryCat === 'All') return allPhotos;
    return allPhotos.filter((p) => p.category === galleryCat);
  }, [allPhotos, galleryCat]);

  const groupedAmenitiesMap = useMemo(() => {
    const list = data?.groupedAmenities?.length
      ? data.groupedAmenities
      : (data?.amenities || []).map((a) => ({
          title: typeof a === 'string' ? a : a?.title || a?.name || '',
          group: 'Additional Facilities',
          status: 'Available',
        })).filter((a) => Boolean(a.title));
    const map = {};
    for (const item of list) {
      const grp = item.group || 'Additional Facilities';
      if (!map[grp]) map[grp] = [];
      map[grp].push(item);
    }
    return map;
  }, [data]);

  const sortedReviews = useMemo(() => {
    const list = [...(data?.reviews || [])];
    if (reviewSort === 'highest') return list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    if (reviewSort === 'lowest') return list.sort((a, b) => Number(a.rating || 0) - Number(b.rating || 0));
    return list;
  }, [data?.reviews, reviewSort]);

  const openEnquiryModal = (intent = 'enquiry', ctx = {}) => {
    setEnquiryIntent(intent);
    setSelectedContext({ roomName: ctx.roomName || '', packageName: ctx.packageName || '' });
    setEnquiryOpen(true);
    track(intent === 'visit' ? 'visit_request' : 'enquiry_start');
  };

  const mapsUrl = data?.latitude && data?.longitude
    ? `https://www.google.com/maps/search/?api=1&query=${data.latitude},${data.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data?.address || data?.businessName || '')}`;

  const starting = data?.startingPricing || { priceOnRequest: true };
  const phone = data?.publicContact?.phone;
  const whatsapp = data?.publicContact?.whatsapp;
  const whatsappDigits = whatsapp ? String(whatsapp).replace(/\D/g, '') : '';
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits.length === 10 ? `91${whatsappDigits}` : whatsappDigits}?text=${encodeURIComponent(`Hello, I saw ${data?.businessName} on Doorstep Hub and would like to enquire.`)}`
    : null;

  const isDirectPartnerJourney = ['qr', 'visiting_card', 'invite', 'whatsapp'].includes(String(querySrc || '').toLowerCase());

  return (
    <>
      <ProConsolidatedHeader activeVertical="elder_care" city={data?.cityName || 'Hyderabad'} />
      <main className="min-h-screen w-full max-w-full bg-white text-[#101828] pt-4 pb-28 overflow-x-hidden">
        {isPreviewMode && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs font-bold text-amber-900">
            PRIVATE UI PREVIEW MODE — Synthetic design reference ({data?.businessName}). Not indexed and excluded from production analytics.
          </div>
        )}

        {/* Breadcrumbs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2">
          <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#526663] flex items-center gap-1.5 flex-wrap">
            <Link href="/" className="hover:text-[#00695C] font-medium">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/old-age-homes-elder-care" className="hover:text-[#00695C] font-medium">Old Age Homes &amp; Elder Care</Link>
            {data?.cityName && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link href={`/old-age-homes-elder-care?city=${encodeURIComponent(data.cityName)}`} className="hover:text-[#00695C] font-medium">
                  {data.cityName}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#142D2A] font-semibold truncate max-w-[260px] sm:max-w-md">{data?.businessName}</span>
          </nav>
        </div>

        {/* Facility Identity Header */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {data?.isVerified && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F7F3] border border-[#00695C]/25 text-xs font-bold text-[#00695C]">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Facility
                  </span>
                )}
                {(data?.categoryNames || []).slice(0, 2).map((cat) => (
                  <span key={cat} className="px-2.5 py-1 rounded-full bg-white border border-[#DCE9E6] text-xs font-semibold text-[#526663]">
                    {cat}
                  </span>
                ))}
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#142D2A] break-words">
                {data?.businessName}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#526663]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#00695C] shrink-0" />
                  <span>{[data?.area, data?.cityName, data?.stateName].filter(Boolean).join(', ') || data?.address}</span>
                </span>
                {data?.ratingSummary?.averageRating ? (
                  <span className="inline-flex items-center gap-1 font-bold text-[#142D2A]">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    {data.ratingSummary.averageRating} ({data.ratingSummary.totalReviews} verified reviews)
                  </span>
                ) : (
                  <span className="text-xs text-[#526663]">No customer reviews yet</span>
                )}
              </div>
            </div>

            {/* Quick Action Pills */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleSave}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border text-xs font-semibold transition ${
                  isSaved ? 'bg-[#E9F7F3] border-[#00695C] text-[#00695C]' : 'bg-white border-[#DCE9E6] hover:border-[#00695C]'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-[#00695C]' : ''}`} />
                {isSaved ? 'Saved' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => { setShareOpen(true); track('facility_share'); }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-[#DCE9E6] hover:border-[#00695C] text-xs font-semibold"
              >
                <Share2 className="w-3.5 h-3.5 text-[#00695C]" /> Share
              </button>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => track('direction_click')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-[#DCE9E6] hover:border-[#00695C] text-xs font-semibold"
              >
                <Navigation className="w-3.5 h-3.5 text-[#00695C]" /> Directions
              </a>
              {allPhotos.length > 0 && (
                <button
                  type="button"
                  onClick={() => { setGalleryOpen(true); track('gallery_open'); }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#00695C] text-white text-xs font-semibold"
                >
                  <Camera className="w-3.5 h-3.5" /> View Photos ({allPhotos.length})
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Responsive Photo Gallery */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          {allPhotos.length > 0 ? (
            <>
              {/* Desktop 50% / 25% / 25% Gallery */}
              <div className="hidden md:grid grid-cols-4 gap-3 h-[280px] rounded-md overflow-hidden border border-[#E2E8F0] bg-white">
                <button
                  type="button"
                  onClick={() => { setActivePhotoIdx(0); setGalleryOpen(true); track('gallery_open'); }}
                  className={`${allPhotos.length === 1 ? 'col-span-4' : 'col-span-2'} relative group overflow-hidden h-full`}
                >
                  <img src={allPhotos[0].url} alt={`${data?.businessName} primary view`} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                </button>
                {allPhotos.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => { setActivePhotoIdx(1); setGalleryOpen(true); track('gallery_open'); }}
                    className={`${allPhotos.length === 2 ? 'col-span-2' : 'col-span-1'} relative group overflow-hidden h-full`}
                  >
                    <img src={allPhotos[1].url} alt={`${data?.businessName} photo 2`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  </button>
                )}
                {allPhotos.length >= 3 && (
                  <button
                    type="button"
                    onClick={() => { setActivePhotoIdx(2); setGalleryOpen(true); track('gallery_open'); }}
                    className="col-span-1 relative group overflow-hidden h-full"
                  >
                    <img src={allPhotos[2].url} alt={`${data?.businessName} photo 3`} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                    <span className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-white/95 border border-[#E2E8F0] text-[#101828] font-semibold text-xs inline-flex items-center gap-1.5 shadow-sm">
                      <Camera className="w-3.5 h-3.5" /> View photos ({allPhotos.length})
                    </span>
                  </button>
                )}
              </div>

              {/* Mobile Swipeable/Controls Gallery */}
              <div className="md:hidden relative rounded-lg overflow-hidden border border-[#DCE9E6] bg-white h-60">
                <img
                  src={allPhotos[activePhotoIdx]?.url || allPhotos[0].url}
                  alt={data?.businessName}
                  onClick={() => { setGalleryOpen(true); track('gallery_open'); }}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/65 text-white text-xs font-semibold">
                  {activePhotoIdx + 1} / {allPhotos.length}
                </span>
                {allPhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous photo"
                      onClick={() => setActivePhotoIdx((i) => (i === 0 ? allPhotos.length - 1 : i - 1))}
                      className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow"
                    >
                      <ChevronLeft className="w-4 h-4 text-[#142D2A]" />
                    </button>
                    <button
                      type="button"
                      aria-label="Next photo"
                      onClick={() => setActivePhotoIdx((i) => (i + 1) % allPhotos.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 flex items-center justify-center shadow"
                    >
                      <ChevronRight className="w-4 h-4 text-[#142D2A]" />
                    </button>
                  </>
                )}
              </div>
            </>
          ) : (
            <div className="rounded-md border border-[#DCE9E6] bg-gradient-to-br from-[#E9F7F3] to-[#FFFCF7] p-8 text-center">
              <Building2 className="w-10 h-10 text-[#00695C] mx-auto mb-2" />
              <div className="font-bold text-sm text-[#142D2A]">Facility Photographs</div>
              <p className="text-xs text-[#526663] mt-1">Contact the facility directly or schedule a visit to tour the campus and rooms.</p>
            </div>
          )}
        </section>

        {/* Main 2-Column Content */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-8 min-w-0 space-y-6">
            {/* About the Facility */}
            <div className="rounded-lg bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm space-y-3">
              <h2 className="text-xl font-bold text-[#142D2A]">About {data?.businessName}</h2>
              <p className={`text-sm text-[#526663] leading-relaxed ${aboutExpanded ? '' : 'line-clamp-4 sm:line-clamp-none'}`}>
                {data?.about || `${data?.businessName} offers dedicated residential senior care and support services in ${data?.cityName || 'India'}.`}
              </p>
              {data?.about && data.about.length > 180 && (
                <button type="button" onClick={() => setAboutExpanded(!aboutExpanded)} className="sm:hidden text-xs font-bold text-[#00695C]">
                  {aboutExpanded ? 'Show Less' : 'Read More'}
                </button>
              )}
              {data?.carePhilosophy && (
                <div className="p-3.5 rounded-md bg-[#F4FBF9] border border-[#DCE9E6] text-xs text-[#142D2A]">
                  <strong>Care Philosophy:</strong> {data.carePhilosophy}
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs">
                {data?.establishmentYear && (
                  <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                    <div className="text-[#526663]">Established</div>
                    <div className="font-bold text-[#142D2A] mt-0.5">{data.establishmentYear}</div>
                  </div>
                )}
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Long-Term Stay</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">{data?.longTermStayAvailable ? 'Available' : 'Enquire'}</div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Short-Term / Respite</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">{data?.shortTermStayAvailable ? 'Available' : 'On Request'}</div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Languages</div>
                  <div className="font-bold text-[#142D2A] mt-0.5 truncate">
                    {(data?.languagesSupported || []).length > 0 ? data.languagesSupported.join(', ') : 'English, Hindi, Local'}
                  </div>
                </div>
              </div>
            </div>

            {/* Room Options & Pricing */}
            <div id="rooms-pricing" className="rounded-lg bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-[#142D2A]">Room Options &amp; Published Pricing</h2>
                  <p className="text-xs text-[#526663]">Transparent direct-to-partner rates with ₹0 Doorstep Hub booking commission.</p>
                </div>
              </div>

              {(data?.rooms || []).length > 0 ? (
                <div className="space-y-4">
                  {data.rooms.map((rm, idx) => (
                    <div key={rm.roomId || idx} className="rounded-lg border border-[#DCE9E6] bg-[#FFFCF7] p-4 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-bold text-[#142D2A]">{rm.roomName}</h3>
                            <span className="px-2 py-0.5 rounded-full bg-[#E9F7F3] text-[#00695C] text-[11px] font-bold">
                              {rm.roomType}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${rm.hasAvailability ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                              {rm.availabilityLabel}
                            </span>
                          </div>
                          {rm.description && <p className="text-xs text-[#526663]">{rm.description}</p>}
                          <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-medium text-[#142D2A]">
                            <span className="px-2 py-0.5 rounded-lg bg-white border border-[#DCE9E6]">{rm.ac ? 'AC' : 'Non-AC'}</span>
                            <span className="px-2 py-0.5 rounded-lg bg-white border border-[#DCE9E6]">{rm.attachedBathroom ? 'Attached Bathroom' : 'Shared Bathroom'}</span>
                            <span className="px-2 py-0.5 rounded-lg bg-white border border-[#DCE9E6]">{rm.sharingCapacity} Bed(s)</span>
                            {(rm.accessibility || []).map((a) => (
                              <span key={a} className="px-2 py-0.5 rounded-lg bg-white border border-[#DCE9E6]">{a}</span>
                            ))}
                          </div>
                        </div>

                        <div className="sm:text-right shrink-0">
                          {rm.priceOnRequest ? (
                            <div className="text-base font-bold text-[#00695C]">Price on Request</div>
                          ) : (
                            <div>
                              <div className="flex sm:justify-end items-baseline gap-2">
                                {rm.actualPrice > rm.offerPrice && (
                                  <span className="text-xs line-through text-[#526663]">₹{rm.actualPrice.toLocaleString('en-IN')}</span>
                                )}
                                <span className="text-xl font-bold text-[#142D2A]">₹{rm.offerPrice.toLocaleString('en-IN')}</span>
                                <span className="text-xs text-[#526663]">{formatBillingUnit(rm.billingUnit, rm.pricingScope)}</span>
                              </div>
                              {rm.discountPercent > 0 && (
                                <div className="text-xs font-bold text-emerald-700 mt-0.5">
                                  {rm.discountPercent}% OFF • Save ₹{rm.customerSavings.toLocaleString('en-IN')}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Room Photos (up to 3) */}
                      {(rm.photos || []).length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                          {rm.photos.slice(0, 3).map((p, pIdx) => (
                            <img key={pIdx} src={resolveProMediaUrl(p)} alt={`${rm.roomName} photo ${pIdx + 1}`} loading="lazy" className="w-full h-24 sm:h-28 object-cover rounded-md border border-[#DCE9E6]" />
                          ))}
                        </div>
                      )}

                      {/* Room-Specific Amenities */}
                      {(rm.amenities || []).length > 0 && (
                        <div className="text-xs text-[#526663]">
                          <strong className="text-[#142D2A]">Room Amenities:</strong> {rm.amenities.join(' • ')}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => { setSelectedRoomForPrice(rm); track('pricing_breakdown_view'); }}
                          className="px-3 py-2 rounded-md bg-white border border-[#DCE9E6] hover:border-[#00695C] text-xs font-semibold"
                        >
                          View Price Details
                        </button>
                        <button
                          type="button"
                          onClick={() => { setSelectedRoomForDetails(rm); track('room_view'); }}
                          className="px-3 py-2 rounded-md bg-white border border-[#DCE9E6] hover:border-[#00695C] text-xs font-semibold"
                        >
                          Room Details
                        </button>
                        <button
                          type="button"
                          onClick={() => openEnquiryModal('enquiry', { roomName: rm.roomName })}
                          className="px-3.5 py-2 rounded-md bg-[#00695C] hover:bg-[#004D40] text-white text-xs font-semibold"
                        >
                          Enquire About This Room
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-xs text-[#526663]">
                  Room configurations and charges are shared on enquiry. Contact the facility for current availability.
                </div>
              )}
            </div>

            {/* Care Services & Packages */}
            {((data?.careServices || []).length > 0 || (data?.carePackages || []).length > 0) && (
              <div className="rounded-lg bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm space-y-4">
                <h2 className="text-xl font-bold text-[#142D2A]">Care Services &amp; Packages</h2>
                {(data?.careServices || []).length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {data.careServices.map((cs, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#E9F7F3] text-[#00695C] text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> {typeof cs === 'string' ? cs : cs?.name || cs?.title}
                      </span>
                    ))}
                  </div>
                )}
                {(data?.carePackages || []).length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {data.carePackages.map((pkg, i) => (
                      <div key={i} className="p-4 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div className="font-bold text-sm text-[#142D2A]">{pkg.name}</div>
                          {pkg.price && <span className="text-xs font-bold text-[#00695C]">₹{Number(pkg.price).toLocaleString('en-IN')}</span>}
                        </div>
                        {pkg.description && <p className="text-xs text-[#526663]">{pkg.description}</p>}
                        <button
                          type="button"
                          onClick={() => { track('care_package_view'); openEnquiryModal('enquiry', { packageName: pkg.name }); }}
                          className="text-xs font-bold text-[#00695C] hover:underline"
                        >
                          Enquire About Package →
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Healthcare & Medical Support */}
            <div className="rounded-lg bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-5 h-5 text-[#00695C]" />
                <h2 className="text-xl font-bold text-[#142D2A]">Healthcare &amp; Medical Support</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Nursing Support</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">
                    {data?.healthcare?.nursing24x7 ? 'Round-the-clock Nursing' : data?.healthcare?.nursingHours || 'Confirm with Facility'}
                  </div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Doctor Access</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">
                    {data?.healthcare?.doctorVisitType || 'Visiting Doctor / On Request'}
                  </div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Medical Room</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">{data?.healthcare?.medicalRoom ? 'Available' : 'Confirm with Facility'}</div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Health Monitoring</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">{data?.healthcare?.healthMonitoring ? 'Vitals Monitoring' : 'Basic Support'}</div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Physiotherapy</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">{data?.healthcare?.physiotherapyEquipment ? 'Available' : 'On Request'}</div>
                </div>
                <div className="p-3 rounded-md bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="text-[#526663]">Hospital Transfer</div>
                  <div className="font-bold text-[#142D2A] mt-0.5">{data?.healthcare?.hospitalTransfer ? 'Emergency Transfer Assistance' : 'Confirm with Facility'}</div>
                </div>
              </div>
              <p className="text-[11px] text-[#526663] flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#00695C]" />
                <span>Please confirm specific medical, nursing, oxygen, or rehabilitation requirements directly with the facility prior to admission.</span>
              </p>
            </div>

            {/* Visiting Hours & Admission Policies */}
            <div className="rounded-md bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:divide-x md:divide-[#DCE9E6]">
                {/* Left: Visiting Hours & Policy */}
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-[#E9F7F3] text-[#00695C] flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#142D2A] leading-tight">Visiting Hours &amp; Policy</h2>
                      <p className="text-[11px] text-[#526663]">Guided facility tours &amp; family visits</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Visiting Days</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.visitingConfig?.visitingDays || 'All Days'}</div>
                    </div>
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Visiting Hours</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.visitingConfig?.visitingHours || '9:00 AM – 7:00 PM'}</div>
                    </div>
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Tour Duration</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.visitingConfig?.appointmentDuration || '30–45 mins'}</div>
                    </div>
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Visitor Limit</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.visitingConfig?.visitorLimits || 'Up to 3 visitors'}</div>
                    </div>
                  </div>

                  {data?.visitingConfig?.familyVisitPolicy && (
                    <div className="rounded-md bg-[#E9F7F3]/75 border border-[#DCE9E6] px-3 py-2.5 flex items-start gap-2">
                      <Info className="w-3.5 h-3.5 text-[#00695C] shrink-0 mt-0.5" />
                      <div className="text-xs text-[#142D2A] leading-relaxed">
                        <span className="font-semibold">Policy:</span> {data.visitingConfig.familyVisitPolicy}
                      </div>
                    </div>
                  )}
                </div>

                {/* Right: Admission Information */}
                <div className="space-y-3.5 md:pl-6">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-[#E9F7F3] text-[#00695C] flex items-center justify-center shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#142D2A] leading-tight">Admission Information</h2>
                      <p className="text-[11px] text-[#526663]">Eligibility, onboarding &amp; documentation</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Age Eligibility</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.admissionPolicies?.acceptedAgeRequirements || 'Senior Citizens'}</div>
                    </div>
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Minimum Stay</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.admissionPolicies?.minimumStay || 'Flexible'}</div>
                    </div>
                    <div className="sm:col-span-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3">
                      <div className="text-[11px] font-medium text-[#526663]">Deposit Policy</div>
                      <div className="text-xs font-bold text-[#142D2A] mt-0.5">{data?.admissionPolicies?.depositPolicy || 'Confirmed during facility assessment'}</div>
                    </div>
                  </div>

                  {data?.admissionPolicies?.admissionProcess && (
                    <div className="rounded-md bg-[#FFFCF7] border border-[#DCE9E6] p-3 space-y-2">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#00695C]">Admission Process</div>
                      {data.admissionPolicies.admissionProcess.includes('→') ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {data.admissionPolicies.admissionProcess.split('→').map((step, idx, arr) => (
                            <React.Fragment key={idx}>
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#E9F7F3] text-[#142D2A] text-[11px] font-semibold">
                                <span className="text-[#00695C] font-bold">{idx + 1}.</span> {step.trim()}
                              </span>
                              {idx < arr.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-[#526663] shrink-0" />}
                            </React.Fragment>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-[#142D2A] font-medium">{data.admissionPolicies.admissionProcess}</p>
                      )}
                    </div>
                  )}

                  {(data?.admissionPolicies?.documentRequirements || []).length > 0 && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold uppercase tracking-wide text-[#526663]">Required Documents</div>
                      <div className="flex flex-wrap gap-1.5">
                        {data.admissionPolicies.documentRequirements.map((doc) => (
                          <span
                            key={doc}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-[11px] font-medium text-[#142D2A]"
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#00695C] shrink-0" /> {doc}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* FAQs */}
            {(data?.faqs || []).length > 0 && (
              <div className="rounded-lg bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm space-y-3">
                <h2 className="text-xl font-bold text-[#142D2A]">Frequently Asked Questions</h2>
                {data.faqs.map((f, idx) => (
                  <div key={idx} className="rounded-md border border-[#DCE9E6] bg-[#FFFCF7] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-bold text-[#142D2A]"
                    >
                      <span>{f.q || f.question}</span>
                      <ChevronDown className={`w-4 h-4 shrink-0 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                    </button>
                    {openFaq === idx && <div className="px-4 pb-3 text-xs text-[#526663]">{f.a || f.answer}</div>}
                  </div>
                ))}
              </div>
            )}

            {/* Similar Facilities (Organic Discovery Only — Never shown on partner direct QR/card links) */}
            {!isDirectPartnerJourney && (data?.similarFacilities || []).length > 0 && (
              <div className="rounded-lg bg-white border border-[#DCE9E6] p-5 sm:p-6 shadow-sm space-y-4">
                <h2 className="text-xl font-bold text-[#142D2A]">Similar Verified Facilities in {data?.cityName}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {data.similarFacilities.map((sim) => (
                    <Link
                      key={sim.publicSlug}
                      href={`/b/${sim.publicSlug}`}
                      className="rounded-md border border-[#DCE9E6] bg-[#FFFCF7] p-3.5 hover:border-[#00695C] transition block space-y-1.5"
                    >
                      <div className="font-bold text-sm text-[#142D2A] truncate">{sim.businessName}</div>
                      <div className="text-xs text-[#526663] truncate">{[sim.area, sim.cityName].filter(Boolean).join(', ')}</div>
                      <div className="text-xs font-bold text-[#00695C]">
                        {sim.priceOnRequest ? 'Price on Request' : `From ₹${Number(sim.startingOfferPrice || sim.startingActualPrice || 0).toLocaleString('en-IN')}/mo`}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Conversion Panel + Location & Reviews */}
          <aside className="lg:col-span-4 min-w-0 space-y-5">
            <div className="hidden lg:block rounded-md bg-white border border-[#DCE9E6] p-6 shadow-md space-y-4">
              <div>
                <div className="text-xs font-semibold text-[#526663]">Starting Accommodation</div>
                {starting.priceOnRequest ? (
                  <div className="text-2xl font-bold text-[#00695C] mt-1">Price on Request</div>
                ) : (
                  <div className="mt-1">
                    <div className="flex items-baseline gap-2">
                      {starting.actualPrice > starting.offerPrice && (
                        <span className="text-sm line-through text-[#526663]">₹{starting.actualPrice.toLocaleString('en-IN')}</span>
                      )}
                      <span className="text-3xl font-bold text-[#142D2A]">₹{starting.offerPrice.toLocaleString('en-IN')}</span>
                      <span className="text-xs text-[#526663]">{formatBillingUnit(starting.billingUnit, starting.pricingScope)}</span>
                    </div>
                    {starting.discountPercent > 0 && (
                      <div className="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                        {starting.discountPercent}% OFF • Save ₹{starting.customerSavings.toLocaleString('en-IN')}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="p-3 rounded-md bg-[#E9F7F3] border border-[#DCE9E6] text-xs space-y-1 text-[#142D2A]">
                <div className="font-bold text-[#00695C]">Customer Platform Fee: ₹0</div>
                <div>Direct payment to facility • 0% booking commission</div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => openEnquiryModal('enquiry')}
                  className="w-full py-3 rounded-md bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm shadow-sm"
                >
                  Enquire Now
                </button>
                <button
                  type="button"
                  onClick={() => openEnquiryModal('visit')}
                  className="w-full py-3 rounded-md bg-[#FFFCF7] border border-[#00695C] text-[#00695C] hover:bg-[#E9F7F3] font-bold text-sm"
                >
                  Schedule a Facility Visit
                </button>
                <button
                  type="button"
                  onClick={() => openEnquiryModal('admission')}
                  className="w-full py-2.5 rounded-md bg-[#E9F7F3] border border-[#DCE9E6] text-[#142D2A] hover:border-[#00695C] font-bold text-xs"
                >
                  Request Admission
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#DCE9E6] text-xs">
                {phone ? (
                  <a
                    href={`tel:${phone}`}
                    onClick={() => track('call_click')}
                    className="flex flex-col items-center gap-1 py-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] hover:border-[#00695C] font-semibold"
                  >
                    <Phone className="w-4 h-4 text-[#00695C]" /> Call
                  </a>
                ) : (
                  <button type="button" onClick={() => openEnquiryModal('enquiry')} className="flex flex-col items-center gap-1 py-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold text-[#526663]">
                    <Phone className="w-4 h-4" /> Request Call
                  </button>
                )}
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => track('whatsapp_click')}
                    className="flex flex-col items-center gap-1 py-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] hover:border-[#00695C] font-semibold"
                  >
                    <MessageCircle className="w-4 h-4 text-[#00695C]" /> WhatsApp
                  </a>
                ) : (
                  <button type="button" onClick={() => openEnquiryModal('enquiry')} className="flex flex-col items-center gap-1 py-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold text-[#526663]">
                    <MessageCircle className="w-4 h-4" /> Message
                  </button>
                )}
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track('direction_click')}
                  className="flex flex-col items-center gap-1 py-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] hover:border-[#00695C] font-semibold"
                >
                  <Navigation className="w-4 h-4 text-[#00695C]" /> Directions
                </a>
              </div>
              <p className="text-[11px] text-[#526663] text-center">
                Submitting an enquiry connects you directly with the facility and does not confirm admission or reserve a bed.
              </p>
            </div>

            {/* Amenities & Food */}
            <div className="rounded-md bg-white border border-[#DCE9E6] p-5 shadow-sm space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#142D2A]">Amenities &amp; Living Facilities</h2>
                {Object.keys(groupedAmenitiesMap).length > 2 && (
                  <button
                    type="button"
                    onClick={() => { setAmenitiesExpanded(!amenitiesExpanded); track('amenities_expand'); }}
                    className="text-xs font-bold text-[#00695C] shrink-0"
                  >
                    {amenitiesExpanded ? 'Show Less' : 'View All'}
                  </button>
                )}
              </div>
              {Object.keys(groupedAmenitiesMap).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(groupedAmenitiesMap)
                    .slice(0, amenitiesExpanded ? undefined : 3)
                    .map(([group, items]) => (
                      <div key={group}>
                        <div className="text-[11px] font-bold text-[#00695C] uppercase tracking-wide mb-1.5">{group}</div>
                        <div className="flex flex-wrap gap-1.5">
                          {items.map((am) => (
                            <span key={am.title} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-xs font-medium text-[#142D2A]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#00695C] shrink-0" /> {am.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-xs text-[#526663]">Contact the facility to confirm available campus amenities.</p>
              )}

              <div className="pt-3.5 border-t border-[#DCE9E6]">
                <div className="flex items-center gap-2 mb-2.5">
                  <Utensils className="w-4 h-4 text-[#00695C]" />
                  <h3 className="text-sm font-bold text-[#142D2A]">Meals &amp; Nutrition</h3>
                </div>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {data?.foodNutrition?.vegetarian && <span className="px-2.5 py-1 rounded-md bg-[#E9F7F3] text-[#00695C] font-semibold">Vegetarian Meals</span>}
                  {data?.foodNutrition?.nonVegetarian && <span className="px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold">Non-Vegetarian Available</span>}
                  {data?.foodNutrition?.mealsPerDay && <span className="px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold">{data.foodNutrition.mealsPerDay} Meals / Day</span>}
                  {data?.foodNutrition?.specialDiet && <span className="px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold">Special Diet Support</span>}
                  {data?.foodNutrition?.feedingAssistance && <span className="px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold">Feeding Assistance</span>}
                  {data?.foodNutrition?.diningFacilities && <span className="px-2.5 py-1 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] font-semibold">Dining Hall</span>}
                </div>
              </div>
            </div>

            {/* Location & Directions */}
            <div className="rounded-md bg-white border border-[#DCE9E6] p-5 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-[#142D2A]">Location &amp; Directions</h2>
              <p className="text-xs sm:text-sm text-[#526663] leading-relaxed">{data?.address}</p>
              {data?.landmark && (
                <p className="text-xs text-[#526663]">
                  <strong>Landmark:</strong> {data.landmark}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => track('direction_click')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#00695C] hover:bg-[#004D40] text-white text-xs font-semibold transition"
                >
                  <Navigation className="w-3.5 h-3.5" /> Open in Google Maps
                </a>
                {data?.latitude && data?.longitude && (
                  <button
                    type="button"
                    onClick={() => setShowMapEmbed(!showMapEmbed)}
                    className="px-3.5 py-2 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] hover:border-[#00695C] text-xs font-semibold text-[#142D2A] transition"
                  >
                    {showMapEmbed ? 'Hide Map Preview' : 'Load Map Preview'}
                  </button>
                )}
              </div>
              {showMapEmbed && data?.latitude && data?.longitude && (
                <div className="rounded-md overflow-hidden border border-[#DCE9E6] h-52 mt-2">
                  <iframe
                    title="Facility Location Map"
                    width="100%"
                    height="100%"
                    loading="lazy"
                    src={`https://maps.google.com/maps?q=${data.latitude},${data.longitude}&z=15&output=embed`}
                  />
                </div>
              )}
            </div>

            {/* Customer Reviews */}
            <div className="rounded-md bg-white border border-[#DCE9E6] p-5 shadow-sm space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#142D2A]">Genuine Customer Reviews</h2>
                {sortedReviews.length > 0 && (
                  <select
                    aria-label="Sort reviews"
                    value={reviewSort}
                    onChange={(e) => setReviewSort(e.target.value)}
                    className="px-2.5 py-1.5 rounded-md border border-[#DCE9E6] text-xs font-semibold bg-[#FFFCF7] text-[#142D2A]"
                  >
                    <option value="latest">Latest Reviews</option>
                    <option value="highest">Highest Rating</option>
                    <option value="lowest">Lowest Rating</option>
                  </select>
                )}
              </div>
              {sortedReviews.length > 0 ? (
                <div className="space-y-2.5">
                  {sortedReviews.map((rev) => (
                    <div key={rev._id} className="p-3.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#142D2A] truncate">{rev.reviewerName}</span>
                        <span className="inline-flex items-center gap-1 font-bold text-amber-600 shrink-0">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> {rev.rating}/5
                        </span>
                      </div>
                      <p className="text-xs text-[#526663] leading-relaxed">{rev.comment}</p>
                      {rev.partnerResponse && (
                        <div className="p-2.5 rounded-md bg-[#E9F7F3] text-[11px] text-[#142D2A]">
                          <strong>Facility Response:</strong> {rev.partnerResponse}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-xs text-[#526663]">
                  No approved customer reviews published yet for this facility.
                </div>
              )}
            </div>
          </aside>
        </section>

        {/* Mobile Sticky Bottom Action Bar */}
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-[#DCE9E6] shadow-2xl px-3 py-2.5 pb-[calc(0.65rem+env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-4 gap-2 text-[11px] font-bold">
            {phone ? (
              <a href={`tel:${phone}`} onClick={() => track('call_click')} className="flex flex-col items-center justify-center py-1.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-[#142D2A]">
                <Phone className="w-4 h-4 text-[#00695C] mb-0.5" /> Call
              </a>
            ) : (
              <button type="button" onClick={() => openEnquiryModal('enquiry')} className="flex flex-col items-center justify-center py-1.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-[#142D2A]">
                <Phone className="w-4 h-4 text-[#00695C] mb-0.5" /> Call
              </button>
            )}
            {whatsappHref ? (
              <a href={whatsappHref} target="_blank" rel="noreferrer" onClick={() => track('whatsapp_click')} className="flex flex-col items-center justify-center py-1.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-[#142D2A]">
                <MessageCircle className="w-4 h-4 text-[#00695C] mb-0.5" /> WhatsApp
              </a>
            ) : (
              <button type="button" onClick={() => openEnquiryModal('enquiry')} className="flex flex-col items-center justify-center py-1.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-[#142D2A]">
                <MessageCircle className="w-4 h-4 text-[#00695C] mb-0.5" /> Chat
              </button>
            )}
            <button
              type="button"
              onClick={() => openEnquiryModal('enquiry')}
              className="flex flex-col items-center justify-center py-1.5 rounded-md bg-[#00695C] text-white"
            >
              <Sparkles className="w-4 h-4 mb-0.5" /> Enquire
            </button>
            <button
              type="button"
              onClick={() => openEnquiryModal('visit')}
              className="flex flex-col items-center justify-center py-1.5 rounded-md bg-[#E9F7F3] border border-[#00695C] text-[#00695C]"
            >
              <Calendar className="w-4 h-4 mb-0.5" /> Visit
            </button>
          </div>
        </div>

        {/* Full-Screen Photo Gallery Modal */}
        {galleryOpen && (
          <div className="fixed inset-0 z-50 bg-black/90 text-white flex flex-col">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/15">
              <div className="flex items-center gap-2 overflow-x-auto">
                {photoCategories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => { setGalleryCat(c); setActivePhotoIdx(0); }}
                    className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${galleryCat === c ? 'bg-[#00695C] text-white' : 'bg-white/10 text-white/80'}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <button type="button" onClick={() => setGalleryOpen(false)} className="p-2 rounded-lg bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 flex items-center justify-center p-4 overflow-auto">
              {filteredGalleryPhotos[activePhotoIdx] && (
                <img
                  src={filteredGalleryPhotos[activePhotoIdx].url}
                  alt={filteredGalleryPhotos[activePhotoIdx].category}
                  className="max-h-[75vh] max-w-full object-contain rounded-md"
                />
              )}
            </div>
            <div className="flex items-center justify-center gap-2 p-3 overflow-x-auto border-t border-white/15">
              {filteredGalleryPhotos.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`w-16 h-12 rounded-lg overflow-hidden border-2 shrink-0 ${activePhotoIdx === idx ? 'border-[#2DD4BF]' : 'border-transparent opacity-60'}`}
                >
                  <img src={p.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pricing Breakdown Modal */}
        {selectedRoomForPrice && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-md max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#142D2A]">Price Details — {selectedRoomForPrice.roomName}</h3>
                <button type="button" onClick={() => setSelectedRoomForPrice(null)}><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] space-y-1.5">
                  <div className="font-bold text-[#00695C]">Recurring Charges</div>
                  <div className="flex justify-between"><span>Accommodation</span><strong>{selectedRoomForPrice.pricingBreakdown?.recurring?.accommodation}</strong></div>
                  <div className="flex justify-between"><span>Nursing Assistance</span><strong>{selectedRoomForPrice.pricingBreakdown?.recurring?.nursingAssistance}</strong></div>
                  <div className="flex justify-between"><span>Personal Assistance</span><strong>{selectedRoomForPrice.pricingBreakdown?.recurring?.personalAssistance}</strong></div>
                  <div className="flex justify-between"><span>Food &amp; Meals</span><strong>{selectedRoomForPrice.pricingBreakdown?.recurring?.food}</strong></div>
                  <div className="flex justify-between"><span>Laundry</span><strong>{selectedRoomForPrice.pricingBreakdown?.recurring?.laundry}</strong></div>
                </div>
                <div className="p-3.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] space-y-1.5">
                  <div className="font-bold text-[#00695C]">One-Time &amp; Refundable Charges</div>
                  <div className="flex justify-between"><span>Admission Fee</span><strong>{selectedRoomForPrice.pricingBreakdown?.oneTime?.admissionFee}</strong></div>
                  <div className="flex justify-between"><span>Registration Fee</span><strong>{selectedRoomForPrice.pricingBreakdown?.oneTime?.registrationFee}</strong></div>
                  <div className="flex justify-between"><span>Security Deposit (Refundable)</span><strong>{selectedRoomForPrice.pricingBreakdown?.refundable?.securityDeposit}</strong></div>
                </div>
                <div className="p-3 rounded-md bg-[#E9F7F3] text-[#00695C] font-semibold">
                  Doorstep Hub Platform Fee: ₹0 • Direct Payment to Facility
                </div>
              </div>
              <button
                type="button"
                onClick={() => { const r = selectedRoomForPrice; setSelectedRoomForPrice(null); openEnquiryModal('enquiry', { roomName: r.roomName }); }}
                className="w-full py-3 rounded-md bg-[#00695C] text-white font-bold text-sm"
              >
                Enquire About This Room
              </button>
            </div>
          </div>
        )}

        {/* Room Details Modal */}
        {selectedRoomForDetails && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-md max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[85vh] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#142D2A]">{selectedRoomForDetails.roomName}</h3>
                <button type="button" onClick={() => setSelectedRoomForDetails(null)}><X className="w-5 h-5" /></button>
              </div>
              {(selectedRoomForDetails.photos || []).length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {selectedRoomForDetails.photos.map((p, i) => (
                    <img key={i} src={p} alt="" className="w-full h-24 object-cover rounded-md" />
                  ))}
                </div>
              )}
              <p className="text-xs text-[#526663]">{selectedRoomForDetails.description || 'Comfortable senior-friendly room configuration.'}</p>
              <div className="text-xs space-y-1">
                <div><strong>Room Type:</strong> {selectedRoomForDetails.roomType}</div>
                <div><strong>Climate:</strong> {selectedRoomForDetails.ac ? 'AC' : 'Non-AC'}</div>
                <div><strong>Bathroom:</strong> {selectedRoomForDetails.attachedBathroom ? 'Attached Bathroom' : 'Shared Bathroom'}</div>
                <div><strong>Availability:</strong> {selectedRoomForDetails.availabilityLabel}</div>
              </div>
              <button
                type="button"
                onClick={() => { const r = selectedRoomForDetails; setSelectedRoomForDetails(null); openEnquiryModal('enquiry', { roomName: r.roomName }); }}
                className="w-full py-3 rounded-md bg-[#00695C] text-white font-bold text-sm"
              >
                Enquire About This Room
              </button>
            </div>
          </div>
        )}

        {/* Share Modal */}
        {shareOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-md max-w-md w-full p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-[#142D2A]">Share Facility</h3>
                <button type="button" onClick={() => setShareOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              <p className="text-xs text-[#526663]">Share {data?.businessName} with family members.</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={`https://doorstephub.com/b/${data?.publicSlug || slug}`}
                  className="w-full px-3 py-2 rounded-md border border-[#DCE9E6] text-xs bg-[#FFFCF7]"
                />
                <button
                  type="button"
                  onClick={() => {
                    navigator?.clipboard?.writeText(`https://doorstephub.com/b/${data?.publicSlug || slug}`);
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="px-4 py-2 rounded-md bg-[#00695C] text-white text-xs font-bold shrink-0"
                >
                  {copiedLink ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Phase 11D: Direct Enquiry, Facility Visit Scheduling & 3-Step Admission Request */}
        <ElderCareConversionModals
          open={enquiryOpen}
          mode={enquiryIntent}
          onClose={() => setEnquiryOpen(false)}
          onSwitchMode={(nextMode) => setEnquiryIntent(nextMode)}
          slug={slug}
          data={data}
          selectedContext={selectedContext}
          isPreviewMode={isPreviewMode}
          querySrc={querySrc}
          onTrack={track}
        />
      </main>
      <div className="hidden md:block">
        <ProVerticalFooter />
      </div>
    </>
  );
}
