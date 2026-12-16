import React from 'react';
import ElderCareLandingClient from './ElderCareLandingClient';

export const dynamic = 'force-dynamic';

import { PRO_API_BASE } from '@/lib/proApiBase';

const API_URL = `${PRO_API_BASE}/public/elder-care/landing`;

function isAuthorizedPreview(sp) {
  const configuredKey = process.env.ELDER_CARE_PREVIEW_KEY;
  if (!configuredKey) return false;
  return sp?.preview === 'demo' && String(sp?.previewKey || '') === configuredKey;
}

export async function generateMetadata({ searchParams }) {
  const sp = await searchParams;
  const preview = isAuthorizedPreview(sp);
  const city = sp?.city ? String(sp.city).trim() : '';
  const title = city
    ? `Old Age Homes in ${city} | Elder Care`
    : 'Old Age Homes & Elder Care Services';
  const description = city
    ? `Explore old age homes and elder care facilities in ${city}. Compare accommodation, care services and published prices. Enquire directly or request a facility visit.`
    : 'Explore old age homes and elder care facilities. Compare accommodation, care services and published prices. Enquire directly or request a facility visit.';

  return {
    title,
    description,
    ...(preview ? { robots: { index: false, follow: false } } : {}),
    alternates: {
      canonical: 'https://doorstephub.com/old-age-homes-elder-care',
    },
  };
}

export default async function OldAgeHomesElderCarePage({ searchParams }) {
  const sp = await searchParams;
  const qs = new URLSearchParams();
  if (sp?.city) qs.set('city', String(sp.city));
  if (sp?.area) qs.set('area', String(sp.area));
  if (sp?.categoryId) qs.set('categoryId', String(sp.categoryId));
  if (sp?.minBudget) qs.set('minBudget', String(sp.minBudget));
  if (sp?.maxBudget) qs.set('maxBudget', String(sp.maxBudget));
  if (sp?.priceOnRequest) qs.set('priceOnRequest', String(sp.priceOnRequest));
  if (sp?.q) qs.set('q', String(sp.q));

  let payload = null;
  try {
    const res = await fetch(`${API_URL}${qs.toString() ? `?${qs.toString()}` : ''}`, {
      cache: 'no-store',
    });
    payload = await res.json();
  } catch {
    payload = { success: false, data: null };
  }

  const faqs = payload?.data?.faqs || [];
  const faqSchema =
    faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        }
      : null;

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
      { '@type': 'ListItem', position: 2, name: 'Old Age Homes & Elder Care', item: 'https://doorstephub.com/old-age-homes-elder-care' },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      )}
      <ElderCareLandingClient
        initialData={payload?.data || null}
        isPreviewMode={isAuthorizedPreview(sp)}
        initialQuery={{
          city: sp?.city ? String(sp.city) : '',
          area: sp?.area ? String(sp.area) : '',
          categoryId: sp?.categoryId ? String(sp.categoryId) : '',
          minBudget: sp?.minBudget ? String(sp.minBudget) : '',
          maxBudget: sp?.maxBudget ? String(sp.maxBudget) : '',
          priceOnRequest: sp?.priceOnRequest === 'true',
          q: sp?.q ? String(sp.q) : '',
        }}
      />
    </>
  );
}
