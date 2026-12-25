'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { HeartHandshake, Phone } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import { useProCategoryListing } from '@/lib/useProCategoryListing';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const ELDER_THEME = {
  primary: '#155C31',
  secondary: '#287346',
  heroBg: '#E4ECD9',
  heroEdgeBg: '#DDDDD5',
  lightBg: '#F5F8EF',
  heading: '#103D25',
  serif: true,
};

const ELDER_FILTERS = [
  { key: 'single_room', label: 'Single room' },
  { key: 'twin_sharing', label: 'Twin sharing' },
  { key: 'ac', label: 'AC' },
  { key: 'nursing_24x7', label: '24-hour nursing' },
  { key: 'physiotherapy', label: 'Physiotherapy' },
  { key: 'wheelchair', label: 'Wheelchair accessible' },
  { key: 'veg_food', label: 'Vegetarian food' },
];

const FALLBACK_CATEGORIES = [
  { _id: 'senior-living', name: 'Senior Living Homes' },
  { _id: 'assisted-living', name: 'Assisted Living' },
  { _id: 'nursing-care', name: 'Nursing Care' },
  { _id: 'recovery-care', name: 'Recovery Care' },
  { _id: 'rehab', name: 'Physiotherapy & Rehab' },
];

const DEFAULT_FAQS = [
  {
    q: 'How do I find a suitable old age home or elder care facility?',
    a: 'Select your preferred city and locality above, compare verified care options, inspect room photos and visiting hours, and submit a visit or assistance request directly.',
  },
  {
    q: 'Can I arrange a free facility visit before finalising admission?',
    a: 'Yes. Every verified facility supports direct visit scheduling during published visiting hours with zero online booking fees.',
  },
  {
    q: 'Are 24/7 nursing and medical support services available?',
    a: 'Yes. Facilities list their available care types (such as assisted living, dementia care, post-hospital recovery, or 24-hour nursing) directly on their verified profile.',
  },
  {
    q: 'What room types and meal plans are offered?',
    a: 'Most centres offer private single rooms, twin-sharing suites, and assisted wards with freshly prepared vegetarian and doctor-recommended diets.',
  },
  {
    q: 'Is physiotherapy and post-hospital rehabilitation included?',
    a: 'Many partner facilities provide in-house physiotherapists, mobility support, and post-surgical recovery programs.',
  },
  {
    q: 'Are there any hidden platform fees when booking a facility visit?',
    a: 'No. Requesting a facility visit on Doorstep Hub is completely free with ₹0 customer platform fee.',
  },
];

const ELDER_HOW_IT_WORKS = [
  { title: 'Choose Care Type', description: 'Select old age homes, assisted living, nursing care, or recovery centres in your city.' },
  { title: 'Compare Facilities', description: 'Review verified room photos, medical amenities, visiting hours, and monthly care plans.' },
  { title: 'Schedule a Free Visit', description: 'Pick a convenient date and time slot for a family tour with ₹0 platform fee.' },
  { title: 'Meet & Finalise', description: 'Visit the facility in person, meet the care team, and confirm admission directly.' },
];

function ElderCareLandingInner({
  initialData = null,
  initialQuery = {},
  initialCity = '',
  initialCategorySlug = '',
}) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity || initialQuery?.city || '', '/old-age-homes-elder-care');
  const [loading, setLoading] = useState(!initialData);
  const [apiError, setApiError] = useState(false);
  const [categories, setCategories] = useState(
    (initialData?.categories || []).length > 0 ? initialData.categories : FALLBACK_CATEGORIES
  );
  const [businesses, setBusinesses] = useState(initialData?.facilities || []);
  const {
    listingMode,
    selectedCategoryId,
    selectedCategoryName,
    handleSelectCategory,
    handleShowAll,
    backToLandingHref,
  } = useProCategoryListing({
    basePath: '/old-age-homes-elder-care',
    city,
    categories,
    fallbackCategories: FALLBACK_CATEGORIES,
    initialCategorySlug: initialCategorySlug || initialQuery?.categorySlug || '',
  });
  const [activeFilters, setActiveFilters] = useState([]);
  const [careType, setCareType] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const faqs = (initialData?.faqs || []).length > 0
    ? initialData.faqs.map((f) => ({ q: f.question || f.q, a: f.answer || f.a }))
    : DEFAULT_FAQS;

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    setApiError(false);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/elder_care?${qs.toString()}`);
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
        verticalKey="elder_care"
        theme={ELDER_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="OLD AGE HOMES & ELDER CARE"
        seoH1={`Old Age Homes, Senior Living & Elder Care in ${city}`}
        heroSubtitle={`Compare verified old age homes, assisted living, 24/7 nursing and post-hospital recovery centres in ${city}. Book a free facility visit with zero platform fee.`}
        heroImage="/images/pro-redesign/hero-elder-care.jpg"
        heroAlt={`Compassionate elder care and senior living in ${city}`}
        searchPlaceholder="Area or facility name"
        searchLabel="Find care"
        extraSearchSlot={
          <select
            value={careType}
            onChange={(e) => setCareType(e.target.value)}
            aria-label="Care type"
            className="w-full h-10 px-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
          >
            <option value="">All Care Types</option>
            <option value="senior_living">Senior Living Homes</option>
            <option value="assisted_living">Assisted Living</option>
            <option value="nursing_care">Nursing Care</option>
            <option value="recovery_care">Recovery Care</option>
          </select>
        }
        categoriesTitle="Explore Senior & Elder Care Options"
        categoriesSubtitle="Choose from verified old age homes, assisted living, 24/7 nursing care, physiotherapy and post-hospital recovery centres."
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        selectedCategoryName={selectedCategoryName}
        onSelectCategory={handleSelectCategory}
        onShowAll={handleShowAll}
        listingMode={listingMode}
        backToLandingHref={backToLandingHref}
        apiError={apiError}
        onRetry={loadMarketplace}
        howItWorksTitle="How elder care visit booking works"
        howItWorksSteps={ELDER_HOW_IT_WORKS}
        canonicalPath="/old-age-homes-elder-care"
        faqs={faqs}
        listingsTitle={`Care homes in ${city}`}
        filterChips={ELDER_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setCareType(''); handleShowAll(); }}
        loading={loading}
        businesses={businesses}
        isSaved={isSaved}
        onToggleSave={toggleSave}
        primaryCtaLabel="Schedule Visit"
        emptyIcon={HeartHandshake}
        emptyHeading="No care homes listed here yet"
        emptyDescription="We're expanding our verified elder care network. Speak with our care team or share your requirements."
        emptyExtras={
          <a
            href="tel:8886688666"
            className="px-4 py-2.5 rounded bg-white border border-[#E4E7EC] text-[#155C31] font-bold text-sm hover:bg-[#F7F9FC] min-h-[42px] inline-flex items-center gap-2"
          >
            <Phone className="w-4 h-4" /> Call 8886688666
          </a>
        }
        partnerEyebrow="ELDER CARE FACILITIES"
        partnerTitle={`Own an elder care facility in ${city}?`}
        partnerSubtitle="List your facility on Doorstep Hub and reach families looking for trusted care."
        partnerCtaLabel="List your facility"
        faqs={faqs}
        onOpenAssistance={() => setAssistOpen(true)}
        onOpenListBusiness={() => setListOpen(true)}
      />

      <RequestAssistanceModal
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        verticalKey="elder_care"
        verticalLabel="Old Age Homes & Elder Care"
        city={city}
      />
      <ListYourBusinessModal
        open={listOpen}
        onClose={() => setListOpen(false)}
        verticalKey="elder_care"
        verticalLabel="Old Age Homes & Elder Care"
        city={city}
      />
    </>
  );
}

export default function ElderCareLandingClient(props) {
  return (
    <Suspense fallback={null}>
      <ElderCareLandingInner {...props} />
    </Suspense>
  );
}
