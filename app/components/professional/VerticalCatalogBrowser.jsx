'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Building2, MapPin, RefreshCw, Rocket, Search, ShieldCheck, Smartphone, Sparkles } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import { useLocationContext } from '@/context/LocationContext';
import { cityToSlug, slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export const MAJOR_CITIES = [
  'Hyderabad',
  'Bengaluru',
  'Chennai',
  'Vijayawada',
  'Visakhapatnam',
  'Mumbai',
  'Pune',
];

function normalizeCityName(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (/^bangalore$/i.test(s)) return 'Bengaluru';
  if (/^vizag$/i.test(s)) return 'Visakhapatnam';
  return s;
}

export function categorySlugFromRecord(cat) {
  if (!cat) return 'all';
  if (cat.slug) return String(cat.slug).trim().toLowerCase();
  return String(cat.name || cat._id || 'all')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'all';
}

export function resolveCategoryFromParams(categories = [], slugOrId = '', queryCategoryId = '') {
  if (!Array.isArray(categories) || categories.length === 0) return null;
  if (queryCategoryId) {
    const byId = categories.find((c) => String(c._id) === String(queryCategoryId));
    if (byId) return byId;
  }
  const needle = String(slugOrId || '').trim().toLowerCase();
  if (!needle || needle === 'all') return null;
  return (
    categories.find((c) => String(c._id).toLowerCase() === needle) ||
    categories.find((c) => String(c.slug || '').toLowerCase() === needle) ||
    categories.find((c) => categorySlugFromRecord(c) === needle) ||
    null
  );
}

export function buildCategoryListingHref(basePath, city, cat) {
  const cleanBase = `/${String(basePath || '').replace(/^\/+|\/+$/g, '')}`;
  const cSlug = cityToSlug(city || 'Hyderabad') || 'hyderabad';
  if (!cat || cat === 'all') {
    return `${cleanBase}/${cSlug}/category/all`;
  }
  const catSlug = categorySlugFromRecord(cat);
  const qs = new URLSearchParams();
  if (cat._id) qs.set('categoryId', String(cat._id));
  if (cat.name) qs.set('categoryName', String(cat.name));
  const query = qs.toString();
  return `${cleanBase}/${cSlug}/category/${encodeURIComponent(catSlug)}${query ? `?${query}` : ''}`;
}

export function useVerticalCity(initialCityParam = '', basePath = '') {
  const router = useRouter();
  const { location, setCityLocation } = useLocationContext() || {};
  const [city, setCityState] = useState(() => {
    const fromParam = normalizeCityName(initialCityParam);
    if (fromParam) return fromParam;
    return 'Hyderabad';
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const fromParam = normalizeCityName(initialCityParam);
    if (fromParam && fromParam !== city) {
      setCityState(fromParam);
      return;
    }
    const parts = window.location.pathname.split('/').filter(Boolean);
    const candidate = parts[2] === 'category' ? parts[1] : parts[parts.length - 1] || '';
    const fromPath = slugToCityName(candidate);
    if (fromPath && fromPath !== city) {
      setCityState(fromPath);
      return;
    }
    if (!fromParam && !fromPath && location?.city) {
      const ctxCity = normalizeCityName(location.city);
      if (ctxCity && ctxCity !== city) {
        setCityState(ctxCity);
      }
    }
  }, [location?.city, initialCityParam]);

  const updateCity = (nextCity) => {
    const normalized = normalizeCityName(nextCity) || 'Hyderabad';
    setCityState(normalized);
    try {
      setCityLocation?.(normalized);
    } catch {}
    if (typeof window !== 'undefined') {
      const slug = cityToSlug(normalized);
      const parts = window.location.pathname.split('/').filter(Boolean);
      const rootPath = basePath || `/${parts[0] || ''}`;
      if (parts[2] === 'category' && parts[3]) {
        const nextUrl = `${rootPath}/${slug}/category/${parts[3]}${window.location.search || ''}`;
        router.push(nextUrl);
      } else if (slug && rootPath && rootPath !== '/') {
        window.history.replaceState({}, '', `${rootPath}/${slug}`);
      }
    }
  };

  return [city, updateCity];
}

export function VerticalCatalogBrowser({
  serviceId,
  segmentKey,
  initialSlug = '',
  accentClass = 'bg-[#037166] text-white border-[#037166]',
  onSelectFilter,
}) {
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  const [selectedCatId, setSelectedCatId] = useState('all');
  const [selectedSubId, setSelectedSubId] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(
          `${PRO_API_BASE}/professional/master-data/${encodeURIComponent(serviceId)}?segmentKey=${encodeURIComponent(segmentKey)}`
        );
        const json = await res.json();
        if (!active) return;
        const cats = json?.data?.categories || [];
        const subs = json?.data?.subcategories || [];
        setCategories(cats);
        setSubcategories(subs);

        // Match initialSlug or ?category= / ?subcategory=
        let slugToMatch = initialSlug;
        if (!slugToMatch && typeof window !== 'undefined') {
          const qs = new URLSearchParams(window.location.search);
          slugToMatch = qs.get('subcategory') || qs.get('category') || '';
        }
        if (slugToMatch) {
          const matchedCat = cats.find(
            (c) => c.slug === slugToMatch || String(c._id) === String(slugToMatch)
          );
          if (matchedCat) {
            setSelectedCatId(String(matchedCat._id));
            onSelectFilter?.({ category: matchedCat, subcategory: null });
          } else {
            const matchedSub = subs.find(
              (s) => s.slug === slugToMatch || String(s._id) === String(slugToMatch)
            );
            if (matchedSub) {
              setSelectedCatId(String(matchedSub.categoryId || 'all'));
              setSelectedSubId(String(matchedSub._id));
              const parentCat = cats.find((c) => String(c._id) === String(matchedSub.categoryId)) || null;
              onSelectFilter?.({ category: parentCat, subcategory: matchedSub });
            }
          }
        }
      } catch {
        if (active) {
          setCategories([]);
          setSubcategories([]);
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [serviceId, segmentKey, initialSlug]);

  const visibleSubcategories = useMemo(() => {
    if (selectedCatId === 'all') return subcategories.slice(0, 18);
    return subcategories.filter((s) => String(s.categoryId) === String(selectedCatId));
  }, [subcategories, selectedCatId]);

  if (loading && categories.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 animate-pulse">
        <div className="h-4 w-48 bg-gray-200 rounded mb-3" />
        <div className="flex gap-2 flex-wrap">
          <div className="h-8 w-28 bg-gray-100 rounded-full" />
          <div className="h-8 w-32 bg-gray-100 rounded-full" />
          <div className="h-8 w-24 bg-gray-100 rounded-full" />
        </div>
      </div>
    );
  }

  if (categories.length === 0) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6 shadow-xs">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
          <Sparkles className="w-4 h-4 text-[#037166]" />
          <span>Browse Categories ({categories.length}) &amp; Services ({subcategories.length})</span>
        </div>
        {(selectedCatId !== 'all' || selectedSubId !== 'all') && (
          <button
            type="button"
            onClick={() => {
              setSelectedCatId('all');
              setSelectedSubId('all');
              onSelectFilter?.({ category: null, subcategory: null });
            }}
            className="text-xs font-semibold text-[#037166] hover:underline flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Reset Category
          </button>
        )}
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSelectedCatId('all');
            setSelectedSubId('all');
            onSelectFilter?.({ category: null, subcategory: null });
          }}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
            selectedCatId === 'all' ? accentClass : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const isSelected = String(cat._id) === String(selectedCatId);
          return (
            <button
              key={cat._id}
              type="button"
              onClick={() => {
                setSelectedCatId(String(cat._id));
                setSelectedSubId('all');
                onSelectFilter?.({ category: cat, subcategory: null });
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                isSelected ? accentClass : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Subcategory Chips */}
      {visibleSubcategories.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-2">
            Subcategories {selectedCatId !== 'all' ? `(${visibleSubcategories.length})` : `(Showing ${visibleSubcategories.length} of ${subcategories.length})`}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {visibleSubcategories.map((sub) => {
              const isSubSelected = String(sub._id) === String(selectedSubId);
              return (
                <button
                  key={sub._id}
                  type="button"
                  onClick={() => {
                    setSelectedCatId(String(sub.categoryId || selectedCatId));
                    setSelectedSubId(String(sub._id));
                    const parentCat = categories.find((c) => String(c._id) === String(sub.categoryId)) || null;
                    onSelectFilter?.({ category: parentCat, subcategory: sub });
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition ${
                    isSubSelected
                      ? accentClass
                      : 'bg-white text-gray-600 border-gray-200 hover:border-[#037166]/40 hover:text-[#037166]'
                  }`}
                >
                  {sub.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

const PARTNER_ANDROID_URL =
  'https://play.google.com/store/apps/details?id=com.doorstephub.partner&pcampaignid=web_share';
const PARTNER_IOS_URL =
  'https://apps.apple.com/in/app/doorstep-hub-partner/id6475340236';

export function useDeviceOS() {
  const [os, setOs] = useState('desktop');
  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const ua = navigator.userAgent || '';
    if (/android/i.test(ua)) setOs('android');
    else if (/iPhone|iPad|iPod/i.test(ua)) setOs('ios');
    else if (/Macintosh|Mac OS X/i.test(ua)) setOs('mac');
    else setOs('desktop');
  }, []);
  return os;
}

const VERTICAL_PARTNER_CTA = {
  elder_care: { label: 'List Your Facility', businessType: 'Old Age Home or Elder Care Facility' },
  pg_hostels: { label: 'List Your Property', businessType: 'PG or Hostel Property' },
  unisex_salons: { label: 'List Your Salon', businessType: 'Unisex Salon or Beauty Studio' },
  pet_care: { label: 'List Your Pet Care Business', businessType: 'Pet Care or Grooming Centre' },
  religious_services: { label: 'Register as a Religious Service Provider', businessType: 'Religious & Pandit Service' },
};

export function PartnerGrowthStrip({ city, verticalLabel, segmentKey = '', onListBusiness }) {
  const os = useDeviceOS();
  const ctaMeta = VERTICAL_PARTNER_CTA[segmentKey] || {
    label: 'List Your Business',
    businessType: `${verticalLabel} Business`,
  };

  return (
    <div className="mt-6 rounded-lg bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white p-5 sm:p-6 text-left shadow-md">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
            <Building2 className="w-3.5 h-3.5" /> For {verticalLabel} Partners
          </div>
          <h4 className="text-base sm:text-lg font-extrabold text-white">
            Own a {ctaMeta.businessType} in {city || 'your city'}?
          </h4>
          <p className="text-xs sm:text-sm text-slate-300">
            Showcase your business on Doorstep Hub and manage customer enquiries, appointments and daily operations from one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {onListBusiness && (
            <button
              type="button"
              onClick={onListBusiness}
              className="px-4 py-2.5 rounded-xl bg-[#008C80] hover:bg-[#006D65] text-white text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5"
            >
              <Building2 className="w-4 h-4" /> {ctaMeta.label}
            </button>
          )}
          {os === 'ios' ? (
            <>
              <a
                href={PARTNER_IOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white text-gray-900 hover:bg-gray-100 text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5"
              >
                <Smartphone className="w-4 h-4 text-[#008C80]" /> Partner App (App Store)
              </a>
              <a
                href={PARTNER_ANDROID_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition inline-flex items-center gap-1.5"
              >
                Google Play
              </a>
            </>
          ) : os === 'android' ? (
            <>
              <a
                href={PARTNER_ANDROID_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-xl bg-white text-gray-900 hover:bg-gray-100 text-xs sm:text-sm font-bold transition inline-flex items-center gap-1.5"
              >
                <Smartphone className="w-4 h-4 text-[#008C80]" /> Partner App (Google Play)
              </a>
              <a
                href={PARTNER_IOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition inline-flex items-center gap-1.5"
              >
                App Store
              </a>
            </>
          ) : (
            <>
              <a
                href={PARTNER_ANDROID_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white text-gray-900 hover:bg-gray-100 text-xs font-bold transition inline-flex items-center gap-1.5"
              >
                <Smartphone className="w-4 h-4 text-[#008C80]" /> Google Play
              </a>
              <a
                href={PARTNER_IOS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold transition inline-flex items-center gap-1.5"
              >
                App Store
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function HonestEmptyState({
  city,
  verticalLabel,
  segmentKey = '',
  hasError = false,
  onRetry,
  onChangeCity,
  onExploreOtherCategories,
  onRequestAssistance,
  onListBusiness,
}) {
  if (hasError) {
    return (
      <div className="bg-white border border-red-200 rounded-lg p-6 sm:p-8 text-center shadow-sm space-y-3">
        <h3 className="text-lg font-extrabold text-gray-900">Unable to load listings right now</h3>
        <p className="text-sm text-gray-600 max-w-md mx-auto">
          We hit a temporary connection issue while loading {verticalLabel} providers in {city || 'your city'}. Please retry or request concierge assistance.
        </p>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          {onRetry && (
            <button type="button" onClick={onRetry} className="px-4 py-2 rounded-xl bg-[#008C80] text-white text-xs sm:text-sm font-bold">
              Retry Search
            </button>
          )}
          <button type="button" onClick={onRequestAssistance} className="px-4 py-2 rounded-xl border border-gray-300 text-xs sm:text-sm font-semibold">
            Request Assistance
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 shadow-sm">
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[#008C80] text-xs font-bold mb-3">
          <Rocket className="w-3.5 h-3.5" /> Expanding Network in {city || 'Your City'}
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-gray-900">
          We&apos;re Coming to {city || 'Your City'}
        </h3>
        <p className="text-sm text-gray-600 mt-2 leading-relaxed">
          Doorstep Hub is expanding its network of verified {verticalLabel} partners in {city || 'your city'}. Explore our services or share your requirements for concierge assistance.
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-gray-600">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
            <ShieldCheck className="w-3.5 h-3.5 text-[#008C80]" /> Verified Partner Network
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
            ₹0 Customer Platform Fee
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-200">
            Direct Partner Support
          </span>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onRequestAssistance}
            className="px-5 py-2.5 rounded-xl bg-[#008C80] text-white text-xs sm:text-sm font-bold hover:bg-[#006D65] shadow-sm transition"
          >
            Request Assistance
          </button>
          <button
            type="button"
            onClick={onChangeCity}
            className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 text-xs sm:text-sm font-semibold hover:bg-gray-50 inline-flex items-center gap-1.5 transition"
          >
            <MapPin className="w-3.5 h-3.5 text-[#008C80]" /> Change Location
          </button>
          {onExploreOtherCategories && (
            <button
              type="button"
              onClick={onExploreOtherCategories}
              className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-800 text-xs sm:text-sm font-semibold hover:bg-gray-50 transition"
            >
              Explore Services
            </button>
          )}
        </div>
      </div>

      <PartnerGrowthStrip
        city={city}
        verticalLabel={verticalLabel}
        segmentKey={segmentKey}
        onListBusiness={onListBusiness}
      />
    </div>
  );
}
