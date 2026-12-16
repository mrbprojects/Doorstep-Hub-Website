import React from 'react';
import ElderCareLandingClient from '../ElderCareLandingClient';

export const dynamic = 'force-dynamic';

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_URL = `${PRO_API_BASE}/public/elder-care/landing`;

function formatCityName(slug = '') {
  return String(slug)
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export async function generateMetadata({ params }) {
  const { citySlug } = await params;
  const city = formatCityName(citySlug);
  const res = await fetch(`${API_URL}?city=${encodeURIComponent(city)}`, { cache: 'no-store' }).catch(() => null);
  const payload = res ? await res.json().catch(() => null) : null;
  const hasFacilities = (payload?.data?.facilities || []).length > 0;

  return {
    title: `Old Age Homes in ${city} | Doorstep Hub`,
    description: `Explore verified old age homes and elder care facilities in ${city}. Compare accommodation, nursing care, amenities and published prices with ₹0 platform fee.`,
    ...(hasFacilities ? {} : { robots: { index: false, follow: true } }),
    alternates: {
      canonical: `https://doorstephub.com/old-age-homes-elder-care/${citySlug}`,
    },
  };
}

export default async function ElderCareCityPage({ params }) {
  const { citySlug } = await params;
  const city = formatCityName(citySlug);
  let payload = null;
  try {
    const res = await fetch(`${API_URL}?city=${encodeURIComponent(city)}`, { cache: 'no-store' });
    payload = await res.json();
  } catch {
    payload = { success: false, data: null };
  }

  return (
    <ElderCareLandingClient
      initialData={payload?.data || null}
      isPreviewMode={false}
      initialQuery={{ city, area: '', categoryId: '', minBudget: '', maxBudget: '', priceOnRequest: false, q: '' }}
    />
  );
}
