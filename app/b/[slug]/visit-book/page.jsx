import { notFound } from 'next/navigation';
import PgVisitFlowClient from './PgVisitFlowClient';
import { PRO_API_BASE } from '@/lib/proApiBase';

export const metadata = {
  title: 'Schedule Free Property Visit | Doorstep Hub',
  robots: { index: false, follow: false },
};

async function getPropertyProfile(slug) {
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

export default async function PgVisitBookingPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const initialData = await getPropertyProfile(slug);
  if (!initialData) {
    notFound();
  }

  return (
    <PgVisitFlowClient
      slug={slug}
      initialData={initialData}
      initialRoomParam={String(sp?.room || sp?.services || '')}
      initialDateParam={String(sp?.date || '')}
      initialTimeParam={String(sp?.time || '')}
      initialStepParam={Number(sp?.step || 1)}
    />
  );
}
