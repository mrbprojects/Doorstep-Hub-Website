import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveServiceListCategory, checkServiceCenterAvailability } from '../app/lib/serviceListResolution.js';

const MOCK_CATEGORIES = [
    { _id: '1', name: 'AC Repair', slug: 'ac-repair-services', status: 'active' },
    { _id: '2', name: 'Computer Repair', slug: 'computer-repair-services', status: 'active' },
    { _id: '3', name: 'Refrigerator Repair', slug: 'refrigerator-repair-services', status: 'active' },
    { _id: '4', name: 'Archived Service', slug: 'archived-service', status: 'inactive' },
];

test('TASK 1: /service-list/category/:slug routing resolution', async (t) => {
    await t.test('redirects valid computer-repair-services to /computer-repair-services', async () => {
        const mockFetch = async () => ({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: MOCK_CATEGORIES }),
        });
        const res = await resolveServiceListCategory('computer-repair-services', mockFetch);
        assert.equal(res.action, 'redirect');
        assert.equal(res.destination, '/computer-repair-services');
        assert.equal(res.authoritative, true);
    });

    await t.test('redirects valid appliance category ac-repair-services to /ac-repair-services', async () => {
        const mockFetch = async () => ({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: MOCK_CATEGORIES }),
        });
        const res = await resolveServiceListCategory('ac-repair-services', mockFetch);
        assert.equal(res.action, 'redirect');
        assert.equal(res.destination, '/ac-repair-services');
        assert.equal(res.authoritative, true);
    });

    await t.test('redirects appliance-repair-services alias to /appliances/categories', async () => {
        const res = await resolveServiceListCategory('appliance-repair-services');
        assert.equal(res.action, 'redirect');
        assert.equal(res.destination, '/appliances/categories');
    });

    await t.test('returns authoritative not_found for nonexistent or inactive category', async () => {
        const mockFetch = async () => ({
            ok: true,
            status: 200,
            json: async () => ({ success: true, data: MOCK_CATEGORIES }),
        });
        const invalidRes = await resolveServiceListCategory('nonexistent-fake-category', mockFetch);
        assert.equal(invalidRes.action, 'not_found');
        assert.equal(invalidRes.authoritative, true);

        const inactiveRes = await resolveServiceListCategory('archived-service', mockFetch);
        assert.equal(inactiveRes.action, 'not_found');
        assert.equal(inactiveRes.authoritative, true);
    });

    await t.test('returns transient_error (NOT 404) when categories API returns 500 or times out', async () => {
        const res500 = await resolveServiceListCategory('computer-repair-services', async () => ({
            ok: false,
            status: 500,
        }));
        assert.equal(res500.action, 'transient_error');
        assert.equal(res500.authoritative, false);

        const resTimeout = await resolveServiceListCategory('computer-repair-services', async () => {
            throw new DOMException('Aborted', 'AbortError');
        });
        assert.equal(resTimeout.action, 'transient_error');
        assert.equal(resTimeout.authoritative, false);
    });
});

test('TASK 2: /service-list/:slug provider existence & Soft 404 safeguards', async (t) => {
    await t.test('returns exists: true for valid provider even if services list is empty', async () => {
        const mockFetch = async () => ({
            ok: true,
            status: 200,
            json: async () => ({
                success: true,
                serviceCenter: { business_name: 'Sri Venkateswara Appliance Services', slug: 'sri-venkateswara' },
                services: [],
            }),
        });
        const res = await checkServiceCenterAvailability('sri-venkateswara', mockFetch);
        assert.equal(res.exists, true);
        assert.equal(res.authoritative, true);
    });

    await t.test('returns authoritative exists: false on API "Service center not found"', async () => {
        const mockFetch = async () => ({
            ok: true,
            status: 200,
            json: async () => ({ success: false, message: 'Service center not found' }),
        });
        const res = await checkServiceCenterAvailability('computer-repair-service-center-vizag', mockFetch);
        assert.equal(res.exists, false);
        assert.equal(res.authoritative, true);
        assert.equal(res.reason, 'api_not_found');
    });

    await t.test('returns authoritative exists: false on HTTP 404', async () => {
        const mockFetch = async () => ({ ok: false, status: 404 });
        const res = await checkServiceCenterAvailability('missing-center', mockFetch);
        assert.equal(res.exists, false);
        assert.equal(res.authoritative, true);
        assert.equal(res.reason, 'http_404');
    });

    await t.test('NEVER returns 404 on upstream 500/502/503, timeout, or network failure', async () => {
        for (const status of [500, 502, 503]) {
            const res = await checkServiceCenterAvailability('sri-venkateswara', async () => ({ ok: false, status }));
            assert.equal(res.exists, true);
            assert.equal(res.authoritative, false);
            assert.equal(res.transientError, true);
        }

        const timeoutRes = await checkServiceCenterAvailability('sri-venkateswara', async () => {
            throw new DOMException('The operation was aborted', 'AbortError');
        });
        assert.equal(timeoutRes.exists, true);
        assert.equal(timeoutRes.authoritative, false);
        assert.equal(timeoutRes.transientError, true);

        const netErrRes = await checkServiceCenterAvailability('sri-venkateswara', async () => {
            throw new Error('ECONNRESET');
        });
        assert.equal(netErrRes.exists, true);
        assert.equal(netErrRes.authoritative, false);
        assert.equal(netErrRes.transientError, true);
    });
});
