'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Scissors } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import { useProCategoryListing } from '@/lib/useProCategoryListing';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const SALON_THEME = {
  primary: '#800B37',
  secondary: '#A3144D',
  heroBg: '#F4D8D4',
  heroEdgeBg: '#D8A7A3',
  lightBg: '#FFF5F7',
  heading: '#421020',
  serif: true,
};

const SALON_FILTERS = [
  { key: 'unisex', label: 'Unisex salon' },
  { key: 'mens', label: "Men's salon" },
  { key: 'womens', label: "Women's salon" },
  { key: 'open_now', label: 'Open now' },
  { key: 'available_today', label: 'Available today' },
];

const FALLBACK_CATEGORIES = [
  { _id: 'haircuts', name: 'Haircuts' },
  { _id: 'hair-colour', name: 'Hair Colour' },
  { _id: 'beard-care', name: 'Beard Care' },
  { _id: 'facials', name: 'Facials' },
  { _id: 'nails', name: 'Nails' },
  { _id: 'bridal', name: 'Bridal' },
];

const SALON_FAQS = [
  { q: 'How do I book a unisex, women’s, or men’s salon appointment?', a: 'Choose a category above, pick a verified salon near your locality, select your services and time slot, and send your booking request.' },
  { q: 'Do I have to pay online while booking?', a: 'No. You pay ₹0 platform fee online and settle your bill directly at the salon after your service.' },
  { q: 'Can I book multiple services in one appointment?', a: 'Yes. You can add haircuts, hair colour, beard grooming, facials, and spa packages together and see combined duration and pricing.' },
  { q: 'Are bridal and party makeup packages available?', a: 'Yes. Women’s and Unisex partner salons list bridal, pre-bridal, and grooming packages with transparent rate cards.' },
  { q: 'Can I reschedule or cancel my salon appointment?', a: 'Yes. You can reschedule or cancel upcoming requests directly from My Salon Bookings in your account.' },
  { q: 'Are all salons and stylists verified?', a: 'Every listed salon undergoes KYC, address, and service rate-card verification before going live on Doorstep Hub.' },
];

const SALON_HOW_IT_WORKS = [
  { title: 'Pick Salon Category', description: 'Browse Unisex Salon, Women’s Salon, or Men’s Salon services in your city.' },
  { title: 'Choose Services & Prices', description: 'Compare transparent rate cards, service durations, and customer reviews.' },
  { title: 'Select Date & Slot', description: 'Pick an available appointment slot that fits the salon’s operating hours.' },
  { title: 'Pay at the Salon', description: 'Receive instant confirmation and pay directly at the salon with ₹0 platform fee.' },
];

function SpaSalonInner({ initialCity = '', initialSlug = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/spa-salon');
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
    basePath: '/spa-salon',
    city,
    categories,
    fallbackCategories: FALLBACK_CATEGORIES,
    initialSlug,
  });
  const [activeFilters, setActiveFilters] = useState([]);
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
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/unisex_salons?${qs.toString()}`);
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
        verticalKey="unisex_salons"
        theme={SALON_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="UNISEX SALONS"
        seoH1={`Best Unisex Salons, Hair & Beauty Studios in ${city}`}
        heroSubtitle={`Discover top-rated unisex, women's and men's salons in ${city}. Compare haircut, grooming, facial and bridal package prices and pay directly at the salon.`}
        heroImage="/images/pro-redesign/hero-unisex-salons.jpg"
        heroAlt={`Unisex salon styling and beauty services in ${city}`}
        searchPlaceholder="Service or salon"
        searchLabel="Find salons"
        categoriesTitle="Explore Unisex, Women's & Men's Salon Services"
        categoriesSubtitle="Browse hair styling, skin care, bridal makeup, beard grooming and beauty treatments at verified partner salons."
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        selectedCategoryName={selectedCategoryName}
        onSelectCategory={handleSelectCategory}
        onShowAll={handleShowAll}
        listingMode={listingMode}
        backToLandingHref={backToLandingHref}
        apiError={apiError}
        onRetry={loadMarketplace}
        howItWorksTitle="How salon appointment booking works"
        howItWorksSteps={SALON_HOW_IT_WORKS}
        canonicalPath="/spa-salon"
        faqs={SALON_FAQS}
        listingsTitle={`Salons in ${city}`}
        filterChips={SALON_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); handleShowAll(); }}
        loading={loading}
        businesses={businesses}
        isSaved={isSaved}
        onToggleSave={toggleSave}
        primaryCtaLabel="Book Appointment"
        emptyIcon={Scissors}
        emptyHeading="No salons listed here yet"
        emptyDescription="Tell us what you're looking for and we'll help you find suitable salon services."
        partnerEyebrow="OWN A SALON?"
        partnerTitle={`List your salon in ${city}`}
        partnerSubtitle="Reach more customers looking for haircuts, grooming, bridal and beauty services."
        partnerCtaLabel="List your salon"
        onOpenAssistance={() => setAssistOpen(true)}
        onOpenListBusiness={() => setListOpen(true)}
      />

      <RequestAssistanceModal
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        verticalKey="unisex_salons"
        verticalLabel="Unisex Salons"
        city={city}
      />
      <ListYourBusinessModal
        open={listOpen}
        onClose={() => setListOpen(false)}
        verticalKey="unisex_salons"
        verticalLabel="Unisex Salons"
        city={city}
      />
    </>
  );
}

export default function SpaSalonPage(props) {
  return (
    <Suspense fallback={null}>
      <SpaSalonInner {...props} />
    </Suspense>
  );
}
