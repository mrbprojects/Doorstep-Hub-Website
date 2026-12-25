'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Scissors } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const SALON_THEME = {
  primary: '#800B37',
  secondary: '#A3144D',
  heroBg: '#F7D6D3',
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

export default function SpaSalonPage({ initialCity = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/spa-salon');
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/unisex_salons?${qs.toString()}`);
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
        verticalKey="unisex_salons"
        theme={SALON_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="UNISEX SALONS"
        seoH1={`Unisex Salons and Beauty Services in ${city}`}
        heroSubtitle="Compare services, explore salon prices and pay directly at the salon."
        heroImage="/images/pro-redesign/hero-unisex-salons.jpg"
        heroAlt={`Unisex salon styling and beauty services in ${city}`}
        searchPlaceholder="Service or salon"
        searchLabel="Find salons"
        categoriesTitle="Explore by service"
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        listingsTitle={`Salons in ${city}`}
        filterChips={SALON_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setSelectedCategoryId(''); }}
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
