"use strict";

/**
 * Selective P2/P3 legacy PHP, retired endpoint, and streamed-404 pre-router.
 * Keeps proxy.js fast and zero-DB while preventing legacy non-HTML/retired paths
 * from falling into app/[...slug] and streaming HTTP 200 NEXT_NOT_FOUND.
 */
export function resolveLegacyOrRetiredPath(normalizedPath = '') {
    const clean = String(normalizedPath || '').replace(/^\/+/, '');
    if (!clean) return null;

    // 1. Selective /index.php/* classification (NO blanket 410)
    if (clean === 'index.php' || clean.startsWith('index.php/')) {
        const sub = clean.replace(/^index\.php\/?/, '');

        // Retired transactional / action PHP endpoints -> 410 Gone
        if (
            sub.startsWith('subscription/') ||
            sub.startsWith('buyer/') ||
            sub === 'service-list/service-review-add'
        ) {
            return { action: 'gone', status: 410, reason: 'retired_php_action_endpoint' };
        }

        // Retired numeric seller or sub-category PHP routes -> 404
        if (
            sub.startsWith('service-list/sub-category/') ||
            sub.startsWith('service-list/seller/')
        ) {
            return { action: 'not_found', status: 404, reason: 'retired_php_listing_route' };
        }

        // Historical public PHP pages with canonical equivalents -> 308 Permanent Redirect
        if (sub === 'appliance-repair-services') {
            return { action: 'redirect', status: 308, destination: '/appliances' };
        }
        if (sub === 'hyderabad-service-center') {
            return { action: 'redirect', status: 308, destination: '/appliances-repair-service-center-hyderabad' };
        }
        if (sub === 'blog' || sub.startsWith('blog/category/')) {
            return { action: 'redirect', status: 308, destination: '/knowledge' };
        }
        if (sub.startsWith('blog/')) {
            const blogSlug = sub.slice('blog/'.length).split('/')[0];
            return { action: 'redirect', status: 308, destination: blogSlug ? `/knowledge/${blogSlug}` : '/knowledge' };
        }
        if (sub.startsWith('service-list/category/')) {
            const catSlug = sub.slice('service-list/category/'.length).split('/')[0];
            if (catSlug === 'appliance-repair-service' || catSlug === 'appliance-repair-services') {
                return { action: 'redirect', status: 308, destination: '/appliances/categories' };
            }
            return { action: 'redirect', status: 308, destination: catSlug ? `/service-list/category/${catSlug}` : '/appliances/categories' };
        }
        if (sub.startsWith('service-list/book-now/')) {
            const bookSlug = sub.slice('service-list/book-now/'.length).split('/')[0];
            return { action: 'redirect', status: 308, destination: bookSlug ? `/service-list/book-now/${bookSlug}` : '/appliances' };
        }
        if (sub.startsWith('service-list/')) {
            const slSlug = sub.slice('service-list/'.length).split('/')[0];
            return { action: 'redirect', status: 308, destination: slSlug ? `/service-list/${slSlug}` : '/appliance-repairs/services-centers' };
        }

        return { action: 'not_found', status: 404, reason: 'unmatched_legacy_php_route' };
    }

    // 2. Legacy retired media/chat endpoints that previously streamed 200 NEXT_NOT_FOUND
    if (clean.startsWith('content/stream/')) {
        return { action: 'not_found', status: 404, reason: 'legacy_media_stream_removed' };
    }
    if (clean === 'chat/user/login' || clean.startsWith('chat/user/')) {
        return { action: 'gone', status: 410, reason: 'retired_php_chat_endpoint' };
    }

    // 3. Legacy 3-segment numeric-ID service routes (e.g. /tv-display-problem/hyderabad/19)
    if (/^[^/]+\/[^/]+\/\d+$/.test(clean)) {
        return { action: 'not_found', status: 404, reason: 'legacy_numeric_id_route' };
    }

    // 4. Legacy /home-services/* path
    if (clean === 'home-services/tv-service-repair/hyderabad') {
        return { action: 'redirect', status: 308, destination: '/tv-repair-services' };
    }

    return null;
}
