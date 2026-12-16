/**
 * Centralised Professional Website Route Resolver
 * Authoritative 5-vertical routing for Doorstep Hub Customer Website.
 * Appliance Repairs (683daaa8f261c1548bdf7442) and Buy & Sell (6a7db000a9d92694336007a0)
 * continue through their existing dedicated routes and are never altered here.
 */

export const PROFESSIONAL_VERTICAL_ROUTES = {
  elder_care: {
    serviceId: '6b11aaf4f1dcdd8bce4b40c7',
    segmentKey: 'elder_care',
    label: 'Old Age Homes & Elder Care',
    landingPath: '/old-age-homes-elder-care',
  },
  pg_hostels: {
    serviceId: '69524fb157bb211ca094e5ee',
    segmentKey: 'pg_hostels',
    label: 'PG & Hostels',
    landingPath: '/pghostels',
  },
  unisex_salons: {
    serviceId: '69524f4a57bb211ca094e5e6',
    segmentKey: 'unisex_salons',
    label: 'Unisex Salons',
    landingPath: '/spa-salon',
  },
  pet_care: {
    serviceId: '69524f4a57bb211ca094e5e6',
    segmentKey: 'pet_care',
    label: 'Pet Care & Salons',
    landingPath: '/pet-care',
  },
  religious_services: {
    serviceId: '695250aa57bb211ca094e5fd',
    segmentKey: 'religious_services',
    label: 'Religious Services',
    landingPath: '/religious-services',
  },
};

const PET_CARE_KEYWORDS_RE =
  /\b(pet|pets|dog|dogs|cat|cats|puppy|kitten|kennel|boarding|daycare|pet-salon|pet-care|pet-grooming|pet-hygiene|pet-sitting|pet-walking)\b/i;

export function isPetCareEntity(input = {}) {
  const seg = String(input.segmentKey || input.businessSegmentKey || input.segment || '').toLowerCase();
  if (seg === 'pet_care') return true;
  if (seg === 'unisex_salons') return false;

  const text = [
    input.serviceName,
    input.name,
    input.categoryName,
    input.subcategoryName,
    input.categorySlug,
    input.subcategorySlug,
    input.slug,
  ]
    .filter(Boolean)
    .join(' ');

  return PET_CARE_KEYWORDS_RE.test(text);
}

export function resolveProfessionalSegment(input = {}) {
  const seg = String(input.segmentKey || input.businessSegmentKey || input.segment || '').toLowerCase().trim();
  if (seg && PROFESSIONAL_VERTICAL_ROUTES[seg]) return seg;

  const sid = String(input.serviceId || input._id || '').trim();
  if (sid === PROFESSIONAL_VERTICAL_ROUTES.elder_care.serviceId) return 'elder_care';
  if (sid === PROFESSIONAL_VERTICAL_ROUTES.pg_hostels.serviceId) return 'pg_hostels';
  if (sid === PROFESSIONAL_VERTICAL_ROUTES.religious_services.serviceId) return 'religious_services';
  if (sid === PROFESSIONAL_VERTICAL_ROUTES.unisex_salons.serviceId) {
    return isPetCareEntity(input) ? 'pet_care' : 'unisex_salons';
  }

  const text = [
    input.serviceSlug,
    input.serviceName,
    input.name,
    input.categoryName,
    input.categorySlug,
    input.slug,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  if (text.includes('elder') || text.includes('old age') || text.includes('old-age') || text.includes('senior living')) {
    return 'elder_care';
  }
  if (text.includes('pg') || text.includes('hostel') || text.includes('co-living') || text.includes('dormitory')) {
    return 'pg_hostels';
  }
  if (text.includes('religious') || text.includes('pooja') || text.includes('puja') || text.includes('pandit') || text.includes('homam')) {
    return 'religious_services';
  }
  if (isPetCareEntity(input)) {
    return 'pet_care';
  }
  if (text.includes('spa') || text.includes('salon') || text.includes('saloon') || text.includes('unisex') || text.includes('bridal')) {
    return 'unisex_salons';
  }
  return null;
}

const KNOWN_CITY_SLUGS = {
  hyderabad: 'Hyderabad',
  bengaluru: 'Bengaluru',
  bangalore: 'Bengaluru',
  chennai: 'Chennai',
  vijayawada: 'Vijayawada',
  visakhapatnam: 'Visakhapatnam',
  vizag: 'Visakhapatnam',
  mumbai: 'Mumbai',
  pune: 'Pune',
  delhi: 'Delhi',
  kolkata: 'Kolkata',
  ahmedabad: 'Ahmedabad',
  jaipur: 'Jaipur',
  lucknow: 'Lucknow',
  kochi: 'Kochi',
  coimbatore: 'Coimbatore',
  indore: 'Indore',
  nagpur: 'Nagpur',
  surat: 'Surat',
  chandigarh: 'Chandigarh',
  noida: 'Noida',
  gurgaon: 'Gurugram',
  gurugram: 'Gurugram',
  bhubaneswar: 'Bhubaneswar',
  patna: 'Patna',
  bhopal: 'Bhopal',
  mysuru: 'Mysuru',
  warangal: 'Warangal',
  tirupati: 'Tirupati',
  guntur: 'Guntur',
  nellore: 'Nellore',
  rajahmundry: 'Rajahmundry',
  kakinada: 'Kakinada',
};

export function cityToSlug(city) {
  const s = String(city || '').trim().toLowerCase();
  if (!s) return '';
  if (s === 'bangalore') return 'bengaluru';
  if (s === 'vizag') return 'visakhapatnam';
  return s.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function slugToCityName(slug) {
  const clean = String(slug || '').trim().toLowerCase();
  return KNOWN_CITY_SLUGS[clean] || null;
}

export function withCityQuery(path, city) {
  if (!path || !city) return path;
  const slug = cityToSlug(city);
  if (!slug) return path;
  const cleanPath = path.replace(/\/+$/, '');
  return `${cleanPath}/${encodeURIComponent(slug)}`;
}

export function resolveVerticalLandingPath(input = {}, options = {}) {
  const seg = resolveProfessionalSegment(input);
  const base = seg ? PROFESSIONAL_VERTICAL_ROUTES[seg].landingPath : null;
  if (!base) return null;
  return options.city ? withCityQuery(base, options.city) : base;
}

export function resolveCategoryPath(input = {}, options = {}) {
  const seg = resolveProfessionalSegment(input);
  if (!seg) return null;
  const base = PROFESSIONAL_VERTICAL_ROUTES[seg].landingPath;
  const catSlug = input.categorySlug || input.slug || input.categoryId || '';
  const citySlug = cityToSlug(options.city || input.city || '');
  if (!catSlug) return citySlug ? `${base}/${encodeURIComponent(citySlug)}` : base;

  const prefix = citySlug ? `${base}/${encodeURIComponent(citySlug)}` : base;
  return `${prefix}/category/${encodeURIComponent(catSlug)}`;
}

export function resolveSubcategoryPath(input = {}, options = {}) {
  const seg = resolveProfessionalSegment(input);
  if (!seg) return null;
  const base = PROFESSIONAL_VERTICAL_ROUTES[seg].landingPath;
  const subSlug = input.subcategorySlug || input.slug || input.subcategoryId || '';
  const catSlug = input.categorySlug || '';
  if (!subSlug) return resolveCategoryPath(input, options);

  const citySlug = cityToSlug(options.city || input.city || '');
  const prefix = citySlug ? `${base}/${encodeURIComponent(citySlug)}` : base;
  if (catSlug) {
    return `${prefix}/category/${encodeURIComponent(catSlug)}/${encodeURIComponent(subSlug)}`;
  }
  return `${prefix}/category/${encodeURIComponent(subSlug)}`;
}

export function resolveProviderPath(input = {}, options = {}) {
  const providerSlug = input.providerSlug || input.slug || input._id;
  if (!providerSlug) return resolveVerticalLandingPath(input, options);
  const seg = resolveProfessionalSegment(input);
  const citySlug = cityToSlug(options.city || input.city || '');
  if (seg && citySlug) {
    const base = PROFESSIONAL_VERTICAL_ROUTES[seg].landingPath;
    return `${base}/${encodeURIComponent(citySlug)}/business/${encodeURIComponent(providerSlug)}`;
  }
  return `/b/${encodeURIComponent(providerSlug)}`;
}
