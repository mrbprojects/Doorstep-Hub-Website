'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  CheckCircle2,
  MapPin,
  PawPrint,
  Plus,
  Search,
  ShieldCheck,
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

const PET_MODES = ['All Services', 'Grooming & Bath', 'Boarding & Kennels', 'Daycare', 'Walking & Training'];
const PET_PROFILES_KEY = 'dhub_customer_pet_profiles_v1';

export default function PetCarePage({ initialSlug = '', initialCity = '' }) {
  const { saved, toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/pet-care');
  const [searchQuery, setSearchQuery] = useState('');
  const [modeTab, setModeTab] = useState('All Services');
  const [loading, setLoading] = useState(true);
  const [centres, setCentres] = useState([]);
  const [pets, setPets] = useState([
    { id: 'pet-1', name: 'Bruno', species: 'Dog', breed: 'Golden Retriever', age: '3 yrs', size: 'Large (25–40 kg)', vaccinated: 'Up to date' },
  ]);
  const [selectedPetId, setSelectedPetId] = useState('pet-1');
  const [addingPet, setAddingPet] = useState(false);
  const [newPet, setNewPet] = useState({ name: '', species: 'Dog', breed: '', age: '', size: 'Medium (10–25 kg)', vaccinated: 'Up to date' });

  const [selectedCentre, setSelectedCentre] = useState(null);
  const [bookingType, setBookingType] = useState('Grooming');
  const [serviceName, setServiceName] = useState('Full Coat Grooming & Bath');
  const [checkInDate, setCheckInDate] = useState('2026-12-21');
  const [checkOutDate, setCheckOutDate] = useState('2026-12-23');
  const [ownerName, setOwnerName] = useState('');
  const [phone, setPhone] = useState('');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [formErr, setFormErr] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PET_PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPets(parsed);
          setSelectedPetId(parsed[0].id);
        }
      }
    } catch {}
  }, []);

  const savePetProfile = (e) => {
    e.preventDefault();
    if (!newPet.name.trim()) return;
    const created = { ...newPet, id: `pet-${Date.now()}` };
    const next = [...pets, created];
    setPets(next);
    setSelectedPetId(created.id);
    try {
      localStorage.setItem(PET_PROFILES_KEY, JSON.stringify(next));
    } catch {}
    setNewPet({ name: '', species: 'Dog', breed: '', age: '', size: 'Medium (10–25 kg)', vaccinated: 'Up to date' });
    setAddingPet(false);
  };

  const loadCentres = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (city.trim()) qs.set('city', city.trim());
      const res = await fetch(`${PRO_API_BASE}/public/pet-care/search?${qs.toString()}`);
      const json = await res.json();
      setCentres(json?.data?.providers || []);
    } catch {
      setCentres([]);
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    loadCentres();
  }, [loadCentres]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return centres;
    const q = searchQuery.toLowerCase();
    return centres.filter((c) => `${c.business_name} ${c.area} ${c.cityName}`.toLowerCase().includes(q));
  }, [centres, searchQuery]);

  const activePet = pets.find((p) => p.id === selectedPetId) || pets[0];

  const submitBooking = async (e) => {
    e.preventDefault();
    setFormErr('');
    if (!ownerName.trim() || !phone.trim() || !activePet) {
      setFormErr('Owner name, mobile number, and pet profile are required.');
      return;
    }
    setSubmitting(true);
    try {
      const token = getCustomerToken();
      const res = await fetch(`${PRO_API_BASE}/public/professional/pet_care/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          providerId: selectedCentre?._id,
          customerName: ownerName.trim(),
          phone: phone.trim(),
          details: {
            bookingType,
            serviceType: serviceName,
            petName: activePet.name,
            species: activePet.species,
            breed: activePet.breed,
            size: activePet.size,
            vaccinated: activePet.vaccinated,
            checkInDate,
            checkOutDate: bookingType === 'Boarding' ? checkOutDate : undefined,
            instructions,
            isolatedPetCare: true,
            city,
          },
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setBookingRef(json.data?.referenceNumber || 'PET-CONFIRMED');
      } else {
        setFormErr(json?.message || 'Booking failed');
      }
    } catch {
      setFormErr('Network error while booking Pet Care');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF7ED] text-gray-900">
      <ProMarketplaceNav
        verticalLabel="Pet Care & Salons"
        accentClass="text-[#C2410C]"
        bgTint="bg-white"
        accountHref="/account/pet-care"
        savedCount={saved.length}
        onOpenAssist={() => setAssistOpen(true)}
        onOpenList={() => setListOpen(true)}
      />

      {/* Friendly Blue & Warm Orange Hero */}
      <section className="bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#EA580C] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
            <PawPrint className="w-3.5 h-3.5" /> Strictly Isolated Pet Care Marketplace • Grooming, Boarding &amp; Daycare
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight !text-white">
            Trusted Pet Grooming, Boarding &amp; Care in {city || 'Your City'}
          </h1>
          <p className="text-orange-50 mt-2 max-w-2xl text-sm sm:text-base">
            Create pet profiles with breed, size &amp; vaccination notes, compare verified centres, and book with ₹0 platform fee.
          </p>

          <div className="mt-6 bg-white rounded-2xl p-3 shadow-lg text-gray-900 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
              <MapPin className="w-4 h-4 text-[#C2410C] shrink-0" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 md:col-span-2">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search dog grooming, cat spa, AC kennel boarding..." className="w-full text-sm outline-none" />
            </div>
            <button type="button" onClick={loadCentres} className="bg-[#C2410C] hover:bg-[#9A3412] text-white font-bold text-sm rounded-xl py-2.5 px-4 transition">
              Search Pet Centres
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {PET_MODES.map((m) => (
              <button key={m} type="button" onClick={() => setModeTab(m)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${modeTab === m ? 'bg-white text-[#C2410C]' : 'bg-white/15 text-white'}`}>
                {m}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* My Pets Profile Manager */}
        <aside className="bg-white rounded-2xl border border-orange-200 p-5 h-fit space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
              <PawPrint className="w-4 h-4 text-[#C2410C]" /> My Pet Profiles
            </h2>
            <button type="button" onClick={() => setAddingPet((v) => !v)} className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Pet
            </button>
          </div>

          <div className="space-y-2">
            {pets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPetId(p.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  selectedPetId === p.id ? 'bg-orange-50 border-[#C2410C]' : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <p className="font-bold text-sm text-gray-900">{p.name} ({p.species})</p>
                <p className="text-xs text-gray-600">{p.breed || 'Mixed'} • {p.size}</p>
                <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">Vaccination: {p.vaccinated}</p>
              </button>
            ))}
          </div>

          {addingPet && (
            <form onSubmit={savePetProfile} className="space-y-2 pt-2 border-t border-orange-100">
              <input value={newPet.name} onChange={(e) => setNewPet({ ...newPet, name: e.target.value })} placeholder="Pet Name *" className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs" required />
              <select value={newPet.species} onChange={(e) => setNewPet({ ...newPet, species: e.target.value })} className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white">
                <option>Dog</option>
                <option>Cat</option>
                <option>Other</option>
              </select>
              <input value={newPet.breed} onChange={(e) => setNewPet({ ...newPet, breed: e.target.value })} placeholder="Breed" className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs" />
              <select value={newPet.size} onChange={(e) => setNewPet({ ...newPet, size: e.target.value })} className="w-full border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs bg-white">
                <option>Small (&lt;10 kg)</option>
                <option>Medium (10–25 kg)</option>
                <option>Large (25–40 kg)</option>
              </select>
              <button type="submit" className="w-full py-2 rounded-lg bg-[#C2410C] text-white text-xs font-bold">Save Pet Profile</button>
            </form>
          )}
        </aside>

        {/* Pet Centres */}
        <section className="lg:col-span-3 space-y-4">
          <VerticalCatalogBrowser
            serviceId="69524f4a57bb211ca094e5e6"
            segmentKey="pet_care"
            initialSlug={initialSlug}
            accentClass="bg-[#C2410C] text-white border-[#C2410C]"
            onSelectFilter={({ category, subcategory }) => {
              if (subcategory?.name) setSearchQuery(subcategory.name);
              else if (category?.name) setSearchQuery(category.name);
              else setSearchQuery('');
            }}
          />
          <p className="text-sm font-bold text-gray-700">
            {loading ? 'Searching Pet Care centres...' : `${filtered.length} Verified Pet Care ${filtered.length === 1 ? 'Centre' : 'Centres'} in ${city}`}
          </p>

          {loading ? (
            <div className="h-48 rounded-2xl bg-white animate-pulse border border-orange-200" />
          ) : filtered.length === 0 ? (
            <HonestEmptyState
              city={city}
              verticalLabel="Pet Care & Salons"
              segmentKey="pet_care"
              onChangeCity={() => setCity(city === 'Hyderabad' ? 'Bengaluru' : 'Hyderabad')}
              onExploreOtherCategories={() => { setModeTab('All Services'); setSearchQuery(''); }}
              onRequestAssistance={() => setAssistOpen(true)}
              onListBusiness={() => setListOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((c) => {
                const savedFlag = isSaved(c._id);
                const slug = c.publicBusinessProfile?.publicSlug;
                return (
                  <div key={c._id} className="bg-white rounded-2xl border border-orange-200 p-5 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-gray-900">{c.business_name}</h3>
                        <p className="text-xs text-gray-600 mt-0.5">{c.area ? `${c.area}, ` : ''}{c.cityName}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-orange-100 text-[#C2410C]">
                        <ShieldCheck className="w-3.5 h-3.5 inline mr-0.5" /> Isolated Pet Care
                      </span>
                    </div>
                    <p className="text-xs text-gray-600">Full Coat Grooming • Medicated Tick &amp; Flea Spa • AC Kennel Boarding • Supervised Play</p>
                    <div className="pt-2 border-t border-orange-100 flex flex-wrap items-center justify-between gap-2">
                      <button type="button" onClick={() => toggleSave({ _id: c._id, name: c.business_name, vertical: 'pet_care', city: c.cityName, slug })} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${savedFlag ? 'bg-orange-50 border-[#C2410C] text-[#C2410C]' : 'border-gray-200 text-gray-700'}`}>
                        <Bookmark className="w-3.5 h-3.5 inline mr-1" /> {savedFlag ? 'Saved' : 'Save'}
                      </button>
                      <button type="button" onClick={() => { setSelectedCentre(c); setBookingRef(''); setFormErr(''); }} className="px-4 py-2 rounded-xl bg-[#C2410C] text-white text-xs font-bold hover:bg-[#9A3412]">
                        Book for {activePet?.name || 'Pet'} (₹0 Fee)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {selectedCentre && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Book at {selectedCentre.business_name}</h3>
                <p className="text-xs text-[#C2410C] font-semibold">Pet: {activePet?.name} ({activePet?.breed || activePet?.species}) • ₹0 Platform Fee</p>
              </div>
              <button type="button" onClick={() => setSelectedCentre(null)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            {bookingRef ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-emerald-900">Pet Care Booking Confirmed</p>
                <p className="text-sm text-emerald-800">Reference: <span className="font-mono font-bold">{bookingRef}</span></p>
                <div className="flex justify-center gap-2 pt-2">
                  <Link href="/account/pet-care" className="px-4 py-2 rounded-lg bg-[#C2410C] text-white text-xs font-bold">My Pet Care</Link>
                  <button type="button" onClick={() => setSelectedCentre(null)} className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold">Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitBooking} className="space-y-3">
                {formErr && <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">{formErr}</div>}
                <div className="flex gap-2">
                  {['Grooming', 'Boarding'].map((m) => (
                    <button key={m} type="button" onClick={() => setBookingType(m)} className={`flex-1 py-2 rounded-xl text-xs font-bold border ${bookingType === m ? 'bg-[#C2410C] text-white border-[#C2410C]' : 'border-gray-200 text-gray-700'}`}>{m}</button>
                  ))}
                </div>
                <input value={serviceName} onChange={(e) => setServiceName(e.target.value)} placeholder="Service / Package" className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" value={checkInDate} onChange={(e) => setCheckInDate(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" />
                  {bookingType === 'Boarding' && (
                    <input type="date" value={checkOutDate} onChange={(e) => setCheckOutDate(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" />
                  )}
                </div>
                <input value={ownerName} onChange={(e) => setOwnerName(e.target.value)} placeholder="Pet Owner Name *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" required />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" required />
                <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Feeding / temperament / pickup instructions..." rows={2} className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" />
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#C2410C] text-white font-bold text-sm hover:bg-[#9A3412]">
                  {submitting ? 'Submitting...' : 'Confirm Pet Care Booking (₹0 Fee)'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <RequestAssistanceModal open={assistOpen} onClose={() => setAssistOpen(false)} verticalKey="pet_care" verticalLabel="Pet Care & Salons" defaultCity={city} />
      <ListYourBusinessModal open={listOpen} onClose={() => setListOpen(false)} verticalLabel="Pet Care" businessCategory="Pet Care & Salons" ctaTitle="List Your Pet Care Business" />
    </div>
  );
}
