import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/religious-services', {
    title: 'Book Vedic Pandits & Pooja Services Online | Doorstep Hub',
    description:
      'Book experienced Vedic pandits and priests for poojas, homams, griha pravesh, and rituals at your home or temple on Doorstep Hub.',
    keywords: ['religious services', 'book pandit online', 'pooja at home', 'doorstep hub'],
  });
}

export default function ReligiousAliasLayout({ children }) {
  return children;
}
