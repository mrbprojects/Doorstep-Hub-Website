import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/config/env';

export const revalidate = 3600;

export async function GET() {
    try {
        const res = await fetch(`${API_BASE_URL}/app/applience-repairs-website/knowledge-base?limit=100`, {
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(15000),
        });

        if (!res.ok) {
            return NextResponse.json({ success: false, data: [] }, { status: 200 });
        }

        const json = await res.json();
        const rawList = Array.isArray(json?.data) ? json.data : [];

        // Strip multi-KB full article HTML & FAQs to shrink payload from ~1.2MB to ~30KB
        const lightweight = rawList.map((item) => ({
            _id: item._id,
            id: item.id,
            title: item.title,
            slug: item.slug,
            coverImage: item.coverImage,
            image: item.image,
            bannerImage: item.bannerImage,
            thumbnail: item.thumbnail,
            serviceId: item.serviceId,
            categoryId: item.categoryId,
            subcategoryId: item.subcategoryId,
            flagType: item.flagType,
            category: item.category,
            categoryName: item.categoryName,
            categorySlug: item.categorySlug,
            serviceType: item.serviceType,
            vertical: item.vertical,
            readTime: item.readTime,
            isTrending: item.isTrending,
            publishedAt: item.publishedAt,
            metaDescription: item.metaDescription,
            excerpt: item.excerpt || (typeof item.summary === 'string' ? item.summary.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220) : ''),
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        }));

        return NextResponse.json(
            { success: true, data: lightweight },
            {
                status: 200,
                headers: {
                    'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
                },
            }
        );
    } catch {
        return NextResponse.json({ success: false, data: [] }, { status: 200 });
    }
}
