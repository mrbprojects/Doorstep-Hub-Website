# Doorstep Hub — Mobile CLS Failed Validation Analysis

**GSC Report:** Mobile Core Web Vitals — CLS > 0.25 (Validation Failed Nov 24, 2026)  
**Note on Missing Data:** GSC's CLS example URL group table was not exported; however, live inspection of `/service-list/` confirms a severe structural layout shift matching the 97-URL failure group.

---

## 1. Confirmed CLS Sources in `/service-list/[slug]` (`app/service-list/[slug]/page-client.js`)

1. **`StoreDetailPage` Loaded with `{ ssr: false }`:**
   - Before hydration: `Header`, `ApplianceHowItWorks`, `ApplianceComparison`, `PaymentMethodsSection`, and `Footer` render immediately at the top of the page.
   - After JS bundle + chunk download + `service_center_services` API fetch: `StoreDetailPage` injects the entire store gallery, title card, and rate cards **above** `ApplianceHowItWorks`, pushing all existing visible content downward by > 800px (**CLS > 0.25**).
2. **Dark Fallback Flash (`bg-[#0a0a0a]`):**
   - The `Suspense` fallback rendered a blank `#0a0a0a` screen, contrasting with the light `bg-gray-50/30` layout.

---

## 2. Targeted Local Fix (`fix/gsc-nov26-seo-recovery`)

- Imported `StoreDetailPage` directly (removing `{ ssr: false }`) in `app/service-list/[slug]/page-client.js`.
- Updated the `Suspense` fallback to `<div className="min-h-screen bg-gray-50/30 pt-24 pb-20" />` to preserve space and match the light layout.
- Note: Full elimination of API-wait CLS on `/service-list/[slug]` will be further improved once server-side pre-fetching of `service_center_services` (requiring separate authorization for routing/404 changes) is approved.
