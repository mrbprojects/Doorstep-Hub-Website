import React, { Suspense } from 'react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import PetBookingFlowClient from './PetBookingFlowClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return {
    title: `Book Pet Care | ${slug.replace(/-/g, ' ')} | Doorstep Hub`,
    robots: { index: false, follow: false },
  };
}

async function fetchPetProfile(slug) {
  try {
    const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    return await res.json();
  } catch {
    return { success: false };
  }
}

export default async function PetBookingPage({ params }) {
  const { slug } = await params;
  const payload = await fetchPetProfile(slug);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFAF3]" />}>
      <PetBookingFlowClient slug={slug} initialPayload={payload} />
    </Suspense>
  );
}
