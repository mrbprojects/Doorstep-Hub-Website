/**
 * Maps backend category records (by slug, id, or normalized name) to the 30
 * approved reference artworks and sampled background palettes while preserving
 * explicit Super Admin custom image overrides.
 */

const ELDER_MAP = [
  {
    match: ['old age', 'old-age-homes'],
    slug: 'old-age-homes',
    image: '/images/professional-categories/elder-care/old-age-homes.webp',
  },
  {
    match: ['senior living', 'retirement', 'senior-living'],
    slug: 'senior-living-retirement-homes',
    image: '/images/professional-categories/elder-care/senior-living-retirement-homes.webp',
  },
  {
    match: ['assisted living', 'assisted-living'],
    slug: 'assisted-living-homes',
    image: '/images/professional-categories/elder-care/assisted-living-homes.webp',
  },
  {
    match: ['nursing', 'medical care', 'nursing-care'],
    slug: 'nursing-medical-care-homes',
    image: '/images/professional-categories/elder-care/nursing-medical-care-homes.webp',
  },
  {
    match: ['specialised', 'specialized', 'memory', 'dementia'],
    slug: 'specialised-elder-care',
    image: '/images/professional-categories/elder-care/specialised-elder-care.webp',
  },
  {
    match: ['physiotherapy', 'rehab', 'rehabilitation'],
    slug: 'physiotherapy-rehabilitation-centres',
    image: '/images/professional-categories/elder-care/physiotherapy-rehabilitation-centres.webp',
  },
  {
    match: ['post-hospital', 'post hospital', 'recovery'],
    slug: 'post-hospital-recovery-care',
    image: '/images/professional-categories/elder-care/post-hospital-recovery-care.webp',
  },
  {
    match: ['palliative', 'supportive'],
    slug: 'palliative-supportive-care',
    image: '/images/professional-categories/elder-care/palliative-supportive-care.webp',
  },
];

const PG_MAP = [
  {
    match: ['dormitory', 'dorm'],
    slug: 'dormitory-rooms',
    image: '/images/professional-categories/pg-hostels/dormitory-rooms.webp',
  },
  {
    match: ['co-living', 'coliving'],
    slug: 'co-living-hostels',
    image: '/images/professional-categories/pg-hostels/co-living-hostels.webp',
  },
  {
    match: ['women', 'ladies', 'girls'],
    slug: 'womens-hostel',
    image: '/images/professional-categories/pg-hostels/womens-hostel.webp',
  },
  {
    match: ['men', 'gents', 'boys'],
    slug: 'mens-hostel',
    image: '/images/professional-categories/pg-hostels/mens-hostel.webp',
  },
  {
    match: ['student'],
    slug: 'student-hostels',
    image: '/images/professional-categories/pg-hostels/student-hostels.webp',
  },
  {
    match: ['working', 'professional'],
    slug: 'working-professional-pg',
    image: '/images/professional-categories/pg-hostels/working-professional-pg.webp',
  },
  {
    match: ['premium', 'luxury'],
    slug: 'premium-pg',
    image: '/images/professional-categories/pg-hostels/premium-pg.webp',
  },
  {
    match: ['short-stay', 'short stay', 'daily'],
    slug: 'short-stay-accommodation',
    image: '/images/professional-categories/pg-hostels/short-stay-accommodation.webp',
  },
];

const SALON_MAP = [
  {
    match: ['unisex', 'hair & styling', 'haircuts'],
    slug: 'unisex-salon',
    image: '/images/professional-categories/salons/unisex-salon.webp',
    bg: '#F2D6D2',
  },
  {
    match: ['women', 'bridal', 'skin & bridal', 'facials'],
    slug: 'womens-salon',
    image: '/images/professional-categories/salons/womens-salon.webp',
    bg: '#F4DBC5',
  },
  {
    match: ['men', 'beard', 'grooming'],
    slug: 'mens-salon',
    image: '/images/professional-categories/salons/mens-salon.webp',
    bg: '#F3D5CD',
  },
];

const PET_MAP = [
  {
    match: ['pet salon', 'pets saloon', 'pet saloon', 'pet grooming & bath', 'grooming & bath'],
    slug: 'pet-salon',
    image: '/images/professional-categories/pet-care/pet-salon.webp',
    bg: 'linear-gradient(95deg, #EADBF9 0%, #EFE2FA 42%, #FAF5FE 100%)',
  },
  {
    match: ['boarding', 'daycare'],
    slug: 'pet-boarding-daycare',
    image: '/images/professional-categories/pet-care/pet-boarding-daycare.webp',
    bg: 'linear-gradient(95deg, #FDF2C9 0%, #FEF6D8 42%, #FFFDF4 100%)',
  },
  {
    match: ['walking', 'training'],
    slug: 'pet-walking-training',
    image: '/images/professional-categories/pet-care/pet-walking-training.webp',
    bg: 'linear-gradient(95deg, #CEEBFD 0%, #DCF2FE 42%, #F5FBFF 100%)',
  },
  {
    match: ['dog grooming', 'dog'],
    slug: 'dog-grooming',
    image: '/images/professional-categories/pet-care/dog-grooming.webp',
    bg: 'linear-gradient(95deg, #FFE3D6 0%, #FFE6DA 42%, #FFECE2 100%)',
  },
  {
    match: ['cat grooming', 'cat'],
    slug: 'cat-grooming',
    image: '/images/professional-categories/pet-care/cat-grooming.webp',
    bg: 'linear-gradient(95deg, #F0E0FA 0%, #F4E7FB 42%, #FBF6FE 100%)',
  },
  {
    match: ['hygiene', 'spa', 'bath'],
    slug: 'pet-hygiene-spa',
    image: '/images/professional-categories/pet-care/pet-hygiene-spa.webp',
    bg: 'linear-gradient(95deg, #D7F7DC 0%, #E2F9E6 42%, #F5FEF7 100%)',
  },
  {
    match: ['sitting', 'transport', 'taxi'],
    slug: 'pet-sitting-transportation',
    image: '/images/professional-categories/pet-care/pet-sitting-transportation.webp',
    bg: 'linear-gradient(95deg, #D4EAFE 0%, #D2E9FE 100%)',
  },
];

const RELIGIOUS_MAP = [
  {
    match: ['all pooja', 'pooja', 'puja', 'vedic pooja'],
    slug: 'all-poojas',
    image: '/images/professional-categories/religious-services/all-poojas.webp',
  },
  {
    match: ['astrology', 'consultation', 'horoscope', 'kundali'],
    slug: 'astrology-religious-consultation',
    image: '/images/professional-categories/religious-services/astrology-religious-consultation.webp',
  },
  {
    match: ['life event', 'vivah', 'wedding', 'griha pravesh', 'namakaranam'],
    slug: 'life-event-ceremonies',
    image: '/images/professional-categories/religious-services/life-event-ceremonies.webp',
  },
  {
    match: ['homam', 'yagnam', 'havan', 'ganapati'],
    slug: 'homam-yagnam',
    image: '/images/professional-categories/religious-services/homam-yagnam.webp',
  },
];

const MAPS = {
  elder_care: ELDER_MAP,
  pg_hostels: PG_MAP,
  unisex_salons: SALON_MAP,
  pet_care: PET_MAP,
  religious_services: RELIGIOUS_MAP,
};

function isDefaultOrPlaceholderImage(url) {
  if (!url || typeof url !== 'string') return true;
  const lower = url.toLowerCase();
  return (
    lower.includes('default_image') ||
    lower.includes('placeholder') ||
    lower.includes('no-image') ||
    lower.includes('thumbn_ph_image/default') ||
    lower.includes('uploads/professional_services/category/')
  );
}

export function resolveCategoryPresentation(verticalKey, cat, index, fallbackHeroImage) {
  const table = MAPS[verticalKey] || [];
  const haystack = `${cat?.slug || ''} ${cat?.name || ''} ${cat?._id || ''}`.toLowerCase();

  let matched = table.find((entry) => entry.match.some((kw) => haystack.includes(kw)));
  if (!matched && table.length > 0) {
    matched = table[index % table.length];
  }

  const hasCustomAdminImage = !isDefaultOrPlaceholderImage(cat?.imageUrl || cat?.image);
  const resolvedImage = hasCustomAdminImage
    ? cat.imageUrl || cat.image
    : matched?.image || fallbackHeroImage;

  return {
    imageSrc: resolvedImage,
    isCustomAdminImage: hasCustomAdminImage,
    matchedSlug: matched?.slug || null,
    pastelBg: matched?.bg || null,
    altText: cat?.name
      ? `${cat.name} — verified ${verticalKey.replace('_', ' ')} service on Doorstep Hub`
      : 'Verified professional service on Doorstep Hub',
  };
}
