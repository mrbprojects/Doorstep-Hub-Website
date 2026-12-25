'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Flame } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import { useProCategoryListing } from '@/lib/useProCategoryListing';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const RELIGIOUS_THEME = {
  primary: '#922B12',
  secondary: '#B84312',
  heroBg: '#FDF6E9',
  heroEdgeBg: '#FDF7EB',
  lightBg: '#FFF9EF',
  heading: '#561B12',
  serif: true,
};

const RELIGIOUS_FILTERS = [
  { key: 'telugu', label: 'Telugu' },
  { key: 'sanskrit', label: 'Sanskrit' },
  { key: 'hindi', label: 'Hindi' },
  { key: 'tamil', label: 'Tamil' },
  { key: 'kannada', label: 'Kannada' },
  { key: 'samagri_included', label: 'Samagri included' },
];

const FALLBACK_CATEGORIES = [
  { _id: 'griha-pravesh', name: 'Griha Pravesh' },
  { _id: 'satyanarayana', name: 'Satyanarayana Vratham' },
  { _id: 'ganapati-homam', name: 'Ganapati Homam' },
  { _id: 'weddings', name: 'Weddings' },
  { _id: 'namakaranam', name: 'Namakaranam' },
];

const RELIGIOUS_FAQS = [
  { q: 'How do I book a verified Vedic pandit in my language?', a: 'Filter by Telugu, Sanskrit, Hindi, Tamil, or Kannada above, select a ceremony category, and choose a verified pandit near your locality.' },
  { q: 'Is pooja samagri included or can I arrange it myself?', a: 'Partner pandits clearly configure whether samagri is included, available at a transparent add-on price, or customer-arranged at ₹0 extra charge.' },
  { q: 'What ceremonies and homams are supported?', a: 'You can book Griha Pravesh, Satyanarayana Vratham, Ganapathi Homam, Navagraha Pooja, Vivah ceremonies, and astrology consultations.' },
  { q: 'Can I request a specific muhurtham timing?', a: 'Yes. During booking, you can select your preferred ceremony date, muhurtham slot, and venue (home, office, or temple).' },
  { q: 'What if a ceremony price requires custom confirmation?', a: 'When custom dakshina depends on ceremony scale or samagri, it is clearly marked "Price on Request" with zero hidden charges.' },
  { q: 'Can I reschedule or track my ceremony booking?', a: 'Yes. Track pandit confirmation, reschedule, or manage your request anytime under My Religious Service Bookings.' },
];

const RELIGIOUS_HOW_IT_WORKS = [
  { title: 'Choose Ceremony', description: 'Select All Poojas, Astrology Consultation, Life Event Ceremonies, or Homam / Yagnam.' },
  { title: 'Pick Language & Pandit', description: 'Filter verified pandits by Telugu, Sanskrit, Hindi, Tamil, or Kannada tradition.' },
  { title: 'Set Muhurtham & Samagri', description: 'Choose your ceremony date, venue, and whether samagri is included or self-arranged.' },
  { title: 'Sacred Performance', description: 'Receive pandit confirmation and pay transparent dakshina directly.' },
];

function ReligiousServicesInner({ initialCity = '', initialSlug = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/religious-services');
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const {
    listingMode,
    selectedCategoryId,
    selectedCategoryName,
    handleSelectCategory,
    handleShowAll,
    backToLandingHref,
  } = useProCategoryListing({
    basePath: '/religious-services',
    city,
    categories,
    fallbackCategories: FALLBACK_CATEGORIES,
    initialSlug,
  });
  const [activeFilters, setActiveFilters] = useState([]);
  const [language, setLanguage] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    setApiError(false);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/religious_services?${qs.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json?.success && json.data) {
        const cats = (json.data.categories || []).map((c) => ({
          ...c,
          imageUrl: c.image ? (c.image.startsWith('http') ? c.image : `${PRO_API_BASE.replace('/v1/dhubApi/service-provider/unified', '')}/${c.image.replace(/^\/+/, '')}`) : null,
        }));
        setCategories(cats.length > 0 ? cats : FALLBACK_CATEGORIES);
        setBusinesses(json.data.businesses || []);
      } else {
        setCategories(FALLBACK_CATEGORIES);
        setBusinesses([]);
      }
    } catch {
      setApiError(true);
      setCategories((prev) => (prev.length > 0 ? prev : FALLBACK_CATEGORIES));
      setBusinesses([]);
    } finally {
      setLoading(false);
    }
  }, [city, selectedCategoryId]);

  useEffect(() => {
    loadMarketplace();
  }, [loadMarketplace]);

  return (
    <>
      <ProVerticalLandingShell
        verticalKey="religious_services"
        theme={RELIGIOUS_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="RELIGIOUS SERVICES"
        seoH1={`Verified Vedic Pandits & Pooja Services in ${city}`}
        heroSubtitle={`Book experienced pandits for Griha Pravesh, Homam, Satyanarayana Vratham, Vivah and astrology consultations in ${city} in your preferred language and tradition.`}
        heroImage="/images/pro-redesign/hero-religious.jpg"
        heroAlt={`Verified Vedic pandits and pooja services in ${city}`}
        searchPlaceholder="Ceremony or pooja"
        searchLabel="Find pandits"
        extraSearchSlot={
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            aria-label="Preferred language"
            className="w-full h-10 px-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
          >
            <option value="">All Languages</option>
            <option value="Telugu">Telugu</option>
            <option value="Sanskrit">Sanskrit</option>
            <option value="Hindi">Hindi</option>
            <option value="Tamil">Tamil</option>
            <option value="Kannada">Kannada</option>
          </select>
        }
        categoriesTitle="Explore Traditional Poojas & Vedic Ceremonies"
        categoriesSubtitle="Book experienced pandits for daily poojas, astrology consultations, griha pravesh, vivah and homam ceremonies."
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        selectedCategoryName={selectedCategoryName}
        onSelectCategory={handleSelectCategory}
        onShowAll={handleShowAll}
        listingMode={listingMode}
        backToLandingHref={backToLandingHref}
        apiError={apiError}
        onRetry={loadMarketplace}
        howItWorksTitle="How pandit & pooja booking works"
        howItWorksSteps={RELIGIOUS_HOW_IT_WORKS}
        canonicalPath="/religious-services"
        faqs={RELIGIOUS_FAQS}
        listingsTitle={`Pandits in ${city}`}
        filterChips={RELIGIOUS_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setLanguage(''); handleShowAll(); }}
        loading={loading}
        businesses={businesses}
        isSaved={isSaved}
        onToggleSave={toggleSave}
        primaryCtaLabel="Request Booking"
        emptyIcon={Flame}
        emptyHeading="No pandits listed here yet"
        emptyDescription="We're expanding our verified pandit network in your city. Tell us what ceremony you need."
        partnerEyebrow="FOR RELIGIOUS SERVICE PROVIDERS"
        partnerTitle={`Register as a pandit in ${city}`}
        partnerSubtitle="Grow your Vedic and pooja services with Doorstep Hub."
        partnerCtaLabel="Register as a pandit"
        onOpenAssistance={() => setAssistOpen(true)}
        onOpenListBusiness={() => setListOpen(true)}
      />

      <RequestAssistanceModal
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        verticalKey="religious_services"
        verticalLabel="Religious Services"
        city={city}
      />
      <ListYourBusinessModal
        open={listOpen}
        onClose={() => setListOpen(false)}
        verticalKey="religious_services"
        verticalLabel="Religious Services"
        city={city}
      />
    </>
  );
}

export default function ReligiousServicesPage(props) {
  return (
    <Suspense fallback={null}>
      <ReligiousServicesInner {...props} />
    </Suspense>
  );
}
