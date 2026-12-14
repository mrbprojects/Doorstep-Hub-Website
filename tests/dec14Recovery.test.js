import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolveLegacyOrRetiredPath } from '../app/lib/legacyRouting.js';
import { resolveServiceListSlug } from '../app/lib/serviceListResolution.js';
import { metadata as bookNowLayoutMetadata } from '../app/service-list/book-now/layout.js';
import { checkKnowledgeArticleAvailability, clearKnowledgeResolutionCache } from '../app/lib/knowledgeResolution.js';

function decodeHtmlEntities(str = '') {
    return String(str)
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");
}

describe('Dec 14 Targeted SEO Recovery', () => {
    it('P0: redirects /index.php/service-list/category/appliance-repair-service directly to /appliances/categories', () => {
        assert.deepEqual(resolveLegacyOrRetiredPath('index.php/service-list/category/appliance-repair-service'), {
            action: 'redirect',
            status: 308,
            destination: '/appliances/categories',
        });
        assert.deepEqual(resolveLegacyOrRetiredPath('index.php/service-list/category/ac-repair-services'), {
            action: 'redirect',
            status: 308,
            destination: '/service-list/category/ac-repair-services',
        });
    });

    it('P1: redirects panasonic-refrigerator-repair-service-center and popular-service aliases', async () => {
        const mockFetch = async () => new Response(JSON.stringify({ success: false, message: 'Service center not found' }), { status: 404 });
        const panRes = await resolveServiceListSlug('panasonic-refrigerator-repair-service-center', mockFetch);
        assert.equal(panRes.action, 'redirect');
        assert.equal(panRes.destination, '/panasonic-appliance-repair-service-center');

        const popRes = await resolveServiceListSlug('popular-service', mockFetch);
        assert.equal(popRes.action, 'redirect');
        assert.equal(popRes.destination, '/appliances/featured');
    });

    it('P1: aligns /service-list/book-now HTML meta robots with HTTP X-Robots-Tag noindex, nofollow', () => {
        assert.deepEqual(bookNowLayoutMetadata.robots, { index: false, follow: false });
        const slugLayoutSrc = fs.readFileSync('app/service-list/book-now/[slug]/layout.js', 'utf8');
        assert.ok(slugLayoutSrc.includes('robots: { index: false, follow: false }'));
    });

    it('P1: verifies Knowledge article page calls notFound() for missing articles and preserves fallback canonical', () => {
        const src = fs.readFileSync('app/knowledge/[slug]/page.js', 'utf8');
        assert.ok(src.includes("data?.status === 'not_found'"));
        assert.ok(src.includes('notFound()'));
        assert.ok(src.includes('alternates: { canonical: fallbackCanonical }'));
    });

    it('P1: checks Knowledge article availability returning 404 for missing and 200-safe on 500', async () => {
        clearKnowledgeResolutionCache();
        const mockOk = async () => new Response(JSON.stringify({ success: true, data: [{ slug: 'existing-guide' }] }), { status: 200 });
        assert.equal((await checkKnowledgeArticleAvailability('existing-guide', mockOk)).exists, true);
        const missing = await checkKnowledgeArticleAvailability('types-of-ssd-for-laptops-and-their-differences', mockOk);
        assert.equal(missing.exists, false);
        assert.equal(missing.authoritative, true);

        const mockErr = async () => new Response('ERR', { status: 500 });
        const transient = await checkKnowledgeArticleAvailability('any-slug', mockErr);
        assert.equal(transient.authoritative, false);
        assert.equal(transient.transientError, true);
    });

    it('decodes HTML entity ampersands in canonical URLs accurately', () => {
        const rawHtmlCanon = 'https://doorstephub.com/nearby/spa-&amp;-saloons/hyderabad';
        assert.equal(decodeHtmlEntities(rawHtmlCanon), 'https://doorstephub.com/nearby/spa-&-saloons/hyderabad');
    });
});
