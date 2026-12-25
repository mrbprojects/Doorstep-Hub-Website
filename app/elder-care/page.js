import ElderCareLandingClient from '../old-age-homes-elder-care/ElderCareLandingClient';

export const metadata = {
  title: 'Old Age Homes & Elder Care Facilities | Doorstep Hub',
  description: 'Explore verified old age homes, assisted living, and elder care facilities.',
  alternates: { canonical: 'https://doorstephub.com/old-age-homes-elder-care' },
  robots: { index: false, follow: true },
};

export default function ElderCareAliasPage() {
  return <ElderCareLandingClient />;
}
