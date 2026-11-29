# Doorstep Hub — Google AdSense Low Value Content Recovery: Executive Summary

**Audit & Implementation Date:** 2026-11-29  
**Website:** `https://doorstephub.com`  
**Stack:** Next.js 16 (App Router on Vercel) + Node.js API (`https://api.doorstephub.com`)  
**Final Verdict:** **NEEDS MORE WORK (External GSC Verification & Production Deployment Pending)** — All approved code-level Priority 1 & 2 improvements have been implemented and verified locally (`191/191` unit tests pass, `npm run build` exit code `0`). Do **not** submit for AdSense review until deployed to production and verified in Google Search Console.

---

## 1. Approved Improvements Implemented

| Issue ID | Affected URL / Scope | Problem | Evidence | Root Cause | Implemented Fix | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ADS-01** | `/appliances/cart`, `/services/checkout`, `/pghostels/booking/*`, `/partner/*`, `/notifications`, `/results`, `/sell-buy/search`, `/logo-test` | `adsbygoogle.js` was eligible on nested vertical transactional, partner, search, utility, and dev routes. | `app/config/adsense.js` previously matched only root `/cart`, `/checkout`, `/booking`. | Regexes lacked `(.*\/)?` prefix and omitted `/partner`, `/notifications`, `/results`, `/logo-test`. | Expanded `excludedPatterns` in `app/config/adsense.js` and added unit coverage in `tests/adsenseCompliance.test.js`. | **Implemented & Tested** |
| **ADS-02** | `/sell-buy/[slug]` & `/service-list/[slug]` | `AdSenseUnit` could mount during loading or empty-state renders. | `app/sell-buy/[slug]/page-client.jsx:66`, `StoreDetailPage.jsx:2256`. | Unconditional `<AdSenseUnit />` render. | Gated `categoryTop` on `!isLoading && listings.length >= 2` and `StoreDetailPage` unit on `centerData && services.length > 0`. | **Implemented & Tested** |
| **ADS-03** | `/logo-test` | Dev test route was indexed / blocked by `robots.txt` (`disallow`) preventing Google from reading `noindex`. | `app/logo-test/layout.js` + `app/robots.js`. | Route was disallowed in `robots.js` after adding `noindex`. | Scoped `robots: { index: false, follow: false }` exclusively in `app/logo-test/layout.js` (not inherited by root) and removed `/logo-test` from `app/robots.js` disallow so crawlers can read `noindex`. | **Implemented & Verified** |
| **ADS-04** | `/sell-buy` | `sellBuyTop` ad rendered near the top of the feed above buyer guidance. | `app/sell-buy/page-client.jsx:413`. | Early placement above category/safety content. | Moved `sellBuyTop` below `<SellBuyHowItWorks />` and added an authentic 3-point **Buyer & Seller Safety Checklist**. | **Implemented & Tested** |
| **CNT-01** | `/{citySlug}/{categorySlug}/{brandSlug}` & `/appliances/repair-service/{citySlug}/{categorySlug}/{brandSlug}` | Zero-inventory city/category/brand combinations were indexable (`index, follow`) with templated fallback copy. | `app/[citySlug]/[categorySlug]/[brandSlug]/page.js`, `app/appliances/repair-service/[citySlug]/[categorySlug]/[brandSlug]/page.js`. | No live inventory check before metadata/page render. | Added `checkBrandCityAvailability()` in `app/lib/seo/brandCityAvailability.js`: `index, follow` when `serviceCount > 0`, `noindex, follow` when valid entities have `0` active services, `404` on invalid brand/params, fail-open on transient API error. | **Implemented & Tested** |
| **CNT-02** | `/help-center/[categorySlug]/[articleSlug]` & `/knowledge/[slug]` | Same `knowledge-base` articles emitted two different canonical URLs (`/help-center/...` and `/knowledge/...`) and lacked internal service links. | `app/knowledge/[slug]/page.js`, `ArticlePageClient.jsx`. | Separate metadata generators without unified canonical target. | Unified `app/knowledge/[slug]/page.js` `alternates.canonical` to `/help-center/{categorySlug}/{slug}` and added contextual internal service links in `ArticlePageClient.jsx`. | **Implemented & Tested** |

---

## 2. Verification Evidence
- **Core & AdSense Compliance Unit Tests:** `191/191` passed across 37 suites (`tests/adsenseCompliance.test.js` + existing 36 suites).
- **Production Build:** `npm run build` exited with code `0`.
- **Live SEO Suite:** `tests/seo.test.js` running with `BypassSandbox: true` against live API.
