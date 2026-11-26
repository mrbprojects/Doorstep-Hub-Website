# Doorstep Hub — Search Console Validation & Export Instructions

## 1. Required GSC Exports (To Complete Remaining URL-Level Tables)
1. **Page Indexing:** Export CSVs for:
   - `Page with redirect` (1,546)
   - `Duplicate without user-selected canonical` (876)
   - `Crawled — currently not indexed` (906)
   - `Google chose different canonical than user` (267)
   - `Soft 404` (13) & `Blocked due to other 4xx` (8)
2. **Enhancements $\rightarrow$ Review snippets:** Export affected URLs for `Invalid object type for field ""`.
3. **Core Web Vitals $\rightarrow$ Mobile:** Export example URLs for CLS > 0.25 if different from `/service-list/`.

## 2. Validation Order After Approving & Deploying Fixes
1. Deploy `fix/gsc-nov26-seo-recovery` fixes (after explicit user approval).
2. Test `/service-list/{valid-provider}` and `/appliances-repair-service-center-hyderabad` in Google Rich Results Test to confirm 0 Review Snippet errors.
3. Click **Validate Fix** in GSC under **Review snippets** $\rightarrow$ `Invalid object type for field ""`.
4. Click **Validate Fix** in GSC under **Core Web Vitals (Mobile)** once `/service-list/` routing/404 authorization is also finalized.
