import { headers } from 'next/headers';
import { getSEOMetadata, slugToTitle } from '@/lib/seo';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slug = resolvedParams?.slug || '';
    const headerList = await headers();
    const publicPath = headerList.get('x-dh-public-path');
    const targetPath = (publicPath && publicPath.startsWith('/nearby/')) ? publicPath : `/book-now/${slug}`;
    const titleName = slugToTitle(slug);
    return await getSEOMetadata(targetPath, {
        title: `Book ${titleName} | Doorstep Hub`,
        description: `Book trusted, certified ${titleName} at Doorstep Hub. Certified technicians, genuine spare parts, transparent pricing and doorstep warranty.`,
    });
}

export default function BookNowLayout({ children }) {
    return children;
}
