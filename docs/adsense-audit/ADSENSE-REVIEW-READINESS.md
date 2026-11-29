# Doorstep Hub — Google AdSense Review Readiness

**Audit & Implementation Date:** 2026-11-29  
**Final Readiness Verdict:** **NEEDS MORE WORK (Pending Production Deployment & External Google Search Console Verification)**  
**Action:** **STOP before production deployment or AdSense resubmission.** Await final stakeholder review and deploy approved changes to production first.

---

## 1. Files Modified / Created Today (AdSense Recovery Implementation)
- `app/config/adsense.js` — Expanded `isAdSenseEligiblePath` route exclusions.
- `app/sell-buy/[slug]/page-client.jsx` — Gated `categoryTop` ad on `!isLoading && listings.length >= 2`.
- `app/sell-buy/page-client.jsx` — Moved `sellBuyTop` below `<SellBuyHowItWorks />` + **Buyer & Seller Safety Checklist**.
- `app/components/appliances/StoreDetailPage.jsx` — Gated `AdSenseUnit` on `centerData && services.length > 0`.
- `app/logo-test/layout.js` — Added scoped `robots: { index: false, follow: false }`.
- `app/robots.js` — Removed `/logo-test` from `disallow` so Google can read `noindex`.
- `app/lib/seo/brandCityAvailability.js` — Added conditional city/category/brand inventory availability check.
- `app/[citySlug]/[categorySlug]/[brandSlug]/page.js` — Applied conditional `noindex, follow` (0 active services) and `404` (invalid brand/params).
- `app/appliances/repair-service/[citySlug]/[categorySlug]/[brandSlug]/page.js` — Applied conditional `noindex, follow` (0 active services) and `404` (invalid brand/params).
- `app/knowledge/[slug]/page.js` — Unified `alternates.canonical` to `/help-center/{categorySlug}/{slug}`.
- `app/help-center/[categorySlug]/[articleSlug]/ArticlePageClient.jsx` — Added contextual internal links to Doorstep Hub service pages.
- `tests/adsenseCompliance.test.js` — Added unit tests for `isAdSenseEligiblePath` and `isValidSlot`.
- `docs/adsense-audit/CITY-BRAND-INDEXING-MATRIX.md` — Generated URL-level decision matrix.

---

## 2. Test & Build Evidence
- **Core + AdSense Compliance Unit Tests:** `191/191` passed across 37 suites.
- **Production Build (`npm run build`):** Exited with code `0` (all static + dynamic routes compiled cleanly).

---

## 3. Remaining External Blockers Before AdSense Resubmission
1. **Deploy approved changes to Vercel production** (not deployed per strict safety rules).
2. **Inspect Google Search Console** (*Indexed*, *Crawled – currently not indexed*, *Discovered – currently not indexed*, *Manual Actions*, *Sitemap* status) after deployment.
3. **Continue expanding original Help Center guides** over time as new service verticals grow.
