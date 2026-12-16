'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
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

const SALON_TABS = ['All Services', 'Hair', 'Beauty & Facial', 'Bridal & Groom', 'Grooming Packages'];

export default function SpaSalonPage({ initialSlug = '', initialCity = '' }) {
  const { saved, toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/spa-salon');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('All Services');
  const [loading, setLoading] = useState(true);
  const [salons, setSalons] = useState([]);
  const [selectedSalon, setSelectedSalon] = useState(null);
  const [selectedServices, setSelectedServices] = useState([]);
  const [stylist, setStylist] = useState('Any Available Stylist');
  const [slotDate, setSlotDate] = useState('2026-12-20');
  const [slotTime, setSlotTime] = useState('11:00 AM');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [formErr, setFormErr] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const loadSalons = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (city.trim()) qs.set('city', city.trim());
      const res = await fetch(`${PRO_API_BASE}/public/unisex-salons/search?${qs.toString()}`);
      const json = await res.json();
      setSalons(json?.data?.salons || []);
    } catch {
      setSalons([]);
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    loadSalons();
  }, [loadSalons]);

  const filtered = useMemo(() => {
    let list = [...salons];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((s) =>
        `${s.business_name} ${s.area} ${s.cityName} ${(s.salonProfile?.services || []).map((x) => x.name).join(' ')}`.toLowerCase().includes(q)
      );
    }
    return list;
  }, [salons, searchQuery]);

  const openBooking = (salon, initialService = null) => {
    setSelectedSalon(salon);
    const svcs = salon?.salonProfile?.services || [];
    setSelectedServices(initialService ? [initialService] : svcs.length > 0 ? [svcs[0]] : []);
    setBookingRef('');
    setFormErr('');
  };

  const toggleService = (svc) => {
    setSelectedServices((prev) =>
      prev.some((x) => x.name === svc.name) ? prev.filter((x) => x.name !== svc.name) : [...prev, svc]
    );
  };

  const totalEstimate = selectedServices.reduce((acc, s) => acc + Number(s.price || 0), 0);
  const totalMins = selectedServices.reduce((acc, s) => acc + Number(s.durationMins || 45), 0);

  const submitBooking = async (e) => {
    e.preventDefault();
    setFormErr('');
    if (!customerName.trim() || !phone.trim() || selectedServices.length === 0) {
      setFormErr('Select at least one service and enter your name & mobile number.');
      return;
    }
    setSubmitting(true);
    try {
      const token = getCustomerToken();
      const res = await fetch(`${PRO_API_BASE}/public/professional/unisex_salons/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          providerId: selectedSalon?._id,
          customerName: customerName.trim(),
          phone: phone.trim(),
          details: {
            serviceName: selectedServices.map((s) => s.name).join(', '),
            services: selectedServices,
            totalEstimate,
            durationMins: totalMins,
            stylist,
            preferredSlot: `${slotDate} ${slotTime}`,
            city,
          },
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setBookingRef(json.data?.referenceNumber || 'SAL-CONFIRMED');
      } else {
        setFormErr(json?.message || 'Booking failed');
      }
    } catch {
      setFormErr('Network error while booking salon slot');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF2F8] text-gray-900">
      <ProMarketplaceNav
        verticalLabel="Unisex Salons"
        accentClass="text-[#831843]"
        bgTint="bg-white"
        accountHref="/account/salons"
        savedCount={saved.length}
        onOpenAssist={() => setAssistOpen(true)}
        onOpenList={() => setListOpen(true)}
      />

      {/* Burgundy Lifestyle Hero */}
      <section className="bg-gradient-to-br from-[#500724] via-[#831843] to-[#9D174D] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
            <Scissors className="w-3.5 h-3.5" /> Unisex Salons &amp; Beauty Studios • Pay Directly at Salon
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight !text-white">
            Book Verified Salons, Stylists &amp; Grooming in {city || 'Your City'}
          </h1>
          <p className="text-pink-100 mt-2 max-w-2xl text-sm sm:text-base">
            Multi-service cart, transparent duration &amp; pricing, preferred stylist selection, and ₹0 platform fee.
          </p>

          <div className="mt-6 bg-white rounded-2xl p-3 shadow-lg text-gray-900 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
              <MapPin className="w-4 h-4 text-[#831843] shrink-0" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 md:col-span-2">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search haircut, keratin spa, bridal facial, salon..." className="w-full text-sm outline-none" />
            </div>
            <button type="button" onClick={loadSalons} className="bg-[#831843] hover:bg-[#500724] text-white font-bold text-sm rounded-xl py-2.5 px-4 transition">
              Find Salons
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {SALON_TABS.map((t) => (
              <button key={t} type="button" onClick={() => setActiveTab(t)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${activeTab === t ? 'bg-white text-[#831843]' : 'bg-white/15 text-white'}`}>
                {t}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <VerticalCatalogBrowser
          serviceId="69524f4a57bb211ca094e5e6"
          segmentKey="unisex_salons"
          initialSlug={initialSlug}
          accentClass="bg-[#831843] text-white border-[#831843]"
          onSelectFilter={({ category, subcategory }) => {
            if (subcategory?.name) setSearchQuery(subcategory.name);
            else if (category?.name) setSearchQuery(category.name);
            else setSearchQuery('');
          }}
        />
        <div className="flex items-center justify-between">
          <p className="text-sm font-bold text-gray-700">
            {loading ? 'Loading verified salons...' : `${filtered.length} Verified Unisex ${filtered.length === 1 ? 'Salon' : 'Salons'} in ${city}`}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map((n) => <div key={n} className="h-52 rounded-2xl bg-white animate-pulse border border-pink-100" />)}
          </div>
        ) : filtered.length === 0 ? (
          <HonestEmptyState
            city={city}
            verticalLabel="Unisex Salons"
            segmentKey="unisex_salons"
            onChangeCity={() => setCity(city === 'Hyderabad' ? 'Bengaluru' : 'Hyderabad')}
            onExploreOtherCategories={() => { setActiveTab('All Services'); setSearchQuery(''); }}
            onRequestAssistance={() => setAssistOpen(true)}
            onListBusiness={() => setListOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((salon) => {
              const svcs = salon.salonProfile?.services || [];
              const savedFlag = isSaved(salon._id);
              const slug = salon.publicBusinessProfile?.publicSlug;
              return (
                <div key={salon._id} className="bg-white rounded-2xl border border-pink-100 p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-extrabold text-gray-900">{salon.business_name}</h3>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-50 text-[#831843]">
                            <ShieldCheck className="w-3.5 h-3.5 inline mr-0.5" /> Verified
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">{salon.area ? `${salon.area}, ` : ''}{salon.cityName} • ₹0 Platform Fee</p>
                      </div>
                      <button type="button" onClick={() => toggleSave({ _id: salon._id, name: salon.business_name, vertical: 'unisex_salons', city: salon.cityName, slug })} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${savedFlag ? 'bg-pink-50 border-[#831843] text-[#831843]' : 'border-gray-200 text-gray-700'}`}>
                        <Bookmark className="w-3.5 h-3.5 inline mr-1" /> {savedFlag ? 'Saved' : 'Save'}
                      </button>
                    </div>

                    <div className="mt-4 divide-y divide-pink-50">
                      {svcs.map((svc, idx) => (
                        <div key={idx} className="py-2.5 flex items-center justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{svc.name}</p>
                            <p className="text-xs text-gray-500"><Clock className="w-3 h-3 inline mr-1" />{svc.durationMins || 45} mins</p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-extrabold text-sm text-[#831843]">₹{Number(svc.price || 0).toLocaleString('en-IN')}</span>
                            <button type="button" onClick={() => openBooking(salon, svc)} className="px-3 py-1 rounded-lg bg-pink-50 text-[#831843] text-xs font-bold hover:bg-pink-100">
                              Select
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-pink-100 flex items-center justify-between gap-2">
                    {slug ? (
                      <Link href={`/b/${slug}`} className="text-xs font-bold text-[#831843] hover:underline">View Salon Profile</Link>
                    ) : <span />}
                    <button type="button" onClick={() => openBooking(salon)} className="px-4 py-2 rounded-xl bg-[#831843] text-white text-xs font-bold hover:bg-[#500724]">
                      Book Appointment (₹0 Fee)
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {selectedSalon && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Book at {selectedSalon.business_name}</h3>
                <p className="text-xs text-[#831843] font-semibold">₹0 Platform Fee • Direct Partner Billing</p>
              </div>
              <button type="button" onClick={() => setSelectedSalon(null)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            {bookingRef ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-emerald-900">Salon Appointment Requested</p>
                <p className="text-sm text-emerald-800">Reference: <span className="font-mono font-bold">{bookingRef}</span></p>
                <div className="flex justify-center gap-2 pt-2">
                  <Link href="/account/salons" className="px-4 py-2 rounded-lg bg-[#831843] text-white text-xs font-bold">My Salon Appointments</Link>
                  <button type="button" onClick={() => setSelectedSalon(null)} className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold">Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitBooking} className="space-y-3">
                {formErr && <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">{formErr}</div>}
                <div>
                  <p className="text-xs font-bold text-gray-500 uppercase mb-1.5">Select Services</p>
                  <div className="space-y-1.5">
                    {(selectedSalon.salonProfile?.services || []).map((svc, idx) => {
                      const checked = selectedServices.some((x) => x.name === svc.name);
                      return (
                        <label key={idx} className={`flex items-center justify-between p-2.5 rounded-xl border text-xs cursor-pointer ${checked ? 'bg-pink-50 border-[#831843]' : 'border-gray-200'}`}>
                          <span className="flex items-center gap-2 font-semibold">
                            <input type="checkbox" checked={checked} onChange={() => toggleService(svc)} />
                            {svc.name} ({svc.durationMins || 45}m)
                          </span>
                          <span className="font-bold text-[#831843]">₹{svc.price}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-pink-50 flex items-center justify-between text-xs font-bold text-[#831843]">
                  <span>Estimated Total ({totalMins} mins)</span>
                  <span className="text-base">₹{totalEstimate.toLocaleString('en-IN')}</span>
                </div>
                <select value={stylist} onChange={(e) => setStylist(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white">
                  <option>Any Available Stylist</option>
                  {(selectedSalon.salonProfile?.stylists || []).map((st) => <option key={st}>{st}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" value={slotDate} onChange={(e) => setSlotDate(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" />
                  <select value={slotTime} onChange={(e) => setSlotTime(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white">
                    {['10:00 AM', '11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM'].map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Your Full Name *" className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" required />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" required />
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#831843] text-white font-bold text-sm hover:bg-[#500724]">
                  {submitting ? 'Confirming...' : `Confirm Salon Slot (₹${totalEstimate})`}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <RequestAssistanceModal open={assistOpen} onClose={() => setAssistOpen(false)} verticalKey="unisex_salons" verticalLabel="Unisex Salons" defaultCity={city} />
      <ListYourBusinessModal open={listOpen} onClose={() => setListOpen(false)} verticalLabel="Unisex Salons" businessCategory="Unisex Salons" ctaTitle="List Your Salon" />
    </div>
  );
}
