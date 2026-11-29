# Doorstep Hub — Trust, Navigation & `/logo-test` Indexing Audit

**Audit & Implementation Date:** 2026-11-29  
**Website:** `https://doorstephub.com`

---

## 1. Mandatory Trust & Legal Pages
All trust pages (`/about-us`, `/contact-us`, `/privacy-policy`, `/terms-conditions`, `/refund-policy`, `/faqs`, `/help-center`) are accessible from `app/components/layout/Footer.jsx`, serve clean HTTP 200 responses, include canonical metadata/JSON-LD, and remain free of AdSense units.

---

## 2. `/logo-test` Metadata & `robots.txt` Verification (Part C)
- **Exact Layout File:** `Doorstep-Hub-Website/app/logo-test/layout.js`
  - Exports `metadata = { title: 'Logo Test', robots: { index: false, follow: false } }`.
- **Root Inheritance Check:** Confirmed `app/layout.js` does **not** import or inherit `app/logo-test/layout.js` (Next.js App Router layouts scope strictly downward to their own route segment). `/`, `/appliances`, and `/service-list/[slug]` remain indexable.
- **`robots.txt` Fix (`app/robots.js`):** Removed `'/logo-test'` from `disallow` so Googlebot can crawl `/logo-test` and observe the `noindex, nofollow` directive instead of treating it as a blocked URL.
