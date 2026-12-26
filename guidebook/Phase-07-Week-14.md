# Phase 07 — Analytics & Marketing Integrations (Week 14 · Days 92–98)
**Goal:** Track every key shopper action securely using **Shopify Customer Events (Web Pixels API)**, **GA4**, **Meta Pixel / CAPI**, and automate email revenue flows in **Klaviyo**.  
**Service Unlocked:** E-Commerce Tracking & Marketing Integration ($200–$1,500)  
**Official Docs:** [Web Pixels API](https://shopify.dev/docs/api/web-pixels-api) · [Customer Events](https://help.shopify.com/en/manual/promoting-marketing/pixels) · [Klaviyo Developers](https://developers.klaviyo.com)

---

## Week 14: Web Pixels, GA4, Meta CAPI & Klaviyo Flows

### Day 92 — Shopify Customer Events, Web Pixels & Consent
#### 1. What You Will Learn (Easy Words)
- **Web Pixels API (2026 Standard):** In the past, people pasted tracking `<script>` tags into `theme.liquid` and `checkout.liquid`. That's unsafe and broken now! Today, Shopify runs all tracking inside a secure sandbox under **Settings → Customer events**.
- **Customer Privacy & Consent:** Respecting cookie consent banners (`customerPrivacy`) so tracking only fires when allowed.
- **UTM Tracking:** URL parameters (`?utm_source=instagram&utm_medium=paid&utm_campaign=summer`) that tell you which ad brought the buyer.

#### 2. Step-by-Step Build in VELORA
1. Go to **Shopify Admin → Settings → Customer events** and explore how pixels are added.
2. Connect the official **Google & YouTube** app (or prepare your GA4 Measurement ID `G-XXXXXXX` + Google Tag Manager container).

#### 3. End-of-Day Checklist
- [ ] Understand why Web Pixels replaced `theme.liquid` / `checkout.liquid` script injection.
- [ ] Configured GA4 / Google Tag Manager test setup on VELORA.

---

### Day 93 — Writing a Custom Web Pixel for All 8 Standard Events
#### 1. What You Will Learn (Easy Words)
- **Standard Events:** Shopify automatically emits clean event objects you can subscribe to inside a Custom Pixel:
  1. `page_viewed`
  2. `collection_viewed`
  3. `product_viewed`
  4. `product_added_to_cart`
  5. `product_removed_from_cart`
  6. `search_submitted`
  7. `checkout_started`
  8. `checkout_completed`

#### 2. Step-by-Step Build in VELORA
1. In **Settings → Customer events → Add custom pixel**, name it `VELORA Analytics Logger`.
2. Subscribe to all 8 standard events using `analytics.subscribe('event_name', (event) => { ... })` and log structured payloads (product ID, price, currency, cart value) to `console.log` for testing.

#### 3. End-of-Day Checklist
- [ ] Custom Web Pixel created and connected in Shopify Admin.
- [ ] All 8 standard events fire with clean product/cart/checkout payloads.

---

### Day 94 — Meta Pixel, Conversions API (CAPI) & Google Merchant Center
#### 1. What You Will Learn (Easy Words)
- **Browser Pixel vs. CAPI:** Browser pixels can be blocked by iOS/ad-blockers. **Conversions API (CAPI)** sends the same purchase event directly from Shopify's server to Meta's server.
- **Deduplication (`event_id`):** Sending both browser + server events with the *same* `event_id` ensures Meta doesn't count 1 purchase as 2!
- **Google Merchant Center:** Syncs your product feed so products appear on Google Shopping.

#### 2. Step-by-Step Build in VELORA
1. Study the **Facebook & Instagram** channel setup (Browser Pixel + CAPI Maximum data sharing) and **Google Merchant Center** feed requirements (GTIN/SKU, title, image, availability).
2. Verify how Shopify's native `event_id` handles deduplication automatically.

#### 3. End-of-Day Checklist
- [ ] Understand Browser Pixel + CAPI + `event_id` deduplication.
- [ ] Audited VELORA products for Google Merchant Center readiness (clean titles, images, SKUs, categories).

---

### Day 95 — Event Debugging & Shopify Analytics
#### 1. What You Will Learn (Easy Words)
- **Debugging Tools:** GA4 **DebugView**, Meta **Test Events**, Chrome DevTools Console/Network, and Shopify's built-in **Pixel Helper**.

#### 2. Step-by-Step Build in VELORA
1. Walk through a full test purchase on VELORA (Landing → Search → Collection → Product → Add to Cart → Remove 1 → Checkout → Bogus Payment) while watching your Custom Pixel logs and Shopify Analytics Live View.
2. Verify zero duplicate `product_added_to_cart` or `checkout_completed` events.

#### 3. End-of-Day Checklist
- [ ] Full funnel event test passed with zero missing or duplicate events.

---

### Day 96 — Klaviyo Integration, Welcome Flow & Segmentation
#### 1. What You Will Learn (Easy Words)
- **Klaviyo:** The #1 e-commerce email/SMS platform because it syncs deep Shopify data (what they viewed, added to cart, and bought).
- **Segmentation:** Grouping customers dynamically (e.g., *VIPs: 3+ orders or $300+ spent*, *First-Time Buyers*, *Window Shoppers*).

#### 2. Step-by-Step Build in VELORA
1. Create a free **Klaviyo** test/sandbox account and connect it to your VELORA dev store.
2. Create 3 customer segments (VIP, Engaged Non-Buyers, Repeat Buyers).
3. Build **Flow 1: Welcome Series** (triggered when someone joins your Newsletter list → sends `WELCOME10` code).

#### 3. End-of-Day Checklist
- [ ] Klaviyo connected to VELORA dev store.
- [ ] Built 3 segments and the **Welcome Email Flow**.

---

### Day 97 — Abandoned Cart, Checkout, Post-Purchase & Win-Back Flows
#### 1. What You Will Learn (Easy Words)
- **Abandoned Cart vs. Abandoned Checkout:**
  - *Abandoned Cart:* Added to cart, didn't start checkout (`Added to Cart` trigger).
  - *Abandoned Checkout:* Entered email at checkout, didn't pay (`Checkout Started` trigger).
- **Post-Purchase Flow:** Thank you + care instructions + cross-sell 7 days later.
- **Win-Back Flow:** Re-engages customers who haven't bought in 60–90 days.

#### 2. Step-by-Step Build in VELORA
1. Build **Abandoned Cart Flow**, **Abandoned Checkout Flow**, **Post-Purchase Flow**, and **Win-Back Flow** in Klaviyo with clear delays and conditional splits (e.g., *Has Placed Order zero times since starting this flow*).

#### 3. End-of-Day Checklist
- [ ] All 5 Klaviyo flows (Welcome, Abandoned Cart, Abandoned Checkout, Post-Purchase, Win-Back) built and configured.

---

### Day 98 — Phase 07 Review & Tracking Audit
#### 1. What You Will Review Today
Test newsletter signup → Klaviyo Welcome Flow trigger and full Web Pixel event firing.

#### 2. End-of-Day Checklist
- [ ] Verified Klaviyo profile & event sync from a VELORA test action.
- [ ] Documented tracking setup & Klaviyo flow map for your portfolio.
