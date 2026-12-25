import { notFound } from 'next/navigation';
import ReligiousBookingFlowClient from './ReligiousBookingFlowClient';
import { PRO_API_BASE } from '@/lib/proApiBase';

export const metadata = {
  title: 'Book Pooja & Pandit Service | Doorstep Hub',
  robots: { index: false, follow: false },
};

async function getBusinessProfile(slug) {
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

export default async function ReligiousBookingPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const initialData = await getBusinessProfile(slug);
  if (!initialData) {
    notFound();
  }

  return (
    <ReligiousBookingFlowClient
      slug={slug}
      initialData={initialData}
      initialServicesParam={String(sp?.services || '')}
      initialDateParam={String(sp?.date || '')}
      initialTimeParam={String(sp?.time || '')}
    />
  );
}
