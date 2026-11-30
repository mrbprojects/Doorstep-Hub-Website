import RootCatchAllPageClient from './page-client';
import { SsrServiceOverview } from '@/components/seo/SsrServiceOverview';
import { getSEOMetadata, slugToTitle } from '@/lib/seo';
import { getCategorySeoOverride, getSubcategorySeo, getSeoFaqs, buildFaqPageSchema } from '@/lib/seo/categorySeoRegistry';
import { API_BASE_URL } from '@/config/env';

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const slugParts = resolvedParams?.slug || [];
    const path = `/${Array.isArray(slugParts) ? slugParts.join('/') : slugParts}`;
    return await getSEOMetadata(path);
}

const normalizeSlug = (name) =>
    String(name || '')
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\w-]/g, '');

async function getInitialSlugPayload(slugParts) {
    if (!Array.isArray(slugParts) || slugParts.length === 0) return { kind: null };
    const lastSlug = slugParts[slugParts.length - 1];
    const parentSlug = slugParts.length > 1 ? slugParts[slugParts.length - 2] : null;
    if (!lastSlug) return { kind: null };

    // 1. Parent Category (single-segment slug)
    if (!parentSlug) {
        try {
            const res = await fetch(`${API_BASE_URL}/app/applience-repairs-website/getsubcategorysbycategoryid`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ slug: lastSlug }),
                next: { revalidate: 3600 },
            });
            if (res.ok) {
                const data = await res.json();
                if (data?.success && Array.isArray(data.data) && data.data.length > 0) {
                    const seoOverride = getCategorySeoOverride(lastSlug);
                    const initialCategoryData = seoOverride
                        ? {
                            ...data,
                            categoryTitle: seoOverride.h1 || seoOverride.title,
                            categoryDescription: seoOverride.pageDescription || seoOverride.description,
                        }
                        : data;
                    return { kind: 'category', initialCategoryData };
                }
            }
        } catch {
            // Continue to subcategory / service detail lookup
        }
    }

    // 2. Subcategory Service-List (1-segment or 2-segment slug)
    try {
        const categoriesToSearch = parentSlug
            ? [{ slug: parentSlug, name: slugToTitle(parentSlug) }]
            : await fetch(`${API_BASE_URL}/app/applience-repairs-website/getallcategorys`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lattitude: '17.3850', longitude: '78.4867' }),
                next: { revalidate: 3600 },
            })
                .then((r) => (r.ok ? r.json() : null))
                .then((d) => (Array.isArray(d?.data) ? d.data : []))
                .catch(() => []);

        const normTarget = lastSlug.toLowerCase();
        const subResponses = await Promise.all(
            categoriesToSearch
                .filter((c) => c?.slug)
                .map((c) =>
                    fetch(`${API_BASE_URL}/app/applience-repairs-website/getsubcategorysbycategoryid`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ slug: c.slug }),
                        next: { revalidate: 3600 },
                    })
                        .then((r) => (r.ok ? r.json() : null))
                        .then((data) => ({ cat: c, data }))
                        .catch(() => ({ cat: c, data: null }))
                )
        );

        for (const { cat, data } of subResponses) {
            const subs = Array.isArray(data?.data) ? data.data : [];
            const matchedSub = subs.find(
                (s) =>
                    (s.slug && s.slug.toLowerCase() === normTarget) ||
                    s._id === lastSlug ||
                    normalizeSlug(s.name) === normTarget
            );
            if (matchedSub) {
                const svcRes = await fetch(`${API_BASE_URL}/app/applience-repairs-website/services_by_subcategory`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        lattitude: '17.3850',
                        longitude: '78.4867',
                        subcategoryId: matchedSub._id,
                        slug: matchedSub.slug || lastSlug,
                    }),
                    next: { revalidate: 3600 },
                })
                    .then((r) => (r.ok ? r.json() : null))
                    .catch(() => null);

                const services = Array.isArray(svcRes?.dhubServices) ? svcRes.dhubServices : [];
                return {
                    kind: 'listing',
                    initialListingData: {
                        categoryName: data?.categoryName || cat.name || slugToTitle(cat.slug),
                        categorySlug: cat.slug,
                        subCategoryName: matchedSub.name,
                        subCategoryId: matchedSub._id,
                        services,
                    },
                };
            }
        }
    } catch {
        // Continue to service detail lookup
    }

    // 3. Service Single-View Detail (root slug, e.g. /peripheral-port-issues)
    if (!parentSlug) {
        try {
            const detailRes = await fetch(`${API_BASE_URL}/app/applience-repairs-website/dhub_service_details/${lastSlug}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
                next: { revalidate: 3600 },
            });
            if (detailRes.ok) {
                const detailData = await detailRes.json();
                if (detailData?.success) {
                    return { kind: 'detail', initialServiceData: detailData };
                }
            }
        } catch {
            // Fallback to client resolution
        }
    }

    return { kind: null };
}

export default async function RootCatchAllPage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const rawSlug = resolvedParams?.slug || [];
    const slugParts = Array.isArray(rawSlug) ? rawSlug : [rawSlug];
    const payload = await getInitialSlugPayload(slugParts);

    const lastSlug = slugParts[slugParts.length - 1] || '';
    const publicPath = `/${slugParts.join('/')}`;
    const canonicalUrl = `https://doorstephub.com${publicPath}`;

    let jsonLd = null;

    if (payload.kind === 'category' && payload.initialCategoryData) {
        const catData = payload.initialCategoryData;
        const catName = catData.categoryName || slugToTitle(lastSlug);
        const faqSchema = buildFaqPageSchema(getSeoFaqs({ name: catName }));
        jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                        { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                        { '@type': 'ListItem', position: 3, name: catName, item: canonicalUrl },
                    ],
                },
                {
                    '@type': 'CollectionPage',
                    name: catData.categoryTitle || catName,
                    url: canonicalUrl,
                    mainEntity: {
                        '@type': 'ItemList',
                        numberOfItems: catData.data.length,
                        itemListElement: catData.data.map((sub, idx) => ({
                            '@type': 'ListItem',
                            position: idx + 1,
                            name: sub.name,
                            url: `https://doorstephub.com/${lastSlug}/${sub.slug || sub._id}`,
                        })),
                    },
                },
                ...(faqSchema ? [faqSchema] : []),
            ],
        };
    } else if (payload.kind === 'listing' && payload.initialListingData) {
        const list = payload.initialListingData;
        const subSeo = getSubcategorySeo(list.subCategoryName, lastSlug, list.categoryName);
        const faqSchema = buildFaqPageSchema(getSeoFaqs({ name: list.subCategoryName || slugToTitle(lastSlug) }));
        jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                        { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                        ...(list.categorySlug
                            ? [{ '@type': 'ListItem', position: 3, name: list.categoryName, item: `https://doorstephub.com/${list.categorySlug}` }]
                            : []),
                        {
                            '@type': 'ListItem',
                            position: list.categorySlug ? 4 : 3,
                            name: list.subCategoryName || lastSlug,
                            item: canonicalUrl,
                        },
                    ],
                },
                {
                    '@type': 'CollectionPage',
                    name: subSeo.h1 || list.subCategoryName || lastSlug,
                    description: subSeo.description,
                    url: canonicalUrl,
                    mainEntity: {
                        '@type': 'ItemList',
                        numberOfItems: list.services.length,
                        itemListElement: list.services.slice(0, 30).map((svc, idx) => ({
                            '@type': 'ListItem',
                            position: idx + 1,
                            name: svc.name || svc.serviceName || svc.title,
                            url: `https://doorstephub.com/${svc.slug || svc._id}`,
                        })),
                    },
                },
                ...(faqSchema ? [faqSchema] : []),
            ],
        };
    } else if (payload.kind === 'detail' && payload.initialServiceData) {
        const d = payload.initialServiceData;
        const svc = d.data || d.storeData || {};
        const name = svc.name || svc.serviceName || d.seo?.title || slugToTitle(lastSlug);
        const rawPrice = Number(svc.serviceCharge || svc.price || svc.minPrice || d.storeData?.serviceCharge || 0);
        const cleanDesc = String(d.seo?.description || svc.description || '')
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const faqSchema = buildFaqPageSchema(getSeoFaqs({ name }));

        jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                        { '@type': 'ListItem', position: 2, name: 'Appliances', item: 'https://doorstephub.com/appliances' },
                        { '@type': 'ListItem', position: 3, name, item: canonicalUrl },
                    ],
                },
                {
                    '@type': 'Service',
                    name,
                    description: cleanDesc || `Book certified ${name} at your doorstep with Doorstep Hub.`,
                    provider: { '@type': 'Organization', name: 'Doorstep Hub', url: 'https://doorstephub.com' },
                    url: canonicalUrl,
                    ...(rawPrice > 0
                        ? {
                            offers: {
                                '@type': 'Offer',
                                priceCurrency: 'INR',
                                price: String(rawPrice),
                                availability: 'https://schema.org/InStock',
                            },
                        }
                        : {}),
                },
                ...(faqSchema ? [faqSchema] : []),
            ],
        };
    }

    const fallbackTitle = slugToTitle(lastSlug || 'Appliance Services');

    return (
        <>
            {jsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            )}
            <RootCatchAllPageClient
                initialCategoryData={payload.initialCategoryData || null}
                initialListingData={payload.initialListingData || null}
                initialServiceData={payload.initialServiceData || null}
            />
            {!payload.kind && (
                <SsrServiceOverview
                    title={fallbackTitle}
                    serviceType={fallbackTitle}
                    cityName="Your City"
                    headingTag="h1"
                />
            )}
        </>
    );
}
