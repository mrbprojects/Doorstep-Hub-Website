import { notFound } from 'next/navigation';
import ElderVisitFlowClient from './ElderVisitFlowClient';
import { PRO_API_BASE } from '@/lib/proApiBase';

export const metadata = {
  title: 'Schedule Free Facility Visit | Doorstep Hub',
  robots: { index: false, follow: false },
};

async function getFacilityProfile(slug) {
  try {
    const res = await fetch(`${PRO_API_BASE}/public/b/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.success ? json.data : null;
  } catch {
    return null;
  }
}

export default async function ElderVisitBookingPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const initialData = await getFacilityProfile(slug);
  if (!initialData) {
    notFound();
  }

  return (
    <ElderVisitFlowClient
      slug={slug}
      initialData={initialData}
      initialRoomParam={String(sp?.room || sp?.services || '')}
      initialDateParam={String(sp?.date || '')}
      initialTimeParam={String(sp?.time || '')}
    />
  );
}
