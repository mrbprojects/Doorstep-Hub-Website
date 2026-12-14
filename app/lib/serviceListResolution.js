import { API_BASE_URL } from '../config/env.js';

const DEFAULT_TIMEOUT_MS = 5000;
const RESOLUTION_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes for authoritative results only
const MAX_CACHE_ENTRIES = 1000;

const categoryCache = new Map();
const providerCache = new Map();
const brandListCache = new Map();

const LEGACY_SERVICE_LIST_ALIASES = {
    'lg-washing-machine-repair-service-center': '/lg-appliance-repair-service-center',
    'haier-home-appliance-repair-service-center': '/haier-appliance-repair-service-center',
    'godrej-tv-repair-service-center': '/godrej-appliance-repair-service-center',
    'lenovo-computer-repair-service-center': '/lenovo-service-repair-center',
    'panasonic-refrigerator-repair-service-center': '/panasonic-appliance-repair-service-center',
    'samsung-led-tv-repair-services-in-vijayawada': '/samsung-appliance-repair-service-center/vijayawada',
    'tv-installation-wall-mount-services-bangalore': '/nearby/tv-installation-and-wall-mounting-service/bangalore',
    'popular-service': '/appliances/featured',
};

function getCached(map, key) {
    const entry = map.get(key);
    if (!entry) return null;
    if (Date.now() - entry.ts > RESOLUTION_CACHE_TTL_MS) {
        map.delete(key);
        return null;
    }
    return entry.value;
}

function setCached(map, key, value) {
    if (map.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = map.keys().next().value;
        if (oldestKey !== undefined) map.delete(oldestKey);
    }
    map.set(key, { value, ts: Date.now() });
}

export function clearServiceListResolutionCache() {
    categoryCache.clear();
    providerCache.clear();
    brandListCache.clear();
}

function normalizeSlug(value = '') {
    return String(value || '')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Resolves a /service-list/category/:slug request against the live categories API.
 * - Uses a 5-minute in-memory TTL cache for authoritative results to avoid repeated
 *   proxy API latency on TTFB.
 * - Never caches transient_error (5xx / timeout / network failure).
 */
export async function resolveServiceListCategory(rawSlug, fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) {
        return { action: 'not_found', authoritative: true };
    }

    if (slug === 'appliance-repair-services' || slug === 'appliance-repair-service') {
        return { action: 'redirect', destination: '/appliances/categories', authoritative: true };
    }

    if (fetchImpl === fetch) {
        const cached = getCached(categoryCache, slug);
        if (cached) return cached;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const res = await fetchImpl(`${API_BASE_URL}/app/applience-repairs-website/getallcategorys`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
            body: JSON.stringify({ lattitude: '17.3850', longitude: '78.4867' }),
            signal: controller.signal,
            next: { revalidate: 3600 },
        });

        if (!res || !res.ok) {
            return { action: 'transient_error', authoritative: false, status: res?.status || 500 };
        }

        const payload = await res.json();
        if (!payload?.success || !Array.isArray(payload.data)) {
            return { action: 'transient_error', authoritative: false };
        }

        const matched = payload.data.find((cat) => {
            if (!cat) return false;
            if (cat.status && String(cat.status).toLowerCase() !== 'active') return false;
            const catSlug = normalizeSlug(cat.slug);
            const catNameSlug = normalizeSlug(cat.name);
            return (catSlug && catSlug === slug) || (catNameSlug && catNameSlug === slug);
        });

        const result = matched
            ? {
                action: 'redirect',
                destination: `/${normalizeSlug(matched.slug || matched.name || slug)}`,
                category: matched,
                authoritative: true,
            }
            : { action: 'not_found', authoritative: true };

        if (fetchImpl === fetch) {
            setCached(categoryCache, slug, result);
        }
        return result;
    } catch {
        return { action: 'transient_error', authoritative: false };
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Checks whether a /service-list/:slug service center exists via the authoritative backend API.
 * - Uses a 5-minute in-memory TTL cache for authoritative results (exists: true or authoritative 404).
 * - Never caches transientError responses (timeouts, 5xx, network errors).
 */
export async function checkServiceCenterAvailability(rawSlug, fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const slug = String(rawSlug || '').trim();
    if (!slug) {
        return { exists: false, authoritative: true, reason: 'empty_slug' };
    }

    if (fetchImpl === fetch) {
        const cached = getCached(providerCache, slug);
        if (cached) return cached;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
        const res = await fetchImpl(
            `${API_BASE_URL}/app/applience-repairs-website/service_center_services/${encodeURIComponent(slug)}`,
            {
                method: 'GET',
                headers: { 'Accept': 'application/json' },
                signal: controller.signal,
                next: { revalidate: 300 },
            }
        );

        if (!res) {
            return { exists: true, authoritative: false, transientError: true };
        }

        if (res.status === 404) {
            const result = { exists: false, authoritative: true, reason: 'http_404' };
            if (fetchImpl === fetch) setCached(providerCache, slug, result);
            return result;
        }

        if (res.status >= 500 || !res.ok) {
            return { exists: true, authoritative: false, transientError: true, status: res.status };
        }

        const payload = await res.json();

        if (payload?.success === true && payload?.serviceCenter) {
            const result = { exists: true, authoritative: true, data: payload };
            if (fetchImpl === fetch) setCached(providerCache, slug, result);
            return result;
        }

        if (payload?.success === false && (/not\s*found/i.test(payload?.message || '') || !payload?.serviceCenter)) {
            const result = { exists: false, authoritative: true, reason: 'api_not_found' };
            if (fetchImpl === fetch) setCached(providerCache, slug, result);
            return result;
        }

        return { exists: true, authoritative: false, transientError: true };
    } catch {
        return { exists: true, authoritative: false, transientError: true };
    } finally {
        clearTimeout(timer);
    }
}

async function fetchActiveBrandsList(fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS) {
    if (fetchImpl === fetch) {
        const cached = getCached(brandListCache, '__all__');
        if (cached) return cached;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetchImpl(`${API_BASE_URL}/app/brands/all_brands`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            signal: controller.signal,
            next: { revalidate: 3600 },
        });
        if (!res || !res.ok) return null;
        const payload = await res.json();
        const list = Array.isArray(payload?.brands) ? payload.brands : [];
        if (fetchImpl === fetch && list.length > 0) {
            setCached(brandListCache, '__all__', list);
        }
        return list;
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

/**
 * Resource-aware resolver for /service-list/:slug.
 * Precedence:
 * 1. Exact active service center (service_center_services/:slug) -> render
 * 2. Confirmed legacy /service-list/:slug alias -> permanent redirect
 * 3. Active brand slug (brands/all_brands) -> permanent redirect to /{brandSlug}
 * 4. Active category slug (getallcategorys) -> permanent redirect to /{categorySlug}
 * 5. Authoritative missing resource -> not_found (HTTP 404)
 * 6. Transient backend failure -> render fallback (authoritative: false)
 */
export async function resolveServiceListSlug(rawSlug, fetchImpl = fetch, timeoutMs = DEFAULT_TIMEOUT_MS) {
    const slug = String(rawSlug || '').trim();
    if (!slug) {
        return { action: 'not_found', exists: false, authoritative: true, reason: 'empty_slug' };
    }

    const scResult = await checkServiceCenterAvailability(slug, fetchImpl, timeoutMs);
    if (scResult.transientError) {
        return { action: 'render', exists: true, authoritative: false, transientError: true };
    }
    if (scResult.exists) {
        return {
            action: 'render',
            resourceType: 'service_center',
            exists: true,
            authoritative: true,
            data: scResult.data,
        };
    }

    const normalized = normalizeSlug(slug);
    const aliasDest = LEGACY_SERVICE_LIST_ALIASES[normalized];
    if (aliasDest) {
        return {
            action: 'redirect',
            resourceType: 'legacy_alias',
            destination: aliasDest,
            exists: true,
            authoritative: true,
        };
    }

    const brands = await fetchActiveBrandsList(fetchImpl, timeoutMs);
    if (Array.isArray(brands)) {
        const matchedBrand = brands.find((b) => {
            if (!b) return false;
            if (b.status && String(b.status).toLowerCase() !== 'active') return false;
            return normalizeSlug(b.slug || b.name) === normalized;
        });
        if (matchedBrand) {
            const brandSlug = normalizeSlug(matchedBrand.slug || matchedBrand.name);
            return {
                action: 'redirect',
                resourceType: 'brand',
                destination: `/${brandSlug}`,
                exists: true,
                authoritative: true,
            };
        }
    }

    const catResolution = await resolveServiceListCategory(slug, fetchImpl, timeoutMs);
    if (catResolution.action === 'redirect' && catResolution.destination) {
        return {
            action: 'redirect',
            resourceType: 'category',
            destination: catResolution.destination,
            exists: true,
            authoritative: true,
        };
    }

    return {
        action: 'not_found',
        exists: false,
        authoritative: true,
        reason: scResult.reason || 'not_found',
    };
}
