import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
    return await getSEOMetadata('/services/categories', {
        title: 'All Home & Lifestyle Service Categories | Doorstep Hub',
        description:
            'Explore all doorstep home, appliance repair, salon, PG, and religious service categories on Doorstep Hub.',
        keywords: ['all service categories', 'home services', 'doorstep hub'],
    });
}

export default function ServicesCategoriesLayout({ children }) {
    return children;
}
