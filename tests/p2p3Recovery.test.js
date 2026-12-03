import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { resolveLegacyOrRetiredPath } from '../app/lib/legacyRouting.js';

describe('P2: Selective /index.php/* classification (no blanket 410)', () => {
    it('returns 410 Gone for retired PHP action/API endpoints', () => {
        for (const p of ['index.php/subscription/apply-coupon', 'index.php/buyer/chat-name-search', 'index.php/service-list/service-review-add']) {
            const res = resolveLegacyOrRetiredPath(p);
            assert.equal(res?.action, 'gone');
            assert.equal(res?.status, 410);
        }
    });

    it('returns 308 Permanent Redirect for historical public PHP pages', () => {
        assert.deepEqual(resolveLegacyOrRetiredPath('index.php/appliance-repair-services'), {
            action: 'redirect', status: 308, destination: '/appliances',
        });
        assert.deepEqual(resolveLegacyOrRetiredPath('index.php/hyderabad-service-center'), {
            action: 'redirect', status: 308, destination: '/appliances-repair-service-center-hyderabad',
        });
        assert.deepEqual(resolveLegacyOrRetiredPath('index.php/blog/benifits-of-doorstep-services'), {
            action: 'redirect', status: 308, destination: '/knowledge/benifits-of-doorstep-services',
        });
        assert.deepEqual(resolveLegacyOrRetiredPath('index.php/service-list/mi-electronic-appliance-repair-service-center'), {
            action: 'redirect', status: 308, destination: '/service-list/mi-electronic-appliance-repair-service-center',
        });
    });

    it('returns 404 for retired numeric seller and sub-category PHP routes', () => {
        assert.equal(resolveLegacyOrRetiredPath('index.php/service-list/seller/all-services/394')?.status, 404);
        assert.equal(resolveLegacyOrRetiredPath('index.php/service-list/sub-category/microwave-oven-repair-services')?.status, 404);
    });
});

describe('P3: Streamed NEXT_NOT_FOUND & Soft 404 safeguards', () => {
    it('resolves legacy media, chat, numeric-ID, and home-services routes before SSR streaming', () => {
        assert.equal(resolveLegacyOrRetiredPath('content/stream/bf3a54dee51af562.mp4')?.status, 404);
        assert.equal(resolveLegacyOrRetiredPath('chat/user/login')?.status, 410);
        assert.equal(resolveLegacyOrRetiredPath('tv-display-problem/hyderabad/19')?.status, 404);
        assert.equal(resolveLegacyOrRetiredPath('sony-tv-repair-service-center/Hyderabad/19')?.status, 404);
        assert.equal(resolveLegacyOrRetiredPath('home-services/tv-service-repair/hyderabad')?.destination, '/tv-repair-services');
    });

    it('ensures religious-services/[slug] and spa-salon/category/[slug] render an SSR H1', () => {
        const relSrc = fs.readFileSync('app/religious-services/[slug]/page.js', 'utf8');
        const spaSrc = fs.readFileSync('app/spa-salon/category/[slug]/page.js', 'utf8');
        assert.ok(relSrc.includes('<h1>'));
        assert.ok(spaSrc.includes('<h1'));
    });
});
