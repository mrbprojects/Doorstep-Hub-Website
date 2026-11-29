# Doorstep Hub — Dynamic Page Quality Report

**Audit Date:** 2026-11-29  
**API:** `https://api.doorstephub.com`  
**Scope:** Database-driven routes in `Doorstep-Hub-Website`

---

## 1. Dynamic Template Evaluation

| Dynamic Route | Data Source | Quality Risks Observed | Indexing Recommendation | Status |
| :--- | :--- | :--- | :--- | :--- |
| `/service-list/[slug]` | `service_center_services/{slug}` | Missing providers previously caused soft-404s; 0-service providers show empty rate card list; location hydration caused fallback flash. | **Index** when `exists && services.length > 0`; `404` on authoritative not-found; evaluate `noindex` if `services.length === 0`. | SSR hydration & 404 safeguard **Implemented**; 0-service `noindex` **Pending Approval**. |
| `/service-list/category/[slug]` | `getallcategorys` | Legacy alias route. | **301/308 Redirect** to canonical `/{categorySlug}` or `/appliances/categories`; `404` on invalid slug. | **Implemented** (`serviceListResolution.js`). |
| `/{citySlug}/{categorySlug}/{brandSlug}` | `fetchServicesByBrand`, `fetchAuthorizedServicesByFilters` | Duplicate structure across cities/brands; thin when 0 local centers/services exist. | **Index** high-value city-brand pages with unique repair content; **Consolidate / Noindex** zero-result combinations. | **Needs Content & Approval**. |
| `/appliances/detail/[serviceId]` | `ServiceDetailsPage.jsx` | Depends on API description & FAQs; sparse API descriptions reduce standalone value and still mount `AdSenseUnit`. | **Index** populated services; guard `AdSenseUnit` on non-empty description. | **Planned**. |
| `/nearby-service-centers` | `get_service_center` (POST by lat/lng) | Previously lacked category/city filters and showed only store name cards on dark surface. | **Index** canonical `/appliance-repairs/services-centers`; keep alias consistent. | Filters & readable cards **Implemented** today. |
| `/sell-buy/[slug]` & `/sell-buy/ad/[slug]` | `fetchSellBuyListings` | User-generated listings can be short; empty categories render 0 cards. | **Index** populated categories; **Noindex** empty/expired ad pages (requires approval). | Empty-state AdSense guard **Implemented**. |
| `/help-center/[categorySlug]/[articleSlug]` | `helpCenterData.js` + Help Center API | Strongest editorial template with TOC, read time, and structured guides. | **Index** all published articles. | **Strong**. |
| `/knowledge/[slug]` | `knowledge-base` API | Strongest long-form blog/guide template. | **Index** all published articles. | **Strong**. |

---

## 2. Dynamic Data Hygiene Rules (Important)
1. **Do NOT mass-noindex** city/brand/service routes without reviewing Search Console traffic and obtaining stakeholder approval.
2. **Never show AdSense units** on dynamic pages while `isLoading === true` or when the primary dataset (`services`, `listings`) is empty.
3. **Never fabricate** reviews, ratings, order counts, or technician bios to pad thin database records.
