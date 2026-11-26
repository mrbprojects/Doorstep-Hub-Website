# Doorstep Hub — Product & Merchant Listings Schema Review

**Audit Date:** November 26, 2026  

---

## 1. Product Snippets Status
- Current GSC Product Snippets report shows **0 affected items** for missing `review` and `aggregateRating`.
- **Policy:** No synthetic ratings or reviews were added.

---

## 2. Merchant Listings & C2C Classifieds (`app/sell-buy/ad/[slug]/page.jsx`)
- **Inspected JSON-LD:**
  - `@type: "Product"`, `name`, `description`, `image`, `category`, and `offers` (`@type: "Offer"`, `priceCurrency: "INR"`, `price`, `itemCondition`, `availability`, `seller: { "@type": "Person", name }`).
- **Assessment:**
  - Doorstep Hub's Sell & Buy marketplace consists of **customer-to-customer (C2C) pre-owned listings** fulfilled by individual `Person` sellers, not Doorstep Hub as a retail e-commerce merchant.
  - Therefore, Doorstep Hub does **not** fabricate GTINs, MPNs, merchant shipping rates, or standardized merchant return policies (`hasMerchantReturnPolicy` / `shippingDetails`) on C2C ads.
  - Current `Product` + `Offer` + `Person` seller schema accurately represents the real C2C listing data. **No code change required.**
