import React from 'react';
import { redirect } from 'next/navigation';
import { API_BASE_URL } from '@/config/env';
import {
    HELP_CATEGORIES,
    getCategoryBySlug,
    normalizeArticle
} from '@/components/help-center/helpCenterData';
import CategoryPageClient from './CategoryPageClient';


export const revalidate = 3600;

/**
 * Fetch all articles from the backend API for SSR
 */
async function fetchCategoryData(categorySlug) {
    const category = getCategoryBySlug(categorySlug);
    let allArticles = [];
    let settings = null;

    try {
        // 1. Fetch articles from backend API
        const res = await fetch(`${API_BASE_URL}/app/applience-repairs-website/knowledge-base?limit=100`, {
            next: { revalidate: 3600 }
        }).catch(() => null);

        if (res && res.ok) {
            const data = await res.json();
            if (data?.success && Array.isArray(data.data)) {
                allArticles = data.data.map(item => normalizeArticle(item)).filter(Boolean);
            }
        }

        // 2. Fetch global settings for support contacts
        const settingsRes = await fetch(`${API_BASE_URL}/app/get_global_settings`, {
            next: { revalidate: 3600 }
        }).catch(() => null);

        if (settingsRes && settingsRes.ok) {
            const sData = await settingsRes.json();
            if (sData?.policy) {
                settings = sData.policy;
            }
        }
    } catch (err) {
        console.error('Error fetching category data in SSR:', err);
    }

    // Compute category counts dynamically across all categories
    const categoryCounts = {};
    HELP_CATEGORIES.forEach(cat => {
        categoryCounts[cat.slug] = 0;
    });

    allArticles.forEach(art => {
        const catSlug = art.categorySlug || 'appliance-repair';
        if (categoryCounts[catSlug] !== undefined) {
            categoryCounts[catSlug] += 1;
        } else {
            categoryCounts['appliance-repair'] = (categoryCounts['appliance-repair'] || 0) + 1;
        }
    });

    return { category, allArticles, categoryCounts, settings };
}

const CATEGORY_SEO_OVERRIDES = {
    'appliance-repair': {
        title: 'Appliance Repair Guides, Troubleshooting & Cost Tips | Doorstep Hub Help Center',
        keywords: ['appliance repair guides', 'ac troubleshooting', 'fridge not cooling', 'washing machine repair tips', 'doorstep hub help center'],
    },
    'salon-beauty-services': {
        title: 'Salon & Beauty at Home Guides, Hygiene & Care Tips | Doorstep Hub Help Center',
        keywords: ['salon at home guides', 'beauty care tips', 'facial and waxing guide', 'doorstep salon safety', 'doorstep hub help center'],
    },
    'pet-care-services': {
        title: 'Pet Care & Home Grooming Guides for Dogs & Cats | Doorstep Hub Help Center',
        keywords: ['pet grooming guides', 'dog bathing at home', 'cat care tips', 'pet care safety', 'doorstep hub help center'],
    },
    'pg-hostel': {
        title: 'PG & Hostel Booking Guides, Rent & Safety Checklists | Doorstep Hub Help Center',
        keywords: ['pg booking guide', 'hostel safety checklist', 'pg deposit rules', 'coliving guide', 'doorstep hub help center'],
    },
    'pooja-religious-services': {
        title: 'Pooja, Vedic Rituals & Pandit Booking Guides | Doorstep Hub Help Center',
        keywords: ['pooja samagri checklist', 'vedic rituals guide', 'book pandit guide', 'griha pravesh pooja tips', 'doorstep hub help center'],
    },
    'buy-sell-old-things': {
        title: 'Buy & Sell Used Goods Guides, Valuation & Safe Pickup Tips | Doorstep Hub Help Center',
        keywords: ['buy sell old things guide', 'used appliance valuation', 'safe doorstep pickup', 'second hand marketplace safety', 'doorstep hub help center'],
    },
};

export async function generateMetadata({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const categorySlug = resolvedParams?.categorySlug || 'appliance-repair';
    const category = getCategoryBySlug(categorySlug);
    const seoOverride = CATEGORY_SEO_OVERRIDES[categorySlug];

    const title = seoOverride?.title || `${category.name} Guides & FAQs | Doorstep Hub Help Center`;
    const description = category.description || `Browse Doorstep Hub guides, checklists, and expert answers for ${category.name}.`;
    const canonical = `https://doorstephub.com/help-center/${categorySlug}`;

    return {
        title,
        description,
        keywords: seoOverride?.keywords || [
            category.name.toLowerCase(),
            `${category.name.toLowerCase()} guides`,
            `${category.name.toLowerCase()} help`,
            'doorstep hub help center',
        ],
        alternates: {
            canonical,
        },
        openGraph: {
            title,
            description,
            url: canonical,
            type: 'website',
            images: [
                {
                    url: `https://doorstephub.com${category.heroImage}`,
                    width: 1200,
                    height: 630,
                    alt: `${category.name} Guides Doorstep Hub`,
                },
            ],
            siteName: 'Doorstep Hub',
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [`https://doorstephub.com${category.heroImage}`],
        },
    };
}

export default async function HelpCategoryPage({ params }) {
    const resolvedParams = (params && typeof params.then === 'function') ? await params : params;
    const categorySlug = resolvedParams?.categorySlug || 'appliance-repair';


    const { category, allArticles, categoryCounts, settings } = await fetchCategoryData(categorySlug);

    // If not a recognized category, check if it's an article slug and redirect to detail page
    const isCategory = HELP_CATEGORIES.some(c => c.slug === categorySlug);
    if (!isCategory) {
        const matchingArticle = allArticles.find(a => a.slug === categorySlug);
        if (matchingArticle) {
            redirect(`/help-center/appliance-repair/${categorySlug}`);
        }
    }

    // Schema.org BreadcrumbList + CollectionPage + ItemList
    const categoryArticles = allArticles.filter(a => a.categorySlug === categorySlug);
    const collectionSchema = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://doorstephub.com' },
                    { '@type': 'ListItem', position: 2, name: 'Help Center', item: 'https://doorstephub.com/help-center' },
                    { '@type': 'ListItem', position: 3, name: category.name, item: `https://doorstephub.com/help-center/${categorySlug}` },
                ],
            },
            {
                '@type': 'CollectionPage',
                name: category.heroTitle || `${category.name} Help Center`,
                description: category.description,
                url: `https://doorstephub.com/help-center/${categorySlug}`,
                publisher: {
                    '@type': 'Organization',
                    name: 'Doorstep Hub',
                    logo: {
                        '@type': 'ImageObject',
                        url: 'https://doorstephub.com/d-hub-logo.png'
                    }
                },
                ...(categoryArticles.length > 0 ? {
                    mainEntity: {
                        '@type': 'ItemList',
                        numberOfItems: categoryArticles.length,
                        itemListElement: categoryArticles.slice(0, 20).map((art, idx) => ({
                            '@type': 'ListItem',
                            position: idx + 1,
                            name: art.title,
                            url: `https://doorstephub.com/help-center/${categorySlug}/${art.slug}`,
                        })),
                    },
                } : {}),
            },
        ],
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }}
            />
            <CategoryPageClient
                categorySlug={categorySlug}
                initialCategory={category}
                initialArticles={allArticles}
                initialCategoryCounts={categoryCounts}
                initialSettings={settings}
            />
        </>
    );
}
