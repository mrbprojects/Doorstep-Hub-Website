# Doorstep Hub — AdSense Technical Compliance Report

**Audit & Implementation Date:** 2026-11-29  
**Publisher ID (`public/ads.txt`):** `pub-9096117264343047`

---

## 1. Publisher & `ads.txt` Verification
- **File:** `Doorstep-Hub-Website/public/ads.txt`
- **Content:** `google.com, pub-9096117264343047, DIRECT, f08c47fec0942fa0`
- **Status:** **Valid** (Ensure `NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-9096117264343047` is configured in Vercel production env.)

---

## 2. Script & Slot Exclusions Verified (`tests/adsenseCompliance.test.js`)
- `app/config/adsense.js` (`isAdSenseEligiblePath`) blocks `AdSenseScriptLoader` and `AdSenseUnit` on:
  - `/appliances/cart`, `/appliances/checkout`, `/appliances/booking`, `/appliances/payment-failed`
  - `/services/cart`, `/services/checkout`, `/pghostels/cart`, `/pghostels/booking/*`, `/spa-salon/cart`, `/religious-services/cart`
  - `/partner/*`, `/account/*`, `/sell-buy/dashboard`, `/sell-buy/post-ad`, `/sell-buy/chat`, `/sell-buy/search`
  - `/notifications`, `/results`, `/logo-test`, `/privacy-policy`, `/terms-conditions`, `/refund-policy`, `/contact-us`, `/faqs`, `/deletion-requests`
- **Gating Verified:**
  - `app/sell-buy/[slug]/page-client.jsx`: `categoryTop` renders only when `!isLoading && listings.length >= 2`.
  - `app/components/appliances/StoreDetailPage.jsx`: `categoryFeed` renders only when `centerData && services.length > 0`.
  - `app/sell-buy/page-client.jsx`: `sellBuyTop` moved below `<SellBuyHowItWorks />` and the **Buyer & Seller Safety Checklist**.
