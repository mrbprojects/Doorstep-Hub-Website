'use client';

import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  MapPin,
  PawPrint,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';

const API_BASE = 'https://api.doorstephub.com/v1/dhubApi';

const PET_CATEGORIES_FALLBACK = [
  { name: 'Dog Grooming', desc: 'Bath, coat trim, nail clipping & ear care', image: 'uploads/thumbnill_image/default-pet.png' },
  { name: 'Cat Grooming', desc: 'Gentle de-shedding, bath & paw hygiene', image: 'uploads/thumbnill_image/default-pet.png' },
  { name: 'Pet Boarding & Daycare', desc: 'Safe overnight kennels & supervised play', image: 'uploads/thumbnill_image/default-pet.png' },
  { name: 'Pet Hygiene & Spa', desc: 'Medicated bath, tick care & coat conditioning', image: 'uploads/thumbnill_image/default-pet.png' },
  { name: 'Pet Walking & Training', desc: 'Scheduled walks & obedience sessions', image: 'uploads/thumbnill_image/default-pet.png' },
  { name: 'Pet Sitting & Transportation', desc: 'Trusted sitters & pet-safe transport', image: 'uploads/thumbnill_image/default-pet.png' },
];

const SIZE_TIERS = [
  { size: 'Small (<10 kg)', example: 'Shih Tzu, Pomeranian, Cats', grooming: '₹799 – ₹1,299', boarding: '₹599/night' },
  { size: 'Medium (10–25 kg)', example: 'Beagle, Cocker Spaniel, Indie', grooming: '₹1,199 – ₹1,799', boarding: '₹799/night' },
  { size: 'Large (25–40 kg)', example: 'Golden Retriever, Labrador, Husky', grooming: '₹1,599 – ₹2,499', boarding: '₹999/night' },
  { size: 'Giant (40+ kg)', example: 'St. Bernard, Great Dane', grooming: '₹2,199 – ₹3,299', boarding: '₹1,299/night' },
];

export default function PetCareLandingPage() {
  const [city, setCity] = useState('Hyderabad');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookingMode, setBookingMode] = useState('grooming');
  const [categories, setCategories] = useState(PET_CATEGORIES_FALLBACK);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('Dog');
  const [breed, setBreed] = useState('');
  const [petSize, setPetSize] = useState('Medium (10–25 kg)');
  const [vaccinated, setVaccinated] = useState('Up to date');
  const [preferredDate, setPreferredDate] = useState('');
  const [notes, setNotes] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/app/professional-services-flow/public/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ serviceId: '69524f4a57bb211ca094e5e6' }),
    })
      .then((r) => r.json())
      .then((json) => {
        const list = (json?.category || []).filter((c) => /\b(pet|dog|cat)\b/i.test(String(c.name || '')));
        if (list.length > 0) setCategories(list);
      })
      .catch(() => {});
  }, []);

  const filteredCategories = categories.filter((c) =>
    !searchTerm.trim() || String(c.name || '').toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await fetch(`${API_BASE}/service-provider/unified/public/professional/pet_care/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          phone,
          details: {
            city,
            bookingMode,
            petName,
            species,
            breed,
            petSize,
            vaccinated,
            preferredDate,
            notes,
          },
        }),
      });
      const json = await res.json().catch(() => null);
      if (json?.success) {
        setStatusMsg(`Booking request received (${json.data?.referenceNumber}). ₹0 platform fee — pay the pet care centre directly.`);
        setCustomerName('');
        setPhone('');
        setPetName('');
        setBreed('');
        setNotes('');
      } else {
        setStatusMsg(json?.message || 'Unable to submit request.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-slate-900">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#037166] via-[#045C53] to-[#0B3B36] text-white py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold mb-4">
            <PawPrint className="w-4 h-4" /> Dedicated Pet Grooming, Spa &amp; Boarding • ₹0 Platform Fee
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight max-w-2xl">
            Trusted Pet Grooming, Daycare &amp; Boarding in {city}
          </h1>
          <p className="text-emerald-100 mt-3 max-w-2xl text-sm sm:text-base">
            Breed &amp; size-transparent grooming packages, vaccination-checked boarding kennels, and direct booking with verified pet care centres.
          </p>

          {/* Search & City Bar */}
          <div className="mt-6 bg-white rounded-2xl p-3 shadow-lg flex flex-col sm:flex-row gap-3 text-slate-900">
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 sm:w-52">
              <MapPin className="w-4 h-4 text-[#037166] shrink-0" />
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="bg-transparent text-sm font-semibold w-full outline-none"
              >
                {['Hyderabad', 'Bengaluru', 'Chennai', 'Pune', 'Mumbai', 'Delhi', 'Vijayawada', 'Visakhapatnam'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-200 flex-1">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search dog grooming, cat spa, boarding, walking..."
                className="bg-transparent text-sm w-full outline-none"
              />
            </div>
            <a
              href="#pet-booking-form"
              className="bg-[#037166] text-white text-sm font-bold px-5 py-2.5 rounded-xl text-center hover:bg-[#025A51]"
            >
              Book Pet Care
            </a>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-6xl mx-auto py-10 px-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Explore Pet Care Services</h2>
            <p className="text-sm text-slate-600">Select a service category tailored for dogs, cats, and small pets</p>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {filteredCategories.map((cat, idx) => (
            <a
              key={cat._id || idx}
              href="#pet-booking-form"
              onClick={() => setBookingMode(String(cat.name || '').toLowerCase().includes('board') ? 'boarding' : 'grooming')}
              className="bg-white rounded-2xl border border-slate-200 p-4 hover:border-[#037166] transition shadow-xs flex flex-col items-center text-center"
            >
              <img
                src={`https://api.doorstephub.com/${String(cat.image || 'uploads/thumbnill_image/default-pet.png').replace(/^\/+/, '')}`}
                alt={cat.name}
                className="w-16 h-16 rounded-xl object-cover mb-3 bg-emerald-50"
              />
              <span className="text-sm font-bold text-slate-900 leading-snug">{cat.name}</span>
              <span className="text-[11px] text-slate-500 mt-1 line-clamp-2">{cat.desc || cat.description || 'Verified care'}</span>
            </a>
          ))}
        </div>
      </section>

      {/* Verified Centres Discovery (Honest Empty State until published centres exist) */}
      <section className="max-w-6xl mx-auto pb-10 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Verified Pet Care Centres in {city}</h2>
              <p className="text-xs text-slate-500">Only KYC-verified and published pet grooming &amp; boarding centres are displayed</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#037166] bg-emerald-50 px-3 py-1 rounded-full">
              <ShieldCheck className="w-4 h-4" /> ₹0 Customer Platform Fee
            </span>
          </div>
          <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-6 text-center">
            <p className="text-sm font-semibold text-slate-800">No published pet care centres listed in {city} yet.</p>
            <p className="text-xs text-slate-500 mt-1">
              Submit your pet&apos;s grooming or boarding requirement below and our team will connect you directly with verified partners.
            </p>
          </div>
        </div>
      </section>

      {/* Breed & Size Pricing + Interactive Pet Profile Booking Form */}
      <section id="pet-booking-form" className="max-w-6xl mx-auto pb-14 px-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-1 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#037166]" /> Breed &amp; Size Reference Pricing
            </h2>
            <p className="text-xs text-slate-500 mb-4">Partners set final rates based on coat condition and boarding duration. Direct payment at the centre.</p>
            <div className="space-y-3">
              {SIZE_TIERS.map((tier) => (
                <div key={tier.size} className="rounded-xl border border-slate-200 p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-slate-900">{tier.size}</div>
                    <div className="text-xs text-slate-500">{tier.example}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-[#037166]">Grooming: {tier.grooming}</div>
                    <div className="text-[11px] text-slate-600">Boarding: {tier.boarding}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-2.5">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-4 h-4 text-[#037166]" /> Pet Safety &amp; Care Standards
            </h3>
            <p className="text-xs text-slate-600 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166] shrink-0" /> Separate hygienic pet-dedicated grooming stations</p>
            <p className="text-xs text-slate-600 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166] shrink-0" /> Vaccination verification before boarding check-in</p>
            <p className="text-xs text-slate-600 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#037166] shrink-0" /> Feeding, allergy &amp; care instructions logged per stay</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Request Pet Grooming or Boarding</h2>
            <div className="flex rounded-lg bg-slate-100 p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setBookingMode('grooming')}
                className={`px-3 py-1 rounded-md ${bookingMode === 'grooming' ? 'bg-[#037166] text-white' : 'text-slate-600'}`}
              >
                Grooming
              </button>
              <button
                type="button"
                onClick={() => setBookingMode('boarding')}
                className={`px-3 py-1 rounded-md ${bookingMode === 'boarding' ? 'bg-[#037166] text-white' : 'text-slate-600'}`}
              >
                Boarding
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Pet Parent Name *" className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
            <input required value={petName} onChange={(e) => setPetName(e.target.value)} placeholder="Pet Name *" className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
            <select value={species} onChange={(e) => setSpecies(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white">
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
              <option value="Other Pet">Other Pet</option>
            </select>
            <input value={breed} onChange={(e) => setBreed(e.target.value)} placeholder="Breed (e.g. Golden Retriever)" className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm" />
            <select value={petSize} onChange={(e) => setPetSize(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white">
              {SIZE_TIERS.map((t) => <option key={t.size} value={t.size}>{t.size}</option>)}
            </select>
            <select value={vaccinated} onChange={(e) => setVaccinated(e.target.value)} className="border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white">
              <option value="Up to date">Vaccination Up to Date</option>
              <option value="Due soon">Vaccination Due Soon</option>
              <option value="Not vaccinated">Not Vaccinated Yet</option>
            </select>
            <div className="relative flex items-center border border-slate-300 rounded-xl px-3 py-2.5">
              <Calendar className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
              <input type="date" value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className="text-sm w-full outline-none bg-transparent" />
            </div>
          </div>

          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Allergies, feeding schedule, grooming style or boarding duration..."
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#037166] text-white font-bold py-3 rounded-xl hover:bg-[#025A51] disabled:opacity-60"
          >
            {submitting ? 'Submitting Request...' : `Request ${bookingMode === 'boarding' ? 'Pet Boarding' : 'Pet Grooming'} (₹0 Fee)`}
          </button>

          {statusMsg && <p className="text-xs font-semibold text-[#037166] bg-emerald-50 p-3 rounded-xl">{statusMsg}</p>}
        </form>
      </section>
    </main>
  );
}
