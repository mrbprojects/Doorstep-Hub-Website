# Doorstep Hub — Review Snippets Critical Error Remediation (`Invalid object type for field ""`)

**GSC Notification Date:** November 25, 2026  
**GSC Error Message:** `Review snippets — Critical issue: Invalid object type for field ""`  
**Status:** **ROOT CAUSE CONFIRMED & FIXED LOCALLY** on branch `fix/gsc-nov26-seo-recovery`  

---

## 1. Root Cause Analysis

In Google's Review Snippets structured data specification, `@type: "Service"` is **not** a supported `itemReviewed` / root object type for `AggregateRating` or `Review` rich results. When Google's Rich Results parser encounters `aggregateRating` or `review` attached directly to `@type: "Service"`, it flags the root node `""` as an invalid object type: `Invalid object type for field ""`.

Additionally, multiple files contained hardcoded fallback ratings (`"4.8"`, `"1240"`, `"4.9"`, `"150"`, `|| 10`, `|| 15`) and synthetic city review generators (`getCityReviewers`, `getCityReviews`), violating Google's spam and review-snippet policies.

---

## 2. Affected Files & Exact Before/After Changes

| File | Defect Found | Correction Implemented |
| :--- | :--- | :--- |
| `app/appliances/repair-service/[citySlug]/[categorySlug]/page.js` | `@type: "Service"` with hardcoded `aggregateRating` (`4.8` / `1240`) and fabricated `review` array from `getCityReviewers` | Removed `aggregateRating` and `review` from `Service` JSON-LD |
| `app/book-now/[slug]/page.js` | `@type: "Service"` with fallback `aggregateRating` (`"4.9"` / `"150"`) | Removed `aggregateRating` from `Service` JSON-LD |
| `app/components/appliances/ServiceDetailsPage.jsx` | `@type: "Service"` with `aggregateRating` and `|| 10` fallback | Removed `aggregateRating` from `Service` JSON-LD |
| `app/components/spasalon/SpaServiceDetailPage.jsx` | `@type: "Service"` with `aggregateRating` and `|| 10` fallback | Removed `aggregateRating` from `Service` JSON-LD |
| `app/components/religious/ReligiousServiceDetailPage.jsx` | `@type: "Service"` with `aggregateRating` and `|| 10` fallback | Removed `aggregateRating` from `Service` JSON-LD |
| `app/components/appliances/StoreDetailPage.jsx` | `@type: "LocalBusiness"` `aggregateRating` used `|| 10` fallback | Restricted `aggregateRating` to only emit when genuine `avgRating` and `totalRatings` / `reviews.length` exist |
| `app/components/pghostels/NewHostelDetailPage.jsx` | `@type: "LocalBusiness"` `aggregateRating` used `|| 15` fallback | Restricted `aggregateRating` to only emit when genuine `rating` and `totalReviews` exist |
| `app/lib/seo/schemaGenerator.js` | `getServiceSchema()` defaulted to `ratingValue='4.8'`, `reviewCount='1240'`, and `getCityReviews()` | Removed hardcoded defaults and fabricated review fallback; only emits rating/reviews if genuine data is passed |

### Exact Before / After JSON-LD Example (`[citySlug]/[categorySlug]/page.js`)

**Before:**
```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Refrigerator Repair in Hyderabad",
  "provider": { "@type": "Organization", "name": "Doorstep Hub", "url": "https://doorstephub.com" },
  "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.8", "reviewCount": "1240" },
  "review": [{ "@type": "Review", "author": { "@type": "Person", "name": "Srinivasulu P." }, "..." : "..." }],
  "hasOfferCatalog": { "..." : "..." }
}
```

**After:**
```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Refrigerator Repair in Hyderabad",
  "provider": { "@type": "Organization", "name": "Doorstep Hub", "url": "https://doorstephub.com" },
  "hasOfferCatalog": { "..." : "..." }
}
```
