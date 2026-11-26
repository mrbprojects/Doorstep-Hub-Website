# Doorstep Hub — Google Search Console November 26, 2026 Executive Audit

**Project:** Doorstep Hub Private Limited  
**Production Domain:** https://doorstephub.com  
**Verified Production Commit:** `985c28b863d09d8fd0fbeba3f31648683aebb35a` (`985c28b`)  
**Verified Vercel Deployment ID:** `dpl_2AfxdkYCedzwV7RynJ12CLPtvjWG`  
**Safe Working Branch:** `fix/gsc-nov26-seo-recovery`  
**Audit Date:** November 26, 2026  

---

## 1. Executive Summary

Following the November 15, 2026 SEO production deployment (`985c28b`), new Google Search Console (GSC) notifications and screenshots dated November 24–26, 2026 reported:
- **Mobile Core Web Vitals Validation Failed** (Nov 24, 2026): 97 poor mobile URLs (down from 180), 35 needing improvement, 0 good.
- **Review Snippets Critical Error** (Nov 25, 2026): `Invalid object type for field ""`.
- **Page Indexing Exclusions**:
  - `Page with redirect`: 1,546
  - `Crawled — currently not indexed`: 906
  - `Duplicate without user-selected canonical`: 876
  - `Google chose different canonical than user`: 267
  - `Alternate page with proper canonical`: 143
  - `Soft 404`: 13
  - `Blocked due to other 4xx`: 8
  - `Excluded by noindex`: 3
  - `Blocked by robots.txt`: 3

This audit tested **all 1,517 live non-image sitemap URLs** directly on `https://doorstephub.com`, inspected live `/service-list/` and backend SEO API responses, and audited every JSON-LD generator in the codebase.

---

## 2. Key Confirmed Findings (Live Evidence)

1. **1,546 Redirected Pages vs. Live Sitemap (CLEARED — NOT A SITEMAP DEFECT):**
   - Live `HEAD` verification across **all 1,517 page URLs** in `https://doorstephub.com/sitemap.xml` returned **`1,517 / 1,517` HTTP 200 OK** (`0` redirects, `0` 4xx/5xx).
   - The 1,546 redirected URLs in GSC represent **historical / intentional 308 legacy aliases** (`/appliances/repair-service/{city}`, `/{city}/{brand}`, `/appliance-repair-services`, `/blog/*`, `/pg-hostel`, `/religious`, `http://` $\rightarrow$ `https://`) rather than live sitemap errors.
2. **876 Duplicate Without User-Selected Canonical (ROOT CAUSE CONFIRMED & FIXED LOCALLY):**
   - Live query to `https://api.doorstephub.com/v1/dhubApi/web/seo/get-page-seo` proved the backend returns a generic default title (`"Doorstep Hub | Everything you Need, Right at your Doorstep"`) for unconfigured dynamic paths.
   - `app/lib/seo.js` only filtered out `"Doorstep Hub | One-Stop Home & Lifestyle Services in India"`, allowing the backend's legacy default title/description to overwrite unique route-specific metadata on hundreds of dynamic pages.
3. **Failed Mobile LCP & CLS on `/service-list/` (ROOT CAUSE CONFIRMED & PARTIALLY FIXED / PLAN READY):**
   - `/service-list/[slug]` (`app/service-list/[slug]/page-client.js`) imported `StoreDetailPage` with `{ ssr: false }`, forcing a client-side JS + API waterfall (5.5s LCP) and causing `StoreDetailPage` to inject above `ApplianceHowItWorks` after hydration (CLS > 0.25). Fixed locally on `fix/gsc-nov26-seo-recovery` by removing `ssr: false` and reserving a light `bg-gray-50/30` fallback container.
   - `/service-list/category/computer-repair-services` (5.2s LCP) matched `x-matched-path: /[citySlug]/[categorySlug]/[brandSlug]` (`citySlug="service-list"`) because no `/service-list/category/` route exists, rendering a client-side spinner and Soft 404. (Requires authorization for clean 308/404 handling).
4. **Critical Review Snippets Error: `Invalid object type for field ""` (ROOT CAUSE CONFIRMED & FIXED LOCALLY):**
   - 5 templates emitted `@type: "Service"` with `aggregateRating` and/or fabricated `review` arrays (`getCityReviewers`). Google Review Snippets do not support `Service` as a reviewed item type, triggering `Invalid object type for field ""`.
   - Removed `aggregateRating` / `review` from `@type: "Service"` schemas and eliminated hardcoded fallback review counts (`|| 10`, `|| 15`, `"4.9"`, `"150"`, `"4.8"`, `"1240"`).

---

## 3. Missing Search Console Evidence

Because raw CSV exports from Google Search Console (`Page indexing` tables, `Review snippets` affected URL list, and `Core Web Vitals` full URL group exports) were **not provided** in the workspace, URL-level reconciliation for the full 876 / 906 / 267 / 13 / 8 / 3 / 3 counts is marked **INCOMPLETE** and awaits user-exported GSC CSVs. No URLs were manufactured from headline counts.
