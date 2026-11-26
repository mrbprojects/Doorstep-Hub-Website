# Doorstep Hub — Production Release Readiness & Authorization Plan

**Safe Working Branch:** `fix/gsc-nov26-seo-recovery`  
**Production Baseline (`main`):** `985c28b` (untouched; not deployed)  

---

## 1. Low-Risk Corrections Implemented Locally (Ready for Review)
1. **`app/lib/seo.js`:** Filtered out backend's legacy generic title `"Doorstep Hub | Everything you Need, Right at your Doorstep"` so dynamic pages receive unique route-specific titles/descriptions; fixed `"Spa & Saloon"` typo.
2. **Review Snippets Fix (8 files):** Removed invalid `aggregateRating` / `review` from `@type: "Service"` schemas and eliminated hardcoded/fabricated ratings & reviews (`schemaGenerator.js`, `[citySlug]/[categorySlug]/page.js`, `book-now/[slug]/page.js`, `ServiceDetailsPage.jsx`, `SpaServiceDetailPage.jsx`, `ReligiousServiceDetailPage.jsx`, `StoreDetailPage.jsx`, `NewHostelDetailPage.jsx`).
3. **`app/service-list/[slug]/page-client.js`:** Removed `{ ssr: false }` on `StoreDetailPage` and fixed dark `#0a0a0a` Suspense fallback to reduce Mobile LCP & CLS.

---

## 2. Proposed Routing / 404 / Sitemap Actions Requiring Separate Authorization
Per project rules, **none** of these bulk routing/404/sitemap changes were applied without authorization:
1. **`/service-list/category/:slug` Routing Fix:** Currently falls through to `/[citySlug]/[categorySlug]/[brandSlug]` (`citySlug="service-list"`), causing 5.2s LCP and Soft 404. Recommend 308 redirect `/service-list/category/:slug` $\rightarrow$ `/appliances/categories` (or category canonical) or HTTP 404.
2. **Missing `/service-list/[slug]` Provider 404 Handling:** When `service_center_services/${slug}` returns `404 / Service center not found` (e.g. `/service-list/computer-repair-service-center-vizag`), return server-side `notFound()` (HTTP 404) instead of Soft 404 HTTP 200.
3. **City-Brand Programmatic Sitemap Pruning (962 URLs):** Pending GSC `Crawled — currently not indexed` (906) CSV export, review pruning/consolidating zero-provider city-brand matrix pages from `city-brands-1.xml`.

---

## 3. Release Readiness
- **Status:** Local fixes on `fix/gsc-nov26-seo-recovery` pass all **177/177 automated tests** and `npm run build` (**Exit Code 0**).
- **Hold:** Production `main` (`985c28b`) has NOT been modified or deployed. Awaiting user authorization.
