'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import {
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const PG_THEME = {
  primary: '#164ED8',
  secondary: '#2563EB',
  heroBg: '#DBEAFE',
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

export default function PGHostelsPage({ initialCity = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/pghostels');
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [sharingType, setSharingType] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/pg_hostels?${qs.toString()}`);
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
        verticalKey="pg_hostels"
        theme={PG_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="PGS, HOSTELS & CO-LIVING"
        seoH1={`PG, Hostels and Co-Living in ${city}`}
        heroSubtitle="Compare rent, deposits and amenities."
        heroImage="/images/pro-redesign/hero-pg-hostels.jpg"
        heroAlt={`Verified PGs, hostels and co-living spaces in ${city}`}
        searchPlaceholder="Locality, college or office"
        searchLabel="Find stays"
        extraSearchSlot={
          <select
            value={sharingType}
            onChange={(e) => setSharingType(e.target.value)}
            aria-label="Sharing type"
            className="w-full h-12 px-3.5 rounded-md border border-[#E4E7EC] bg-[#F7F9FC] text-sm font-semibold text-[#101828]"
          >
            <option value="">All Sharing Types</option>
            <option value="single">Single sharing</option>
            <option value="twin">Twin sharing</option>
            <option value="triple">Triple sharing</option>
            <option value="dormitory">Dormitory</option>
          </select>
        }
        categoriesTitle="Browse by stay"
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        listingsTitle={`Stays in ${city}`}
        filterChips={PG_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setSelectedCategoryId(''); setSharingType(''); }}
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
