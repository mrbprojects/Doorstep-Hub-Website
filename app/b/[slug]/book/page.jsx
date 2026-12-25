import React, { Suspense } from 'react';
import { PRO_API_BASE } from '@/lib/proApiBase';
import SalonBookingFlowClient from './SalonBookingFlowClient';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return {
    title: `Book Appointment | ${slug.replace(/-/g, ' ')} | Doorstep Hub`,
    robots: { index: false, follow: false },
  };
}

async function fetchSalonProfile(slug) {
  try {
    const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}`, { cache: 'no-store' });
    return await res.json();
  } catch {
    return { success: false };
  }
}

export default async function SalonBookingPage({ params }) {
  const { slug } = await params;
  const payload = await fetchSalonProfile(slug);
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFF7FA]" />}>
      <SalonBookingFlowClient slug={slug} initialPayload={payload} />
    </Suspense>
  );
}
