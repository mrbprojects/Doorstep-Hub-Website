'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import { useProCategoryListing } from '@/lib/useProCategoryListing';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const PG_THEME = {
  primary: '#164ED8',
  secondary: '#2563EB',
  heroBg: '#E5EEFF',
  heroEdgeBg: '#EDF3FF',
  lightBg: '#EFF6FF',
  heading: '#0B2050',
  serif: false,
};

const PG_FILTERS = [
  { key: 'ac', label: 'AC' },
  { key: 'non_ac', label: 'Non-AC' },
  { key: 'food_included', label: 'Meals included' },
  { key: 'single', label: 'Single sharing' },
  { key: 'twin', label: 'Twin sharing' },
  { key: 'triple', label: 'Triple sharing' },
  { key: 'wifi', label: 'Wi-Fi' },
];

const FALLBACK_CATEGORIES = [
  { _id: 'womens-pg', name: "Women's PG" },
  { _id: 'mens-pg', name: "Men's PG" },
  { _id: 'coliving', name: 'Co-living' },
  { _id: 'student-hostels', name: 'Student Hostels' },
  { _id: 'working-pros', name: 'Working Professionals' },
];

const PG_FAQS = [
  { q: 'Is there any brokerage or platform fee for booking a PG or hostel?', a: 'No. Doorstep Hub charges zero brokerage and ₹0 customer platform fee. You pay rent and deposit directly to the property operator.' },
  { q: 'Can I schedule a property visit before paying a booking deposit?', a: 'Yes. Select your preferred room sharing type, choose a visit date and time, and inspect the room in person before admission.' },
  { q: 'What room sharing options are available?', a: 'You can filter across single rooms, twin-sharing, triple-sharing, dormitory rooms, working professional PGs, and co-living suites.' },
  { q: 'Are meals, Wi-Fi, and housekeeping included in the monthly rent?', a: 'Each verified PG listing clearly shows whether meals, high-speed Wi-Fi, laundry, and housekeeping are included or billed separately.' },
  { q: 'Are separate hostels available for women, men, and students?', a: 'Yes. Use the category cards above to filter Women’s Hostels, Men’s Hostels, Student Hostels, or Co-Living spaces.' },
  { q: 'How are security deposits and notice periods handled?', a: 'Monthly rent, refundable security deposit, and notice period terms are transparently published on every property profile.' },
];

const PG_HOW_IT_WORKS = [
  { title: 'Select Stay Category', description: 'Pick dormitory rooms, co-living, women’s/men’s hostel, student PG, or short-stay.' },
  { title: 'Compare Rent & Amenities', description: 'Inspect 3D/real room photos, AC/non-AC options, meals, Wi-Fi, and deposit terms.' },
  { title: 'Schedule Property Visit', description: 'Request a free visit slot or room enquiry directly with the property manager.' },
  { title: 'Confirm Admission', description: 'Verify the room in person and complete your stay admission directly with zero brokerage.' },
];

function PGHostelsInner({ initialCity = '', initialSlug = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/pghostels');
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
    basePath: '/pghostels',
    city,
    categories,
    fallbackCategories: FALLBACK_CATEGORIES,
    initialSlug,
  });
  const [activeFilters, setActiveFilters] = useState([]);
  const [sharingType, setSharingType] = useState('');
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
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/pg_hostels?${qs.toString()}`);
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
        verticalKey="pg_hostels"
        theme={PG_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="PGS, HOSTELS & CO-LIVING"
        seoH1={`Verified PG, Hostels & Co-Living Spaces in ${city}`}
        heroSubtitle={`Explore men's, women's and student PGs in ${city} with transparent monthly rent, security deposit details, meals and Wi-Fi. Schedule a property visit directly.`}
        heroImage="/images/pro-redesign/hero-pg-hostels.jpg"
        heroAlt={`Verified PGs, hostels and co-living spaces in ${city}`}
        searchPlaceholder="Locality, college or office"
        searchLabel="Find stays"
        extraSearchSlot={
          <select
            value={sharingType}
            onChange={(e) => setSharingType(e.target.value)}
            aria-label="Sharing type"
            className="w-full h-10 px-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
          >
            <option value="">All Sharing Types</option>
            <option value="single">Single sharing</option>
            <option value="twin">Twin sharing</option>
            <option value="triple">Triple sharing</option>
            <option value="dormitory">Dormitory</option>
          </select>
        }
        categoriesTitle="Browse Verified PG, Hostels & Co-Living Stays"
        categoriesSubtitle="Select dormitory rooms, men's & women's hostels, student PGs, working professional stays and short-stay accommodations."
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        selectedCategoryName={selectedCategoryName}
        onSelectCategory={handleSelectCategory}
        onShowAll={handleShowAll}
        listingMode={listingMode}
        backToLandingHref={backToLandingHref}
        apiError={apiError}
        onRetry={loadMarketplace}
        howItWorksTitle="How PG & hostel booking works"
        howItWorksSteps={PG_HOW_IT_WORKS}
        canonicalPath="/pghostels"
        faqs={PG_FAQS}
        listingsTitle={`Stays in ${city}`}
        filterChips={PG_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setSharingType(''); handleShowAll(); }}
        loading={loading}
        businesses={businesses}
        isSaved={isSaved}
        onToggleSave={toggleSave}
        primaryCtaLabel="Schedule Visit"
        emptyIcon={Building2}
        emptyHeading="No stays listed here yet"
        emptyDescription="Be the first to share what you're looking for. We'll notify you as soon as verified PGs or hostels go live."
        partnerEyebrow="PROPERTY OWNERS & OPERATORS"
        partnerTitle={`List your PG, hostel or co-living in ${city}`}
        partnerSubtitle="Reach more students and working professionals."
        partnerCtaLabel="List your property"
        onOpenAssistance={() => setAssistOpen(true)}
        onOpenListBusiness={() => setListOpen(true)}
      />

      <RequestAssistanceModal
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        verticalKey="pg_hostels"
        verticalLabel="PG & Hostels"
        city={city}
      />
      <ListYourBusinessModal
        open={listOpen}
        onClose={() => setListOpen(false)}
        verticalKey="pg_hostels"
        verticalLabel="PG & Hostels"
        city={city}
      />
    </>
  );
}

export default function PGHostelsPage(props) {
  return (
    <Suspense fallback={null}>
      <PGHostelsInner {...props} />
    </Suspense>
  );
}
