import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
  return await getSEOMetadata('/services/explore', {
    title: 'Explore Local Home & Professional Services | Doorstep Hub',
    description:
      'Explore verified home cleaning, plumbing, electrical, carpentry, painting, and lifestyle services at your doorstep on Doorstep Hub.',
    keywords: ['explore home services', 'local services near me', 'doorstep hub services'],
  });
}

export default function ServicesExploreLayout({ children }) {
  return children;
}
