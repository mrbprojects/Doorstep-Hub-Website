import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
    resolveServiceListSlug,
    clearServiceListResolutionCache,
} from '../app/lib/serviceListResolution.js';
import {
    normalizeDisplayLabel,
    encodeDisplayParam,
    buildCleanQueryUrl,
} from '../app/lib/urlHelpers.js';
import { getStaticSitemapEntries } from '../app/lib/seo/sitemapManager.js';

describe('P0: /service-list/[slug] resource-aware resolution', () => {
    beforeEach(() => {
        clearServiceListResolutionCache();
    });

    it('renders valid active service center directly', async () => {
        const mockFetch = async (url) => {
            if (url.includes('/service_center_services/valid-center')) {
                return new Response(JSON.stringify({ success: true, serviceCenter: { name: 'Valid Center' } }), { status: 200 });
            }
            return new Response(JSON.stringify({ success: false }), { status: 404 });
        };
        const res = await resolveServiceListSlug('valid-center', mockFetch);
        assert.equal(res.action, 'render');
        assert.equal(res.resourceType, 'service_center');
        assert.equal(res.exists, true);
    });

    it('redirects active brand slug (sony-tv-repair-service-center) when not a service center', async () => {
        const mockFetch = async (url) => {
            if (url.includes('/service_center_services/')) {
                return new Response(JSON.stringify({ success: false, message: 'Service center not found' }), { status: 404 });
            }
            if (url.includes('/app/brands/all_brands')) {
                return new Response(JSON.stringify({
                    success: true,
                    brands: [{ _id: '1', name: 'Sony', slug: 'sony-tv-repair-service-center', status: 'active' }],
                }), { status: 200 });
            }
            return new Response(JSON.stringify({ success: false }), { status: 404 });
        };
        const res = await resolveServiceListSlug('sony-tv-repair-service-center', mockFetch);
        assert.equal(res.action, 'redirect');
        assert.equal(res.resourceType, 'brand');
        assert.equal(res.destination, '/sony-tv-repair-service-center');
    });

    it('redirects known legacy /service-list/ aliases to canonical destinations', async () => {
        const mockFetch = async () => new Response(JSON.stringify({ success: false, message: 'Service center not found' }), { status: 404 });
        const expected = {
            'lg-washing-machine-repair-service-center': '/lg-appliance-repair-service-center',
            'haier-home-appliance-repair-service-center': '/haier-appliance-repair-service-center',
            'godrej-tv-repair-service-center': '/godrej-appliance-repair-service-center',
            'lenovo-computer-repair-service-center': '/lenovo-service-repair-center',
            'samsung-led-tv-repair-services-in-vijayawada': '/samsung-appliance-repair-service-center/vijayawada',
            'tv-installation-wall-mount-services-bangalore': '/nearby/tv-installation-and-wall-mounting-service/bangalore',
        };
        for (const [slug, dest] of Object.entries(expected)) {
            const res = await resolveServiceListSlug(slug, mockFetch);
            assert.equal(res.action, 'redirect');
            assert.equal(res.destination, dest);
        }
    });

    it('returns authoritative not_found for genuinely missing brands/slugs', async () => {
        const mockFetch = async (url) => {
            if (url.includes('/app/brands/all_brands')) {
                return new Response(JSON.stringify({ success: true, brands: [] }), { status: 200 });
            }
            if (url.includes('/getallcategorys')) {
                return new Response(JSON.stringify({ success: true, data: [] }), { status: 200 });
            }
            return new Response(JSON.stringify({ success: false, message: 'Service center not found' }), { status: 404 });
        };
        for (const slug of ['toshiba-tv-repair-service-center', 'vu-tv-repair-service-center', 'mitsubishi-ac-repair-service-center']) {
            const res = await resolveServiceListSlug(slug, mockFetch);
            assert.equal(res.action, 'not_found');
            assert.equal(res.authoritative, true);
        }
    });

    it('never returns 404 on transient 500 or network failure', async () => {
        const mockFetch = async () => new Response('Server Error', { status: 500 });
        const res = await resolveServiceListSlug('any-slug', mockFetch);
        assert.equal(res.action, 'render');
        assert.equal(res.authoritative, false);
        assert.equal(res.transientError, true);
    });
});

describe('P1: Malformed URL normalization & sitemap static hygiene', () => {
    it('normalizes newlines, tabs, and repeated spaces while preserving apostrophes & Unicode', () => {
        assert.equal(normalizeDisplayLabel("  Women's \nSaloon  "), "Women's Saloon");
        assert.equal(normalizeDisplayLabel("Men’s\r\n\tHair   cut"), "Men’s Hair cut");
        assert.equal(encodeDisplayParam("Dosham \nRemedies"), "Dosham%20Remedies");
    });

    it('builds clean query URLs without double-encoding or altering opaque IDs', () => {
        const url = buildCleanQueryUrl('/services/category/6957b7b19845df17d6010e23', {
            name: "Women's \nSaloon",
            page: 2,
        });
        assert.equal(url, '/services/category/6957b7b19845df17d6010e23?name=Women%27s+Saloon&page=2');
        assert.ok(!url.includes('%0A'));
    });

    it('excludes non-canonical /appliances/centers from static sitemap entries', () => {
        const urls = getStaticSitemapEntries().map((e) => e.url);
        assert.ok(!urls.includes('https://doorstephub.com/appliances/centers'));
        assert.ok(urls.includes('https://doorstephub.com/appliance-repairs/services-centers'));
    });
});
