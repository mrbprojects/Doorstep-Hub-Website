# Doorstep Hub — GSC November 26 Recovery: Targeted Routing Fixes, Real HTTP 404 Handling & Final Verification

**Project:** Doorstep Hub Private Limited  
**Production Domain:** https://doorstephub.com  
**Production Baseline (`main`):** `985c28b` (untouched; not deployed)  
**Working Branch:** `fix/gsc-nov26-seo-recovery`  
**Framework:** Next.js 16.4.5 App Router  
**Verification Date:** November 26, 2026  

---

### FINAL VERDICT:
# `READY FOR VERCEL PREVIEW VERIFICATION`

> [!NOTE]
> Production `main` (`985c28b`) has **NOT** been modified, merged, or deployed. All corrections are isolated on `fix/gsc-nov26-seo-recovery`, verified locally against `next build` and `next start -p 3099`.

---

## 1. Exact Files Changed (vs. `985c28b`)

### Modified Files (12)
1. `proxy.js` — Added authoritative `/service-list/category/:slug` (308 redirect / 404 rewrite) and `/service-list/:slug` (404 rewrite on missing provider) before Next.js streaming starts.
2. `app/service-list/[slug]/page.js` — Added `checkServiceCenterAvailability(slug)` in `generateMetadata` and `ServiceCenterDetailPage` (`notFound()` + `noindex` metadata fallback).
3. `app/service-list/[slug]/page-client.js` — Removed `{ ssr: false }` on `StoreDetailPage` and replaced dark `bg-[#0a0a0a]` Suspense fallback with light `bg-gray-50/30 pt-24 pb-20`.
4. `app/lib/seo.js` — Filtered out backend's legacy generic default title `"Doorstep Hub | Everything you Need, Right at your Doorstep"` from `/web/seo/get-page-seo`; fixed `"Spa & Saloon"` typo.
5. `app/lib/seo/schemaGenerator.js` — Removed hardcoded `"4.8"` / `"1240"` defaults and fabricated `getCityReviews()` fallback from `getServiceSchema()`.
6. `app/appliances/repair-service/[citySlug]/[categorySlug]/page.js` — Removed invalid `aggregateRating` and fabricated `review` array from `@type: "Service"` JSON-LD.
7. `app/book-now/[slug]/page.js` — Removed invalid `aggregateRating` (`"4.9"` / `"150"` fallback) from `@type: "Service"` JSON-LD.
8. `app/components/appliances/ServiceDetailsPage.jsx` — Removed invalid `aggregateRating` from `@type: "Service"` JSON-LD.
9. `app/components/spasalon/SpaServiceDetailPage.jsx` — Removed invalid `aggregateRating` from `@type: "Service"` JSON-LD.
10. `app/components/religious/ReligiousServiceDetailPage.jsx` — Removed invalid `aggregateRating` from `@type: "Service"` JSON-LD.
11. `app/components/appliances/StoreDetailPage.jsx` — Restricted `LocalBusiness` `aggregateRating` to only emit when genuine `avgRating` and `totalRatings` / `reviews.length` exist (no `|| 10` fallback).
12. `app/components/pghostels/NewHostelDetailPage.jsx` — Restricted `LocalBusiness` `aggregateRating` to only emit when genuine `rating` and `totalReviews` exist (no `|| 15` fallback).

### New Files Added (3 code/test files + `docs/gsc-recovery-2026-11-26/`)
1. `app/lib/serviceListResolution.js` — Authoritative category and service-center availability resolvers with 5,000ms AbortController timeout and 5xx safeguards.
2. `app/service-list/category/[slug]/page.js` — Dedicated App Router route segment for `/service-list/category/:slug` (preventing fallback to `[citySlug]/[categorySlug]/[brandSlug]`).
3. `tests/serviceListRouting.test.js` — 11 unit tests covering category redirects, 404s, valid providers, missing providers, 5xx errors, timeouts, and network errors.

---

## 2. Confirmed Valid Category Mappings

Verified against live `POST /app/applience-repairs-website/getallcategorys` and live HTTP `GET` on canonical targets:
- `computer-repair-services` $\rightarrow$ `/computer-repair-services` (renders `CategoryOrListingPage`, HTTP 200, `<title>Best Computer Repair Services | Doorstep Hub</title>`, self-canonical `https://doorstephub.com/computer-repair-services`).
- `ac-repair-services` $\rightarrow$ `/ac-repair-services` (renders `CategoryOrListingPage`, HTTP 200, `<title>Best AC Repair Services | Doorstep Hub</title>`).
- `appliance-repair-services` / `appliance-repair-service` $\rightarrow$ `/appliances/categories` (HTTP 200).
- All 8 active categories (`ac-repair-services`, `computer-repair-services`, `geyser-repair-services`, `oven-repair-services`, `refrigerator-repair-services`, `tv-repair-services`, `washing-machine-repair-services`, `water-purifier-repair-services`) resolve dynamically via `resolveServiceListCategory`.

---

## 3. Actual Redirects & HTTP Statuses (Verified Against Local `next start -p 3099`)

| Request Path | Expected Behavior | Observed HTTP Status | Observed `Location` Header |
| :--- | :--- | :---: | :--- |
| `/service-list/category/computer-repair-services` | 308 to canonical category | **HTTP 308** | `/computer-repair-services` |
| `/service-list/category/ac-repair-services` | 308 to canonical category | **HTTP 308** | `/ac-repair-services` |
| `/service-list/category/appliance-repair-services` | 308 to categories hub | **HTTP 308** | `/appliances/categories` |
| `/service-list/category/nonexistent-fake-category` | Genuine 404 | **HTTP 404** | `null` |
| `/service-list/computer-repair-service-center-vizag` | Genuine 404 (missing center) | **HTTP 404** | `null` |
| `/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad` | Valid provider HTTP 200 | **HTTP 200** | `null` |

> **Why `proxy.js` was essential:** Next.js `app/layout.js` wraps `{children}` in `<Suspense>`, which locks the HTTP response to `200` before async `page.js` components execute `notFound()` or `permanentRedirect()`. Handling authoritative 308/404 status codes in `proxy.js` guarantees real HTTP `308` and `404` headers on the wire before streaming begins.

---

## 4. Confirmed Missing Provider Cases

- `/service-list/computer-repair-service-center-vizag`: Live API `GET /app/applience-repairs-website/service_center_services/computer-repair-service-center-vizag` returns `{"success":false,"message":"Service center not found"}`. Local `next start` now returns **HTTP 404** (previously Soft 404 HTTP 200).

---

## 5. Valid-Provider Preservation Evidence

- Tested live provider slug `sri-venkateswara-appliance-services-ram-nagar-hyderabad` (55 active services, `Sri Venkateshwara Services - Home Appliances Repairs - Ram Nagar Hyderabad`):
  - Local `next start` returns **HTTP 200** (`Size: 74,697 bytes`, `TTFB: 0.327s`).
  - Title: `Sri Venkateshwara Services - Home Appliances Repairs - Ram Nagar Hyderabad | Doorstep Hub`.
  - Canonical: `https://doorstephub.com/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad`.

---

## 6. API Timeout & 5xx Handling Evidence

Verified in `tests/serviceListRouting.test.js` (11/11 passing):
- HTTP `500`, `502`, `503` from `service_center_services` or `getallcategorys` $\rightarrow$ returns `transientError: true, authoritative: false` (**NEVER returns HTTP 404**).
- `AbortError` (5,000ms timeout) or network `ECONNRESET` $\rightarrow$ returns `transientError: true, authoritative: false` (**NEVER returns HTTP 404**).
- Valid provider with empty `services: []` array (`serviceCenter` present) $\rightarrow$ returns `exists: true, authoritative: true`.

---

## 7. Before-and-After Initial HTML

- **Before (`985c28b`):**
  - `/service-list/category/computer-repair-services` matched `/[citySlug]/[categorySlug]/[brandSlug]`, returned HTTP 200 with generic title `"Doorstep Hub | Everything you Need, Right at your Doorstep"`.
  - `/service-list/computer-repair-service-center-vizag` returned HTTP 200 with generic title `"Doorstep Hub | Everything you Need, Right at your Doorstep"`.
  - `/service-list/[slug]` rendered `<div className="min-h-screen bg-[#0a0a0a]" />` splash and deferred `StoreDetailPage` with `{ ssr: false }`.
- **After (`fix/gsc-nov26-seo-recovery`):**
  - `/service-list/category/computer-repair-services` returns **HTTP 308** $\rightarrow$ `/computer-repair-services` (`<title>Best Computer Repair Services | Doorstep Hub</title>`, self-canonical).
  - `/service-list/computer-repair-service-center-vizag` returns **HTTP 404**.
  - Valid `/service-list/[slug]` returns **HTTP 200** (`74.7 KB` initial HTML, `0.327s` TTFB, no `#0a0a0a` dark flash, unique provider title & canonical).

---

## 8. LCP and CLS Measurements

- **Lab Server Timing (Local `next start -p 3099`):** Valid provider `/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad` delivers `74,697` bytes in `0.327s` TTFB without client-only `{ ssr: false }` bundle blocking `StoreDetailPage`.
- **Browser Trace Limitation:** Chrome remote debugging (`--remote-debugging-port=9222`) was unavailable in the sandboxed environment, so real-device Lighthouse/CrUX mobile LCP & CLS traces could not be captured locally and **must be measured on the isolated Vercel Preview deployment** before production merge.

---

## 9. Review Snippets Validation

- All `@type: "Service"` JSON-LD blocks now omit `aggregateRating` and `review`, eliminating the Google Review Snippets `Invalid object type for field ""` error.
- All hardcoded fallback ratings (`4.8`, `1240`, `4.9`, `150`, `|| 10`, `|| 15`) and synthetic review injection (`getCityReviews`) in JSON-LD generators have been removed.
- Google Rich Results Test validation should be run against the Vercel Preview URLs once deployed to preview.

---

## 10. SEO Metadata Verification

Verified unique titles and canonicals across tested routes on `next start -p 3099` (`GenericTitle: false` on 12/12 tested routes):
- `/`: `Doorstep Hub | One-Stop Home & Lifestyle Services in India`
- `/computer-repair-services`: `Best Computer Repair Services | Doorstep Hub` | canonical: `https://doorstephub.com/computer-repair-services`
- `/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad`: `Sri Venkateshwara Services - Home Appliances Repairs - Ram Nagar Hyderabad | Doorstep Hub` | self-canonical
- `/appliances/repair-service/hyderabad/refrigerator-repair`: `Refrigerator Repair Repair Service Center in Hyderabad | Doorstep Hub` | canonical: `https://doorstephub.com/refrigerator-repair-service-center-hyderabad`
- `/pghostels`, `/religious-services`, `/spa-salon`: All unique titles and self-referencing canonicals.

---

## 11. Explanation of the 30-URL Sitemap Difference (`1,547` vs `1,517`)

Live child sitemap enumeration proved **100% of the 30-URL difference** comes from **`sell-buy-1.xml`**:
- **Nov 15, 2026:** `sell-buy-1.xml` = **40 URLs** (2 non-deduplicated static Sell & Buy pages + 8 Sell & Buy categories + **30 active C2C ad listings** `/sell-buy/ad/{slug}`). Total = **1,547**.
- **Nov 26, 2026:** `sell-buy-1.xml` = **10 URLs** (2 static + 8 categories + **0 active ad listings** returned by `fetchAllActiveSellBuyListings()`). Total = **1,517**.
- All other 15 non-image child sitemaps had **identical counts** (`39, 4, 26, 8, 23, 37, 208, 962, 130, 13, 5, 5, 2, 8, 37`). No sitemapped URLs were erroneously deleted.

---

## 12. Complete Test Results

1. **Unit & Integration Tests:** `node --test $(ls tests/*.test.js | grep -v seo.test.js)` $\rightarrow$ **188 / 188 PASSED** (36 suites, 0 failures, including 11 new `serviceListRouting.test.js` tests).
2. **SEO & Live Inventory Tests:** `node --test tests/seo.test.js` (with network access) $\rightarrow$ **9 / 9 PASSED** (0 failures).
3. **Combined Automated Suite:** **197 / 197 PASSED**.
4. **Next.js Production Build:** `npm run build` $\rightarrow$ **PASSED (Exit Code 0)**, 121/121 static pages generated.
5. **Local Production Server (`next start -p 3099`):** Verified real HTTP 308, HTTP 404, HTTP 200, and metadata across 12 routes.

---

## 13. Remaining Google Search Console Export Dependencies

- Raw GSC CSV exports for `Duplicate without user-selected canonical` (876), `Crawled — currently not indexed` (906), `Google chose different canonical` (267), `Soft 404` (13), `Blocked due to other 4xx` (8), and `Review snippets` affected URLs remain unexported. Keep the 962 city-brand sitemap URLs unchanged until those CSVs are reviewed.

---

## 14. Git Diff & Rollback Instructions

- Current working branch: `fix/gsc-nov26-seo-recovery` (12 modified files, 3 new code/test files, plus `docs/gsc-recovery-2026-11-26/`).
- Production `main` remains untouched at `985c28b` (active Vercel deployment `dpl_2AfxdkYCedzwV7RynJ12CLPtvjWG`, rollback target `9CrQBUHWZacgfC8XLyDriH1RUZzu`).
- To discard local branch changes if needed: `git checkout main && git branch -D fix/gsc-nov26-seo-recovery`.

---

## 15. Production Release-Readiness Decision

### Verdict: **`READY FOR VERCEL PREVIEW VERIFICATION`**

Next recommended step: Push `fix/gsc-nov26-seo-recovery` to deploy an isolated **Vercel Preview**, run Lighthouse mobile LCP/CLS + Google Rich Results Test on the preview URLs, and then authorize production merge separately.
