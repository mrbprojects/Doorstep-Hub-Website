'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
} from 'lucide-react';

const API_LANDING = 'https://api.doorstephub.com/v1/dhubApi/service-provider/unified/public/elder-care/landing';
const POPULAR_CITIES = [
  'Hyderabad',
  'Bengaluru',
  'Chennai',
  'Vijayawada',
  'Visakhapatnam',
  'Guntur',
  'Tirupati',
  'Warangal',
  'Mumbai',
  'Pune',
  'Delhi',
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

export default function ElderCareLandingClient({ initialData, initialQuery }) {
  const router = useRouter();
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState(initialQuery?.city || '');
  const [area, setArea] = useState(initialQuery?.area || '');
  const [categoryId, setCategoryId] = useState(initialQuery?.categoryId || '');
  const [budgetKey, setBudgetKey] = useState(() => {
    if (initialQuery?.priceOnRequest) return 'por';
    const found = BUDGET_OPTIONS.find(
      (b) => b.minBudget === (initialQuery?.minBudget || '') && b.maxBudget === (initialQuery?.maxBudget || '')
    );
    return found ? found.key : 'all';
  });
  const [queryText, setQueryText] = useState(initialQuery?.q || '');
  const [locationOpen, setLocationOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [locError, setLocError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const categories = data?.categories || [];
  const facilities = data?.facilities || [];
  const featuredFacilities = data?.featuredFacilities || [];
  const eligibleCities = data?.eligibleCities || [];
  const budgetRanges = data?.budgetRanges || [];
  const reviews = data?.reviews || [];
  const faqs = data?.faqs || [];

  const runSearch = async (overrides = {}) => {
    const nextCity = overrides.city !== undefined ? overrides.city : city;
    const nextArea = overrides.area !== undefined ? overrides.area : area;
    const nextCat = overrides.categoryId !== undefined ? overrides.categoryId : categoryId;
    const nextBudgetKey = overrides.budgetKey !== undefined ? overrides.budgetKey : budgetKey;
    const nextQ = overrides.q !== undefined ? overrides.q : queryText;
    const bOpt = BUDGET_OPTIONS.find((b) => b.key === nextBudgetKey) || BUDGET_OPTIONS[0];

    const params = new URLSearchParams();
    if (nextCity) params.set('city', nextCity);
    if (nextArea) params.set('area', nextArea);
    if (nextCat) params.set('categoryId', nextCat);
    if (bOpt.minBudget) params.set('minBudget', bOpt.minBudget);
    if (bOpt.maxBudget) params.set('maxBudget', bOpt.maxBudget);
    if (bOpt.priceOnRequest) params.set('priceOnRequest', 'true');
    if (nextQ) params.set('q', nextQ);

    const urlQs = params.toString();
    router.replace(`/old-age-homes-elder-care${urlQs ? `?${urlQs}` : ''}`, { scroll: false });

    setLoading(true);
    try {
      const res = await fetch(`${API_LANDING}${urlQs ? `?${urlQs}` : ''}`, { cache: 'no-store' });
      const json = await res.json();
      if (json?.success && json.data) setData(json.data);
    } catch {
      // preserve existing state on transient network failure
    } finally {
      setLoading(false);
    }
  };

  const handleUseCurrentLocation = () => {
    setLocError('');
    if (!navigator?.geolocation) {
      setLocError('Location access is unavailable in this browser. Please select a city manually.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        // Without forcing a fake city, prompt user with nearby coordinates note or allow manual city pick
        setLocError(`Detected coordinates (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}). Select your city below to view matching facilities.`);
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

  return (
    <main className="min-h-screen bg-[#FFFCF7] text-[#142D2A] pt-20 overflow-x-hidden">
      {/* 1. Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-2 text-xs sm:text-sm text-[#526663] flex items-center gap-1.5 flex-wrap">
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

      {/* 2. Hero Banner + 3. Smart Facility Search */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="rounded-3xl bg-gradient-to-br from-[#E9F7F3] via-[#F4FBF9] to-[#FFFCF7] border border-[#DCE9E6] p-6 sm:p-10 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#DCE9E6] text-xs font-semibold text-[#00695C]">
                <HeartHandshake className="w-4 h-4" />
                Trusted Senior Care Discovery • 0% Booking Commission
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#142D2A] leading-tight">
                {city ? `Find a Senior Care Home in ${city}` : 'Find Old Age Homes and Elder Care Services'}
              </h1>
              <p className="text-base sm:text-lg text-[#526663] max-w-2xl leading-relaxed">
                Explore accommodation, nursing support, personal assistance and rehabilitation services. Compare facilities and connect directly with care providers.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#facilities-results"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-semibold text-sm transition"
                >
                  <Search className="w-4 h-4" />
                  Search Homes
                </a>
                <a
                  href="#care-categories"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#DCE9E6] hover:border-[#00695C] text-[#142D2A] font-semibold text-sm transition"
                >
                  Explore Care Options
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-white border border-[#DCE9E6] p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#E9F7F3] flex items-center justify-center text-[#00695C]">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-[#142D2A]">Direct-to-Facility Model</div>
                    <div className="text-xs text-[#526663]">No app download or online payment required to enquire</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-[#FFFCF7] border border-[#DCE9E6]">
                    <div className="font-bold text-[#00695C] text-base">₹0</div>
                    <div className="text-[#526663]">Customer Platform Fee</div>
                  </div>
                  <div className="p-3 rounded-xl bg-[#FFFCF7] border border-[#DCE9E6]">
                    <div className="font-bold text-[#00695C] text-base">0%</div>
                    <div className="text-[#526663]">Booking Commission</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Smart Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearch();
            }}
            className="mt-8 bg-white rounded-2xl border border-[#DCE9E6] p-3 sm:p-4 shadow-md grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <button
              type="button"
              onClick={() => setLocationOpen(true)}
              className="md:col-span-3 flex items-center justify-between gap-2 px-3.5 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] hover:border-[#00695C] text-left text-sm"
            >
              <span className="flex items-center gap-2 truncate">
                <MapPin className="w-4 h-4 text-[#00695C] shrink-0" />
                <span className="truncate font-medium">{city || 'Select City / Location'}</span>
              </span>
              <ChevronDown className="w-4 h-4 text-[#526663] shrink-0" />
            </button>

            <div className="md:col-span-3">
              <select
                aria-label="Care Type"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] text-sm font-medium focus:outline-none focus:border-[#00695C]"
              >
                <option value="">All Care Categories</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                aria-label="Monthly Budget"
                value={budgetKey}
                onChange={(e) => setBudgetKey(e.target.value)}
                className="w-full px-3.5 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] text-sm font-medium focus:outline-none focus:border-[#00695C]"
              >
                {BUDGET_OPTIONS.map((b) => (
                  <option key={b.key} value={b.key}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3 flex gap-2">
              <input
                type="text"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Area or name..."
                className="w-full px-3 py-3 rounded-xl border border-[#DCE9E6] bg-[#FFFCF7] text-sm focus:outline-none focus:border-[#00695C]"
              />
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-3 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-semibold text-sm shrink-0 transition"
              >
                {loading ? '...' : 'Search'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* 4. Explore Care Categories */}
      <section id="care-categories" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A]">Explore Care Categories</h2>
            <p className="text-sm sm:text-base text-[#526663] mt-1">
              Select a care speciality to filter verified senior living and elder care facilities.
            </p>
          </div>
          {categoryId && (
            <button
              onClick={() => {
                setCategoryId('');
                runSearch({ categoryId: '' });
              }}
              className="text-sm font-semibold text-[#00695C] hover:underline"
            >
              Clear Category Filter
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const active = categoryId === cat._id;
            return (
              <button
                key={cat._id}
                onClick={() => {
                  const next = active ? '' : cat._id;
                  setCategoryId(next);
                  runSearch({ categoryId: next });
                }}
                className={`text-left p-5 rounded-2xl border transition flex flex-col justify-between gap-3 ${
                  active
                    ? 'bg-[#E9F7F3] border-[#00695C] shadow-sm'
                    : 'bg-white border-[#DCE9E6] hover:border-[#00695C]'
                }`}
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-[#E9F7F3] text-[#00695C] flex items-center justify-center mb-3">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-sm sm:text-base text-[#142D2A]">{cat.name}</h3>
                  {cat.description && (
                    <p className="text-xs text-[#526663] mt-1 line-clamp-2">{cat.description}</p>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-[#00695C] pt-2 border-t border-[#DCE9E6]/60">
                  <span>{cat.eligibleFacilityCount} Eligible Facilities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 5. Facilities Near You / Results */}
      <section id="facilities-results" className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A]">
              {city ? `Facilities in ${city}` : 'Verified Elder Care Facilities'}
            </h2>
            <p className="text-sm text-[#526663] mt-1">
              Showing {facilities.length} eligible verified facility(ies). All enquiries go directly to the selected facility.
            </p>
          </div>
          {city && (
            <button
              onClick={() => {
                setCity('');
                runSearch({ city: '' });
              }}
              className="text-sm font-semibold text-[#00695C] hover:underline"
            >
              View All Cities
            </button>
          )}
        </div>

        {facilities.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#DCE9E6] p-8 sm:p-12 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E9F7F3] text-[#00695C] flex items-center justify-center">
              <Building2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-[#142D2A]">
              {city ? `No verified facilities listed in ${city} yet` : 'No matching verified facilities found'}
            </h3>
            <p className="text-sm text-[#526663] max-w-xl mx-auto">
              Only verified, active, and approved senior care facilities are displayed here. Try adjusting your budget or category filter, or register a facility on Doorstep Hub.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setCity('');
                  setCategoryId('');
                  setBudgetKey('all');
                  setQueryText('');
                  runSearch({ city: '', categoryId: '', budgetKey: 'all', q: '' });
                }}
                className="px-5 py-2.5 rounded-xl bg-[#E9F7F3] text-[#00695C] font-semibold text-sm"
              >
                Reset Filters
              </button>
              <Link
                href="/partner"
                className="px-5 py-2.5 rounded-xl bg-[#00695C] text-white font-semibold text-sm"
              >
                List Your Facility
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((fac) => (
              <article
                key={fac.publicBusinessId}
                className="rounded-2xl bg-white border border-[#DCE9E6] overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="h-44 bg-[#E9F7F3] relative">
                    {fac.coverImage ? (
                      <img src={fac.coverImage} alt={fac.businessName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[#00695C]">
                        <Building2 className="w-12 h-12 opacity-40" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 text-[#00695C] text-xs font-bold shadow-sm">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="text-lg font-bold text-[#142D2A]">{fac.businessName}</h3>
                      <p className="text-xs text-[#526663] flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 text-[#00695C]" />
                        {[fac.area, fac.cityName, fac.stateName].filter(Boolean).join(', ')}
                      </p>
                    </div>

                    {fac.ratingSummary?.averageRating && (
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-[#00695C] bg-[#E9F7F3] px-2.5 py-1 rounded-lg">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {fac.ratingSummary.averageRating} ({fac.ratingSummary.totalReviews} reviews)
                      </div>
                    )}

                    {fac.roomTypeHighlights?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {fac.roomTypeHighlights.map((rt) => (
                          <span key={rt} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFFCF7] border border-[#DCE9E6] text-[11px] text-[#526663]">
                            <BedDouble className="w-3 h-3" /> {rt}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#DCE9E6]">
                      {fac.pricing?.priceOnRequest ? (
                        <div className="text-sm font-bold text-[#00695C]">Price on Request</div>
                      ) : (
                        <div className="flex items-baseline gap-2 flex-wrap">
                          <span className="text-lg font-extrabold text-[#142D2A]">
                            ₹{Number(fac.pricing.offerPrice).toLocaleString('en-IN')}
                          </span>
                          <span className="text-xs text-[#526663]">
                            / {fac.pricing.billingUnit === 'per_day' ? 'day' : 'month'}
                          </span>
                          {fac.pricing.discountPercent > 0 && (
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                              {fac.pricing.discountPercent}% OFF
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 flex gap-2.5">
                  <Link
                    href={fac.profileUrl}
                    className="flex-1 text-center py-2.5 rounded-xl border border-[#DCE9E6] hover:border-[#00695C] text-sm font-semibold text-[#142D2A]"
                  >
                    View Details
                  </Link>
                  <Link
                    href={`${fac.profileUrl}?action=enquire`}
                    className="flex-1 text-center py-2.5 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-sm font-semibold text-white"
                  >
                    Enquire Now
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 6. Explore by Budget */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A]">Explore by Monthly Budget</h2>
          <p className="text-sm text-[#526663] mt-1">
            Published monthly accommodation ranges (per bed / room as specified by each facility).
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
          {budgetRanges.map((b) => (
            <button
              key={b.key}
              onClick={() => {
                setBudgetKey(b.key);
                runSearch({ budgetKey: b.key });
              }}
              className={`p-4 rounded-2xl border text-left transition ${
                budgetKey === b.key ? 'bg-[#E9F7F3] border-[#00695C]' : 'bg-white border-[#DCE9E6] hover:border-[#00695C]'
              }`}
            >
              <div className="font-bold text-sm text-[#142D2A]">{b.label}</div>
              <div className="text-xs text-[#00695C] font-semibold mt-1">{b.eligibleCount} homes</div>
            </button>
          ))}
          <button
            onClick={() => {
              setBudgetKey('por');
              runSearch({ budgetKey: 'por' });
            }}
            className={`p-4 rounded-2xl border text-left transition ${
              budgetKey === 'por' ? 'bg-[#E9F7F3] border-[#00695C]' : 'bg-white border-[#DCE9E6] hover:border-[#00695C]'
            }`}
          >
            <div className="font-bold text-sm text-[#142D2A]">Price on Request</div>
            <div className="text-xs text-[#00695C] font-semibold mt-1">Direct Quote</div>
          </button>
        </div>
      </section>

      {/* 7. Featured Facilities (only shown when configured) */}
      {featuredFacilities.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A] mb-6">Featured Senior Care Facilities</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredFacilities.map((fac) => (
              <Link
                key={fac.publicBusinessId}
                href={fac.profileUrl}
                className="p-5 rounded-2xl bg-white border border-[#DCE9E6] hover:border-[#00695C] transition"
              >
                <div className="font-bold text-[#142D2A]">{fac.businessName}</div>
                <div className="text-xs text-[#526663] mt-1">{[fac.area, fac.cityName].filter(Boolean).join(', ')}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 8. How Doorstep Hub Works */}
      <section id="how-it-works" className="bg-[#E9F7F3]/60 border-y border-[#DCE9E6] py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A] mb-8">How Doorstep Hub Works</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: 'STEP 1', title: 'Explore Facilities', desc: 'Search by location, care requirements and budget.' },
              { step: 'STEP 2', title: 'Compare Your Options', desc: 'Review accommodation, amenities and published pricing.' },
              { step: 'STEP 3', title: 'Connect Directly', desc: 'Send an enquiry or request a facility visit.' },
              { step: 'STEP 4', title: 'Finalise Your Admission', desc: 'Discuss and confirm arrangements directly with the selected facility.' },
            ].map((s) => (
              <div key={s.step} className="bg-white rounded-2xl border border-[#DCE9E6] p-5 space-y-2">
                <div className="text-xs font-extrabold text-[#00695C]">{s.step}</div>
                <h3 className="font-bold text-base text-[#142D2A]">{s.title}</h3>
                <p className="text-sm text-[#526663]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Why Choose Doorstep Hub */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A] mb-6">Why Choose Doorstep Hub</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            'Explore multiple senior care options in one place.',
            'Compare published accommodation prices and billing units.',
            'View genuine facility photographs and room highlights.',
            'Connect directly with participating facilities.',
            'Request a scheduled facility visit before deciding.',
            'Zero booking commission — direct payment to the selected facility.',
          ].map((item) => (
            <div key={item} className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-[#DCE9E6]">
              <CheckCircle2 className="w-5 h-5 text-[#00695C] shrink-0 mt-0.5" />
              <span className="text-sm font-medium text-[#142D2A]">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Explore by City (only eligible cities when available) */}
      {eligibleCities.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
          <h2 className="text-2xl font-bold text-[#142D2A] mb-4">Explore by City</h2>
          <div className="flex flex-wrap gap-2.5">
            {eligibleCities.map((c) => (
              <button
                key={c.cityName}
                onClick={() => {
                  setCity(c.cityName);
                  runSearch({ city: c.cityName });
                }}
                className="px-4 py-2 rounded-xl bg-white border border-[#DCE9E6] hover:border-[#00695C] text-sm font-semibold text-[#142D2A]"
              >
                {c.cityName} ({c.facilityCount})
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 11. Genuine Customer Reviews (hidden if none exist) */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <h2 className="text-2xl font-bold text-[#142D2A] mb-6">Family &amp; Customer Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((r) => (
              <div key={r._id} className="p-5 rounded-2xl bg-white border border-[#DCE9E6] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-[#142D2A]">{r.reviewerName}</span>
                  <span className="text-xs font-bold text-[#00695C]">{r.rating} ★</span>
                </div>
                <p className="text-sm text-[#526663]">{r.comment}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 12. Frequently Asked Questions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#142D2A] mb-6">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {faqs.map((f, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={f.q} className="rounded-2xl bg-white border border-[#DCE9E6] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-sm sm:text-base text-[#142D2A]"
                >
                  <span>{f.q}</span>
                  <ChevronDown className={`w-4 h-4 text-[#00695C] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && <div className="px-5 pb-4 text-sm text-[#526663] leading-relaxed">{f.a}</div>}
              </div>
            );
          })}
        </div>
      </section>

      {/* 13. Download Customer App & 14. List Your Facility & Support */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#004D40] text-white p-7 sm:p-9 space-y-4">
          <h2 className="text-2xl font-bold">Find the Right Care for Your Loved Ones</h2>
          <p className="text-sm text-white/85">
            Explore facilities and connect with service providers through Doorstep Hub.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <a
              href="https://play.google.com/store/apps/details?id=com.doorstephub.customer"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-white text-[#004D40] font-bold text-sm"
            >
              Google Play (Customer App)
            </a>
            <a
              href="https://apps.apple.com/in/app/doorstep-hub-home-services/id6475340236"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white font-bold text-sm"
            >
              App Store (iOS)
            </a>
          </div>
        </div>

        <div className="rounded-3xl bg-[#E9F7F3] border border-[#DCE9E6] p-7 sm:p-9 space-y-4">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00695C]">
            <Sparkles className="w-4 h-4" /> For Old Age Homes &amp; Senior Care Providers
          </div>
          <h2 className="text-2xl font-bold text-[#142D2A]">Grow Your Elder Care Business with Doorstep Hub</h2>
          <p className="text-sm text-[#526663]">
            Showcase your facility, receive direct enquiries, and manage rooms, residents, billing, QR marketing, and business reports with zero booking commission.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/partner"
              className="px-5 py-2.5 rounded-xl bg-[#00695C] hover:bg-[#004D40] text-white font-bold text-sm"
            >
              Register Your Facility
            </Link>
            <a
              href="tel:8886688666"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#DCE9E6] text-sm font-bold text-[#142D2A]"
            >
              <Phone className="w-4 h-4 text-[#00695C]" /> Helpline: 8886688666
            </a>
          </div>
        </div>
      </section>

      {/* Location Selection Modal / Bottom Sheet */}
      {locationOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-[#142D2A]">Select Location</h3>
              <button type="button" onClick={() => setLocationOpen(false)} aria-label="Close location selector">
                <X className="w-5 h-5 text-[#526663]" />
              </button>
            </div>
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#E9F7F3] text-[#00695C] font-semibold text-sm"
            >
              <Navigation className="w-4 h-4" /> Use Current Location
            </button>
            {locError && <p className="text-xs text-[#526663] bg-[#FFFCF7] p-2.5 rounded-lg border border-[#DCE9E6]">{locError}</p>}
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => setLocationSearch(e.target.value)}
              placeholder="Search city..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE9E6] text-sm focus:outline-none focus:border-[#00695C]"
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {filteredModalCities.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setCity(c);
                    setLocationOpen(false);
                    runSearch({ city: c });
                  }}
                  className={`px-3 py-2 rounded-xl border text-sm font-medium text-left ${
                    city === c ? 'bg-[#E9F7F3] border-[#00695C] text-[#00695C]' : 'border-[#DCE9E6] hover:border-[#00695C]'
                  }`}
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
