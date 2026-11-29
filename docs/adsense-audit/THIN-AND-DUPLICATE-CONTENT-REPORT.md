# Doorstep Hub — Thin & Duplicate Content Report

**Audit Date:** 2026-11-29  
**Scope:** Public routes across `Doorstep-Hub-Website/app/`

---

## 1. Thin & Duplicate Content Findings

### 1.1 Programmatic City + Category + Brand Routes
- **Affected URLs:** `/{citySlug}/{categorySlug}/{brandSlug}` and `/appliances/repair-service/{citySlug}/{categorySlug}/{brandSlug}`
- **Problem:** Multiple city and brand combinations render the same layout (`RepairServiceBrandPage`, `ApplianceHowItWorks`, `ApplianceComparison`) with only the city name and brand name interpolated.
- **Evidence:** `app/[citySlug]/[categorySlug]/[brandSlug]/page.js` and `app/appliances/repair-service/[citySlug]/[categorySlug]/[brandSlug]/page-client.js`.
- **Root Cause:** Programmatic SEO routing generates pages for city × category × brand combinations without distinct brand-level troubleshooting content or guaranteed local provider density.
- **Recommended Fix:**
  1. Add **genuine brand-specific fault & repair guides** (common error codes, typical parts replaced, warranty terms) rather than city-swapped boilerplate.
  2. For combinations with **0 verified local service centers / 0 services**, return `noindex` (pending stakeholder approval) so AdSense crawlers do not evaluate empty/identical pages as the site's primary content.
- **Implementation Status:** **Pending Approval & Content Authoring**

### 1.2 Empty or Loading Marketplace Pages (`/sell-buy`, `/sell-buy/[slug]`)
- **Affected URLs:** `https://doorstephub.com/sell-buy`, `https://doorstephub.com/sell-buy/{category}`
- **Problem:** Classifieds pages consist primarily of user-submitted product cards with very short titles/prices and `SellBuyHowItWorks`. When a category has 0 listings or is loading, the page is visually thin while previously still mounting `AdSenseUnit`.
- **Evidence:** `app/sell-buy/[slug]/page-client.jsx:65-75` and `app/sell-buy/page-client.jsx:413-445`.
- **Root Cause:** Ad units were mounted unconditionally at the top of the category/landing feed.
- **Recommended Fix:**
  1. Never render `AdSenseUnit` during loading or when `listings.length < 2`.
  2. Remove or move `sellBuyTop` below substantive category/safety editorial content.
  3. Add concise, original **Used Appliance & Electronics Inspection Checklists** per Sell & Buy category.
- **Implementation Status:** **Ad gating implemented** on `app/sell-buy/[slug]/page-client.jsx`; editorial enrichment & `sellBuyTop` adjustment **Pending**.

### 1.3 Developer Test Page Exposed (`/logo-test`)
- **Affected URL:** `https://doorstephub.com/logo-test`
- **Problem:** Publicly reachable page displaying two test boxes (`"On White Background"`, `"On Black Background"`) with zero user value.
- **Evidence:** `app/logo-test/page.jsx:1-21`.
- **Root Cause:** Internal asset test route was left in `app/` without `noindex` or `robots.txt` disallow.
- **Recommended Fix:** Add `noindex, nofollow` metadata, disallow in `app/robots.js`, exclude from AdSense script loader, and remove route after verification.
- **Implementation Status:** **Implemented** (`app/logo-test/layout.js`, `app/robots.js`, `app/config/adsense.js`).

### 1.4 Generic Store Fallback View (`/service-list/[slug]`)
- **Affected URLs:** `https://doorstephub.com/service-list/{slug}`
- **Problem:** If `centerData` is null on the client or a valid provider has 0 services, `StoreDetailPage.jsx` renders a generic fallback booking banner (`!centerData`) or empty service list while previously still rendering `AdSenseUnit` at the bottom.
- **Evidence:** `app/components/appliances/StoreDetailPage.jsx:829-1230` and line `2256`.
- **Root Cause:** Client fallback was designed to avoid broken UX if the API lagged; SSR `notFound()` now handles truly missing providers, and `AdSenseUnit` lacked a populated-content guard.
- **Recommended Fix:** Gate `AdSenseUnit` on `centerData && services.length > 0` (done), and consider `noindex` on providers with 0 active services (requires approval).
- **Implementation Status:** **Ad gating & SSR hydration implemented**; `noindex` for 0-service stores **Pending Approval**.
