import ElderCareLandingClient from '../../old-age-homes-elder-care/ElderCareLandingClient';
import { slugToCityName } from '@/lib/resolveProfessionalWebsiteRoute';

export async function generateMetadata({ params }) {
  const resolved = (params && typeof params.then === 'function') ? await params : params;
  const slug = resolved?.slug || 'hyderabad';
  const city = slugToCityName(slug) || 'Hyderabad';
  return {
    title: `Old Age Homes & Elder Care in ${city} | Doorstep Hub`,
    description: `Explore verified old age homes, assisted living, and elder care facilities in ${city}.`,
    alternates: { canonical: `https://doorstephub.com/old-age-homes-elder-care/${slug}` },
    robots: { index: false, follow: true },
  };
}

export default async function ElderCareCityAliasPage({ params }) {
  const resolved = (params && typeof params.then === 'function') ? await params : params;
  const city = slugToCityName(resolved?.slug || '') || 'Hyderabad';
  return <ElderCareLandingClient initialCity={city} />;
}
