# Week 14 — Web Pixels, GA4, Meta CAPI & Klaviyo Flows (Days 92–98)

**Phase 07:** Analytics & Marketing Integrations · **Level:** E-Commerce Tracking Specialist  
**Weekly Goal:** Understand Shopify's **Customer Events & Web Pixels API** sandbox, respect **Customer Privacy / Consent**, configure **GA4 & Google Tag Manager**, write a **Custom Web Pixel** subscribing to all 8 standard e-commerce events, understand **Meta Pixel + Conversions API (CAPI) `event_id` deduplication** and **Google Merchant Center**, debug events end-to-end, and build **Klaviyo** segmentation + 5 automated lifecycle email flows.

**Official Docs:** [Shopify Web Pixels API](https://shopify.dev/docs/api/web-pixels-api) · [Customer Events](https://help.shopify.com/en/manual/promoting-marketing/pixels) · [Klaviyo Docs](https://developers.klaviyo.com)

---

### Day 92 — Shopify Customer Events, Web Pixels Sandbox, Privacy Consent & UTMs

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand why `theme.liquid` tracking scripts are deprecated in favor of Shopify's **Web Pixels Sandbox**, how `customerPrivacy` consent works, and how **UTM parameters** attribute sales.
- **0:40–1:00 (20m Official Docs):** Read Shopify's [Customer Events & Pixels Overview](https://help.shopify.com/en/manual/promoting-marketing/pixels) and [Customer Privacy API](https://shopify.dev/docs/api/customer-privacy).
- **1:00–2:40 (100m Build):** Create a free GA4 property (`G-XXXXXXXXXX`), configure Customer Privacy banner settings in Shopify Admin, connect GA4 via the **Google & YouTube** channel (or GTM Custom Pixel), and test a UTM-tagged URL.
- **2:40–3:20 (40m Solo Practice):** Inspect `window.Shopify.customerPrivacy.currentVisitorConsent()` in Chrome DevTools Console.
- **3:20–3:45 (25m Debug & Test):** Verify your UTM visit appears in **GA4 → Reports → Realtime** (or **Admin → DebugView**) without double-firing pageviews.
- **3:45–4:00 (15m Document & Git Commit):** Document your GA4 Measurement ID setup and UTM naming rules (`lowercase_with_underscores`) in `docs/velora-tracking-plan.md` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Settings → Customer privacy**, **Settings → Customer events**, and **Sales channels → Google & YouTube**.
- **External Tools:** [Google Analytics 4](https://analytics.google.com/) (`G-XXXXXXXXXX` Web stream).
- **Workspace File:** `docs/velora-tracking-plan.md` (new) and `docs/pixels/velora-consent-utms-pixel.js` (new).
- **Browser:** Chrome Incognito (`Ctrl+Shift+N`) with ad blockers disabled + DevTools **Console**.

#### 1. Plain-English Explanation & Key Terms Glossary
Years ago, store owners pasted Facebook, Google, and TikTok `<script>` tags directly into `theme.liquid`. That caused **two huge problems**:
1. Those scripts slowed down the website and had full access to the page DOM.
2. Shopify's **Checkout** is locked down for security—theme scripts don't run on `/checkout` anymore!

Shopify solved this with **Customer Events (Web Pixels API)**. Think of a **Web Pixel Sandbox** like a soundproof glass booth:
- Your tracking code lives inside **Shopify Admin → Settings → Customer events**, *not* in `theme.liquid`.
- It runs in an isolated Web Worker sandbox across **every** page—including `/checkout` and the **Thank You** page!
- It automatically respects **Customer Privacy / Cookie Consent** (`customerPrivacy` API): if a shopper declines cookies, Shopify pauses marketing pixels until they consent.

**What are UTMs?** Tiny tags added to the end of a link—like `?utm_source=instagram&utm_medium=paid_social&utm_campaign=summer_linen`—so GA4 and Shopify know *exactly* which ad brought the buyer!

**Key Terms Glossary:**
- **Web Pixel Sandbox:** An isolated Web Worker environment where tracking pixels run safely without touching theme DOM or blocking page speed.
- **Customer Privacy API:** Shopify's consent management layer (`analytics`, `marketing`, `preferences`, `sale_of_data`).
- **UTM Parameters:** URL query tags (`utm_source`, `utm_medium`, `utm_campaign`) used for marketing attribution.
- **GA4 (Google Analytics 4):** Google's event-based analytics platform identified by a Measurement ID (`G-XXXXXXXXXX`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopper + UTM Link] --> [Customer Privacy Consent Check] --> [Web Pixel Sandbox (Worker)] --> [GA4 Realtime]
```
Think of Shopify's Web Pixel Sandbox like a soundproof security booth at an airport: tracking scripts sit inside the booth instead of on your theme's main floor, so they can't slow down the storefront or break checkout. And if a shopper clicks "Decline" on the cookie banner, the booth's microphone stays muted until they consent.

#### 2. Real Example / Code / Exact Clicks
**1. Exact Clicks — Customer Privacy & GA4 Connection:**
1. Go to **Shopify Admin → Settings → Customer privacy** → configure **Cookie banner** and **Data sales opt-out** → **Save**.
2. Install **Google & YouTube** sales channel in Shopify Admin → connect your Google account → select your **GA4 Measurement ID (`G-XXXXXXXXXX`)** (Shopify automatically registers an official App Pixel).
3. Test UTM URL: `https://your-velora-store.myshopify.com/?utm_source=tiktok&utm_medium=cpc&utm_campaign=velora_launch_2026`.

**2. Complete Starter Web Pixel (`docs/pixels/velora-consent-utms-pixel.js`) — Reads Consent & Parses UTMs:**
```javascript
// Runs inside Shopify's isolated Web Pixel sandbox (Customer Events)
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

function extractUtmParams(searchString) {
  const params = new URLSearchParams(searchString || '');
  const utms = {};

  UTM_KEYS.forEach((key) => {
    const rawValue = params.get(key);
    if (rawValue) {
      utms[key] = rawValue.trim().toLowerCase().replace(/\s+/g, '_');
    }
  });

  return utms;
}

analytics.subscribe('page_viewed', (event) => {
  const location = event.context?.document?.location;
  const utms = extractUtmParams(location?.search);

  console.log('[VELORA Consent & UTM Pixel] page_viewed', {
    event_id: event.id,
    page_url: location?.href || '',
    page_title: event.context?.document?.title || '',
    consent_snapshot: init?.customerPrivacy || {},
    utms,
  });
});
```

**Line-by-Line Plain-English Walkthrough:**
- `const UTM_KEYS = [...]`: Defines the 5 standard marketing attribution query parameters (`utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`).
- `new URLSearchParams(searchString || '')`: Built-in browser/Web-Worker helper that cleanly parses `?utm_source=tiktok&utm_medium=cpc` without manual string splitting.
- `rawValue.trim().toLowerCase().replace(/\s+/g, '_')`: Normalizes any uppercase or space-containing UTM values into strict `lowercase_with_underscores` so GA4 never splits `"TikTok"` and `"tiktok"` into separate rows.
- `analytics.subscribe('page_viewed', (event) => { ... })`: Registers a sandbox listener that fires on every storefront and checkout page view.
- `event.context?.document?.location`: Safely reads the URL inside the Web Worker sandbox (since `window.location` does not exist inside Web Pixels).
- `init?.customerPrivacy || {}`: Reads the visitor's initial consent flags (`analyticsProcessingAllowed`, `marketingAllowed`, etc.) provided by Shopify's Web Pixel `init` object.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Go to [analytics.google.com](https://analytics.google.com/) → **Admin (gear icon) → Create → Property** → name it `VELORA Store`, create a **Web** data stream with your `.myshopify.com` URL, and copy the **Measurement ID (`G-XXXXXXXXXX`)**.
2. In **Shopify Admin → Settings → Customer privacy → Cookie banner**, turn on the banner for your test region (or **Automated**) and click **Save**.
3. In **Shopify Admin → Sales channels**, install **Google & YouTube** → **Connect Google account** → under **Google Analytics**, choose your `G-XXXXXXXXXX` property and click **Connect**.
4. Save `docs/pixels/velora-consent-utms-pixel.js` in your repo, and create `docs/velora-tracking-plan.md` documenting your Measurement ID and `lowercase_with_underscores` UTM convention.
5. Open an Incognito window (ad blocker off), accept cookies if prompted, and visit:
   `https://your-velora-store.myshopify.com/?utm_source=newsletter&utm_medium=email&utm_campaign=test_day92`

**Expected Output / How to Verify It Worked:**
- **GA4 → Reports → Realtime** (or **Admin → DebugView**) displays your active session with `source = newsletter`, `medium = email`, and `campaign = test_day92`.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Console** (with `velora-consent-utms-pixel.js` active), you see:
```javascript
[VELORA Consent & UTM Pixel] page_viewed {
  event_id: "sh-9f3a2c1d-4e5b-4a7f-9b0c-123456789abc",
  page_url: "https://your-velora-store.myshopify.com/?utm_source=newsletter&utm_medium=email&utm_campaign=test_day92",
  consent_snapshot: { analyticsProcessingAllowed: true, marketingAllowed: true },
  utms: { utm_source: "newsletter", utm_medium: "email", utm_campaign: "test_day92" }
}
```
And in **GA4 → Reports → Realtime**, **Users in last 30 minutes** increments to `1` with **Session source / medium** = `newsletter / email`.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Inspect Shopify's `customerPrivacy` API in the browser.
1. Open VELORA in Chrome DevTools Console and run:
   ```javascript
   window.Shopify.loadFeatures([{ name: 'consent-tracking-api', version: '0.1' }], (err) => {
     if (!err) console.log('Current consent:', window.Shopify.customerPrivacy.currentVisitorConsent());
   });
   ```
2. Observe the `analytics`, `marketing`, `preferences`, and `sale_of_data` boolean flags.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Open VELORA in an Incognito window** (`Ctrl+Shift+N`), enter your storefront password, and open DevTools **Console** (`F12`).
2. **Run the snippet before interacting with the Cookie Banner:**
   ```javascript
   window.Shopify.loadFeatures([{ name: 'consent-tracking-api', version: '0.1' }], (err) => {
     if (!err) console.log('Current consent:', window.Shopify.customerPrivacy.currentVisitorConsent());
   });
   ```
   - In regions requiring explicit opt-in, you will see `{ analytics: false, marketing: false, preferences: false, sale_of_data: false }` (or `""` unset).
3. **Click "Accept" on the Cookie Banner** and re-run `window.Shopify.customerPrivacy.currentVisitorConsent()`:
   - It updates to `{ analytics: true, marketing: true, preferences: true, sale_of_data: true }`, and Shopify automatically unblocks and fires queued Web Pixels.
4. **Test "Decline":** Open a fresh Incognito window, click **Decline**, and re-run `currentVisitorConsent()`—confirm `analytics: false` and `marketing: false`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Pasting GA4 or Meta Pixel `<script>` tags inside `theme.liquid` AND also connecting the Shopify App/Customer Event—causing **double-counted purchases and pageviews**!  
  **Fix:** Remove all legacy pixel scripts from `theme.liquid` and manage pixels exclusively in **Settings → Customer events** or official App Pixels.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify No Legacy GA4 Tags in `theme.liquid`:**
   - Search `layout/theme.liquid` in VS Code for `googletagmanager.com` or `G-` to ensure no old manual `<script>` tags are left behind.
2. **Verify GA4 Network Hits in DevTools:**
   - Open Incognito VELORA with your UTM URL, open DevTools → **Network** → filter by `collect?v=2` (or `google-analytics`).
   - Confirm you see **only one** `page_view` hit per page load (not two, which would mean double-counting).
3. **Verify UTM Attribution in GA4 Realtime:**
   - Open **GA4 → Reports → Realtime** → check the **Session source / medium** card for `newsletter / email`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Since Shopify deprecated checkout `theme.liquid` scripts, clients regularly hire specialists to migrate legacy GA4/pixel tags into **Customer Events (Web Pixels)** so checkout tracking doesn't break and cookie consent stays legally compliant.
- **3-Question Quick Quiz:**
  1. Why do Shopify Web Pixels run in an isolated **Web Worker sandbox** instead of `theme.liquid`?
  2. What happens if you connect GA4 via the **Google & YouTube** sales channel *and* leave an old `gtag.js` script inside `theme.liquid`?
  3. Which 3 UTM parameters identify who sent the traffic, how it arrived, and which campaign drove it?

<details>
<summary>Check Quiz Answers</summary>

1. So tracking code runs safely across all pages (including the locked `/checkout` and Thank You pages) without touching the DOM, blocking page speed, or bypassing `customerPrivacy` consent.
2. Pageviews and purchases get **double-counted** (inflating GA4 metrics by 2x).
3. `utm_source` (who), `utm_medium` (how), and `utm_campaign` (which campaign).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (GA4 + UTMs)** | Single `page_view` hit fires via Customer Events / Google & YouTube channel and UTM parameters (`utm_source`, `utm_medium`, `utm_campaign`) appear in GA4 Realtime | Visit Incognito VELORA with `?utm_source=newsletter&utm_medium=email&utm_campaign=launch` and check Network `collect?v=2` + GA4 Realtime |
| **Consent Check (Cookie Banner)** | `currentVisitorConsent()` starts `false` in opt-in regions and flips `analytics: true, marketing: true` only after clicking **Accept** | Run `window.Shopify.customerPrivacy.currentVisitorConsent()` in Console before and after clicking **Accept** vs. **Decline** |
| **Edge Case (Duplicate `gtag.js`)** | `layout/theme.liquid` contains zero legacy `googletagmanager.com` or `G-` scripts so pageviews and purchases are never double-counted | Search `layout/theme.liquid` in VS Code for `googletagmanager.com` and confirm `0` matches and `1` Network hit per page load |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 92: Verify Shopify Customer Events sandbox, consent mode, and GA4 UTMs"
```

#### 6. End-of-Day Checklist
- [ ] Understood Web Pixels sandbox architecture and `customerPrivacy` consent.
- [ ] Connected GA4 (via Google & YouTube channel or Custom Pixel) to VELORA.
- [ ] Tested a UTM-tagged URL and verified it in GA4 Realtime / DebugView.

---

### Day 93 — Writing a Custom Web Pixel for All 8 Standard E-Commerce Events

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Learn `analytics.subscribe(eventName, callback)`, the 8 standard Shopify e-commerce events, and why `document`/`window` DOM APIs don't exist inside the Web Worker sandbox.
- **0:40–1:00 (20m Official Docs):** Read Shopify's [Standard Events Reference](https://shopify.dev/docs/api/web-pixels-api/standard-events).
- **1:00–2:40 (100m Build):** Create `VELORA Debug & Analytics Pixel` in **Settings → Customer events**, subscribe to all 8 standard events with GA4-formatted item payloads, save & **Connect**, and test with a Bogus Gateway order.
- **2:40–3:20 (40m Solo Practice):** Verify `formatGa4Item()` outputs clean numeric prices and zero `undefined` fields on both `product_added_to_cart` and `checkout_completed`.
- **3:20–3:45 (25m Debug & Test):** Verify all 8 events log cleanly in Console with non-empty `event.id` and `checkout_completed` order totals.
- **3:45–4:00 (15m Document & Git Commit):** Save your complete pixel code in `docs/pixels/velora-custom-pixel.js` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Settings → Customer events** (Custom Pixel editor) and **Settings → Payments** (Bogus Gateway).
- **Workspace File:** `docs/pixels/velora-custom-pixel.js` (new).
- **DevTools:** Chrome DevTools **Console** (filtering for `[VELORA`).

#### 1. Plain-English Explanation & Key Terms Glossary
Inside Shopify's Web Pixel sandbox, you don't write `document.querySelector('.add-to-cart').addEventListener(...)`—because the sandbox **cannot touch the page's DOM**!
Instead, Shopify gives you `analytics.subscribe('event_name', (event) => { ... })`. Whenever a shopper does something important anywhere on the store (even in your Week 11 AJAX cart drawer or inside `/checkout`), Shopify hands your pixel a clean `event` object!

The **8 Standard E-Commerce Events** every tracking specialist must know:
1. `page_viewed`
2. `collection_viewed`
3. `product_viewed`
4. `search_submitted`
5. `product_added_to_cart`
6. `product_removed_from_cart`
7. `checkout_started`
8. `checkout_completed`

**Key Terms Glossary:**
- **`analytics.subscribe()`:** The Web Pixels API method used to listen for standard or custom e-commerce events.
- **`event.id`:** A unique UUID generated per event instance—crucial for `event_id` deduplication.
- **Bogus Gateway:** Shopify's built-in test payment gateway (Card `1`, any future expiry, CVV `111`) for simulating real checkouts on dev stores.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Storefront / AJAX Drawer / Checkout] --> [Shopify analytics.subscribe()] --> [buildNormalizedEvent()] --> [8 GA4 Payloads]
```
Because Web Pixels can't touch buttons on the page (`document.querySelector`), Shopify acts like a stadium announcer: every time a shopper views a product, updates the cart drawer, or finishes checkout, Shopify announces the event and hands your pixel a neat data packet. Your code simply translates that packet into a clean GA4 format.

#### 2. Real Example / Code / Exact Clicks
**Complete Production-Ready Custom Web Pixel (`docs/pixels/velora-custom-pixel.js`):**
```javascript
function formatGa4Item(variant, quantity = 1) {
  return {
    item_id: String(variant?.product?.id || variant?.id || ''),
    item_name: variant?.product?.title || 'Unknown Product',
    item_variant: variant?.title || '',
    item_brand: variant?.product?.vendor || 'VELORA',
    price: Number(variant?.price?.amount || 0),
    quantity: Number(quantity || 1),
  };
}

function buildNormalizedEvent(event) {
  const data = event.data || {};
  const pageUrl = event.context?.document?.location?.href || '';

  switch (event.name) {
    case 'page_viewed':
      return { event: 'page_view', page_location: pageUrl };

    case 'collection_viewed':
      return {
        event: 'view_item_list',
        item_list_id: String(data.collection?.id || ''),
        item_list_name: data.collection?.title || 'Collection',
        items: (data.collection?.productVariants || [])
          .slice(0, 10)
          .map((v) => formatGa4Item(v, 1)),
      };

    case 'product_viewed':
      return {
        event: 'view_item',
        currency: data.productVariant?.price?.currencyCode || 'USD',
        value: Number(data.productVariant?.price?.amount || 0),
        items: [formatGa4Item(data.productVariant, 1)],
      };

    case 'search_submitted':
      return {
        event: 'search',
        search_term: data.searchResult?.query || '',
      };

    case 'product_added_to_cart':
      return {
        event: 'add_to_cart',
        currency: data.cartLine?.merchandise?.price?.currencyCode || 'USD',
        value: Number(data.cartLine?.cost?.totalAmount?.amount || 0),
        items: [formatGa4Item(data.cartLine?.merchandise, data.cartLine?.quantity)],
      };

    case 'product_removed_from_cart':
      return {
        event: 'remove_from_cart',
        currency: data.cartLine?.merchandise?.price?.currencyCode || 'USD',
        value: Number(data.cartLine?.cost?.totalAmount?.amount || 0),
        items: [formatGa4Item(data.cartLine?.merchandise, data.cartLine?.quantity)],
      };

    case 'checkout_started':
      return {
        event: 'begin_checkout',
        currency: data.checkout?.currencyCode || 'USD',
        value: Number(data.checkout?.totalPrice?.amount || 0),
        items: (data.checkout?.lineItems || []).map((line) =>
          formatGa4Item(line.variant, line.quantity)
        ),
      };

    case 'checkout_completed':
      return {
        event: 'purchase',
        transaction_id: String(data.checkout?.order?.id || ''),
        currency: data.checkout?.currencyCode || 'USD',
        value: Number(data.checkout?.totalPrice?.amount || 0),
        shipping: Number(data.checkout?.shippingLine?.price?.amount || 0),
        tax: Number(data.checkout?.totalTax?.amount || 0),
        items: (data.checkout?.lineItems || []).map((line) =>
          formatGa4Item(line.variant, line.quantity)
        ),
      };

    default:
      return { event: event.name, data };
  }
}

const STANDARD_EVENTS = [
  'page_viewed',
  'collection_viewed',
  'product_viewed',
  'search_submitted',
  'product_added_to_cart',
  'product_removed_from_cart',
  'checkout_started',
  'checkout_completed',
];

STANDARD_EVENTS.forEach((eventName) => {
  analytics.subscribe(eventName, (event) => {
    const normalized = buildNormalizedEvent(event);
    console.log(`[VELORA Pixel] ${event.name}`, {
      event_id: event.id,
      timestamp: event.timestamp,
      ...normalized,
    });
  });
});
```

**Line-by-Line Plain-English Walkthrough:**
- `formatGa4Item(variant, quantity = 1)`: A single shared helper that converts any Shopify `productVariant` (whether from a PDP view, cart line, or checkout line item) into GA4's exact `items[]` schema with numeric `price` and `quantity`.
- `buildNormalizedEvent(event)`: Uses a clean `switch (event.name)` statement to map all 8 Shopify standard events into their matching GA4 e-commerce payloads.
- `collection_viewed` (`slice(0, 10)`): Caps the item list at 10 items so collection impression payloads stay lightweight.
- `product_added_to_cart` / `product_removed_from_cart`: Reads `data.cartLine.merchandise` and `data.cartLine.cost.totalAmount.amount` so both PDP adds and Week 11 AJAX Cart Drawer `+`/`-` updates report exact line totals.
- `checkout_completed`: Extracts `transaction_id`, `value`, `currency`, `shipping`, `tax`, and the full `items` array on the Thank You page.
- `STANDARD_EVENTS.forEach(...)`: Loops over all 8 event names and registers `analytics.subscribe(eventName, ...)` once, attaching Shopify's unique `event.id` UUID to every logged payload.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Go to **Shopify Admin → Settings → Customer events → Add custom pixel**, name it `VELORA Debug & Analytics Pixel`, and click **Add pixel**.
2. Under **Customer privacy**, select **Not required** while testing locally (or **Required** with **Analytics** & **Marketing** checked for production).
3. Paste the complete `velora-custom-pixel.js` code from Section 2 into the **Code** editor, click **Save**, then click **Connect** (and confirm in the modal).
4. Ensure **Bogus Gateway** is active in **Settings → Payments** (for testing).
5. Open VELORA with DevTools **Console** open and trigger all 8 events:
   - Visit Home (`page_viewed`)
   - Submit a search (`search_submitted`)
   - Open a Collection (`collection_viewed`)
   - Open a PDP (`product_viewed`)
   - Click Add to Cart (`product_added_to_cart`)
   - Click Remove in the Cart Drawer (`product_removed_from_cart`)
   - Add an item back and click **Checkout** (`checkout_started`)
   - Pay with Bogus Gateway (Card number: `1`, Name: `Bogus Gateway`, Expiry: any future `MM/YY`, Security code: `111`) → Thank You page (`checkout_completed`).

**Expected Output / How to Verify It Worked:**
- Pixel status badge says **Connected**.
- Console logs `[VELORA Pixel] ...` for all 8 events with GA4-formatted `items` arrays, and `checkout_completed` prints `event: "purchase"` with exact `transaction_id`, `value`, and `currency`.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Console** (with **Preserve log** enabled) after completing the Bogus Gateway order, you see:
```javascript
[VELORA Pixel] product_added_to_cart { event_id: "sh-...", event: "add_to_cart", currency: "USD", value: 65, items: [{ item_id: "8912345678", item_name: "Classic Linen Shirt", price: 65, quantity: 1 }] }
[VELORA Pixel] checkout_started { event_id: "sh-...", event: "begin_checkout", currency: "USD", value: 65, items: [...] }
[VELORA Pixel] checkout_completed { event_id: "sh-...", event: "purchase", transaction_id: "5891234567890", currency: "USD", value: 65, shipping: 0, tax: 0, items: [...] }
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Verify `formatGa4Item()` accuracy across Cart Drawer and Checkout.
1. Add 2 units of a product to the Cart Drawer, click `-` once (`product_removed_from_cart`), then proceed to Checkout (`checkout_started`) and finish a Bogus purchase (`checkout_completed`).
2. Inspect the Console objects for `add_to_cart`, `remove_from_cart`, `begin_checkout`, and `purchase`: confirm `price` and `quantity` are JavaScript `number`s (not strings) and `event_id` is a non-empty UUID on every single event.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Enable `Preserve log` in Chrome DevTools Console:**
   - Open DevTools (`F12`) → **Console** → Gear icon → check **Preserve log** so logs survive redirects into `/checkout`.
   - Type `[VELORA Pixel]` in the Console Filter box.
2. **Run the Cart & Checkout Sequence:**
   - On a VELORA PDP, set quantity to `2` and click **Add to Cart** → verify `[VELORA Pixel] product_added_to_cart` logs `event: "add_to_cart"`, `quantity: 2` (number), and a valid `event_id`.
   - Inside the Cart Drawer, click `-` (`2 → 1`) → verify `[VELORA Pixel] product_removed_from_cart` logs `event: "remove_from_cart"`, `quantity: 1`.
   - Click **Checkout** → verify `checkout_started` logs `event: "begin_checkout"` with `items[0].quantity === 1`.
   - Complete the Bogus Gateway payment → verify `checkout_completed` logs `event: "purchase"` with a populated `transaction_id`, numeric `value`, and zero `undefined` fields.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Trying to use `document.getElementById()` inside a Custom Web Pixel.  
  **Fix:** Web Pixels run in a **Web Worker sandbox**—use `event.context.document` and `analytics.subscribe()`.
- **Mistake:** Clicking **Save** on a Custom Pixel and forgetting to click **Connect**.  
  **Fix:** Always verify the status badge says **Connected**.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Pixel Connection Status:**
   - In **Shopify Admin → Settings → Customer events**, confirm `VELORA Debug & Analytics Pixel` has a green **Connected** badge (if it says *Disconnected*, click **Connect**).
2. **Filter Console Logs Across Navigation:**
   - Open DevTools (`F12`) → **Console** → click the **Gear icon** → check **Preserve log** (so logs don't disappear when navigating from Cart to `/checkout`).
   - Type `[VELORA Pixel]` in the Console **Filter** box so you only see your pixel's output.
3. **Verify Payload Completeness:**
   - Expand `[VELORA Pixel] checkout_completed` on the Thank You page and confirm `transaction_id`, `value`, `currency`, and `items` all have real values (not `undefined`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Custom Web Pixels let agencies track all 8 standard e-commerce funnel events—including AJAX cart drawer actions and locked checkout completions—without adding a single byte of blocking DOM script to the theme.
- **3-Question Quick Quiz:**
  1. Why does `document.querySelector()` fail inside a Shopify Custom Web Pixel, and what API do you use instead?
  2. Name the 4 checkout/cart standard events in the 8-event funnel (`product_added_to_cart`, ...).
  3. What must you remember to click *after* clicking **Save** on a Custom Pixel so it actually runs on the store?

<details>
<summary>Check Quiz Answers</summary>

1. Web Pixels execute inside a sandboxed Web Worker with no DOM access; you use `analytics.subscribe('event_name', (event) => ...)` and `event.context.document`.
2. `product_added_to_cart`, `product_removed_from_cart`, `checkout_started`, and `checkout_completed` (alongside `page_viewed`, `collection_viewed`, `product_viewed`, and `search_submitted`).
3. Click **Connect** (and confirm the status badge changes to **Connected**).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (8 Standard Events)** | `VELORA Debug & Analytics Pixel` shows **Connected** and logs all 8 GA4-normalized events (`page_viewed` through `checkout_completed`) | Enable Console **Preserve log**, filter `[VELORA Pixel]`, and complete a full browse → cart → Bogus checkout flow |
| **Cart Drawer Delta Check** | Incrementing/decrementing in the Week 11 Cart Drawer fires `product_added_to_cart` / `product_removed_from_cart` with exact numeric `quantity` | Set PDP qty `2` → Add to Cart, then click `-` (`2 → 1`) in Cart Drawer and inspect logged `quantity` and `event_id` |
| **Edge Case (Sandbox DOM Error)** | Custom Pixel uses `analytics.subscribe()` and `event.context.document` with zero `document.querySelector()` calls or `undefined` checkout fields | Expand `[VELORA Pixel] checkout_completed` on Thank You page and verify `transaction_id`, `value`, `currency`, and `items` are populated |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 93: Implement Custom Web Pixel for all 8 standard e-commerce events"
```

#### 6. End-of-Day Checklist
- [ ] Created and connected `VELORA Debug & Analytics Pixel` in Customer Events.
- [ ] Verified all 8 standard events fire with GA4-normalized payloads (including from the Week 11 cart drawer).

---

### Day 94 — Meta Pixel, Conversions API (CAPI) `event_id` Deduplication & Google Merchant Center

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand Browser Pixel vs. Server CAPI, why `event_id` deduplication prevents double-counted revenue, and how **Google Merchant Center (GMC)** feeds work.
- **0:40–1:00 (20m Official Docs):** Read Shopify's [Meta Pixel & Conversions API](https://help.shopify.com/en/manual/promoting-marketing/analyze-marketing/meta-pixel) and [Google Merchant Center Product Data Spec](https://support.google.com/merchants/answer/7052112).
- **1:00–2:40 (100m Build):** Document the full GA4 + Meta CAPI Event Mapping Table and deduplication payload in `docs/velora-tracking-plan.md`, walk through the **Facebook & Instagram** sales channel Maximum Data Sharing setup, and review GMC feed fields.
- **2:40–3:20 (40m Solo Practice):** Audit 5 VELORA products in Shopify Admin against the 4 most common GMC disapprovals.
- **3:20–3:45 (25m Debug & Test):** Cross-check your tracking plan to ensure every Shopify event maps to one GA4 event and one Meta standard event.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "docs(analytics): add Meta CAPI deduplication plan and GMC audit"`).

**Files & Tools Needed Today:**
- **Workspace Files:** `docs/velora-tracking-plan.md` and `docs/pixels/velora-meta-dedup-example.js` (new).
- **Shopify Admin Pages:** **Sales channels → Facebook & Instagram → Settings → Share data**, **Sales channels → Google & YouTube**, and **Products** (for GMC SKU/Category/Title audit).

#### 1. Plain-English Explanation & Key Terms Glossary
Why isn't the browser-based **Meta Pixel** enough anymore? Because iOS privacy settings and browser ad-blockers block ~20–35% of browser pixels!
So Meta uses **two** channels simultaneously:
1. **Browser (Meta Pixel):** Fires from the shopper's browser.
2. **Server (Conversions API / CAPI):** Fires directly from **Shopify's servers** to **Meta's servers** (ad-blockers can't block this!).

**The Problem:** If both report the same `$80` purchase, Meta thinks you made `$160`!  
**The Solution (`event_id` Deduplication):** Both browser and server attach the **exact same `event_id`**. When Meta sees two `Purchase` events with matching `event_id`s, it merges them into **one** accurate purchase!

**Key Terms Glossary:**
- **CAPI (Conversions API):** Server-to-server event tracking resilient to browser ad-blockers.
- **`event_id` Deduplication:** Matching a shared unique ID between browser and server events so ad platforms don't double-count conversions.
- **Google Merchant Center (GMC):** Google's product catalog hub powering Google Shopping listings and Performance Max campaigns.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Browser Pixel (eventID: "abc")] --\
                                    +--> [Meta Deduplication] --> [1 Purchase Recorded]
[Server CAPI  (event_id: "abc")] --/
```
Imagine two store clerks—one at the front door (Browser Pixel) and one in the back office (Server CAPI)—both writing down every sale on a sticky note. If they both put the **same receipt number (`event_id`)** on their note, the manager knows it's the same `$80` order and counts it once instead of twice.

#### 2. Real Example / Code / Exact Clicks
**1. Shopify → GA4 → Meta Event Mapping Table:**
| Shopify Web Pixel Event | GA4 Event | Meta Standard Event |
| :--- | :--- | :--- |
| `product_viewed` | `view_item` | `ViewContent` |
| `product_added_to_cart` | `add_to_cart` | `AddToCart` |
| `checkout_started` | `begin_checkout` | `InitiateCheckout` |
| `checkout_completed` | `purchase` | `Purchase` |

**2. Complete Browser + Server CAPI `event_id` Deduplication Example (`docs/pixels/velora-meta-dedup-example.js`):**
```javascript
// Shows how Browser Pixel + Server CAPI share the exact same Shopify event.id
analytics.subscribe('checkout_completed', async (event) => {
  const checkout = event.data?.checkout;
  const sharedEventId = event.id; // Same UUID used by BOTH Browser & Server!
  const orderValue = Number(checkout?.totalPrice?.amount || 0);
  const currency = checkout?.currencyCode || 'USD';
  const contentIds = (checkout?.lineItems || []).map((line) =>
    String(line.variant?.product?.id || line.variant?.id || '')
  );

  // 1. Browser-side Meta Pixel payload (sent if fbq is loaded)
  const browserEventArgs = {
    eventName: 'Purchase',
    customData: {
      value: orderValue,
      currency,
      content_ids: contentIds,
      content_type: 'product',
      num_items: contentIds.length,
    },
    options: { eventID: sharedEventId },
  };

  // 2. Server-side Meta Conversions API (CAPI) HTTP POST body structure
  const serverCapiPayload = {
    data: [
      {
        event_name: 'Purchase',
        event_time: Math.floor(new Date(event.timestamp).getTime() / 1000),
        event_id: sharedEventId, // MUST match browser options.eventID!
        action_source: 'website',
        event_source_url: event.context?.document?.location?.href || '',
        custom_data: {
          value: orderValue,
          currency,
          content_ids: contentIds,
          content_type: 'product',
        },
      },
    ],
  };

  console.log('[VELORA Meta Deduplication Check]', {
    sharedEventId,
    browserEventArgs,
    serverCapiPayload,
  });
});
```

**Line-by-Line Plain-English Walkthrough:**
- `const sharedEventId = event.id;`: Captures Shopify's unique UUID for this specific purchase so both the browser and server payloads carry the exact same ID.
- `browserEventArgs` (`options: { eventID: sharedEventId }`): Notice Meta's browser `fbq()` uses camelCase `eventID` as its 4th parameter.
- `serverCapiPayload` (`event_id: sharedEventId`): Notice Meta's server-side CAPI JSON uses snake_case `event_id` and Unix epoch seconds (`Math.floor(... / 1000)`) for `event_time`.
- `action_source: 'website'` & `content_type: 'product'`: Required Meta CAPI fields telling Meta this purchase came from your online store and the IDs represent Shopify products.
- **Deduplication Result:** When Meta receives both payloads with the exact same `sharedEventId`, it keeps 1 purchase (`$80.00`) instead of double-counting `$160.00`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `docs/velora-tracking-plan.md` and add the full **Shopify → GA4 → Meta** mapping table plus the `event_id` deduplication diagram/notes.
2. Save `docs/pixels/velora-meta-dedup-example.js` as your reference implementation for how Shopify's official Facebook & Instagram channel deduplicates `Purchase` events.
3. In **Shopify Admin → Sales channels → Facebook & Instagram → Settings → Share data**, review the **Customer data-sharing** setting and verify **Maximum** is the target configuration (which enables Browser Pixel + Server CAPI with automatic `event_id` deduplication).
4. Review VELORA's product catalog for GMC readiness (clean Titles, Descriptions, Images, Product Category, SKU/GTIN or `Custom product = true`).

**Expected Output / How to Verify It Worked:**
- `docs/velora-tracking-plan.md` documents the complete 8-event mapping and `event_id` deduplication flow.

#### 3b. Exact Expected Terminal / Browser Output
When `velora-meta-dedup-example.js` runs on `checkout_completed`, Chrome DevTools **Console** prints matching IDs across both payloads:
```javascript
[VELORA Meta Deduplication Check] {
  sharedEventId: "sh-7a8b9c0d-1234-5678-90ab-cdef12345678",
  browserEventArgs: {
    eventName: "Purchase",
    customData: { value: 65, currency: "USD", content_type: "product", num_items: 1 },
    options: { eventID: "sh-7a8b9c0d-1234-5678-90ab-cdef12345678" }
  },
  serverCapiPayload: {
    data: [{ event_name: "Purchase", event_id: "sh-7a8b9c0d-1234-5678-90ab-cdef12345678", action_source: "website" }]
  }
}
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Audit VELORA's product catalog for Google Merchant Center readiness.
1. Open 5 products in **Shopify Admin → Products**.
2. Fix any of the 4 common GMC disapprovals: promotional text in titles (`"FREE SHIPPING"`), missing Google product category, watermarked/placeholder images, or missing `SKU`/`GTIN` (`Custom product` flag).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Open each of your 5 products in **Shopify Admin → Products** and fix all 4 GMC checks:
1. **Product Title:** Remove ALL-CAPS promo text (e.g., change `"LINEN SHIRT — FREE SHIPPING 20% OFF!!"` → `"Classic European Linen Shirt"`).
2. **Product Category:** Under **Category**, search and assign a specific Google/Shopify taxonomy category (e.g., `Apparel & Accessories > Clothing > Shirts & Tops`).
3. **Product Media:** Confirm the primary image is high-resolution (`≥ 800×800px`) with no `"SALE"` badges, watermarks, or placeholder text overlaid on the photo.
4. **SKU / GTIN (Barcode):** Under **Inventory**, enter a real `SKU` (e.g., `VLR-SHIRT-CRM-M`). If your VELORA brand doesn't have manufacturer UPC/EAN barcodes, check **This is a custom product** (in the Google & YouTube channel product editor or set `identifier_exists = false`) so GMC does not disapprove the listing for missing GTINs. Click **Save**.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Installing Meta Pixel manually *and* turning on the Facebook & Instagram app, causing duplicate `Purchase` events with *different* `event_id`s.  
  **Fix:** Use **only** the official Facebook & Instagram sales channel (Data Sharing = Maximum).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Single-Source Pixel Setup:**
   - Search `layout/theme.liquid` in VS Code for `fbq(` or `connect.facebook.net` to confirm zero manual Meta Pixel code exists in your theme.
2. **Verify `event.id` Uniqueness in Your Custom Pixel:**
   - Trigger two `product_viewed` events in VELORA and inspect `[VELORA Pixel] product_viewed` in Console: confirm each view generates a distinct `event_id` string (UUID).
3. **Verify GMC Catalog Readiness:**
   - In **Shopify Admin → Products**, open your 5 audited products and verify each has a non-empty **Category**, clean **Title** (no promo text), and **SKU** (or `Custom product` flagged).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Paid media agencies lose thousands of dollars when ad blockers break browser pixels or when misconfigured Meta CAPI double-counts revenue; knowing `event_id` deduplication and Google Merchant Center feed hygiene makes you indispensable to performance marketers.
- **3-Question Quick Quiz:**
  1. Why do Shopify merchants use **Meta Conversions API (CAPI)** alongside the browser Meta Pixel?
  2. How does `event_id` deduplication prevent Meta from counting one `$80` purchase as `$160`?
  3. Name two common product data issues that trigger **Google Merchant Center (GMC)** disapprovals.

<details>
<summary>Check Quiz Answers</summary>

1. Browser ad blockers and iOS privacy settings block ~20–35% of browser pixels, whereas CAPI sends conversion events server-to-server directly from Shopify to Meta.
2. Both the browser pixel (`eventID`) and server CAPI (`event_id`) send Shopify's identical `event.id` UUID, so Meta merges the two matching events into one purchase.
3. Any two of: promotional text in product titles (`"FREE SHIPPING!"`), missing Google product category, watermarked/text-overlaid images, or missing SKU/GTIN without flagging `Custom product`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (CAPI Deduplication)** | Official Facebook & Instagram channel handles both Browser Pixel and Server CAPI using matching `event_id` UUIDs (`Data Sharing = Maximum`) | Trigger two `product_viewed` events and confirm distinct UUID `event_id` strings in `[VELORA Pixel]` Console logs |
| **Feed Hygiene Check (GMC)** | 5 audited VELORA products have clean titles (no promo text), valid Google Product Category, `>= 800x800px` images, and SKU / `Custom product` flag | Inspect the 5 products in **Shopify Admin → Products** against the 4 GMC checklist rules |
| **Edge Case (Orphaned `fbq()` Tag)** | `layout/theme.liquid` has zero manual `fbq(` or `connect.facebook.net` snippets that would cause un-deduplicated double `Purchase` events | Search `layout/theme.liquid` in VS Code for `fbq(` and `connect.facebook.net` and confirm `0` matches |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 94: Document Meta CAPI event_id deduplication and audit GMC product feed"
```

#### 6. End-of-Day Checklist
- [ ] Understood Browser Pixel vs. Server CAPI and `event_id` deduplication.
- [ ] Mapped all Shopify events to GA4 and Meta standard events in a tracking plan.
- [ ] Audited 5 VELORA products for Google Merchant Center feed compliance.

---

### Day 95 — Event Debugging & Consent-Mode Verification

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Learn how to use Shopify's built-in **Pixel Helper**, **GA4 DebugView**, and **Meta Events Manager → Test Events** to catch duplicate or missing events.
- **0:40–1:00 (20m Official Docs):** Read Shopify's [Testing Pixels with Pixel Helper](https://help.shopify.com/en/manual/promoting-marketing/pixels/testing).
- **1:00–2:40 (100m Build):** Launch **Shopify Pixel Helper** on VELORA, run a full Bogus Gateway purchase, verify single-firing `product_viewed`, `product_added_to_cart`, `checkout_started`, and `checkout_completed`, and test Cookie Banner consent rejection.
- **2:40–3:20 (40m Solo Practice):** Test rapid `+`/`-` clicks in the Week 11 Cart Drawer while watching Pixel Helper to see how Shopify's AJAX listener reports cart updates.
- **3:20–3:45 (25m Debug & Test):** Confirm zero duplicate `purchase` events on Thank You page refresh.
- **3:45–4:00 (15m Document & Git Commit):** Update `docs/velora-tracking-plan.md` with QA screenshots/notes and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Settings → Customer events** (`...` → **Test** to launch **Shopify Pixel Helper**).
- **Analytics Tools:** **GA4 → Admin → DebugView** (or Realtime).
- **Workspace File:** `docs/velora-tracking-plan.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
Never assume tracking works just because you clicked "Save." Broken tracking costs merchants thousands of dollars in wasted ad spend. Today we verify every event with **Shopify's Pixel Helper** (built right into **Settings → Customer events → Test**) and test **Consent Rejection** in Incognito.

**Key Terms Glossary:**
- **Shopify Pixel Helper:** Built-in testing overlay launched from Settings → Customer events showing live pixel triggers and payloads.
- **Consent Rejection Test:** Clicking "Decline" on the cookie banner in Incognito to verify marketing pixels remain paused.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Pixel Helper] --> [Watch 1x Event Per Action] --> [Refresh Thank You = 0 Duplicates]
[Incognito + "Decline"] --> [Marketing Pixels Paused]  --> [Consent Verified]
```
Testing pixels without Pixel Helper is like wiring a house's light switches without ever flipping the breaker to test them. You run one full purchase to confirm every light turns on *once*, refresh the Thank You page to confirm it doesn't double-flash, and click "Decline" in Incognito to prove the privacy lock actually works.

#### 2. Real Example / Code / Exact Clicks
**1. Launching Shopify Pixel Helper:**
1. Go to **Shopify Admin → Settings → Customer events**.
2. Click **`...`** next to your pixel (or **Test**) → enter your VELORA URL → **Open**.
3. A floating **Shopify Pixel Helper** bar appears at the bottom of VELORA!

**2. Runnable Consent & Duplicate-Tag QA Script (Paste in DevTools Console):**
```javascript
(() => {
  const legacyGtag = document.querySelectorAll('script[src*="googletagmanager.com/gtag"]').length;
  const legacyFbq = document.querySelectorAll('script[src*="connect.facebook.net"]').length;

  window.Shopify.loadFeatures([{ name: 'consent-tracking-api', version: '0.1' }], (err) => {
    const consent = err ? { error: err.message } : window.Shopify.customerPrivacy.currentVisitorConsent();
    console.table({
      legacyThemeGtagScripts: legacyGtag,
      legacyThemeMetaScripts: legacyFbq,
      consentAnalytics: consent.analytics,
      consentMarketing: consent.marketing,
      consentPreferences: consent.preferences,
      consentSaleOfData: consent.sale_of_data,
    });
  });
})();
```

**Line-by-Line Plain-English Walkthrough:**
- **Settings → Customer events → `...` → Test:** Opens your storefront in preview mode with Shopify's built-in **Pixel Helper** toolbar attached to the bottom of the screen, which works even inside `/checkout` and the Thank You page.
- `legacyGtag` & `legacyFbq`: Scans the DOM for old `<script>` tags inside `theme.liquid`—both must be `0` so you never double-count events alongside Shopify Customer Events.
- `window.Shopify.loadFeatures([{ name: 'consent-tracking-api', version: '0.1' }], ...)`: Loads Shopify's official Consent API and prints the live `analytics`, `marketing`, `preferences`, and `sale_of_data` flags in a neat Console table so you can verify "Accept" vs "Decline" behavior immediately.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Go to **Shopify Admin → Settings → Customer events**, click **`...` → Test** on `VELORA Debug & Analytics Pixel` (with Ad Blocker disabled).
2. Run the Console QA script above to confirm `legacyThemeGtagScripts: 0` and `legacyThemeMetaScripts: 0`.
3. Complete a full Bogus Gateway purchase (Card `1`, future date, CVV `111`).
4. In the Pixel Helper bar, verify `product_viewed`, `product_added_to_cart`, `checkout_started`, and `checkout_completed` each show **Subscribed / Fired once** with exact `value` and `currency`.
5. Refresh the Thank You page (`F5`) and verify `checkout_completed` does **not** double-fire.
6. Open a fresh Incognito window, click **Decline** on the cookie banner (with Pixel privacy set to Required), and confirm marketing pixels remain unsubscribed/paused.

**Expected Output / How to Verify It Worked:**
- Pixel Helper shows green checkmarks for every funnel step with `1` event per action and accurate `value` / `currency`.

#### 3b. Exact Expected Terminal / Browser Output
Running the Consent & Duplicate-Tag QA script in Chrome DevTools **Console** prints:
```text
┌─────────────────────────┬───────┐
│ (index)                 │ Value │
├─────────────────────────┼───────┤
│ legacyThemeGtagScripts  │ 0     │
│ legacyThemeMetaScripts  │ 0     │
│ consentAnalytics        │ true  │
│ consentMarketing        │ true  │
│ consentPreferences      │ true  │
│ consentSaleOfData       │ true  │
└─────────────────────────┴───────┘
```
And the **Shopify Pixel Helper** overlay shows green **Subscribed** badges for `product_viewed`, `product_added_to_cart`, `checkout_started`, and `checkout_completed` (`1` event each).

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Inspect how Cart Drawer `+`/`-` quantity updates appear in Pixel Helper.
1. Click `+` and `-` in your Week 11 Cart Drawer while watching Pixel Helper.
2. Observe which events fire on `/cart/change.js` vs `/cart/add.js` so you know exactly what data reaches GA4/Meta.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Open Pixel Helper** on VELORA and add 1 unit of a product (`POST /cart/add.js`):
   - Pixel Helper records **`product_added_to_cart`** with `quantity: 1`.
2. **Click `+` inside the Week 11 Cart Drawer (`POST /cart/change.js` from `1 → 2`):**
   - Shopify's storefront AJAX observer detects the delta (`+1`) and fires **`product_added_to_cart`** with `quantity: 1` (the added delta).
3. **Click `-` inside the Week 11 Cart Drawer (`POST /cart/change.js` from `2 → 1`):**
   - Shopify fires **`product_removed_from_cart`** with `quantity: 1`.
4. **Click `Remove` (`quantity: 0`):**
   - Shopify fires **`product_removed_from_cart`** for the remaining quantity.
   - **Key Takeaway:** Because Week 11 used Shopify's official `/cart/add.js` and `/cart/change.js` endpoints, all Web Pixels (GA4, Meta, Custom Pixel) stay 100% accurate without any custom tracking hacks in `velora-cart-drawer.js`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Testing with an Ad Blocker enabled and panicking that GA4/Meta isn't firing.  
  **Fix:** Always disable ad blockers or use a clean Chrome Profile when debugging pixels.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Single-Firing `checkout_completed`:**
   - On the Thank You page, note the `checkout_completed` count (`1`) in Pixel Helper. Press `F5` to reload the Thank You page and confirm `checkout_completed` does **not** fire a second time.
2. **Verify Consent Mode Rejection in Incognito:**
   - Temporarily set `VELORA Debug & Analytics Pixel` Customer Privacy to **Required** (**Analytics** + **Marketing** checked) → **Save**.
   - Open a fresh Incognito window (`Ctrl+Shift+N`), click **Decline** on the Cookie Banner, browse a product, and verify in Console that `[VELORA Pixel]` does **not** log events until consent is granted.
   - *(Switch privacy back or click Accept when done testing.)*

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** "Set it and forget it" tracking often silently breaks or double-fires on Thank You page refreshes; clients pay for rigorous QA using Shopify Pixel Helper and Consent Rejection testing so ad ROAS numbers can actually be trusted.
- **3-Question Quick Quiz:**
  1. Where in Shopify Admin do you launch the built-in **Shopify Pixel Helper**?
  2. When a shopper clicks `+` in our Week 11 Cart Drawer (`1 → 2`), which Web Pixel event and quantity does Shopify automatically report?
  3. Why should you test pixels in an Incognito window with ad blockers disabled, and also test clicking **Decline** on the cookie banner?

<details>
<summary>Check Quiz Answers</summary>

1. **Shopify Admin → Settings → Customer events → `...` → Test** next to the pixel.
2. **`product_added_to_cart`** with `quantity: 1` (the added delta), because our drawer uses Shopify's official `/cart/change.js` endpoint.
3. Disabling ad blockers ensures your own browser doesn't hide valid events during debugging, while clicking **Decline** verifies that marketing pixels legally stay paused when consent is refused.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Pixel Helper QA)** | Full funnel (view → `/cart/add.js` → `/cart/change.js` → checkout → Bogus purchase) records exact counts in **Shopify Pixel Helper** | Launch **Settings → Customer events → `...` → Test** in a clean Chrome profile with ad blockers disabled |
| **Consent Check (Decline Banner)** | When Customer Privacy is **Required** and shopper clicks **Decline**, `[VELORA Pixel]` logs `0` events until consent is granted | Open fresh Incognito, click **Decline** on cookie banner, browse a PDP, and verify Console stays empty |
| **Edge Case (Thank You Refresh)** | Reloading (`F5`) the Thank You page does **not** fire a duplicate `checkout_completed` event (`count` remains `1`) | Press `F5` on the Thank You page and verify `checkout_completed` count in Pixel Helper stays `1` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 95: Complete Pixel Helper funnel QA and consent-mode rejection checks"
```

#### 6. End-of-Day Checklist
- [ ] Tested full funnel (view → cart → checkout → Bogus purchase) with Shopify Pixel Helper.
- [ ] Verified zero duplicate `checkout_completed` or `product_added_to_cart` events.
- [ ] Verified consent-mode behavior when cookies are declined.

---

### Day 96 — Klaviyo Integration, Customer Profiles & Segmentation

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand how Klaviyo syncs Shopify profiles and events (`Active on Site`, `Viewed Product`, `Added to Cart`, `Started Checkout`, `Placed Order`), and why behavioral **Segmentation** beats batch-and-blast emails.
- **0:40–1:00 (20m Official Docs):** Read Klaviyo's [Getting Started with Shopify](https://help.klaviyo.com/hc/en-us/articles/115005080407) guide.
- **1:00–2:40 (100m Build):** Connect Klaviyo to VELORA, enable the **Klaviyo Onsite JavaScript App Embed** in Theme Customizer, and build 3 core Segments: **VIP**, **First-Time Buyers**, and **Lapsed**.
- **2:40–3:20 (40m Solo Practice):** Trigger `Active on Site` and `Viewed Product` on a test profile (`?utm_email=test@example.com`) and verify it in Klaviyo's Activity Feed.
- **3:20–3:45 (25m Debug & Test):** Confirm Klaviyo App Embed is saved in Theme Customizer and profile events include product image & price.
- **3:45–4:00 (15m Document & Git Commit):** Document your segment rules in `docs/velora-analytics-handoff.md` and commit.

**Files & Tools Needed Today:**
- **External Platform:** [Klaviyo](https://www.klaviyo.com/) (**Integrations → Shopify**, **Audience → Lists & Segments**, **Audience → Profiles**).
- **Shopify Admin Pages:** **Online Store → Themes → Customize → App embeds** (`Klaviyo Onsite JavaScript`).
- **Workspace Files:** `docs/velora-analytics-handoff.md` (new) and `snippets/velora-klaviyo-events.liquid` (optional custom AJAX `Added to Cart` reference).

#### 1. Plain-English Explanation & Key Terms Glossary
Getting a visitor to your site costs money. **Email & SMS marketing (Klaviyo)** turns a one-time visitor into a repeat customer for almost `$0`!
**Segmentation** means grouping customers by behavior so you send relevant messages—like rewarding VIPs with early access, nurturing First-Time Buyers, and winning back Lapsed shoppers.

**Key Terms Glossary:**
- **Klaviyo App Embed:** A toggle inside **Theme Customizer → App embeds** that injects Klaviyo's onsite tracking (`Viewed Product`, `Added to Cart`).
- **Dynamic Segment:** An auto-updating customer group based on real-time rules (e.g., `Placed Order >= 3`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopper Browses VELORA] --> [Klaviyo App Embed (_learnq)] --> [Profile Activity Feed] --> [Dynamic Segments (VIP / Lapsed)]
```
Think of Klaviyo Segments like smart folders in your email inbox that sort people automatically. Instead of sending the same flyer to everyone, Klaviyo watches who bought 3+ times (VIP), who bought once (First-Time), and who hasn't returned in 90 days (Lapsed), and puts them in the right folder automatically.

#### 2. Real Example / Code / Exact Clicks
**1. 3 Core Klaviyo Segments (Exact Rule Definitions):**
- **VIP Customers:** `What someone has done → Placed Order` is at least `3` over all time **OR** `Revenue` is greater than `300`.
- **First-Time Buyers:** `Placed Order` equals `1` over all time.
- **Lapsed Customers:** `Placed Order` at least `1` over all time **AND** `Placed Order` `0` times in the last `90` days.

**2. Complete Klaviyo `Viewed Product` & `Added to Cart` Payload Snippet (`snippets/velora-klaviyo-events.liquid`):**
*(Note: The Klaviyo App Embed handles `Viewed Product` automatically; use this complete snippet on custom PDP/AJAX drawers if you ever need explicit `Added to Cart` tracking.)*
```liquid
{%- if request.page_type == 'product' -%}
  <script>
    window.addEventListener('DOMContentLoaded', function () {
      const klaviyoItem = {
        Name: {{ product.title | json }},
        ProductID: {{ product.id | json }},
        Categories: {{ product.collections | map: 'title' | json }},
        ImageURL: {{ product.featured_image | image_url: width: 800 | prepend: 'https:' | json }},
        URL: {{ request.origin | append: product.url | json }},
        Brand: {{ product.vendor | json }},
        Price: {{ product.price | divided_by: 100.0 | json }},
        CompareAtPrice: {{ product.compare_at_price_max | divided_by: 100.0 | json }}
      };

      window._learnq = window._learnq || [];
      window._learnq.push(['track', 'Viewed Product', klaviyoItem]);

      document.addEventListener('velora:cart:added', function () {
        window._learnq.push(['track', 'Added to Cart', {
          $value: klaviyoItem.Price,
          AddedItemProductName: klaviyoItem.Name,
          AddedItemProductID: klaviyoItem.ProductID,
          AddedItemPrice: klaviyoItem.Price,
          AddedItemImageURL: klaviyoItem.ImageURL,
          AddedItemURL: klaviyoItem.URL
        }]);
      });
    });
  </script>
{%- endif -%}
```

**Line-by-Line Plain-English Walkthrough:**
- **VIP Customers (`Placed Order >= 3 OR Revenue > 300`):** Uses `OR` so a shopper qualifies as a VIP either by buying frequently (3+ small orders) *or* by spending big ($300+ in 1–2 orders).
- **First-Time Buyers (`Placed Order == 1`):** Isolates customers who bought once and haven't returned yet—ideal for sending a second-order incentive.
- **Lapsed Customers (`Placed Order >= 1` AND `0 times in last 90 days`):** Uses `AND` to find past buyers who have gone quiet for 3 months so you can send a win-back offer without spamming non-buyers.
- `window._learnq = window._learnq || [];`: Initializes Klaviyo's global tracking queue safely so events still record even if `klaviyo.js` finishes loading a few milliseconds later.
- `{{ product.price | divided_by: 100.0 | json }}`: Converts Shopify's cent integer into decimal dollars (`65.0`) so Klaviyo emails display the exact dollar price.
- `document.addEventListener('velora:cart:added', ...)`: Listens for custom AJAX cart-drawer add events and pushes Klaviyo's exact `Added to Cart` schema (`$value`, `AddedItemProductName`, `AddedItemImageURL`) so Abandoned Cart emails show the product photo and link.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create a free Klaviyo account at [klaviyo.com](https://www.klaviyo.com/), go to **Integrations → Add Integration → Shopify**, paste your `.myshopify.com` domain, and click **Connect to Shopify**.
2. Open **Shopify Admin → Online Store → Themes → Customize → App embeds** (left icon bar), toggle **ON** **Klaviyo Onsite JavaScript**, and click **Save**.
3. In **Klaviyo → Audience → Lists & Segments → Create New → Create Segment**, build all 3 segments (`VELORA — VIP Customers`, `VELORA — First-Time Buyers`, `VELORA — Lapsed Customers`) using the exact rules above and click **Create Segment**.

**Expected Output / How to Verify It Worked:**
- Klaviyo Integrations shows **Shopify: Connected**, and all 3 segments appear in Lists & Segments.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Network** (filtered by `klaviyo` on a PDP), you see:
```text
Name          Status   Type
klaviyo.js    200      script
```
And in **Klaviyo → Audience → Profiles → `test@example.com` → Activity Feed**, you see:
```text
• Viewed Product — Classic Linen Shirt ($65.00) · just now
• Active on Site — velora-fashion-dev.myshopify.com · just now
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Verify `Viewed Product` tracking in Klaviyo.
1. Visit a VELORA product page with `?utm_email=test@example.com` (or submit a Klaviyo signup form).
2. Open **Klaviyo → Audience → Profiles**, search `test@example.com`, and verify **Activity Feed** shows `Active on Site` and `Viewed Product` with image and price.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Identify your test profile in the browser:**
   - Open an Incognito window (ad blocker off) and visit:
     `https://your-velora-store.myshopify.com/products/classic-linen-shirt?utm_email=test@example.com`
   - Wait 5–10 seconds for the Klaviyo App Embed script to load and send `Active on Site` + `Viewed Product`.
   - *(Note: If your Klaviyo account requires cookie consent, accept the cookie banner first.)*
2. **Inspect in Klaviyo:**
   - Go to **Klaviyo → Audience → Profiles**, search `test@example.com`, and click the profile.
   - Look at the **Activity Feed** on the right: you will see **`Active on Site`** and **`Viewed Product`** (with the product title, URL, image thumbnail, and price).
   - If `Viewed Product` is missing, verify **Klaviyo Onsite JavaScript** is toggled **ON** and **Saved** in **Themes → Customize → App embeds**.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Connecting Klaviyo in the backend, but forgetting to turn on the **Klaviyo App Embed** in Theme Customizer.  
  **Fix:** Always enable the App Embed in **Themes → Customize → App embeds**.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Klaviyo Script Loaded on Storefront:**
   - Open a VELORA product page, press `F12` → **Network** → filter by `klaviyo`, and reload.
   - Confirm `klaviyo.js` loads with status `200` (if missing, go to **Themes → Customize → App embeds** and confirm **Klaviyo Onsite JavaScript** is toggled **ON** and **Saved**).
2. **Verify `Viewed Product` Event in DevTools & Klaviyo:**
   - Visit `/products/your-product?utm_email=test@example.com` in Incognito (ad blocker off, cookies accepted).
   - In **Klaviyo → Audience → Profiles**, search `test@example.com` and confirm **Activity Feed** shows both `Active on Site` and `Viewed Product` with the product image and price.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Email & SMS retention typically drives 25–40% of a healthy Shopify brand's revenue; connecting Klaviyo's App Embed cleanly and building behavior-based segments (VIP, First-Time, Lapsed) unlocks high-margin repeat sales.
- **3-Question Quick Quiz:**
  1. If Klaviyo is connected in Integrations, why might `Viewed Product` still fail to appear in Customer Activity Feeds?
  2. Why is `Placed Order >= 3 OR Revenue > 300` better for a VIP segment than using `Placed Order >= 3` alone?
  3. How can you quickly test `Active on Site` and `Viewed Product` on a specific Klaviyo profile from the browser?

<details>
<summary>Check Quiz Answers</summary>

1. The **Klaviyo Onsite JavaScript** toggle in **Online Store → Themes → Customize → App embeds** wasn't turned ON and saved.
2. Using `OR` catches both high-frequency buyers (3+ smaller orders) and high-ticket buyers ($300+ in 1–2 orders).
3. Append `?utm_email=test@example.com` to a storefront product URL (after accepting cookies) and inspect that profile's Activity Feed in Klaviyo.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Klaviyo Tracking)** | `klaviyo.js` loads (`200 OK`) via Theme App Embed and records `Active on Site` + `Viewed Product` on the test profile | Visit `/products/your-product?utm_email=test@example.com` in Incognito (cookies accepted) and check **Klaviyo → Profiles** |
| **Threshold & Segment Check** | VIP (`Placed Order >= 3 OR Revenue > 300`), First-Time Buyers, and Lapsed segments evaluate both frequency and high-ticket thresholds | Review all 3 segment definitions in **Klaviyo → Audience → Lists & Segments** |
| **Edge Case (App Embed Disabled)** | If **Klaviyo Onsite JavaScript** is toggled OFF in Theme Customizer, `Viewed Product` silently fails to fire | Filter DevTools Network for `klaviyo` (`200 OK`) and verify **Themes → Customize → App embeds** is ON and Saved |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 96: Connect Klaviyo App Embed, verify Viewed Product, and build core segments"
```

#### 6. End-of-Day Checklist
- [ ] Connected Klaviyo to VELORA and enabled the Klaviyo App Embed in Theme Customizer.
- [ ] Built 3 core Segments: **VIP**, **First-Time Buyers**, and **Lapsed**.

---

### Day 97 — Klaviyo Automated Lifecycle Flows

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand the 5 Essential Lifecycle Flows (**Welcome**, **Abandoned Cart**, **Abandoned Checkout**, **Post-Purchase**, **Win-Back**), Flow Filters, and Conditional Splits.
- **0:40–1:00 (20m Official Docs):** Read Klaviyo's [Guide to Creating an Abandoned Cart Flow](https://help.klaviyo.com/hc/en-us/articles/115002779412).
- **1:00–2:40 (100m Build):** Build all 5 automated flows in Klaviyo with proper Flow Filters (`Placed Order = 0 since starting this flow`).
- **2:40–3:20 (40m Solo Practice):** Add a **Conditional Split** in the Post-Purchase Flow separating First-Time Buyers (`Placed Order = 1`) from Repeat/VIP Buyers (`Placed Order >= 2`).
- **3:20–3:45 (25m Debug & Test):** Audit every abandonment flow's Flow Filter and dynamic `checkout_url` / `line_items` email blocks.
- **3:45–4:00 (15m Document & Git Commit):** Document all 5 flow triggers and delays in `docs/velora-analytics-handoff.md` and commit.

**Files & Tools Needed Today:**
- **External Platform:** [Klaviyo](https://www.klaviyo.com/) (**Flows → Create Flow**, **Preview & Test** email editor).
- **Workspace File:** `docs/velora-analytics-handoff.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
A **Flow** in Klaviyo is an automated email sequence triggered by a customer's action—running 24/7 while you sleep:
1. **Welcome Flow:** Trigger `Subscribed to List` → delivers `10% OFF` code.
2. **Abandoned Cart Flow:** Trigger `Added to Cart` (before `/checkout`) → Filter: `Started Checkout = 0` and `Placed Order = 0`.
3. **Abandoned Checkout Flow:** Trigger `Started Checkout` (already typed email) → Filter: `Placed Order = 0`.
4. **Post-Purchase Flow:** Trigger `Placed Order` → care guide + review request 14 days later.
5. **Win-Back Flow:** Trigger `Placed Order` → wait `60 days` → if `Placed Order = 0`, send comeback offer.

**Key Terms Glossary:**
- **Flow Filter:** A condition checked before *every* email in a flow so someone who already bought exits immediately.
- **Conditional Split:** A Yes/No fork inside a flow (e.g., `Cart Value >= $100` or `Repeat Buyer`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Started Checkout] --> [Wait 2h] --> [Filter: Placed Order == 0?] --(Yes)--> [Send Recovery Email]
                                                                 \--(No)---> [Exit Flow Immediately]
```
Think of a Klaviyo Flow like an automatic sprinkler system with a rain sensor: the trigger starts the timer, and the **Flow Filter** (`Placed Order = 0`) is the rain sensor. If the shopper already bought while the timer was counting down, the rain sensor shuts the sprinkler off so they never get an awkward *"Did you forget your cart?"* email.

#### 2. Real Example / Code / Exact Clicks
**1. Abandoned Checkout Flow Configuration:**
- **Trigger:** `Started Checkout`
- **Flow Filter (CRITICAL!):** `Placed Order zero times since starting this flow`
- **Delay:** `2 hours` → **Email #1** (*"Did you forget something?"* with `{{ event.extra.checkout_url }}`)
- **Delay:** `22 hours` → **Conditional Split:** `Cart Value >= $100` → Yes: `10% OFF` code; No: Social proof reminder.

**2. Complete Klaviyo Abandoned Checkout Email #1 HTML + Dynamic Block:**
*(Paste into a Klaviyo Text/HTML block inside Email #1 to render dynamic cart items and a 1-click Return to Checkout button.)*
```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111111;">
  <h2 style="font-weight: 500;">Still thinking it over, {{ person.first_name|default:'there' }}?</h2>
  <p>We saved your VELORA pieces so you can pick up right where you left off.</p>

  <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
    {% for item in event.extra.line_items %}
      <tr>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; width: 80px;">
          <img src="{{ item.product.images.0.src }}" alt="{{ item.product.title }}" width="70" style="display: block; border-radius: 4px;" />
        </td>
        <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">
          <strong>{{ item.product.title }}</strong><br />
          <span style="color: #6b7280;">Qty: {{ item.quantity }}</span>
        </td>
        <td style="padding: 12px 0; border-bottom: 1px solid #e5e7eb; text-align: right;">
          ${{ item.line_price }}
        </td>
      </tr>
    {% endfor %}
  </table>

  <p style="text-align: center; margin: 28px 0;">
    <a href="{{ event.extra.checkout_url }}" style="background-color: #111111; color: #ffffff; padding: 14px 28px; text-decoration: none; display: inline-block;">
      Return to Your Checkout
    </a>
  </p>
</div>
```

**Line-by-Line Plain-English Walkthrough:**
- **Trigger (`Started Checkout`):** Starts the flow the moment a shopper enters their email on `/checkout` and clicks Continue.
- **Flow Filter (`Placed Order zero times since starting this flow`):** Safety guard checked right before each email sends—if the shopper already finished paying, Klaviyo removes them immediately.
- `{{ person.first_name|default:'there' }}`: Greets the shopper by first name, falling back to `"Hey there"` if they only typed an email without a name.
- `{% for item in event.extra.line_items %}`: Loops through every item in the abandoned Shopify checkout, rendering each item's thumbnail (`item.product.images.0.src`), title, quantity, and price.
- `{{ event.extra.checkout_url }}`: Inserts Shopify's direct 1-click checkout recovery link so the shopper lands back at `/checkout` with their exact cart restored.
- **Conditional Split (`Cart Value >= $100`):** Splits high-value carts (`YES`) to receive a `10% OFF` rescue discount while smaller carts (`NO`) receive a zero-discount reminder, protecting profit margins.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Klaviyo → Flows → Create Flow → Build your own**, create all 5 flows with these exact triggers, filters, and delays:
   - **1. VELORA — Welcome Series:** Trigger: `Added to List (Newsletter)` → Filter: `Placed Order = 0 since starting this flow` → Email #1 (Immediate: `10% OFF` welcome code) → Delay `3 days` → Email #2 (Brand story & bestsellers).
   - **2. VELORA — Abandoned Cart:** Trigger: `Added to Cart` → Filter: `Started Checkout = 0 since starting this flow` AND `Placed Order = 0 since starting this flow` → Delay `2 hours` → Email #1 (Cart reminder).
   - **3. VELORA — Abandoned Checkout:** Trigger: `Started Checkout` → Filter: `Placed Order = 0 since starting this flow` → Delay `2 hours` → Email #1 (using the HTML + dynamic block from Section 2) → Delay `22 hours` → Conditional Split (`$value >= 100`) → Email #2.
   - **4. VELORA — Post-Purchase:** Trigger: `Placed Order` → Email #1 (Immediate Thank You + Care Guide) → Delay `14 days` → Email #2 (Review request).
   - **5. VELORA — Win-Back:** Trigger: `Placed Order` → Filter: `Placed Order = 0 since starting this flow` → Delay `60 days` → Email #1 (Comeback offer).
2. Set each flow's emails to **Live** (or **Manual** while testing so you can inspect queued profiles in **Recipient Activity** without emailing real addresses).

**Expected Output / How to Verify It Worked:**
- All 5 flows appear in **Klaviyo → Flows** with verified Triggers and Flow Filters.

#### 3b. Exact Expected Terminal / Browser Output
When you click **Preview & Test** on `Abandoned Checkout → Email #1` in Klaviyo, the rendered preview outputs:
```text
Subject: Still thinking it over, there?
[Product Thumbnail]  Classic Linen Shirt · Qty: 1          $65.00
[Button: Return to Your Checkout -> https://your-velora-store.myshopify.com/checkouts/cn/...]
```
And under **Flow Triggers & Filters**, the card confirms: `Trigger: Started Checkout | Flow Filter: Placed Order zero times since starting this flow`.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Add a **Conditional Split** in your Post-Purchase Flow.
1. Right after `Placed Order`, add a Conditional Split: `Placed Order is at least 2 over all time`.
2. **YES path (Repeat/VIP):** *"Welcome back to VELORA! Early access to our next drop."*
3. **NO path (First-Time):** *"Welcome to the VELORA family! Here's how to care for your new piece."*

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Open **Klaviyo → Flows → `VELORA — Post-Purchase`**.
2. Drag a **Conditional Split** from the left sidebar directly below the **`Placed Order`** trigger.
3. Configure the split condition:
   - **Condition:** `What someone has done (or not done)` → **`Placed Order`** → **`is at least`** → **`2`** → **`over all time`**.
   - Click **Save**.
4. **Configure the YES branch (Repeat / VIP Buyers):**
   - Drag an **Email** action onto the **YES** path.
   - Subject: `Welcome back to VELORA — Early Access Inside`
   - Body: *"Thank you for coming back! As a repeat VELORA customer, you get early access to our next seasonal drop."*
5. **Configure the NO branch (First-Time Buyers):**
   - Drag an **Email** action onto the **NO** path.
   - Subject: `Welcome to VELORA — Caring for Your New Piece`
   - Body: *"Welcome to the VELORA family! Wash cold and line dry to keep your European linen looking crisp for years."*
6. Click **Review and Turn On** (or set both emails to **Manual** for safe dev testing).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Forgetting `Placed Order zero times since starting this flow` on Abandoned Checkout—causing buyers who *already paid* to get *"You forgot your cart!"* emails.  
  **Fix:** Always verify Flow Filters on every abandonment flow.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Audit Flow Filters on All Abandonment Flows:**
   - Open `Abandoned Cart`, `Abandoned Checkout`, and `Win-Back`, click the **Trigger** card, and confirm **Flow Filters** includes `Placed Order zero times since starting this flow`.
2. **Preview Dynamic Checkout Link & Variables:**
   - Inside `Abandoned Checkout → Email #1`, click **Edit → Preview & Test**.
   - Confirm `{{ event.extra.checkout_url }}` renders as a real clickable `https://.../checkouts/...` URL and `event.extra.line_items` renders product thumbnails and prices.
3. **Verify Email Statuses:**
   - Confirm all emails are set to **Live** (or **Manual** during dev QA) and not stuck in **Draft**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Automated Klaviyo flows (Welcome, Abandoned Cart, Abandoned Checkout, Post-Purchase, Win-Back) generate revenue 24/7 on autopilot—and properly configured Flow Filters prevent embarrassing *"You forgot your cart!"* emails from hitting customers who already paid.
- **3-Question Quick Quiz:**
  1. What is the difference between the **Abandoned Cart** trigger and the **Abandoned Checkout** trigger in Klaviyo?
  2. Which Flow Filter is **critical** on Abandoned Checkout, and when is it evaluated?
  3. How can a **Conditional Split** in Abandoned Checkout protect profit margins?

<details>
<summary>Check Quiz Answers</summary>

1. **Abandoned Cart** triggers on `Added to Cart` (before reaching `/checkout`), whereas **Abandoned Checkout** triggers on `Started Checkout` (after entering an email on `/checkout`).
2. `Placed Order zero times since starting this flow`, evaluated before *every* email in the flow so buyers who already paid exit immediately.
3. Splitting on `Cart Value >= $100` lets you offer a `10% OFF` rescue code only to high-value carts while sending a zero-discount reminder to smaller carts.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (5 Lifecycle Flows)** | Welcome, Abandoned Cart, Abandoned Checkout, Post-Purchase (with First-Time vs. Repeat split), and Win-Back flows are active (`Live` or `Manual` QA) | Inspect all 5 flows in Klaviyo and run **Preview & Test** on `{{ event.extra.checkout_url }}` + `line_items` |
| **Threshold & Split Check** | Post-Purchase Conditional Split routes `Placed Order >= 2` to Repeat/VIP branch and `1`st-time buyers to Care Guide branch | Check both **YES** and **NO** branches in Post-Purchase flow and confirm emails are not stuck in **Draft** |
| **Edge Case (Paid Buyer Exclusion)** | Customers who complete checkout exit `Abandoned Cart` / `Abandoned Checkout` immediately before receiving recovery emails | Verify Flow Filter `Placed Order zero times since starting this flow` is attached to all abandonment triggers |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 97: Build 5 Klaviyo lifecycle flows with abandonment filters and VIP split"
```

#### 6. End-of-Day Checklist
- [ ] Built all 5 Klaviyo flows: Welcome, Abandoned Cart, Abandoned Checkout, Post-Purchase, and Win-Back.
- [ ] Verified Flow Filters prevent buyers from receiving abandonment emails after purchasing.
- [ ] Added a Conditional Split in the Post-Purchase flow for First-Time vs. Repeat buyers.

---

### Day 98 — Review & Verify: End-to-End Tracking & Klaviyo QA

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Review the end-to-end attribution chain: UTM Link → Web Pixel → GA4 DebugView → Klaviyo Flow entry.
- **0:40–1:00 (20m Official Docs):** Review UTM naming best practices (`lowercase_with_underscores`).
- **1:00–2:40 (100m Build):** Run two full end-to-end QA tests: (1) Completed Bogus purchase with `yourname+test1@gmail.com`, and (2) Abandoned checkout with `yourname+abandon@gmail.com`.
- **2:40–3:20 (40m Solo Practice):** Finalize `docs/velora-analytics-handoff.md` documenting every active Pixel, GA4 ID location, UTM standard, and all 5 Klaviyo flows.
- **3:20–3:45 (25m Debug & Test):** Confirm `yourname+test1@gmail.com` entered **Post-Purchase** (and skipped **Abandoned Checkout**), while `yourname+abandon@gmail.com` entered **Abandoned Checkout**.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "docs(analytics): complete Week 14 tracking and Klaviyo QA handoff"`).

**Files & Tools Needed Today:**
- **Storefront & Checkout:** Incognito Chrome (`Ctrl+Shift+N`) with **Shopify Pixel Helper** active and Bogus Gateway (`1` / future date / `111`).
- **Analytics & Email:** **GA4 → Admin → DebugView** (or Realtime) and **Klaviyo → Audience → Profiles** + **Flows → Recipient Activity**.
- **Workspace File:** `docs/velora-analytics-handoff.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
Today we connect every piece of Week 14: we simulate a real shopper arriving via a UTM link, viewing a product, adding to cart, starting checkout, and completing a Bogus purchase—then verify that **Custom Web Pixel**, **GA4**, and **Klaviyo** all tell the exact same story.

**Key Terms Glossary:**
- **End-to-End QA:** Testing a complete user journey across multiple systems (Storefront + Analytics + Email) to confirm data matches everywhere.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[UTM Link] --> [Pixel Helper] --> [GA4 DebugView] --> [Klaviyo: +test1 -> Post-Purchase | +abandon -> Abandoned Checkout]
```
Today is like sending two test letters through the mail at the same time: one has the full address (`+test1` who pays), and one stops halfway (`+abandon` who leaves at checkout). By checking that GA4 and Klaviyo both put `+test1` in **Post-Purchase** and `+abandon` in **Abandoned Checkout**, you prove the whole pipeline is wired right.

#### 2. Real Example / Code / Exact Clicks
**1. Runnable UTM Link Generator (Paste in DevTools Console to build strict `lowercase_with_underscores` QA links):**
```javascript
function buildVeloraUtmUrl(baseUrl, { source, medium, campaign, content }) {
  const clean = (val) => String(val || '').trim().toLowerCase().replace(/\s+/g, '_');
  const url = new URL(baseUrl);
  url.searchParams.set('utm_source', clean(source));
  url.searchParams.set('utm_medium', clean(medium));
  url.searchParams.set('utm_campaign', clean(campaign));
  if (content) url.searchParams.set('utm_content', clean(content));
  return url.toString();
}

console.log(
  buildVeloraUtmUrl('https://velora-fashion-dev.myshopify.com/', {
    source: 'QA Test',
    medium: 'CPC',
    campaign: 'Week 14 Final',
  })
);
```

**2. Complete `docs/velora-analytics-handoff.md` Template:**
```markdown
# VELORA Analytics & Retention Handoff (Phase 07)

## 1. Active Pixels & Tracking Architecture
- **GA4:** Connected via Shopify **Google & YouTube** sales channel (`G-XXXXXXXXXX`). Zero legacy `gtag.js` tags in `layout/theme.liquid`.
- **Meta Pixel + CAPI:** Configured via **Facebook & Instagram** channel (**Data Sharing: Maximum**, `event_id` deduplication enabled).
- **Custom Web Pixel:** `VELORA Debug & Analytics Pixel` in **Settings → Customer events** (`docs/pixels/velora-custom-pixel.js`) tracking all 8 standard events.

## 2. UTM Naming Standard (Strict)
- Rule: `lowercase_with_underscores` only (e.g., `?utm_source=qa_test&utm_medium=cpc&utm_campaign=week_14_final`).

## 3. Klaviyo Segments & Lifecycle Flows
- **App Embed:** Klaviyo Onsite JavaScript enabled in `Theme Customizer → App embeds`.
- **Segments:** `VIP Customers` (`Placed Order >= 3` OR `Revenue > $300`), `First-Time Buyers` (`Placed Order == 1`), `Lapsed Customers` (`Placed Order >= 1` AND `0` in last 90 days).
- **Flows:**
  1. `Welcome Series` (`Added to List` → immediate 10% code → 3d story)
  2. `Abandoned Cart` (`Added to Cart`, filter `Started Checkout = 0` & `Placed Order = 0`, 2h delay)
  3. `Abandoned Checkout` (`Started Checkout`, filter `Placed Order = 0`, 2h + 22h split at `$100`)
  4. `Post-Purchase` (`Placed Order`, split `Placed Order >= 2` vs `1`, +14d review)
  5. `Win-Back` (`Placed Order`, 60d delay, filter `Placed Order = 0`)

## 4. End-to-End QA Sign-Off
| Test Case | Email Used | Pixel Helper | GA4 DebugView | Klaviyo Flow Result |
| :--- | :--- | :--- | :--- | :--- |
| Completed Purchase | `yourname+test1@gmail.com` | `checkout_completed` x1 | `purchase` (`qa_test`) | Entered `Post-Purchase`; skipped `Abandoned Checkout` |
| Abandoned Checkout | `yourname+abandon@gmail.com` | `checkout_started` x1 | `begin_checkout` | Entered `Abandoned Checkout` |
```

**Line-by-Line Plain-English Walkthrough:**
- `buildVeloraUtmUrl(...)`: Uses the browser's `URL` and `URLSearchParams` APIs to build a valid URL while automatically converting `"QA Test"` and `"Week 14 Final"` into `"qa_test"` and `"week_14_final"`.
- `docs/velora-analytics-handoff.md`: Documents every active pixel, where GA4/Meta live, the strict UTM convention, all 3 Klaviyo segments, all 5 automated flows, and your 2-path QA sign-off table.
- **2-Path QA (`+test1` vs `+abandon`):** Proves both positive conversion tracking (`Post-Purchase`) and abandonment recovery (`Abandoned Checkout`) work simultaneously without cross-contaminating customers.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Test 1 (Completed Purchase):** Open Incognito with Pixel Helper active, visit `/?utm_source=qa_test&utm_medium=cpc&utm_campaign=week_14_final`, view a product, add to cart, enter `yourname+test1@gmail.com` at checkout, and complete a Bogus Gateway order (Card `1`, future date, CVV `111`).
2. **Test 2 (Abandoned Checkout):** Open a second Incognito window, add a product, go to `/checkout`, type `yourname+abandon@gmail.com` in the Email field, click **Continue to shipping** (so Shopify/Klaviyo records `Started Checkout`), then close the tab without paying.
3. Inspect **Klaviyo → Audience → Profiles** for both emails and **GA4 → Admin → DebugView** (or Realtime).
4. Save your completed `docs/velora-analytics-handoff.md` file using the template in Section 2.

**Expected Output / How to Verify It Worked:**
- `yourname+test1@gmail.com` shows `Placed Order` in Klaviyo and enters **Post-Purchase** (skipping **Abandoned Checkout**).
- `yourname+abandon@gmail.com` enters **Abandoned Checkout**.
- GA4 DebugView shows `view_item`, `add_to_cart`, `begin_checkout`, and `purchase` with `qa_test` UTM attribution.

#### 3b. Exact Expected Terminal / Browser Output
Running `buildVeloraUtmUrl(...)` in Chrome DevTools **Console** outputs:
```text
https://velora-fashion-dev.myshopify.com/?utm_source=qa_test&utm_medium=cpc&utm_campaign=week_14_final
```
And in **Klaviyo → Flows → `VELORA — Abandoned Checkout` → Recipient Activity**:
```text
Waiting / Queued:  yourname+abandon@gmail.com
Skipped (Failed Flow Filter):  yourname+test1@gmail.com
```
While **GA4 → Admin → DebugView** logs `view_item` → `add_to_cart` → `begin_checkout` → `purchase` in sequence.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Verify your Handoff Doc & UTM standard end-to-end.
1. Run `buildVeloraUtmUrl` in DevTools Console to generate 3 campaign links (e.g., `instagram / paid_social`, `tiktok / cpc`, `klaviyo / email`).
2. Add a "Standard Campaign Links" section to `docs/velora-analytics-handoff.md` with those 3 generated URLs so the marketing team never invents inconsistent UTM tags.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Generate the 3 Campaign Links in DevTools Console:**
   ```javascript
   ['instagram/paid_social/summer_linen', 'tiktok/cpc/linen_launch', 'klaviyo/email/vip_drop'].forEach((row) => {
     const [source, medium, campaign] = row.split('/');
     console.log(buildVeloraUtmUrl('https://velora-fashion-dev.myshopify.com/', { source, medium, campaign }));
   });
   ```
2. **Append to `docs/velora-analytics-handoff.md`:**
   - Add a `## 5. Approved Campaign UTM Links` section pasting the 3 exact URLs.
   - Verify every URL uses `lowercase_with_underscores` and zero spaces or capital letters.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using inconsistent UTM casing (`Instagram` vs `instagram`), splitting traffic into two rows in GA4.  
  **Fix:** Enforce strict `lowercase_with_underscores`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Pixel Helper & GA4 DebugView:**
   - During Test 1, confirm Pixel Helper shows `product_viewed`, `product_added_to_cart`, `checkout_started`, and `checkout_completed` with `0` errors, and **GA4 → Admin → DebugView** (or Realtime) displays `purchase` with `qa_test / cpc`.
2. **Verify Klaviyo Flow Routing:**
   - Open **Klaviyo → Flows → `VELORA — Post-Purchase` → Recipient Activity**: confirm `yourname+test1@gmail.com` appears under **Waiting / Needs Review / Sent**.
   - Open **`VELORA — Abandoned Checkout` → Recipient Activity**: confirm `yourname+abandon@gmail.com` appears, while `yourname+test1@gmail.com` was **Skipped** by the `Placed Order = 0` Flow Filter.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Agencies love developers who deliver a clean **Tracking & Retention Handoff** document after end-to-end QA—proving that UTMs, Web Pixels, GA4, and Klaviyo flows all agree on the exact same customer journey.
- **3-Question Quick Quiz:**
  1. Why should UTM parameters strictly follow `lowercase_with_underscores` (e.g., `paid_social`, not `Paid Social`)?
  2. When running a 2-path end-to-end QA (1 completed order + 1 abandoned checkout), which Klaviyo flow should the completed buyer **skip**?
  3. Why is using Gmail `+` aliases (`yourname+test1@gmail.com`) helpful during Klaviyo QA?

<details>
<summary>Check Quiz Answers</summary>

1. Analytics tools like GA4 are case-sensitive—inconsistent casing (`Instagram` vs. `instagram`) splits the same traffic source into separate rows.
2. **Abandoned Checkout** (they should be skipped by the `Placed Order = 0` Flow Filter and enter **Post-Purchase** instead).
3. It lets you create unlimited unique test customer profiles that all deliver to your same real inbox.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (2-Path E2E QA)** | Completed order (`+test1`) fires all pixels, GA4 `purchase` (`qa_test / cpc`), and enters **Post-Purchase**; abandoned checkout (`+abandon`) enters **Abandoned Checkout** | Run both Gmail `+` alias journeys and verify Pixel Helper, GA4 DebugView/Realtime, and Klaviyo Recipient Activity |
| **UTM Convention Check** | All 3 approved campaign links in `docs/velora-analytics-handoff.md` strictly use `lowercase_with_underscores` | Inspect Section 5 of `docs/velora-analytics-handoff.md` for zero spaces or uppercase characters |
| **Edge Case (Filter Skipped Buyer)** | Completed buyer `+test1` is **Skipped** by `Abandoned Checkout` due to `Placed Order = 0` Flow Filter | Check **Klaviyo → Flows → `VELORA — Abandoned Checkout` → Recipient Activity** for `+test1` marked **Skipped** |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 98: Complete end-to-end tracking QA and VELORA analytics handoff doc"
```

#### 6. End-of-Day Checklist
- [ ] Full funnel verified in Shopify Pixel Helper, GA4 DebugView, and Klaviyo Activity Feed.
- [ ] Confirmed abandoned checkout profile enters Abandoned Checkout flow, while completed purchase enters Post-Purchase flow.
- [ ] Completed `docs/velora-analytics-handoff.md`.
