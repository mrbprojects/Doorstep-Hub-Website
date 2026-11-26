# Doorstep Hub — `/service-list/` Mobile LCP Root Cause Analysis

**GSC Report:** Mobile Core Web Vitals — Validation Failed (November 24, 2026)  
**Affected Group 1:** `/service-list/computer-repair-service-center-vizag` (94 URLs, **5.5s Mobile LCP**)  
**Affected Group 2:** `/service-list/category/computer-repair-services` (3 URLs, **5.2s Mobile LCP**)  

---

## 1. Why Earlier Homepage/Appliance Fixes Did Not Fix `/service-list/`

The November 15 LCP fixes targeted `app/components/appliances/Hero.jsx`, `app/components/landing/HeroSection.jsx`, and `app/appliances/repair-service/[citySlug]/page.js`. None of those components are used by `/service-list/*`.

---

## 2. Confirmed Root Causes (Live Evidence + Code Inspection)

### A. `/service-list/[slug]` (`94 URLs`, 5.5s Mobile LCP)
1. **Client-Only `dynamic(..., { ssr: false })` Wrapper (`app/service-list/[slug]/page-client.js`):**
   - Line 5 loaded `StoreDetailPage` with `{ ssr: false }`.
   - Zero above-the-fold store HTML, hero images, or JSON-LD were present in the initial server response (verified live: `JSON-LD blocks: 0`).
   - Mobile browsers had to download the React runtime, hydrate `Header` + `ApplianceHowItWorks` + `Footer`, fetch the lazy `StoreDetailPage` chunk, and then fire client-side `fetch()` calls to `service_center_services/${slug}` before the LCP element could even begin downloading.
2. **Legacy / Non-Existent Slugs Returning Soft 404:**
   - Live check of `https://api.doorstephub.com/v1/dhubApi/app/applience-repairs-website/service_center_services/computer-repair-service-center-vizag` returned `{"success":false,"message":"Service center not found"}`.
   - When the provider is missing, `StoreDetailPage` spins a loader and renders an error/fallback state on the client, delaying First/Largest Contentful Paint past 5 seconds.

### B. `/service-list/category/computer-repair-services` (`3 URLs`, 5.2s Mobile LCP)
1. **Unintended Catch-All Route Match:**
   - Live HTTP header inspection showed `x-matched-path: /[citySlug]/[categorySlug]/[brandSlug]`.
   - Because `app/service-list/category/` does not exist and `proxy.js` did not match `computer-repair-services` in `DEFAULT_SLUGS`, Next.js routed it to `/[citySlug]/[categorySlug]/[brandSlug]` with `citySlug="service-list"`, `categorySlug="category"`, `brandSlug="computer-repair-services"`.
   - That client component shows a full-screen `Loader2` spinner while querying non-existent city `"service-list"`, producing a 5.2s+ LCP and Soft 404.

---

## 3. Targeted Fixes

- **Implemented Locally (`fix/gsc-nov26-seo-recovery`):**
  - Removed `{ ssr: false }` from `StoreDetailPage` in `app/service-list/[slug]/page-client.js`.
  - Replaced `<div className="min-h-screen bg-[#0a0a0a]" />` Suspense fallback with a light `bg-gray-50/30 pt-24 pb-20` container matching the light layout.
- **Pending Authorization:**
  - Server-side `notFound()` (HTTP 404) or 308 redirect for non-existent `/service-list/[slug]` entries and `/service-list/category/*` paths.
