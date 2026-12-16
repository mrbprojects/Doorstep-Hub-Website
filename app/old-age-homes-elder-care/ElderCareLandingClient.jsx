'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLocationContext } from '@/context/LocationContext';
import { useAuth } from '@/context/AuthContext';
import {
  MapPin,
  Search,
  ShieldCheck,
  HeartHandshake,
  Building2,
  Phone,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  Sparkles,
  X,
  Navigation,
  Star,
  ArrowRight,
  BedDouble,
  SlidersHorizontal,
  Map as MapIcon,
  List,
  Bookmark,
  Scale,
  Share2,
} from 'lucide-react';

import { PRO_API_BASE } from '@/lib/proApiBase';
import { PartnerGrowthStrip } from '@/components/professional/VerticalCatalogBrowser';

const API_LANDING = `${PRO_API_BASE}/public/elder-care/landing`;
const API_FILTERS = `${PRO_API_BASE}/public/elder-care/filters`;
const SHORTLIST_KEY = 'dhub_elder_care_shortlist_v1';

const POPULAR_CITIES = [
  'Hyderabad', 'Bengaluru', 'Chennai', 'Vijayawada', 'Visakhapatnam',
  'Guntur', 'Tirupati', 'Nellore', 'Warangal', 'Mumbai', 'Pune', 'Delhi',
];

const BUDGET_OPTIONS = [
  { key: 'all', label: 'No Budget Preference', minBudget: '', maxBudget: '', priceOnRequest: false },
  { key: 'under_10k', label: 'Under ₹10,000 / mo', minBudget: '0', maxBudget: '9999', priceOnRequest: false },
  { key: '10k_15k', label: '₹10,000 – ₹15,000 / mo', minBudget: '10000', maxBudget: '15000', priceOnRequest: false },
  { key: '15k_20k', label: '₹15,000 – ₹20,000 / mo', minBudget: '15000', maxBudget: '20000', priceOnRequest: false },
  { key: '20k_30k', label: '₹20,000 – ₹30,000 / mo', minBudget: '20000', maxBudget: '30000', priceOnRequest: false },
  { key: '30k_50k', label: '₹30,000 – ₹50,000 / mo', minBudget: '30000', maxBudget: '50000', priceOnRequest: false },
  { key: 'above_50k', label: 'Above ₹50,000 / mo', minBudget: '50001', maxBudget: '', priceOnRequest: false },
  { key: 'por', label: 'Price on Request', minBudget: '', maxBudget: '', priceOnRequest: true },
];

const SORT_OPTIONS = [
  { key: 'relevant', label: 'Relevant Results' },
  { key: 'price_asc', label: 'Price: Low to High' },
  { key: 'price_desc', label: 'Price: High to Low' },
  { key: 'rating_desc', label: 'Customer Rating' },
  { key: 'distance', label: 'Distance: Nearest First' },
];

// Used ONLY when ?preview=demo is explicitly opened for UI/UX design preview; NEVER shown in production
const SYNTHETIC_PREVIEW_FACILITIES = [
  {
    publicBusinessId: 'PREVIEW-01',
    publicSlug: 'anand-vihar-seniors-home-preview',
    businessName: 'Anand Vihar Seniors Home & Healthcare (Preview)',
    area: 'Jubilee Hills',
    cityName: 'Hyderabad',
    stateName: 'Telangana',
    isVerified: true,
    distanceKm: 3.2,
    roomTypeHighlights: ['Single Room', 'Twin Sharing', 'Couple Room'],
    amenities: ['24/7 Nursing', 'Doctor Visits', 'Physiotherapy', 'Wheelchair Access', 'Lift', 'Garden'],
    coordinates: { lat: 17.4326, lng: 78.4071 },
    gallery: [],
    pricing: { priceOnRequest: false, startingPrice: 24000, actualPrice: 30000, offerPrice: 24000, discountPercent: 20, billingUnit: 'per_month', normalisedMonthly: 24000 },
    ratingSummary: { averageRating: 4.8, totalReviews: 24 },
    profileUrl: '/b/anand-vihar-seniors-home',
    compareFeatures: { nursing24x7: 'Included', doctorVisits: 'Included', physiotherapy: 'Included', wheelchairAccess: 'Included', lift: 'Included', garden: 'Included', securityDeposit: '₹10,000' },
  },
  {
    publicBusinessId: 'PREVIEW-02',
    publicSlug: 'sri-sai-assisted-living-preview',
    businessName: 'Sri Sai Assisted Living & Memory Care (Preview)',
    area: 'Madhapur',
    cityName: 'Hyderabad',
    stateName: 'Telangana',
    isVerified: true,
    distanceKm: 5.1,
    roomTypeHighlights: ['Single Room', 'Twin Sharing'],
    amenities: ['24/7 Nursing', 'Doctor Visits', 'Wheelchair Access', 'Lift', 'Vegetarian Meals'],
    coordinates: { lat: 17.4486, lng: 78.3908 },
    gallery: [],
    pricing: { priceOnRequest: false, startingPrice: 28000, actualPrice: 32000, offerPrice: 28000, discountPercent: 13, billingUnit: 'per_month', normalisedMonthly: 28000 },
    ratingSummary: { averageRating: 4.6, totalReviews: 15 },
    profileUrl: '/b/sri-sai-assisted-living',
    compareFeatures: { nursing24x7: 'Included', doctorVisits: 'Included', physiotherapy: 'Additional Charge', wheelchairAccess: 'Included', lift: 'Included', garden: 'Not Available', securityDeposit: '₹15,000' },
  },
  {
    publicBusinessId: 'PREVIEW-03',
    publicSlug: 'prashanti-senior-care-preview',
    businessName: 'Prashanti Senior Citizen Home (Preview)',
    area: 'Banjara Hills',
    cityName: 'Hyderabad',
    stateName: 'Telangana',
    isVerified: true,
    distanceKm: 2.8,
    roomTypeHighlights: ['Twin Sharing', 'Triple Sharing'],
    amenities: ['Doctor Visits', 'Wheelchair Access', 'Garden', 'Prayer Room'],
    coordinates: { lat: 17.4156, lng: 78.4347 },
    gallery: [],
    pricing: { priceOnRequest: false, startingPrice: 22000, actualPrice: 22000, offerPrice: 22000, discountPercent: 0, billingUnit: 'per_month', normalisedMonthly: 22000 },
    ratingSummary: { averageRating: 4.5, totalReviews: 11 },
    profileUrl: '/b/prashanti-senior-care',
    compareFeatures: { nursing24x7: 'On Request', doctorVisits: 'Included', physiotherapy: 'Additional Charge', wheelchairAccess: 'Included', lift: 'Not Available', garden: 'Included', securityDeposit: '₹8,000' },
  },
];

export default function ElderCareLandingClient({ initialData, initialQuery, isPreviewMode = false }) {
  const router = useRouter();
  const { location: globalLocation, setCityLocation } = useLocationContext() || {};

  const [data, setData] = useState(initialData);
  const [filterOptions, setFilterOptions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState(initialQuery?.city || '');
  const [categoryId, setCategoryId] = useState(initialQuery?.categoryId || '');
  const [budgetKey, setBudgetKey] = useState(() => {
    if (initialQuery?.priceOnRequest) return 'por';
    const found = BUDGET_OPTIONS.find((b) => b.minBudget === (initialQuery?.minBudget || '') && b.maxBudget === (initialQuery?.maxBudget || ''));
    return found ? found.key : 'all';
  });
  const [queryText, setQueryText] = useState(initialQuery?.q || '');
  const [sortBy, setSortBy] = useState('relevant');
  const [viewMode, setViewMode] = useState('list');
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  // Advanced Filters
  const [selectedRoomTypes, setSelectedRoomTypes] = useState([]);
  const [acFilter, setAcFilter] = useState('');
  const [attachedBath, setAttachedBath] = useState(false);
  const [selectedStay, setSelectedStay] = useState([]);
  const [selectedGender, setSelectedGender] = useState([]);
  const [selectedMedical, setSelectedMedical] = useState([]);
  const [selectedAccess, setSelectedAccess] = useState([]);
  const [selectedFood, setSelectedFood] = useState([]);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [amenitySearch, setAmenitySearch] = useState('');
  const [hasAvailability, setHasAvailability] = useState(false);

  // UI Modals & Shortlist / Compare
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [locError, setLocError] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [savedSlugs, setSavedSlugs] = useState([]);
  const [compareList, setCompareList] = useState([]);
  const [compareNotice, setCompareNotice] = useState('');
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [highlightDiff, setHighlightDiff] = useState(false);
  const [selectedMapSlug, setSelectedMapSlug] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [assistForm, setAssistForm] = useState({ name: '', phone: '', careRequirement: 'Old Age Home', budget: '', requirements: '', sharingConsent: true });
  const [assistSubmitting, setAssistSubmitting] = useState(false);
  const [assistResult, setAssistResult] = useState(null);
  const [assistError, setAssistError] = useState('');

  const abortRef = useRef(null);
  const { token, isAuthenticated } = useAuth() || {};
  const API_SHORTLIST_SYNC = `${PRO_API_BASE}/public/elder-care/shortlist/sync`;

  useEffect(() => {
    let localSlugs = [];
    try {
      const raw = localStorage.getItem(SHORTLIST_KEY);
      if (raw) {
        localSlugs = JSON.parse(raw);
        setSavedSlugs(localSlugs);
      }
    } catch {}
    fetch(API_FILTERS)
      .then((r) => r.json())
      .then((j) => { if (j?.success && j.data) setFilterOptions(j.data); })
      .catch(() => {});
  }, []);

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

  const categories = data?.categories || [];
  const rawFacilities = isPreviewMode && (data?.facilities || []).length === 0 ? SYNTHETIC_PREVIEW_FACILITIES : data?.facilities || [];
  const facilities = useMemo(() => {
    if (!showSavedOnly) return rawFacilities;
    return rawFacilities.filter((f) => savedSlugs.includes(f.publicSlug));
  }, [rawFacilities, showSavedOnly, savedSlugs]);
  const eligibleCities = data?.eligibleCities || [];
  const budgetRanges = data?.budgetRanges || [];
  const reviews = data?.reviews || [];
  const faqs = data?.faqs || [];

  const activeFilterCount =
    selectedRoomTypes.length +
    (acFilter ? 1 : 0) +
    (attachedBath ? 1 : 0) +
    selectedStay.length +
    selectedGender.length +
    selectedMedical.length +
    selectedAccess.length +
    selectedFood.length +
    selectedAmenities.length +
    (hasAvailability ? 1 : 0);

  const runSearch = async (overrides = {}) => {
    const nextCity = overrides.city !== undefined ? overrides.city : city;
    const nextCat = overrides.categoryId !== undefined ? overrides.categoryId : categoryId;
    const nextBudgetKey = overrides.budgetKey !== undefined ? overrides.budgetKey : budgetKey;
    const nextQ = overrides.q !== undefined ? overrides.q : queryText;
    const nextSort = overrides.sort !== undefined ? overrides.sort : sortBy;
    const bOpt = BUDGET_OPTIONS.find((b) => b.key === nextBudgetKey) || BUDGET_OPTIONS[0];

    const params = new URLSearchParams();
    if (nextCity) params.set('city', nextCity);
    if (nextCat) params.set('categoryId', nextCat);
    if (bOpt.minBudget) params.set('minBudget', bOpt.minBudget);
    if (bOpt.maxBudget) params.set('maxBudget', bOpt.maxBudget);
    if (bOpt.priceOnRequest) params.set('priceOnRequest', 'true');
    if (nextQ) params.set('q', nextQ);
    if (nextSort && nextSort !== 'relevant') params.set('sort', nextSort);
    if (selectedRoomTypes.length) params.set('roomTypes', selectedRoomTypes.join(','));
    if (acFilter) params.set('ac', acFilter);
    if (attachedBath) params.set('attachedBathroom', 'true');
    if (selectedStay.length) params.set('stayDurations', selectedStay.join(','));
    if (selectedGender.length) params.set('gender', selectedGender.join(','));
    if (selectedMedical.length) params.set('medicalSupport', selectedMedical.join(','));
    if (selectedAccess.length) params.set('accessibility', selectedAccess.join(','));
    if (selectedFood.length) params.set('food', selectedFood.join(','));
    if (selectedAmenities.length) params.set('amenities', selectedAmenities.join(','));
    if (hasAvailability) params.set('hasAvailability', 'true');
    if (isPreviewMode) params.set('preview', 'demo');

    const urlQs = params.toString();
    router.replace(`/old-age-homes-elder-care${urlQs ? `?${urlQs}` : ''}`, { scroll: false });

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const res = await fetch(`${API_LANDING}${urlQs ? `?${urlQs}` : ''}`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      const json = await res.json();
      if (json?.success && json.data) setData(json.data);
    } catch (e) {
      if (e?.name !== 'AbortError') {
        // preserve existing results on transient error
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleArr = (setter, val) => {
    setter((prev) => (prev.includes(val) ? prev.filter((x) => x !== val) : [...prev, val]));
  };

  const clearAllFilters = () => {
    setSelectedRoomTypes([]);
    setAcFilter('');
    setAttachedBath(false);
    setSelectedStay([]);
    setSelectedGender([]);
    setSelectedMedical([]);
    setSelectedAccess([]);
    setSelectedFood([]);
    setSelectedAmenities([]);
    setHasAvailability(false);
    setBudgetKey('all');
    setCategoryId('');
    setShowSavedOnly(false);
  };

  const toggleSave = (slug) => {
    setSavedSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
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
  };

  const toggleCompare = (fac) => {
    setCompareNotice('');
    setCompareList((prev) => {
      const exists = prev.some((c) => c.publicSlug === fac.publicSlug);
      if (exists) return prev.filter((c) => c.publicSlug !== fac.publicSlug);
      if (prev.length >= 3) {
        setCompareNotice('Maximum 3 facilities can be compared at one time. Remove one to add another.');
        return prev;
      }
      return [...prev, fac];
    });
  };

  const handleUseCurrentLocation = () => {
    setLocError('');
    if (!navigator?.geolocation) {
      setLocError('Location access is unavailable in this browser. Please select a city manually.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocError(`Coordinates detected (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}). Choose your city below.`);
      },
      () => {
        setLocError('Location permission denied. Please choose your city manually below.');
      },
      { timeout: 6000 }
    );
  };

  const filteredModalCities = useMemo(() => {
    const q = locationSearch.trim().toLowerCase();
    const merged = Array.from(new Set([...eligibleCities.map((c) => c.cityName), ...POPULAR_CITIES]));
    return q ? merged.filter((c) => c.toLowerCase().includes(q)) : merged;
  }, [eligibleCities, locationSearch]);

  const globalCity = globalLocation?.city || '';
  const hasLocationMismatch = Boolean(city && globalCity && city.toLowerCase() !== globalCity.toLowerCase());

  const renderFilterGroups = () => (
    <div className="space-y-5 text-sm">
      <div>
        <div className="font-bold text-[#142D2A] mb-2">Room Type</div>
        {(filterOptions?.roomTypes || ['Single', 'Twin Sharing', 'Triple Sharing', 'Multi-Sharing', 'Couple Room', 'Dormitory']).map((rt) => (
          <label key={rt} className="flex items-center gap-2 py-1 text-xs text-[#526663] cursor-pointer">
            <input type="checkbox" checked={selectedRoomTypes.includes(rt.toLowerCase())} onChange={() => toggleArr(setSelectedRoomTypes, rt.toLowerCase())} />
            <span>{rt}</span>
          </label>
        ))}
      </div>

      <div>
        <div className="font-bold text-[#142D2A] mb-2">Accommodation</div>
        <div className="flex flex-wrap gap-1.5">
          {[{ k: 'true', l: 'AC' }, { k: 'false', l: 'Non-AC' }].map((opt) => (
            <button
              key={opt.k}
              type="button"
              onClick={() => setAcFilter(acFilter === opt.k ? '' : opt.k)}
              className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${acFilter === opt.k ? 'bg-[#E9F7F3] border-[#00695C] text-[#00695C]' : 'border-[#DCE9E6]'}`}
            >
              {opt.l}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAttachedBath(!attachedBath)}
            className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${attachedBath ? 'bg-[#E9F7F3] border-[#00695C] text-[#00695C]' : 'border-[#DCE9E6]'}`}
          >
            Attached Bath
          </button>
        </div>
      </div>

      <div>
        <div className="font-bold text-[#142D2A] mb-2">Stay Duration</div>
        {(filterOptions?.stayDurations || ['Long-Term', 'Short-Term', 'Respite']).map((s) => (
          <label key={s} className="flex items-center gap-2 py-1 text-xs text-[#526663] cursor-pointer">
            <input type="checkbox" checked={selectedStay.includes(s.toLowerCase())} onChange={() => toggleArr(setSelectedStay, s.toLowerCase())} />
            <span>{s}</span>
          </label>
        ))}
      </div>

      <div>
        <div className="font-bold text-[#142D2A] mb-2">Medical &amp; Care Support</div>
        {(filterOptions?.medicalSupport || ['24/7 Nursing', 'Doctor Visits', 'Physiotherapy', 'Bedridden Assistance', 'Dementia Support']).map((m) => (
          <label key={m} className="flex items-center gap-2 py-1 text-xs text-[#526663] cursor-pointer">
            <input type="checkbox" checked={selectedMedical.includes(m.toLowerCase())} onChange={() => toggleArr(setSelectedMedical, m.toLowerCase())} />
            <span>{m}</span>
          </label>
        ))}
      </div>

      <div>
        <div className="font-bold text-[#142D2A] mb-2">Accessibility &amp; Food</div>
        {['Wheelchair', 'Lift', 'Ramp'].map((a) => (
          <label key={a} className="flex items-center gap-2 py-1 text-xs text-[#526663] cursor-pointer">
            <input type="checkbox" checked={selectedAccess.includes(a.toLowerCase())} onChange={() => toggleArr(setSelectedAccess, a.toLowerCase())} />
            <span>{a}</span>
          </label>
        ))}
        {['Vegetarian', 'Non-Vegetarian', 'Special Diet'].map((f) => (
          <label key={f} className="flex items-center gap-2 py-1 text-xs text-[#526663] cursor-pointer">
            <input type="checkbox" checked={selectedFood.includes(f.toLowerCase())} onChange={() => toggleArr(setSelectedFood, f.toLowerCase())} />
            <span>{f}</span>
          </label>
        ))}
      </div>

      {(filterOptions?.amenities || []).length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-[#142D2A]">Amenities</span>
            <span className="text-[10px] font-semibold text-[#526663]">
              {(filterOptions?.availableAmenities || []).length > 0
                ? `${filterOptions.availableAmenities.length} at live homes • ${filterOptions.amenities.length} catalogue`
                : `0 at live homes • ${filterOptions.amenities.length} catalogue`}
            </span>
          </div>
          <input
            type="text"
            value={amenitySearch}
            onChange={(e) => setAmenitySearch(e.target.value)}
            placeholder="Search amenities..."
            className="w-full px-2.5 py-1.5 mb-2 rounded-lg border border-[#DCE9E6] text-xs"
          />
          <div className="max-h-36 overflow-y-auto space-y-1">
            {filterOptions.amenities
              .filter((a) => !amenitySearch || a.toLowerCase().includes(amenitySearch.toLowerCase()))
              .map((a) => {
                const isLive = (filterOptions?.availableAmenities || []).includes(a);
                return (
                  <label key={a} className="flex items-center justify-between gap-2 text-xs text-[#526663] cursor-pointer">
                    <span className="flex items-center gap-2 min-w-0">
                      <input type="checkbox" checked={selectedAmenities.includes(a.toLowerCase())} onChange={() => toggleArr(setSelectedAmenities, a.toLowerCase())} />
                      <span className="truncate">{a}</span>
                    </span>
                    {isLive && <span className="text-[10px] text-[#00695C] font-semibold shrink-0">Live</span>}
                  </label>
                );
              })}
          </div>
        </div>
      )}

      <label className="flex items-center gap-2 text-xs font-semibold text-[#142D2A] cursor-pointer pt-2 border-t border-[#DCE9E6]">
        <input type="checkbox" checked={hasAvailability} onChange={() => setHasAvailability(!hasAvailability)} />
        <span>Available Accommodation Only</span>
      </label>

      <div className="flex gap-2 pt-2">
        <button type="button" onClick={() => runSearch()} className="flex-1 py-2 rounded-xl bg-[#00695C] text-white font-semibold text-xs">
          Apply Filters
        </button>
        <button type="button" onClick={() => { clearAllFilters(); runSearch({ city, categoryId: '', budgetKey: 'all' }); }} className="px-3 py-2 rounded-xl border border-[#DCE9E6] text-xs font-semibold">
          Reset
        </button>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen w-full max-w-full bg-[#FFFCF7] text-[#142D2A] pt-20 overflow-x-hidden pb-24">
      {isPreviewMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-xs font-bold text-amber-900 break-words">
          PRIVATE UI PREVIEW MODE — Displaying synthetic sample facilities for layout verification only.
        </div>
      )}

      {/* Breadcrumb & Location Context Synchronisation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2 space-y-2">
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-[#526663] flex items-center gap-1.5 flex-wrap">
          <Link href="/" className="hover:text-[#00695C] font-medium">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#142D2A] font-semibold">Old Age Homes &amp; Elder Care</span>
          {city && (
            <>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-[#00695C] font-semibold">{city}</span>
            </>
          )}
        </nav>

        {hasLocationMismatch && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#E9F7F3] border border-[#DCE9E6] text-xs">
            <div className="flex flex-wrap items-center gap-3 text-[#142D2A]">
              <span>Your Location: <strong>{globalCity}</strong></span>
              <span className="text-[#526663]">•</span>
              <span>Searching In: <strong className="text-[#00695C]">{city}</strong></span>
            </div>
            {typeof setCityLocation === 'function' && (
              <button
                type="button"
                onClick={() => setCityLocation(city)}
                className="font-bold text-[#00695C] hover:underline"
              >
                Update Header Location to {city}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Hero Banner & Smart Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        <div className="w-full max-w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#E9F7F3] via-[#F4FBF9] to-[#FFFCF7] border border-[#DCE9E6] p-4 sm:p-9 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DCE9E6] text-xs font-semibold text-[#00695C] max-w-full">
                <HeartHandshake className="w-4 h-4 shrink-0" />
                <span className="truncate">Trusted Senior Care Discovery • 0% Commission</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#142D2A] leading-tight break-words">
                {city ? `Old Age Homes and Elder Care Facilities in ${city}` : 'Find Old Age Homes and Elder Care Services'}
              </h1>
              <p className="text-sm sm:text-base text-[#526663] max-w-2xl leading-relaxed break-words">
                Compare accommodation, nursing support, amenities and published prices from verified facilities. Connect directly with ₹0 platform fee.
              </p>
            </div>
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-2xl bg-white border border-[#DCE9E6] p-5 shadow-sm grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="font-bold text-[#00695C] text-lg">₹0</div>
                  <div className="text-[#526663]">Customer Platform Fee</div>
                </div>
                <div className="p-3 rounded-xl bg-[#FFFCF7] border border-[#DCE9E6]">
                  <div className="font-bold text-[#00695C] text-lg">0%</div>
                  <div className="text-[#526663]">Booking Commission</div>
                </div>
              </div>
            </div>
          </div>

          <form
            onSubmit={(e) => { e.preventDefault(); runSearch(); }}
            className="mt-6 bg-white rounded-2xl border border-[#DCE9E6] p-3 sm:p-4 shadow-md grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <button
              type="button"
              onClick={() => setLocationOpen(true)}
              className="md:col-span-3 min-w-0 flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] hover:border-[#00695C] text-left text-sm"
            >
              <span className="flex items-center gap-2 min-w-0">
                <MapPin className="w-4 h-4 text-[#00695C] shrink-0" />
                <span className="truncate font-medium">{city || 'Select City / Location'}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#526663] shrink-0" />
            </button>
            <div className="md:col-span-3 min-w-0">
              <select aria-label="Care Type" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3.5 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] text-sm font-medium">
                <option value="">All Care Categories</option>
                {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-3 min-w-0">
              <select aria-label="Monthly Budget" value={budgetKey} onChange={(e) => setBudgetKey(e.target.value)} className="w-full px-3.5 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] text-sm font-medium">
                {BUDGET_OPTIONS.map((b) => <option key={b.key} value={b.key}>{b.label}</option>)}
              </select>
            </div>
            <div className="md:col-span-3 min-w-0 flex flex-col sm:flex-row gap-2">
              <input type="text" value={queryText} onChange={(e) => setQueryText(e.target.value)} placeholder="Area or name..." className="w-full min-w-0 px-3 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] text-sm" />
              <button type="submit" disabled={loading} className="w-full sm:w-auto px-4 py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-semibold text-sm shrink-0">
                {loading ? '...' : 'Search'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Explore Care Categories */}
      <section id="care-categories" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <h2 className="text-xl sm:text-2xl font-bold text-[#142D2A] mb-4">Explore Care Categories</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {categories.map((cat) => {
            const active = categoryId === cat._id;
            return (
              <button
                key={cat._id}
                type="button"
                onClick={() => {
                  const next = active ? '' : cat._id;
                  setCategoryId(next);
                  runSearch({ categoryId: next });
                }}
                className={`text-left p-4 rounded-2xl border transition flex flex-col justify-between gap-2 ${active ? 'bg-[#E9F7F3] border-[#00695C]' : 'bg-white border-[#DCE9E6] hover:border-[#00695C]'}`}
              >
                <div className="font-bold text-xs sm:text-sm text-[#142D2A]">{cat.name}</div>
                <div className="text-xs font-semibold text-[#00695C]">{cat.eligibleFacilityCount} Eligible</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Discovery Workspace: Sticky Left Filters + Toolbar + List / Map View */}
      <section id="facilities-results" className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-[#DCE9E6]">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#142D2A]">
              {city ? `Facilities in ${city}` : 'Elder Care Facility Listings'}
            </h2>
            <p className="text-xs sm:text-sm text-[#526663]">
              {facilities.length} facility(ies) shown {showSavedOnly ? '(Saved Shortlist)' : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#DCE9E6] text-xs font-semibold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#00695C]" />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <button
              type="button"
              onClick={() => setShowSavedOnly(!showSavedOnly)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold ${showSavedOnly ? 'bg-[#E9F7F3] border-[#00695C] text-[#00695C]' : 'bg-white border-[#DCE9E6]'}`}
            >
              <Bookmark className="w-3.5 h-3.5" /> Saved ({savedSlugs.length})
            </button>

            <select
              aria-label="Sort results"
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value); runSearch({ sort: e.target.value }); }}
              className="px-3 py-2 rounded-xl bg-white border border-[#DCE9E6] text-xs font-semibold"
            >
              {SORT_OPTIONS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>

            <div className="inline-flex rounded-xl border border-[#DCE9E6] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${viewMode === 'list' ? 'bg-[#00695C] text-white' : 'text-[#526663]'}`}
              >
                <List className="w-3.5 h-3.5" /> List
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${viewMode === 'map' ? 'bg-[#00695C] text-white' : 'text-[#526663]'}`}
              >
                <MapIcon className="w-3.5 h-3.5" /> Map
              </button>
            </div>
          </div>
        </div>

        {compareNotice && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900 flex justify-between items-center">
            <span>{compareNotice}</span>
            <button type="button" onClick={() => setCompareNotice('')}><X className="w-4 h-4" /></button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Sticky Filter Panel */}
          <aside className="hidden lg:block lg:col-span-3 sticky top-24 bg-white rounded-2xl border border-[#DCE9E6] p-5">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#DCE9E6]">
              <span className="font-bold text-sm text-[#142D2A]">Advanced Filters</span>
              {activeFilterCount > 0 && (
                <button type="button" onClick={clearAllFilters} className="text-xs font-semibold text-[#00695C] hover:underline">
                  Clear All
                </button>
              )}
            </div>
            {renderFilterGroups()}
          </aside>

          {/* Listings / Map Container */}
          <div className="lg:col-span-9 min-w-0 space-y-5">
            {viewMode === 'map' && (
              <div className="rounded-2xl bg-white border border-[#DCE9E6] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-sm text-[#142D2A]">Map Discovery ({facilities.filter((f) => f.coordinates).length} mapped facilities)</div>
                  <button type="button" onClick={() => setViewMode('list')} className="text-xs font-semibold text-[#00695C]">
                    Switch to List View
                  </button>
                </div>
                {facilities.filter((f) => f.coordinates).length === 0 ? (
                  <p className="text-xs text-[#526663]">No authorised facility coordinates available for this search yet. List view remains active below.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {facilities.filter((f) => f.coordinates).map((f) => (
                      <div
                        key={f.publicBusinessId}
                        onClick={() => setSelectedMapSlug(f.publicSlug)}
                        className={`p-3.5 rounded-xl border cursor-pointer ${selectedMapSlug === f.publicSlug ? 'bg-[#E9F7F3] border-[#00695C]' : 'border-[#DCE9E6]'}`}
                      >
                        <div className="font-bold text-sm">{f.businessName}</div>
                        <div className="text-xs text-[#526663]">{f.area}, {f.cityName} • {f.distanceKm ? `${f.distanceKm} km` : 'Public Pin'}</div>
                        <div className="flex gap-2 mt-2">
                          <a href={`https://maps.google.com/?q=${f.coordinates.lat},${f.coordinates.lng}`} target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#00695C] underline">
                            Directions
                          </a>
                          <Link href={f.profileUrl} className="text-xs font-semibold text-[#142D2A] underline">View Details</Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {facilities.length === 0 ? (
              <div className="rounded-3xl bg-white border border-[#DCE9E6] p-8 sm:p-12 text-center space-y-4">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9F7F3] text-[#00695C] flex items-center justify-center">
                  <Building2 className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold text-[#142D2A]">
                  Launching Soon in {city || 'Your City'} — Verified Elder Care Facilities Are On The Way!
                </h3>
                <p className="text-sm text-[#526663] max-w-xl mx-auto">
                  We are actively onboarding and KYC-verifying trusted senior living &amp; assisted care homes in {city || 'your area'}. Switch cities, reset filters, or request concierge assistance below.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button type="button" onClick={() => setLocationOpen(true)} className="px-4 py-2.5 rounded-xl border border-[#DCE9E6] text-sm font-semibold">
                    Change Location
                  </button>
                  <button type="button" onClick={() => { clearAllFilters(); setCity(''); runSearch({ city: '', categoryId: '', budgetKey: 'all', q: '' }); }} className="px-4 py-2.5 rounded-xl bg-[#E9F7F3] text-[#00695C] text-sm font-semibold">
                    Reset Filters
                  </button>
                  <Link href="/old-age-homes-elder-care/list-your-facility" className="px-4 py-2.5 rounded-xl bg-[#00695C] text-white text-sm font-semibold">
                    List Your Facility
                  </Link>
                  <a href="tel:8886688666" className="px-4 py-2.5 rounded-xl border border-[#DCE9E6] text-sm font-semibold">
                    Helpline: 8886688666
                  </a>
                </div>
                <PartnerGrowthStrip
                  city={city}
                  verticalLabel="Old Age Homes & Elder Care"
                  segmentKey="elder_care"
                  onListBusiness={() => { window.location.href = '/old-age-homes-elder-care/list-your-facility'; }}
                />

                {/* General Enquiry / Request Assistance */}
                <div className="mt-6 pt-6 border-t border-[#DCE9E6] max-w-xl mx-auto text-left">
                  <div className="font-bold text-sm text-[#142D2A]">
                    {city ? `Looking for an elderly care home in ${city}?` : 'Looking for an elderly care home?'}
                  </div>
                  <p className="text-xs text-[#526663] mt-1 mb-3">
                    Tell us your requirements. Our team can help you explore suitable care options as verified facilities become available.
                  </p>
                  {assistResult ? (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                      <strong>Assistance Request Submitted</strong> ({assistResult.enquiryNumber}). Our team will reach out as verified facilities in {city || 'your area'} become available.
                    </div>
                  ) : (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        setAssistError('');
                        setAssistSubmitting(true);
                        try {
                          const r = await fetch(`${PRO_API_BASE}/public/elder-care/general-enquiry`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
                            body: JSON.stringify({ ...assistForm, preferredCity: city, isInternalPreview: isPreviewMode }),
                          });
                          const j = await r.json();
                          if (!r.ok || !j.success) setAssistError(j.message || 'Failed to submit assistance request');
                          else setAssistResult(j);
                        } catch {
                          setAssistError('Network error while submitting request.');
                        } finally {
                          setAssistSubmitting(false);
                        }
                      }}
                      className="space-y-2.5 text-xs"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input type="text" required placeholder="Your Name *" value={assistForm.name} onChange={(e) => setAssistForm({ ...assistForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#DCE9E6]" />
                        <input type="tel" required placeholder="Mobile Number *" value={assistForm.phone} onChange={(e) => setAssistForm({ ...assistForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#DCE9E6]" />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input type="text" placeholder="Care Requirement (e.g. Assisted Living)" value={assistForm.careRequirement} onChange={(e) => setAssistForm({ ...assistForm, careRequirement: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#DCE9E6]" />
                        <input type="text" placeholder="Monthly Budget (optional)" value={assistForm.budget} onChange={(e) => setAssistForm({ ...assistForm, budget: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-[#DCE9E6]" />
                      </div>
                      <label className="flex items-start gap-2 text-[11px] text-[#526663] cursor-pointer">
                        <input type="checkbox" required checked={assistForm.sharingConsent} onChange={(e) => setAssistForm({ ...assistForm, sharingConsent: e.target.checked })} className="mt-0.5" />
                        <span>I consent to Doorstep Hub contacting me and sharing my requirements with eligible verified facilities as they onboard.</span>
                      </label>
                      {assistError && <div className="text-red-700 font-semibold">{assistError}</div>}
                      <button type="submit" disabled={assistSubmitting} className="w-full py-2.5 rounded-xl bg-[#00695C] text-white font-bold">
                        {assistSubmitting ? 'Submitting...' : 'Request Assistance'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {facilities.map((fac) => {
                  const isSaved = savedSlugs.includes(fac.publicSlug);
                  const isCompared = compareList.some((c) => c.publicSlug === fac.publicSlug);
                  const savings =
                    fac.pricing && !fac.pricing.priceOnRequest && fac.pricing.actualPrice > fac.pricing.offerPrice
                      ? fac.pricing.actualPrice - fac.pricing.offerPrice
                      : 0;

                  return (
                    <article key={fac.publicBusinessId} className="rounded-2xl bg-white border border-[#DCE9E6] overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-12">
                      {/* Left Photo */}
                      <div className="md:col-span-4 bg-[#E9F7F3] min-h-[180px] relative flex items-center justify-center">
                        {fac.coverImage ? (
                          <img src={fac.coverImage} alt={fac.businessName} className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-12 h-12 text-[#00695C] opacity-40" />
                        )}
                        <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#00695C] text-xs font-bold">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      </div>

                      {/* Centre Details */}
                      <div className="md:col-span-5 p-5 space-y-2.5 border-b md:border-b-0 md:border-r border-[#DCE9E6]">
                        <h3 className="text-lg font-bold text-[#142D2A]">{fac.businessName}</h3>
                        <p className="text-xs text-[#526663] flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#00695C]" />
                          {[fac.area, fac.cityName, fac.stateName].filter(Boolean).join(', ')}
                          {fac.distanceKm ? ` • ${fac.distanceKm} km` : ''}
                        </p>
                        {fac.ratingSummary?.averageRating && (
                          <div className="inline-flex items-center gap-1 text-xs font-bold text-[#00695C] bg-[#E9F7F3] px-2 py-0.5 rounded">
                            <Star className="w-3 h-3 fill-current" /> {fac.ratingSummary.averageRating} ({fac.ratingSummary.totalReviews})
                          </div>
                        )}
                        {fac.roomTypeHighlights?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {fac.roomTypeHighlights.map((rt) => (
                              <span key={rt} className="px-2 py-0.5 rounded bg-[#FFFCF7] border border-[#DCE9E6] text-[11px] text-[#526663]">{rt}</span>
                            ))}
                          </div>
                        )}
                        {fac.amenities?.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {fac.amenities.slice(0, 4).map((am) => (
                              <span key={am} className="px-2 py-0.5 rounded bg-[#E9F7F3]/70 text-[11px] font-medium text-[#00695C]">{am}</span>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-3 pt-1 text-xs font-semibold text-[#526663]">
                          <button type="button" onClick={() => toggleSave(fac.publicSlug)} className={`inline-flex items-center gap-1 ${isSaved ? 'text-[#00695C]' : ''}`}>
                            <Bookmark className="w-3.5 h-3.5" /> {isSaved ? 'Saved' : 'Save'}
                          </button>
                          <button type="button" onClick={() => toggleCompare(fac)} className={`inline-flex items-center gap-1 ${isCompared ? 'text-[#00695C]' : ''}`}>
                            <Scale className="w-3.5 h-3.5" /> {isCompared ? 'Added to Compare' : 'Compare'}
                          </button>
                          <button
                            type="button"
                            onClick={() => navigator?.clipboard?.writeText(`https://doorstephub.com${fac.profileUrl}`)}
                            className="inline-flex items-center gap-1"
                          >
                            <Share2 className="w-3.5 h-3.5" /> Share
                          </button>
                        </div>
                      </div>

                      {/* Right Pricing & Actions */}
                      <div className="md:col-span-3 p-5 flex flex-col justify-between gap-4 bg-[#FFFCF7]">
                        <div>
                          {fac.pricing?.priceOnRequest ? (
                            <div className="text-base font-bold text-[#00695C]">Price on Request</div>
                          ) : (
                            <div className="space-y-1">
                              {savings > 0 && (
                                <div className="text-xs text-[#526663] line-through">
                                  ₹{Number(fac.pricing.actualPrice).toLocaleString('en-IN')}
                                </div>
                              )}
                              <div className="text-xl font-extrabold text-[#142D2A]">
                                ₹{Number(fac.pricing.offerPrice).toLocaleString('en-IN')}
                              </div>
                              <div className="text-xs text-[#526663]">
                                Per person / {fac.pricing.billingUnit === 'per_day' ? 'day' : 'month'}
                              </div>
                              {fac.pricing.discountPercent > 0 && (
                                <div className="inline-block text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                                  {fac.pricing.discountPercent}% OFF • Save ₹{savings.toLocaleString('en-IN')}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Link href={`${fac.profileUrl}?action=enquire`} className="block w-full text-center py-2.5 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white text-xs font-bold">
                            Enquire Now
                          </Link>
                          <Link href={fac.profileUrl} className="block w-full text-center py-2 rounded-xl border border-[#DCE9E6] bg-white text-xs font-bold text-[#142D2A]">
                            View Details
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <h2 className="text-2xl font-bold text-[#142D2A] mb-5">Frequently Asked Questions</h2>
        <div className="space-y-2.5">
          {faqs.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.q} className="rounded-2xl bg-white border border-[#DCE9E6] overflow-hidden">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpenFaq(isOpen ? -1 : idx)} className="w-full px-5 py-3.5 flex items-center justify-between text-left font-semibold text-sm text-[#142D2A]">
                  <span>{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#00695C] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <div className="px-5 pb-4 text-sm text-[#526663]">{f.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* Sticky Comparison Tray (Max 3 Facilities) */}
      {compareList.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t-2 border-[#00695C] shadow-xl px-4 py-3">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-[#00695C]">Compare ({compareList.length}/3):</span>
              {compareList.map((c) => (
                <span key={c.publicSlug} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F7F3] text-xs font-semibold text-[#142D2A]">
                  {c.businessName}
                  <button type="button" onClick={() => toggleCompare(c)}><X className="w-3.5 h-3.5" /></button>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setCompareList([])} className="text-xs font-semibold text-[#526663]">Clear</button>
              <button type="button" onClick={() => setCompareModalOpen(true)} className="px-4 py-2 rounded-xl bg-[#00695C] text-white text-xs font-bold">
                Compare Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Modal */}
      {compareModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[88vh] overflow-auto p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE9E6] pb-3">
              <h3 className="text-lg font-bold text-[#142D2A]">Facility Comparison ({compareList.length})</h3>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" checked={highlightDiff} onChange={() => setHighlightDiff(!highlightDiff)} />
                  Highlight Differences
                </label>
                <button type="button" onClick={() => setCompareModalOpen(false)}><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#DCE9E6]">
                    <th className="text-left py-2.5 pr-4 text-[#526663]">Feature</th>
                    {compareList.map((c) => <th key={c.publicSlug} className="text-left py-2.5 px-3 font-bold text-[#142D2A]">{c.businessName}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Area & City', get: (c) => `${c.area}, ${c.cityName}` },
                    { label: 'Monthly Offer Price', get: (c) => c.pricing?.priceOnRequest ? 'Price on Request' : `₹${Number(c.pricing.offerPrice).toLocaleString('en-IN')}` },
                    { label: '24/7 Nursing', get: (c) => c.compareFeatures?.nursing24x7 || 'Not Disclosed' },
                    { label: 'Doctor Visits', get: (c) => c.compareFeatures?.doctorVisits || 'Not Disclosed' },
                    { label: 'Physiotherapy', get: (c) => c.compareFeatures?.physiotherapy || 'Not Disclosed' },
                    { label: 'Wheelchair Access', get: (c) => c.compareFeatures?.wheelchairAccess || 'Not Disclosed' },
                    { label: 'Lift', get: (c) => c.compareFeatures?.lift || 'Not Disclosed' },
                    { label: 'Security Deposit', get: (c) => c.compareFeatures?.securityDeposit || 'Not Disclosed' },
                  ].map((row) => {
                    const vals = compareList.map((c) => row.get(c));
                    const isDiff = new Set(vals).size > 1;
                    return (
                      <tr key={row.label} className={`border-b border-[#DCE9E6]/60 ${highlightDiff && isDiff ? 'bg-amber-50' : ''}`}>
                        <td className="py-2.5 pr-4 font-semibold text-[#526663]">{row.label}</td>
                        {vals.map((v, i) => <td key={i} className="py-2.5 px-3 font-medium text-[#142D2A]">{v}</td>)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Filter Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-end lg:hidden">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[88vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-[#DCE9E6] pb-3">
              <span className="font-bold text-base">Filters</span>
              <button type="button" onClick={() => setMobileFilterOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            {renderFilterGroups()}
          </div>
        </div>
      )}

      {/* Location Selection Modal */}
      {locationOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#142D2A]">Select Location</h3>
              <button type="button" onClick={() => setLocationOpen(false)}><X className="w-5 h-5 text-[#526663]" /></button>
            </div>
            <button type="button" onClick={handleUseCurrentLocation} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#E9F7F3] text-[#00695C] font-semibold text-sm">
              <Navigation className="w-4 h-4" /> Use Current Location
            </button>
            {locError && <p className="text-xs text-[#526663] bg-[#FFFCF7] p-2.5 rounded-lg border border-[#DCE9E6]">{locError}</p>}
            <input type="text" value={locationSearch} onChange={(e) => setLocationSearch(e.target.value)} placeholder="Search city..." className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] text-sm" />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredModalCities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCity(c);
                    if (typeof setCityLocation === 'function') setCityLocation(c);
                    setLocationOpen(false);
                    runSearch({ city: c });
                  }}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium text-left ${city === c ? 'bg-[#E9F7F3] border-[#00695C] text-[#00695C]' : 'border-[#DCE9E6]'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
