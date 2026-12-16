'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BedDouble,
  Bookmark,
  Building2,
  CheckCircle2,
  MapPin,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Wifi,
  X,
} from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import {
  HonestEmptyState,
  useVerticalCity,
  VerticalCatalogBrowser,
} from '@/components/professional/VerticalCatalogBrowser';
import {
  getCustomerToken,
  ListYourBusinessModal,
  ProMarketplaceNav,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const PG_SEGMENTS = [
  { key: 'all', label: 'All Stays' },
  { key: 'Men', label: "Men's PG" },
  { key: 'Women', label: "Women's PG" },
  { key: 'Co-ed', label: 'Co-living' },
  { key: 'Student', label: 'Student Accommodation' },
  { key: 'Working', label: 'Working Professionals' },
];

const SHARING_FILTERS = ['All', 'Single Sharing', '2 Sharing', '3 Sharing', 'Dormitory'];

export default function PGHostelsPage({ initialSlug = '', initialCity = '' }) {
  const { saved, toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/pghostels');
  const [searchQuery, setSearchQuery] = useState('');
  const [segmentTab, setSegmentTab] = useState('all');
  const [sharingType, setSharingType] = useState('All');
  const [maxBudget, setMaxBudget] = useState('');
  const [acOnly, setAcOnly] = useState(false);
  const [foodOnly, setFoodOnly] = useState(false);
  const [sortBy, setSortBy] = useState('price_asc');
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState([]);
  const [compareIds, setCompareIds] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  // Booking / Visit form
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [moveInDate, setMoveInDate] = useState('2027-01-05');
  const [requestType, setRequestType] = useState('Schedule Visit');
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [formErr, setFormErr] = useState('');

  const loadProperties = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (city.trim()) qs.set('city', city.trim());
      if (sharingType !== 'All') qs.set('sharingType', sharingType);
      if (maxBudget) qs.set('maxBudget', maxBudget);
      const res = await fetch(`${PRO_API_BASE}/public/pg-hostels/search?${qs.toString()}`);
      const json = await res.json();
      setProperties(json?.data?.properties || []);
    } catch {
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, [city, sharingType, maxBudget]);

  useEffect(() => {
    loadProperties();
  }, [loadProperties]);

  const filtered = useMemo(() => {
    let list = [...properties];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) =>
        `${p.business_name} ${p.area} ${p.cityName}`.toLowerCase().includes(q)
      );
    }
    if (segmentTab !== 'all') {
      list = list.filter((p) =>
        String(p.pgProfile?.genderEligibility || 'Co-ed').toLowerCase().includes(segmentTab.toLowerCase()) ||
        segmentTab === 'Student' ||
        segmentTab === 'Working'
      );
    }
    if (acOnly) {
      list = list.filter((p) => (p.pgProfile?.rooms || []).some((r) => /ac/i.test(String(r.title || ''))));
    }
    if (foodOnly) {
      list = list.filter((p) => p.pgProfile?.foodIncluded !== false);
    }
    if (sortBy === 'price_asc') {
      list.sort((a, b) => (a.pgProfile?.rooms?.[0]?.offerRent || 99999) - (b.pgProfile?.rooms?.[0]?.offerRent || 99999));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => (b.pgProfile?.rooms?.[0]?.offerRent || 0) - (a.pgProfile?.rooms?.[0]?.offerRent || 0));
    }
    return list;
  }, [properties, searchQuery, segmentTab, acOnly, foodOnly, sortBy]);

  const toggleCompare = (id) => {
    setCompareIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev));
  };

  const openModal = (prop, room = null) => {
    setSelectedProperty(prop);
    setSelectedRoom(room || prop?.pgProfile?.rooms?.[0] || null);
    setBookingRef('');
    setFormErr('');
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setFormErr('');
    if (!customerName.trim() || !phone.trim()) {
      setFormErr('Please enter your name and mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      const token = getCustomerToken();
      const res = await fetch(`${PRO_API_BASE}/public/professional/pg_hostels/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          providerId: selectedProperty?._id,
          customerName: customerName.trim(),
          phone: phone.trim(),
          details: {
            requestType,
            moveInDate,
            roomTitle: selectedRoom?.title || 'Standard Bed',
            sharingType: selectedRoom?.sharingType || sharingType,
            monthlyRent: selectedRoom?.offerRent || 0,
            deposit: selectedRoom?.deposit || 0,
            city,
          },
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setBookingRef(json.data?.referenceNumber || 'PG-CONFIRMED');
      } else {
        setFormErr(json?.message || 'Unable to submit request');
      }
    } catch {
      setFormErr('Network error while submitting request');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F6FF] text-gray-900">
      <ProMarketplaceNav
        verticalLabel="PG & Hostels"
        accentClass="text-[#1E40AF]"
        bgTint="bg-white"
        accountHref="/account/pg-hostels"
        savedCount={saved.length}
        onOpenAssist={() => setAssistOpen(true)}
        onOpenList={() => setListOpen(true)}
      />

      {/* Corporate Blue Hero */}
      <section className="bg-gradient-to-br from-[#1E3A8A] via-[#1E40AF] to-[#2563EB] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5" /> Verified PG & Co-Living Property Marketplace • Direct Owner Rent
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight !text-white">
            Find Verified PGs, Hostels &amp; Co-Living in {city || 'Your City'}
          </h1>
          <p className="text-blue-100 mt-2 max-w-2xl text-sm sm:text-base">
            Compare single, twin &amp; triple sharing rooms with transparent rent, security deposit, food &amp; electricity terms. ₹0 brokerage or platform fee.
          </p>

          <div className="mt-6 bg-white rounded-2xl p-3 shadow-lg text-gray-900 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
              <MapPin className="w-4 h-4 text-[#1E40AF] shrink-0" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City (e.g. Hyderabad)" className="w-full text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 md:col-span-2">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search property name, locality (Madhapur, Gachibowli)..." className="w-full text-sm outline-none" />
            </div>
            <button type="button" onClick={loadProperties} className="bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-sm rounded-xl py-2.5 px-4 transition">
              Search Properties
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {PG_SEGMENTS.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setSegmentTab(s.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
                  segmentTab === s.key ? 'bg-white text-[#1E40AF]' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters */}
        <aside className="bg-white rounded-2xl border border-blue-100 p-5 h-fit space-y-5 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 flex items-center gap-2 text-sm">
              <SlidersHorizontal className="w-4 h-4 text-[#1E40AF]" /> Accommodation Filters
            </h2>
            <button type="button" onClick={() => { setSharingType('All'); setMaxBudget(''); setAcOnly(false); setFoodOnly(false); }} className="text-xs text-[#1E40AF] font-semibold">Reset</button>
          </div>

          <div>
            <p className="text-xs font-bold text-gray-500 uppercase mb-2">Sharing Type</p>
            <div className="flex flex-wrap gap-1.5">
              {SHARING_FILTERS.map((sh) => (
                <button
                  key={sh}
                  type="button"
                  onClick={() => setSharingType(sh)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${
                    sharingType === sh ? 'bg-[#1E40AF] text-white border-[#1E40AF]' : 'bg-white text-gray-700 border-gray-200'
                  }`}
                >
                  {sh}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Max Monthly Budget (₹)</label>
            <input type="number" value={maxBudget} onChange={(e) => setMaxBudget(e.target.value)} placeholder="e.g. 12000" className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" />
          </div>

          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={acOnly} onChange={(e) => setAcOnly(e.target.checked)} />
              <span>AC Rooms Available</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={foodOnly} onChange={(e) => setFoodOnly(e.target.checked)} />
              <span>Meals / Food Included</span>
            </label>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-500 uppercase block mb-1.5">Sort Results</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white">
              <option value="price_asc">Rent: Low to High</option>
              <option value="price_desc">Rent: High to Low</option>
            </select>
          </div>
        </aside>

        {/* Listings */}
        <section className="lg:col-span-3 space-y-4">
          <VerticalCatalogBrowser
            serviceId="69524fb157bb211ca094e5ee"
            segmentKey="pg_hostels"
            initialSlug={initialSlug}
            accentClass="bg-[#1E40AF] text-white border-[#1E40AF]"
            onSelectFilter={({ category, subcategory }) => {
              if (subcategory?.name) setSearchQuery(subcategory.name);
              else if (category?.name) setSearchQuery(category.name);
              else setSearchQuery('');
            }}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-gray-700">
              {loading ? 'Searching verified PG properties...' : `${filtered.length} Verified PG & Hostel ${filtered.length === 1 ? 'Property' : 'Properties'} in ${city}`}
            </p>
            {compareIds.length > 0 && (
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100 text-[#1E40AF]">
                Comparing {compareIds.length} properties
              </span>
            )}
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((n) => <div key={n} className="h-56 rounded-2xl bg-white animate-pulse border border-blue-100" />)}
            </div>
          ) : filtered.length === 0 ? (
            <HonestEmptyState
              city={city}
              verticalLabel="PG & Hostels"
              segmentKey="pg_hostels"
              onChangeCity={() => setCity(city === 'Hyderabad' ? 'Bengaluru' : 'Hyderabad')}
              onExploreOtherCategories={() => { setSegmentTab('all'); setSharingType('All'); setSearchQuery(''); }}
              onRequestAssistance={() => setAssistOpen(true)}
              onListBusiness={() => setListOpen(true)}
            />
          ) : (
            <div className="space-y-4">
              {filtered.map((prop) => {
                const rooms = prop.pgProfile?.rooms || [];
                const startingRent = rooms.length > 0 ? Math.min(...rooms.map((r) => Number(r.offerRent || r.actualRent || 0))) : 0;
                const savedFlag = isSaved(prop._id);
                const slug = prop.publicBusinessProfile?.publicSlug;
                return (
                  <div key={prop._id} className="bg-white rounded-2xl border border-blue-100 p-5 shadow-xs hover:shadow-md transition">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-extrabold text-gray-900">{prop.business_name}</h3>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#1E40AF]">
                            <ShieldCheck className="w-3.5 h-3.5" /> KYC Verified
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">₹0 Platform Fee</span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1 flex items-center gap-1.5">
                          <MapPin className="w-4 h-4 text-[#1E40AF]" /> {prop.area ? `${prop.area}, ` : ''}{prop.cityName} • {prop.pgProfile?.genderEligibility || 'Co-living'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-500">Starting Monthly Rent</p>
                        <p className="text-xl font-extrabold text-[#1E40AF]">₹{startingRent.toLocaleString('en-IN')}<span className="text-xs font-normal text-gray-500">/mo</span></p>
                      </div>
                    </div>

                    {/* Room & Deposit Breakdown */}
                    {rooms.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {rooms.map((rm, idx) => (
                          <div key={rm._id || idx} className="border border-blue-100 bg-blue-50/40 rounded-xl p-3 flex flex-col justify-between">
                            <div>
                              <p className="font-bold text-xs text-gray-900">{rm.title}</p>
                              <p className="text-[11px] text-gray-500">{rm.sharingType} • {rm.availableBeds ?? 2} beds left</p>
                            </div>
                            <div className="mt-2 flex items-baseline justify-between">
                              <span className="font-extrabold text-sm text-[#1E40AF]">₹{Number(rm.offerRent || rm.actualRent || 0).toLocaleString('en-IN')}</span>
                              <span className="text-[11px] text-gray-500">Deposit ₹{Number(rm.deposit || 0).toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <span className="inline-flex items-center gap-1"><Wifi className="w-3.5 h-3.5 text-[#1E40AF]" /> Wi-Fi</span>
                        <span>•</span>
                        <span>Direct Owner Payment</span>
                        <span>•</span>
                        <span>Housekeeping &amp; Power Backup</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => toggleSave({ _id: prop._id, name: prop.business_name, vertical: 'pg_hostels', city: prop.cityName, slug })} className={`px-3 py-2 rounded-xl text-xs font-bold border ${savedFlag ? 'bg-blue-50 border-[#1E40AF] text-[#1E40AF]' : 'border-gray-200 text-gray-700'}`}>
                          <Bookmark className="w-3.5 h-3.5 inline mr-1" /> {savedFlag ? 'Saved' : 'Save'}
                        </button>
                        <button type="button" onClick={() => toggleCompare(prop._id)} className={`px-3 py-2 rounded-xl text-xs font-bold border ${compareIds.includes(prop._id) ? 'bg-blue-50 border-[#1E40AF] text-[#1E40AF]' : 'border-gray-200 text-gray-700'}`}>
                          <Scale className="w-3.5 h-3.5 inline mr-1" /> Compare
                        </button>
                        {slug && (
                          <Link href={`/b/${slug}`} className="px-3 py-2 rounded-xl text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50">
                            View Profile
                          </Link>
                        )}
                        <button type="button" onClick={() => openModal(prop)} className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1E40AF] text-white hover:bg-[#1E3A8A]">
                          Schedule Visit / Request Bed
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Visit / Accommodation Request Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{selectedProperty.business_name}</h3>
                <p className="text-xs text-[#1E40AF] font-semibold">0% Brokerage • ₹0 Customer Platform Fee</p>
              </div>
              <button type="button" onClick={() => setSelectedProperty(null)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            {bookingRef ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-emerald-900">PG Request Confirmed</p>
                <p className="text-sm text-emerald-800">Reference: <span className="font-mono font-bold">{bookingRef}</span></p>
                <div className="flex justify-center gap-2 pt-2">
                  <Link href="/account/pg-hostels" className="px-4 py-2 rounded-lg bg-[#1E40AF] text-white text-xs font-bold">Open My PG &amp; Hostel</Link>
                  <button type="button" onClick={() => setSelectedProperty(null)} className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold">Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitRequest} className="space-y-3">
                {formErr && <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">{formErr}</div>}
                <div className="flex gap-2">
                  {['Schedule Visit', 'Book Bed / Admission'].map((m) => (
                    <button key={m} type="button" onClick={() => setRequestType(m)} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${requestType === m ? 'bg-[#1E40AF] text-white border-[#1E40AF]' : 'border-gray-200 text-gray-700'}`}>{m}</button>
                  ))}
                </div>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your Full Name *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" required />
                <input type="date" value={moveInDate} onChange={(e) => setMoveInDate(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm" />
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#1E40AF] text-white font-bold text-sm hover:bg-[#1E3A8A]">
                  {submitting ? 'Submitting...' : 'Submit Request (₹0 Platform Fee)'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <RequestAssistanceModal open={assistOpen} onClose={() => setAssistOpen(false)} verticalKey="pg_hostels" verticalLabel="PG & Hostels" defaultCity={city} />
      <ListYourBusinessModal open={listOpen} onClose={() => setListOpen(false)} verticalLabel="PG & Hostels" businessCategory="PG & Hostels" ctaTitle="List Your PG or Hostel" />
    </div>
  );
}
