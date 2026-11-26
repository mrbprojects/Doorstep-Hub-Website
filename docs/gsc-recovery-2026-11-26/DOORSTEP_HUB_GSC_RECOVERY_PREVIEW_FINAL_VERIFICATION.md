# Doorstep Hub — GSC Recovery Preview Commit `e56e127` Final Verification Report

**Project:** Doorstep Hub Private Limited  
**Website:** https://doorstephub.com  
**Production Baseline (`main` & `origin/main`):** `985c28b863d09d8fd0fbeba3f31648683aebb35a` (`985c28b`) — **UNCHANGED**  
**Recovery Branch:** `fix/gsc-nov26-seo-recovery`  
**Verified Commit SHA:** `e56e127ad447592f4eb376f75488a0b3268ba5e8` (`e56e127`)  
**Vercel Preview URL:** `https://doorstep-7tgydbkin-bharath281985s-projects.vercel.app`  
**GitHub Deployment ID:** `8089883340` (`state: success`, `env: Preview`)  
**Verification Date:** November 26, 2026  

---

### FINAL DECISION:
# `READY WITH NON-BLOCKING ISSUES`

> [!IMPORTANT]
> Production `main` remains untouched at `985c28b`. No merge or production deployment was executed.

---

## 1. Exact Git & Vercel Preview Identifiers

| Parameter | Verified Value | Status |
| :--- | :--- | :---: |
| **`main` & `origin/main` SHA** | `985c28b863d09d8fd0fbeba3f31648683aebb35a` | **UNCHANGED** |
| **`fix/gsc-nov26-seo-recovery` SHA** | `e56e127ad447592f4eb376f75488a0b3268ba5e8` | **VERIFIED** |
| **Vercel Preview URL** | `https://doorstep-7tgydbkin-bharath281985s-projects.vercel.app` | **DEPLOYED (`success`)** |
| **Preview Indexing Protection** | `x-robots-tag: noindex` + Vercel SSO (`HTTP 302` to `vercel.com/sso-api`) | **PROTECTED** |

> **Preview Access Note:** Because Vercel Deployment Protection (SSO) is active on the Preview URL, unauthenticated `curl`/Node checks receive `HTTP 302` $\rightarrow$ `vercel.com/sso-api`. All route, HTTP 308/404/200, proxy TTL-cache, metadata, and JSON-LD checks were executed directly against the exact built `e56e127` bundle running on local `next start -p 3099`.

---

## 2. Automated Test & Build Results (Commit `e56e127`)

| Check | Command | Result |
| :--- | :--- | :---: |
| **SEO & Live Inventory Tests** | `node --test tests/seo.test.js` | **9 / 9 PASSED** (0 failures, 49.5s) |
| **Unit, Routing, Security & Booking Tests** | `node --test $(ls tests/*.test.js \| grep -v seo.test.js)` | **188 / 188 PASSED** (36 suites, 0 failures) |
| **Combined Automated Suite** | All test files | **197 / 197 PASSED** |
| **Next.js Production Build** | `npm run build` (`next build --webpack`) | **PASSED (Exit Code 0, 121/121 static pages)** |

*(Includes all Payment, Wallet, Booking, OTP, QR Code, Image Aliasing, Homepage Admin Control, Routing Collision, and Service-List 308/404/5xx safeguard tests.)*

---

## 3. Category Redirects, Provider 200/404 & Proxy TTL Cache Results (`next start -p 3099`)

| Request Path | Request #1 (Cache MISS) | Request #2 (Cache HIT) | HTTP Status | `Location` Header |
| :--- | :---: | :---: | :---: | :--- |
| `/service-list/category/computer-repair-services` | `396.9ms` | **`3.9ms`** (-99.0%) | **HTTP 308** | `/computer-repair-services` |
| `/service-list/category/ac-repair-services` | `283.8ms` | — | **HTTP 308** | `/ac-repair-services` |
| `/service-list/category/nonexistent-fake-category` | `296.5ms` | **`3.9ms`** (-98.7%) | **HTTP 404** | `null` |
| `/service-list/computer-repair-service-center-vizag` | `57.5ms` | **`2.8ms`** (-95.1%) | **HTTP 404** | `null` |
| `/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad` | `216.1ms` | **`13.2ms` / `10.6ms`** (-95.1%) | **HTTP 200** | `null` |

- **Transient Upstream Safeguards (`tests/serviceListRouting.test.js`):** Verified HTTP `500`/`502`/`503`, `5,000ms` `AbortError` timeouts, and `ECONNRESET` network errors are **never cached** and **never misclassified as HTTP 404**.
- **Production vs. Preview TTFB Comparison (Valid Provider):**
  - Production (`985c28b` at `doorstephub.com`): `406ms` (`size=75,921`, `{ ssr: false }`).
  - Recovery Build (`e56e127` on `next start -p 3099`): `216.1ms` cold miss / `10.6ms–13.2ms` warm proxy cache hit (`size=115,527` / `74,469`, `StoreDetailPage` SSR enabled, zero `#0a0a0a` dark flash).

---

## 4. Root Layout Hydration, AdSense & Google Maps Verification

- **Code & HTML Verification (`app/layout.js`):**
  - Raw `<script async src="...adsbygoogle.js...">` removed from `<head>` (`adsenseInHead=false` verified across all HTML responses).
  - Controlled AdSense loading preserved via `AdSenseScriptLoader.jsx` (post-hydration `useEffect` on eligible Sell & Buy routes).
  - `window.__onGoogleMapsLoaded` moved to Next.js `<Script id="google-maps-callback" strategy="beforeInteractive">` (`mapsCb=true` verified in HTML), guaranteeing registration before `google-maps-script` (`afterInteractive`) runs.
- **Browser Hydration Limitation (Non-Blocking Verification Pending):**
  - Interactive Chrome DevTools inspection on the live Preview URL could not be completed in this session because Chrome remote debugging (`9222`) was not active and Vercel Preview requires SSO login. Confirm zero console hydration warnings after signing into Vercel Preview in your browser.

---

## 5. Eight Missing Laptop-Service Images Audit (`api.doorstephub.com`)

All 8 files under `https://api.doorstephub.com/uploads/ondemandservice/` were tested directly via `curl` and **still return HTTP 404 from the backend asset server**:

1. `Laptop_Power_Charging_Issues.webp` $\rightarrow$ **HTTP 404**
2. `Keyboard_Touchpad_Input_Devices.webp` $\rightarrow$ **HTTP 404**
3. `Hard_Disk_Storage_Issues.webp` $\rightarrow$ **HTTP 404**
4. `LAPTOP_Display_Screen_Issues.webp` $\rightarrow$ **HTTP 404**
5. `Overheating_Fan_Issues.webp` $\rightarrow$ **HTTP 404**
6. `Wi-Fi_Bluetooth_Connectivity.webp` $\rightarrow$ **HTTP 404**
7. `Software_OS_Problems.webp` $\rightarrow$ **HTTP 404**
8. `Upgrades_Preventive_Maintenance.webp` $\rightarrow$ **HTTP 404**

- **Frontend Fallback Status:** `ServicesListingPage.jsx` (line 1040) implements an `onError` handler (`e.currentTarget.onerror = null; e.currentTarget.src = '/electric-appliance.png'`) with fixed `width={500} height={300}`, preventing broken image icons, retry loops, and CLS shifts while preserving ALT text and database URLs.
- **Status Separation:** Frontend display is protected by the fallback, **but the upstream backend 404s remain unresolved** until those 8 `.webp` files are uploaded to `api.doorstephub.com/uploads/ondemandservice/` (or updated in backend MongoDB with separate authorization).

---

## 6. Review Snippets JSON-LD & Dynamic Metadata

- Verified zero `@type: "Service"` JSON-LD blocks emit `aggregateRating` or `review`.
- Verified zero generic `"Doorstep Hub | Everything you Need, Right at your Doorstep"` title overrides across dynamic routes.
- Verified unique titles and self-referencing canonicals on `/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad`, `/computer-repair-services`, `/appliances/repair-service/hyderabad/refrigerator-repair`, `/pghostels`, `/religious-services`, and `/spa-salon`.

---

## 7. Remaining Risks & Recommended Next Steps

1. **Authenticated Preview Browser Check:** Sign into Vercel Preview (`https://doorstep-7tgydbkin-bharath281985s-projects.vercel.app`) in Chrome to visually confirm zero React hydration errors on `/laptop-repair-service` and run mobile Lighthouse on `/service-list/sri-venkateswara-appliance-services-ram-nagar-hyderabad`.
2. **Backend Asset Restoration (Separate Auth):** Restore the 8 missing `.webp` files on `api.doorstephub.com/uploads/ondemandservice/` to eliminate Next.js server `upstream image response failed ... 404` logs.
3. **Production Approval:** Once Preview browser check is confirmed, authorize merging `fix/gsc-nov26-seo-recovery` (`e56e127`) into `main`.
