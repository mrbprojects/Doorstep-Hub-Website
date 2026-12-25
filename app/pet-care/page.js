'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { PawPrint } from 'lucide-react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import ProVerticalLandingShell from '@/components/professional/ProVerticalLandingShell';
import { useVerticalCity } from '@/components/professional/VerticalCatalogBrowser';
import { useProCategoryListing } from '@/lib/useProCategoryListing';
import {
  getCustomerToken,
  ListYourBusinessModal,
  RequestAssistanceModal,
  useSavedBusinesses,
} from '@/components/professional/ProfessionalSharedModals';

const PET_THEME = {
  primary: '#D94B00',
  secondary: '#09265D',
  heroBg: '#CBE8F6',
  heroEdgeBg: '#A6D0E3',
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

const PET_FAQS = [
  { q: 'What pet care services can I book on Doorstep Hub?', a: 'You can book pet salons, dog & cat grooming, pet boarding & daycare, walking & training, hygiene spa baths, and pet transportation.' },
  { q: 'Can I save my pet’s profile before booking?', a: 'Yes. Add your dog or cat profile under My Pets so partner centres know your pet’s breed, age, and grooming preferences.' },
  { q: 'Are vaccination and hygiene standards verified for boarding centres?', a: 'Yes. Verified pet boarding and daycare centres publish their hygiene protocols, AC kennel details, and vaccination requirements.' },
  { q: 'How are pet grooming and spa prices calculated?', a: 'Partner centres publish transparent service rate cards by service type with ₹0 customer platform fee.' },
  { q: 'Can I book separate grooming for cats and small-breed dogs?', a: 'Yes. Select Cat Grooming or Dog Grooming above to view centres equipped with dedicated cat-safe and dog-friendly setups.' },
  { q: 'Can I reschedule or cancel a pet care booking?', a: 'Yes. Manage, reschedule, or track your active bookings anytime under My Pet Care Bookings.' },
];

const PET_HOW_IT_WORKS = [
  { title: 'Select Pet Service', description: 'Choose grooming, boarding, daycare, walking, spa bath, or pet transport.' },
  { title: 'Compare Verified Centres', description: 'Check transparent rate cards, photos, operating hours, and pet-specific amenities.' },
  { title: 'Pick Slot & Pet Profile', description: 'Select your saved pet, preferred date, and time slot with ₹0 booking fee.' },
  { title: 'Happy Pet Care', description: 'Get confirmation from the centre and pay directly after the service.' },
];

function PetCareInner({ initialCity = '', initialSlug = '' }) {
  const { toggleSave, isSaved } = useSavedBusinesses();
  const [city, setCity] = useVerticalCity(initialCity, '/pet-care');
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
    basePath: '/pet-care',
    city,
    categories,
    fallbackCategories: FALLBACK_CATEGORIES,
    initialSlug,
  });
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
    setApiError(false);
    try {
      const qs = new URLSearchParams({ city, platform: 'website' });
      if (selectedCategoryId && !FALLBACK_CATEGORIES.some((f) => f._id === selectedCategoryId)) {
        qs.set('categoryId', selectedCategoryId);
      }
      const res = await fetch(`${PRO_API_BASE}/public/professional/marketplace/pet_care?${qs.toString()}`);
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
        seoH1={`Pet Grooming, Boarding & Pet Care Centres in ${city}`}
        heroSubtitle={`Book trusted pet salons, dog & cat grooming, boarding, daycare and walking services in ${city}. Compare verified centres and schedule appointments easily.`}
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
              className="w-full h-10 px-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm font-semibold text-[#101828]"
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
              className="w-full h-10 px-3 rounded border border-[#D0D5DD] bg-[#F8FAFC] text-sm font-semibold text-[#09265D] flex items-center justify-between"
            >
              <span>Select Pet</span>
              <span className="text-xs text-[#D94B00] font-bold">+ Add Pet</span>
            </Link>
          )
        }
        categoriesTitle={categoriesHeading}
        categoriesSubtitle="Find trusted pet salons, dog & cat grooming, boarding, daycare, walking, spa hygiene and pet transportation."
        categories={categories}
        selectedCategoryId={selectedCategoryId}
        selectedCategoryName={selectedCategoryName}
        onSelectCategory={handleSelectCategory}
        onShowAll={handleShowAll}
        listingMode={listingMode}
        backToLandingHref={backToLandingHref}
        apiError={apiError}
        onRetry={loadMarketplace}
        howItWorksTitle="How pet care booking works"
        howItWorksSteps={PET_HOW_IT_WORKS}
        canonicalPath="/pet-care"
        faqs={PET_FAQS}
        listingsTitle={`Pet care centres in ${city}`}
        filterChips={PET_FILTERS}
        activeFilters={activeFilters}
        onToggleFilter={(k) => setActiveFilters((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]))}
        onResetFilters={() => { setActiveFilters([]); handleShowAll(); }}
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

export default function PetCarePage(props) {
  return (
    <Suspense fallback={null}>
      <PetCareInner {...props} />
    </Suspense>
  );
}
