import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { isAdSenseEligiblePath, isValidSlot } from '../app/config/adsense.js';

describe('AdSense Script & Slot Exclusion Compliance', () => {
  it('blocks transactional, checkout, booking, dashboard, search, and dev routes', () => {
    const blockedRoutes = [
      '/appliances/cart',
      '/appliances/checkout',
      '/appliances/booking',
      '/appliances/payment-failed',
      '/services/cart',
      '/services/checkout',
      '/pghostels/cart',
      '/pghostels/booking/confirm',
      '/spa-salon/cart',
      '/religious-services/cart',
      '/partner/dashboard',
      '/account/wallet',
      '/sell-buy/dashboard',
      '/sell-buy/post-ad',
      '/sell-buy/chat',
      '/sell-buy/search',
      '/notifications',
      '/results',
      '/logo-test',
      '/privacy-policy',
      '/terms-conditions',
      '/refund-policy',
      '/contact-us',
      '/faqs',
    ];

    for (const route of blockedRoutes) {
      assert.equal(isAdSenseEligiblePath(route), false, `Expected ${route} to be excluded from AdSense`);
    }
  });

  it('allows eligible public content and marketplace routes', () => {
    const allowedRoutes = [
      '/',
      '/appliances',
      '/appliances/categories',
      '/service-list/home-touch-appliance-repair-services-hebbal-bangalore',
      '/sell-buy',
      '/sell-buy/electronics',
      '/help-center',
      '/help-center/appliance-repair/some-article',
    ];

    for (const route of allowedRoutes) {
      assert.equal(isAdSenseEligiblePath(route), true, `Expected ${route} to be eligible for AdSense`);
    }
  });

  it('validates numeric AdSense slot IDs strictly', () => {
    assert.equal(isValidSlot('1234567890'), true);
    assert.equal(isValidSlot(''), false);
    assert.equal(isValidSlot('abc123'), false);
    assert.equal(isValidSlot(null), false);
  });
});
