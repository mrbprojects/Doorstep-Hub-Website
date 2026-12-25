'use client';

import React from 'react';
import ElderCareCategoryGrid from './ElderCareCategoryGrid';
import PgHostelCategoryGrid from './PgHostelCategoryGrid';
import SalonCategoryGrid from './SalonCategoryGrid';
import PetCareCategoryGrid from './PetCareCategoryGrid';
import ReligiousCategoryGrid from './ReligiousCategoryGrid';

export default function ProfessionalCategorySection({
  verticalKey,
  categories = [],
  categoriesTitle,
  categoriesSubtitle = '',
  selectedCategoryId = '',
  onSelectCategory,
  onShowAll,
  fallbackHeroImage,
}) {
  if (!categories || categories.length === 0) return null;

  const props = {
    categories,
    selectedCategoryId,
    onSelectCategory,
    onShowAll,
    title: categoriesTitle,
    subtitle: categoriesSubtitle,
    fallbackHeroImage,
  };

  switch (verticalKey) {
    case 'elder_care':
      return <ElderCareCategoryGrid {...props} />;
    case 'pg_hostels':
      return <PgHostelCategoryGrid {...props} />;
    case 'unisex_salons':
      return <SalonCategoryGrid {...props} />;
    case 'pet_care':
      return <PetCareCategoryGrid {...props} />;
    case 'religious_services':
      return <ReligiousCategoryGrid {...props} />;
    default:
      return null;
  }
}
