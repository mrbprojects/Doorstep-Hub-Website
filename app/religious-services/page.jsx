'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  CheckCircle2,
  Flame,
  MapPin,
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

const CEREMONIES = [
  'All Ceremonies',
  'Griha Pravesh Homam',
  'Satyanarayana Swamy Vratham',
  'Ganapathi Homam',
  'Weddings & Upanayanam',
  'Festival Poojas',
];

const LANGUAGES = ['All Languages', 'Telugu / Sanskrit', 'Hindi / Sanskrit', 'Tamil / Sanskrit', 'Kannada / Sanskrit'];

export default function ReligiousServicesPage({ initialSlug = '', initialCity = '' }) {
  const { saved, toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/religious-services');
  const [searchQuery, setSearchQuery] = useState('');
  const [ceremony, setCeremony] = useState('All Ceremonies');
  const [language, setLanguage] = useState('All Languages');
  const [loading, setLoading] = useState(true);
  const [pandits, setPandits] = useState([]);

  const [selectedPandit, setSelectedPandit] = useState(null);
  const [devoteeName, setDevoteeName] = useState('');
  const [phone, setPhone] = useState('');
  const [poojaType, setPoojaType] = useState('Griha Pravesh Homam');
  const [prefLang, setPrefLang] = useState('Telugu / Sanskrit');
  const [muhuratDate, setMuhuratDate] = useState('2026-12-22');
  const [venue, setVenue] = useState('Home');
  const [samagri, setSamagri] = useState('Include Pooja Samagri');
  const [submitting, setSubmitting] = useState(false);
  const [bookingRef, setBookingRef] = useState('');
  const [formErr, setFormErr] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const loadPandits = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (city.trim()) qs.set('city', city.trim());
      if (language !== 'All Languages') qs.set('language', language);
      const res = await fetch(`${PRO_API_BASE}/public/religious-services/search?${qs.toString()}`);
      const json = await res.json();
      setPandits(json?.data?.providers || []);
    } catch {
      setPandits([]);
    } finally {
      setLoading(false);
    }
  }, [city, language]);

  useEffect(() => {
    loadPandits();
  }, [loadPandits]);

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return pandits;
    const q = searchQuery.toLowerCase();
    return pandits.filter((p) => `${p.business_name} ${p.area} ${p.cityName}`.toLowerCase().includes(q));
  }, [pandits, searchQuery]);

  const submitRequest = async (e) => {
    e.preventDefault();
    setFormErr('');
    if (!devoteeName.trim() || !phone.trim()) {
      setFormErr('Devotee name and mobile number are required.');
      return;
    }
    setSubmitting(true);
    try {
      const token = getCustomerToken();
      const res = await fetch(`${PRO_API_BASE}/public/professional/religious_services/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          providerId: selectedPandit?._id,
          customerName: devoteeName.trim(),
          phone: phone.trim(),
          details: {
            poojaType,
            language: prefLang,
            muhurat: muhuratDate,
            venue,
            samagri,
            city,
          },
        }),
      });
      const json = await res.json();
      if (json?.success) {
        setBookingRef(json.data?.referenceNumber || 'REL-CONFIRMED');
      } else {
        setFormErr(json?.message || 'Request failed');
      }
    } catch {
      setFormErr('Network error while requesting pandit');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FEFCE8] text-gray-900">
      <ProMarketplaceNav
        verticalLabel="Religious Services"
        accentClass="text-[#7C2D12]"
        bgTint="bg-white"
        accountHref="/account/religious-services"
        savedCount={saved.length}
        onOpenAssist={() => setAssistOpen(true)}
        onOpenList={() => setListOpen(true)}
      />

      {/* Traditional Maroon & Saffron Hero */}
      <section className="bg-gradient-to-br from-[#450A0A] via-[#7C2D12] to-[#B45309] text-white py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold mb-3">
            <Flame className="w-3.5 h-3.5 text-amber-300" /> Vedic Pandits, Homams &amp; Traditional Ceremonies • Direct Dakshina
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight !text-white">
            Book Verified Pandits &amp; Vedic Poojas in {city || 'Your City'}
          </h1>
          <p className="text-amber-100 mt-2 max-w-2xl text-sm sm:text-base">
            Filter by language, tradition, ceremony &amp; samagri support. Transparent dakshina &amp; ₹0 platform fee.
          </p>

          <div className="mt-6 bg-white rounded-2xl p-3 shadow-lg text-gray-900 grid grid-cols-1 md:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
              <MapPin className="w-4 h-4 text-[#7C2D12] shrink-0" />
              <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" className="w-full text-sm outline-none" />
            </div>
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2 md:col-span-2">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search Gruhapravesam, Satyanarayana Pooja, Pandit..." className="w-full text-sm outline-none" />
            </div>
            <button type="button" onClick={loadPandits} className="bg-[#7C2D12] hover:bg-[#450A0A] text-white font-bold text-sm rounded-xl py-2.5 px-4 transition">
              Find Pandits
            </button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {CEREMONIES.map((c) => (
              <button key={c} type="button" onClick={() => setCeremony(c)} className={`px-3.5 py-1.5 rounded-full text-xs font-bold ${ceremony === c ? 'bg-white text-[#7C2D12]' : 'bg-white/15 text-white'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="bg-white rounded-2xl border border-amber-200 p-5 h-fit space-y-4 shadow-xs">
          <h2 className="font-bold text-gray-900 text-sm">Language &amp; Tradition</h2>
          <div className="space-y-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLanguage(l)}
                className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold border ${
                  language === l ? 'bg-amber-50 border-[#B45309] text-[#7C2D12]' : 'border-gray-200 text-gray-700'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
        </aside>

        <section className="lg:col-span-3 space-y-4">
          <VerticalCatalogBrowser
            serviceId="695250aa57bb211ca094e5fd"
            segmentKey="religious_services"
            initialSlug={initialSlug}
            accentClass="bg-[#7C2D12] text-white border-[#7C2D12]"
            onSelectFilter={({ category, subcategory }) => {
              if (subcategory?.name) setSearchQuery(subcategory.name);
              else if (category?.name) setSearchQuery(category.name);
              else setSearchQuery('');
            }}
          />
          <p className="text-sm font-bold text-gray-700">
            {loading ? 'Loading verified Pandits...' : `${filtered.length} Verified Religious Service ${filtered.length === 1 ? 'Provider' : 'Providers'} in ${city}`}
          </p>

          {loading ? (
            <div className="h-48 rounded-2xl bg-white animate-pulse border border-amber-200" />
          ) : filtered.length === 0 ? (
            <HonestEmptyState
              city={city}
              verticalLabel="Religious Services"
              segmentKey="religious_services"
              onChangeCity={() => setCity(city === 'Hyderabad' ? 'Bengaluru' : 'Hyderabad')}
              onExploreOtherCategories={() => { setCeremony('All Ceremonies'); setLanguage('All Languages'); setSearchQuery(''); }}
              onRequestAssistance={() => setAssistOpen(true)}
              onListBusiness={() => setListOpen(true)}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((p) => {
                const langs = p.religiousProfile?.languages || [];
                const savedFlag = isSaved(p._id);
                const slug = p.publicBusinessProfile?.publicSlug;
                return (
                  <div key={p._id} className="bg-white rounded-2xl border border-amber-200 p-5 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-lg font-extrabold text-gray-900">{p.business_name}</h3>
                        <p className="text-xs text-gray-600 mt-0.5">{p.area ? `${p.area}, ` : ''}{p.cityName}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-[#7C2D12]">
                        <ShieldCheck className="w-3.5 h-3.5 inline mr-0.5" /> Vedic Certified
                      </span>
                    </div>
                    {langs.length > 0 && (
                      <p className="text-xs text-gray-700"><span className="font-bold">Languages:</span> {langs.join(' • ')}</p>
                    )}
                    <div className="pt-2 border-t border-amber-100 flex flex-wrap items-center justify-between gap-2">
                      <button type="button" onClick={() => toggleSave({ _id: p._id, name: p.business_name, vertical: 'religious_services', city: p.cityName, slug })} className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${savedFlag ? 'bg-amber-50 border-[#B45309] text-[#7C2D12]' : 'border-gray-200 text-gray-700'}`}>
                        <Bookmark className="w-3.5 h-3.5 inline mr-1" /> {savedFlag ? 'Saved' : 'Save'}
                      </button>
                      <button type="button" onClick={() => { setSelectedPandit(p); setBookingRef(''); setFormErr(''); }} className="px-4 py-2 rounded-xl bg-[#7C2D12] text-white text-xs font-bold hover:bg-[#450A0A]">
                        Request Pandit &amp; Quotation (₹0 Fee)
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {selectedPandit && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Request {selectedPandit.business_name}</h3>
                <p className="text-xs text-[#7C2D12] font-semibold">₹0 Platform Fee • Direct Dakshina / Samagri Checklist</p>
              </div>
              <button type="button" onClick={() => setSelectedPandit(null)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-5 h-5" /></button>
            </div>
            {bookingRef ? (
              <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="font-bold text-emerald-900">Ceremony Request Submitted</p>
                <p className="text-sm text-emerald-800">Reference: <span className="font-mono font-bold">{bookingRef}</span></p>
                <div className="flex justify-center gap-2 pt-2">
                  <Link href="/account/religious-services" className="px-4 py-2 rounded-lg bg-[#7C2D12] text-white text-xs font-bold">My Religious Services</Link>
                  <button type="button" onClick={() => setSelectedPandit(null)} className="px-4 py-2 rounded-lg border border-gray-300 text-xs font-bold">Close</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitRequest} className="space-y-3">
                {formErr && <div className="p-2.5 rounded-lg bg-red-50 text-red-700 text-xs font-semibold">{formErr}</div>}
                <input value={poojaType} onChange={(e) => setPoojaType(e.target.value)} placeholder="Ceremony / Pooja" className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" />
                <div className="grid grid-cols-2 gap-3">
                  <select value={prefLang} onChange={(e) => setPrefLang(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white">
                    {LANGUAGES.filter((l) => l !== 'All Languages').map((l) => <option key={l}>{l}</option>)}
                  </select>
                  <input type="date" value={muhuratDate} onChange={(e) => setMuhuratDate(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <select value={venue} onChange={(e) => setVenue(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white">
                    <option>Home</option>
                    <option>Temple / Function Hall</option>
                    <option>Office / Commercial</option>
                  </select>
                  <select value={samagri} onChange={(e) => setSamagri(e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm bg-white">
                    <option>Include Pooja Samagri</option>
                    <option>Customer Arranges Samagri</option>
                  </select>
                </div>
                <input value={devoteeName} onChange={(e) => setDevoteeName(e.target.value)} placeholder="Devotee Full Name *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" required />
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Mobile Number *" className="w-full border border-gray-300 rounded-xl px-3.5 py-2 text-sm" required />
                <button type="submit" disabled={submitting} className="w-full py-3 rounded-xl bg-[#7C2D12] text-white font-bold text-sm hover:bg-[#450A0A]">
                  {submitting ? 'Submitting...' : 'Confirm Pandit Request (₹0 Fee)'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <RequestAssistanceModal open={assistOpen} onClose={() => setAssistOpen(false)} verticalKey="religious_services" verticalLabel="Religious Services" defaultCity={city} />
      <ListYourBusinessModal open={listOpen} onClose={() => setListOpen(false)} verticalLabel="Religious Services" businessCategory="Religious Services" ctaTitle="Register as a Pandit / Religious Provider" />
    </div>
  );
}
