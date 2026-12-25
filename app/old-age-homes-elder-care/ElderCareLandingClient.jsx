'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { HeartHandshake, Phone } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const ELDER_THEME = {
  primary: '#155C31',
  secondary: '#287346',
  heroBg: '#E7F0D9',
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
    q: 'Can I arrange a facility visit before finalising?',
    a: 'Yes. Every verified facility supports direct visit scheduling during published visiting hours with zero online booking fees.',
  },
  {
    q: 'Are nursing and medical support services available?',
    a: 'Facilities list their available care types (such as assisted living, post-hospital recovery, or 24-hour nursing) directly on their verified profile.',
  },
];

export default function ElderCareLandingClient({
  initialData = null,
  initialQuery = {},
  initialCity = '',
}) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity || initialQuery?.city || '', '/old-age-homes-elder-care');
  const [loading, setLoading] = useState(!initialData);
  const [categories, setCategories] = useState(
    (initialData?.categories || []).length > 0 ? initialData.categories : FALLBACK_CATEGORIES
  );
  const [businesses, setBusinesses] = useState(initialData?.facilities || []);
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialQuery?.categoryId || '');
  const [activeFilters, setActiveFilters] = useState([]);
  const [careType, setCareType] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const faqs = (initialData?.faqs || []).length > 0
    ? initialData.faqs.map((f) => ({ q: f.question || f.q, a: f.answer || f.a }))
    : DEFAULT_FAQS;

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/elder_care?${qs.toString()}`);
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
      setCategories(FALLBACK_CATEGORIES);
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
        seoH1={`Old Age Homes and Elder Care Facilities in ${city}`}
        heroSubtitle="Explore compassionate residential care, assisted living and nursing options for your loved ones."
        heroImage="/images/pro-redesign/hero-elder-care.jpg"
        heroAlt={`Compassionate elder care and senior living in ${city}`}
        searchPlaceholder="Area or facility name"
        searchLabel="Find care"
        extraSearchSlot={
          <select
            value={careType}
            onChange={(e) => setCareType(e.target.value)}
            aria-label="Care type"
            className="w-full h-12 px-3.5 rounded-xl border border-[#E4E7EC] bg-[#F7F9FC] text-sm font-semibold text-[#101828]"
          >
            <option value="">All Care Types</option>
            <option value="senior_living">Senior Living Homes</option>
            <option value="assisted_living">Assisted Living</option>
            <option value="nursing_care">Nursing Care</option>
            <option value="recovery_care">Recovery Care</option>
          </select>
        }
        categoriesTitle="Explore care options"
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        listingsTitle={`Care homes in ${city}`}
        filterChips={ELDER_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setSelectedCategoryId(''); setCareType(''); }}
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
            className="px-5 py-3 rounded-xl bg-white border border-[#E4E7EC] text-[#155C31] font-bold text-sm hover:bg-[#F7F9FC] min-h-[46px] inline-flex items-center gap-2"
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
