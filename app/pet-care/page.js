'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import {
  getCustomerToken,
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const PET_THEME = {
  primary: '#D94B00',
  secondary: '#09265D',
  heroBg: '#BFE8FF',
  lightBg: '#F0F9FF',
  heading: '#09265D',
  serif: false,
};

const PET_FILTERS = [
  { key: 'dog', label: 'Dog' },
  { key: 'cat', label: 'Cat' },
  { key: 'grooming', label: 'Grooming' },
  { key: 'boarding', label: 'Boarding' },
  { key: 'daycare', label: 'Daycare' },
  { key: 'training', label: 'Training' },
];

const FALLBACK_CATEGORIES = [
  { _id: 'grooming', name: 'Grooming & Bath' },
  { _id: 'boarding', name: 'Pet Boarding' },
  { _id: 'daycare', name: 'Daycare' },
  { _id: 'walking', name: 'Pet Walking' },
  { _id: 'training', name: 'Training' },
];

export default function PetCarePage({ initialCity = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/pet-care');
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [businesses, setBusinesses] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [activeFilters, setActiveFilters] = useState([]);
  const [savedPets, setSavedPets] = useState([]);
  const [selectedPetId, setSelectedPetId] = useState('');
  const [assistOpen, setAssistOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);

  useEffect(() => {
    const token = getCustomerToken();
    if (!token) return;
    const rootApi = PRO_API_BASE.replace('/v1/dhubApi/service-provider/unified', '');
    fetch(`${rootApi}/v1/dhubApi/app/user/pets`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        const list = json?.data || json?.pets || [];
        if (Array.isArray(list) && list.length > 0) {
          setSavedPets(list);
          setSelectedPetId(list[0]._id || '');
        }
      })
      .catch(() => {});
  }, []);

  const loadMarketplace = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/pet_care?${qs.toString()}`);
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

  const selectedPet = savedPets.find((p) => p._id === selectedPetId);
  const categoriesHeading = selectedPet?.name ? `What does ${selectedPet.name} need?` : 'What does your pet need?';

  return (
    <>
      <ProVerticalLandingShell
        verticalKey="pet_care"
        theme={PET_THEME}
        city={city}
        onCityChange={setCity}
        eyebrow="PET CARE & SALONS"
        seoH1={`Pet Grooming, Boarding and Pet Care in ${city}`}
        heroSubtitle="Discover grooming, boarding, daycare and training services for your pets."
        heroImage="/images/pro-redesign/hero-pet-care.jpg"
        heroAlt={`Pet grooming, boarding and care in ${city}`}
        searchPlaceholder="Select pet service or centre"
        searchLabel="Find pet care"
        extraSearchSlot={
          savedPets.length > 0 ? (
            <select
              value={selectedPetId}
              onChange={(e) => setSelectedPetId(e.target.value)}
              aria-label="Select Pet"
              className="w-full h-12 px-3.5 rounded-md border border-[#E4E7EC] bg-[#F7F9FC] text-sm font-semibold text-[#101828]"
            >
              {savedPets.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.name} ({p.petType || 'Pet'})
                </option>
              ))}
            </select>
          ) : (
            <Link
              href="/account/pet-care"
              className="w-full h-12 px-3.5 rounded-md border border-[#E4E7EC] bg-[#F7F9FC] text-sm font-semibold text-[#09265D] flex items-center justify-between"
            >
              <span>Select Pet</span>
              <span className="text-xs text-[#D94B00] font-bold">+ Add Pet</span>
            </Link>
          )
        }
        categoriesTitle={categoriesHeading}
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        onSelectCategory={setSelectedCategoryId}
        listingsTitle={`Pet care centres in ${city}`}
        filterChips={PET_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); setSelectedCategoryId(''); }}
        loading={loading}
        businesses={businesses}
        isSaved={isSaved}
        onToggleSave={toggleSave}
        primaryCtaLabel="Book Pet Care"
        emptyIcon={PawPrint}
        emptyHeading="No centres listed here yet"
        emptyDescription="We're expanding verified pet care centres in your city. Tell us what you need and we'll notify you."
        emptyExtras={
          <Link
            href="/account/pet-care"
            className="px-5 py-3 rounded-md bg-white border border-[#E4E7EC] text-[#09265D] font-bold text-sm hover:bg-[#F7F9FC] min-h-[46px] inline-flex items-center"
          >
            Manage Pets
          </Link>
        }
        partnerEyebrow="PET CARE PROVIDERS"
        partnerTitle={`List your pet care centre in ${city}`}
        partnerSubtitle="Reach more pet parents looking for grooming, boarding and daycare."
        partnerCtaLabel="List your centre"
        onOpenAssistance={() => setAssistOpen(true)}
        onOpenListBusiness={() => setListOpen(true)}
      />

      <RequestAssistanceModal
        open={assistOpen}
        onClose={() => setAssistOpen(false)}
        verticalKey="pet_care"
        verticalLabel="Pet Care & Salons"
        city={city}
      />
      <ListYourBusinessModal
        open={listOpen}
        onClose={() => setListOpen(false)}
        verticalKey="pet_care"
        verticalLabel="Pet Care & Salons"
        city={city}
      />
    </>
  );
}
