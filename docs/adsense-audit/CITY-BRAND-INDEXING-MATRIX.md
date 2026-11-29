# Doorstep Hub — Conditional City / Category / Brand URL Decision Matrix

**Audit Date:** 2026-11-29  
**Route Templates Evaluated:**
1. `/{citySlug}/{categorySlug}/{brandSlug}` (`app/[citySlug]/[categorySlug]/[brandSlug]/page.js`)
2. `/appliances/repair-service/{citySlug}/{categorySlug}/{brandSlug}` (`app/appliances/repair-service/[citySlug]/[categorySlug]/[brandSlug]/page.js`)

**Live API Inventory Observed:**
- **Active Authorized Services (`/app/authorized-services/all_authorized_services`):** 71 services across 26 covered cities (Hyderabad, Bengaluru, Vijayawada, Vizag, Chennai, Mumbai, Pune, Delhi, Ahmedabad, Kochi, etc.)
- **Active Brands (`/app/brands/all_brands`):** 37 brands
- **Active Appliance Categories (`/app/applience-repairs-website/getallcategorys`):** 8 categories

---

## Decision Rules Applied (`app/lib/seo/brandCityAvailability.js`)
1. **Valid + Active Inventory (`serviceCount > 0`):** Keep **`index, follow`** with canonical URL.
2. **Valid Entities + Zero Active Inventory (`serviceCount === 0`):** Apply **`noindex, follow`** (keeps links crawlable, prevents thin doorway indexing).
3. **Invalid Brand or Missing Params:** Return **`404` (`notFound()`)** with `noindex, nofollow`.
4. **Transient Upstream API Failure:** Fail open (**`index, follow`**) so temporary API outages never de-index valid pages.
5. **No Blanket `noindex`:** Only individual zero-inventory combinations receive `noindex, follow`.

---

## Representative URL-Level Decision Matrix

| URL | Route Template | City | Category | Brand | Active Service Count | Unique Content | Duplicate Risk | Canonical | Before Robots | After Robots | Sitemap Inclusion | Recommended Action & Reason |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `/hyderabad/water-purifier-repair-services/pureit` | `/{city}/{cat}/{brand}` | Hyderabad | Water Purifier | Pureit | > 0 (Active in 26 cities) | Brand + city SEO + authorized services | Low-Medium | Self-canonical | `index, follow` | **`index, follow`** | Dynamic | **Keep Indexed** — active authorized Pureit service available in Hyderabad. |
| `/bengaluru/geyser-repair-services/ao-smith` | `/{city}/{cat}/{brand}` | Bengaluru | Geyser Repair | A.O. Smith | > 0 (Active in 26 cities) | Brand + city SEO + authorized services | Low-Medium | Self-canonical | `index, follow` | **`index, follow`** | Dynamic | **Keep Indexed** — active A.O. Smith geyser service available in Bengaluru. |
| `/hyderabad/water-purifier-repair-services/lg` | `/{city}/{cat}/{brand}` | Hyderabad | Water Purifier | LG | > 0 (Active in 26 cities) | Brand + city SEO + authorized services | Low-Medium | Self-canonical | `index, follow` | **`index, follow`** | Dynamic | **Keep Indexed** — active LG water purifier service available in Hyderabad. |
| `/appliances/repair-service/hyderabad/geyser-repair-services/ao-smith` | `/appliances/repair-service/{city}/{cat}/{brand}` | Hyderabad | Geyser Repair | A.O. Smith | > 0 | Authorized service listing | Medium | Canonicalized via `getSEOMetadata` | `index, follow` | **`index, follow`** | Legacy route | **Keep Indexed** — active service inventory exists. |
| `/hyderabad/ac-repair-services/apple` | `/{city}/{cat}/{brand}` | Hyderabad | AC Repair | Apple | 0 (Brand doesn't offer AC repair) | Templated fallback only | High (Empty) | Self-canonical | `index, follow` | **`noindex, follow`** | Excluded | **Noindex, Follow** — valid entities individually, but 0 active AC services for Apple. |
| `/chennai/tv-repair-services/pureit` | `/{city}/{cat}/{brand}` | Chennai | TV Repair | Pureit | 0 (Pureit is Water Purifier only) | Templated fallback only | High (Empty) | Self-canonical | `index, follow` | **`noindex, follow`** | Excluded | **Noindex, Follow** — 0 active TV services for Pureit in Chennai. |
| `/hyderabad/ac-repair-services/nonexistent-brand-xyz` | `/{city}/{cat}/{brand}` | Hyderabad | AC Repair | Invalid | 0 (Invalid brand) | None | N/A | N/A | `index, follow` (soft) | **`404` (`noindex, nofollow`)** | Excluded | **Return 404** — invalid brand slug must not serve a 200 page. |
| `/logo-test` | `/logo-test` | N/A | Dev Test | N/A | 0 | None (2 logo boxes) | Critical | N/A | `index, follow` | **`noindex, nofollow`** | Excluded | **Noindex + Crawlable** — removed from `robots.txt` disallow so Google reads `noindex`. |
