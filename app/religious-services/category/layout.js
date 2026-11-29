import { getSEOMetadata } from '@/lib/seo';

export async function generateMetadata() {
    return await getSEOMetadata('/religious-services/category', {
        title: 'Religious Pooja & Vedic Ritual Categories | Doorstep Hub',
        description:
            'Explore all Vedic pooja, homam, astrology, vastushastra, and life-event ceremony categories. Book certified pandits online with Doorstep Hub.',
        keywords: ['religious services categories', 'book pandit online', 'vedic pooja', 'homam'],
    });
}

export default function ReligiousCategoryIndexLayout({ children }) {
    return children;
}
