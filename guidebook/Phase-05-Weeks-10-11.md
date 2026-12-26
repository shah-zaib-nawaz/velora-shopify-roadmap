# Phase 05 — Advanced JavaScript & Shopify AJAX (Weeks 10–11 · Days 64–77)
**Goal:** Master Shopify's storefront AJAX APIs and Section Rendering API to build an advanced, zero-reload **VELORA** shopping cart drawer without duplicating Horizon's built-in logic.  
**Service Unlocked:** Advanced Cart Customization & Shopify Bug Fixing ($300–$1,500)  
**Official Docs:** [Shopify Ajax API](https://shopify.dev/docs/api/ajax) · [Cart API](https://shopify.dev/docs/api/ajax/reference/cart) · [Section Rendering API](https://shopify.dev/docs/api/ajax/section-rendering)

---

## Week 10: Shopify AJAX APIs & Horizon JS Architecture

### Day 64 — Studying Horizon's Existing JS Architecture
#### 1. What You Will Learn (Easy Words)
- **Rule #1 of Theme Customization:** *Never* build a second cart system on top of a theme that already has one! Read Horizon's existing JS custom elements and events first so you extend them cleanly.

#### 2. Step-by-Step Build in VELORA
1. Search Horizon's `/assets/` JS files for cart events, custom elements, and section rendering calls.
2. Write a short map in your notes: which custom elements control the cart drawer, quantity inputs, and add-to-cart forms.

#### 3. End-of-Day Checklist
- [ ] Mapped out Horizon's existing cart JS components and custom events.

---

### Day 65 — AJAX Cart API & Locale-Aware URLs
#### 1. What You Will Learn (Easy Words)
- **AJAX Cart API:** Lets JS read and change the cart in the background:
  - `GET /cart.js` — get current cart JSON
  - `POST /cart/add.js` — add item(s)
  - `POST /cart/change.js` — change 1 line item's quantity (or remove with `quantity: 0`)
  - `POST /cart/update.js` — update cart note, attributes, or multiple quantities
- **Locale-Aware URLs:** Never hardcode `'/cart/add.js'`! If a shopper is on `/fr/` (French), you must use `` `${window.Shopify.routes.root}cart/add.js` ``.

#### 2. Step-by-Step Build in VELORA
1. Write a clean `assets/velora-cart-api.js` helper module using `window.Shopify.routes.root`, `fetch()`, and `FormData`/JSON headers.
2. Test calling `getCart()` and `addToCart()` from the browser console on VELORA.

#### 3. End-of-Day Checklist
- [ ] All AJAX URLs use `window.Shopify.routes.root`.
- [ ] Tested `add.js`, `change.js`, and `cart.js` successfully.

---

### Day 66 — Section Rendering API
#### 1. What You Will Learn (Easy Words)
- **Section Rendering API:** Changing the cart via `/cart/add.js` updates the server, *not* the HTML on screen. By appending `?section_id=cart-drawer` (or passing `sections: ['cart-drawer', 'header']` inside `/cart/add.js`), Shopify returns fresh server-rendered Liquid HTML so you can swap it into the DOM instantly—no page refresh!

#### 2. Step-by-Step Build in VELORA
1. Pass `sections` and `sections_url` in your AJAX add/change requests (or fetch `?section_id=...`).
2. Parse the returned HTML with `DOMParser` and update the cart drawer body and header cart bubble count in one smooth step.

#### 3. End-of-Day Checklist
- [ ] Adding an item updates both the cart drawer HTML and header cart badge in one network round-trip.

---

### Day 67 — Predictive Search API, Debouncing & Request Cancellation
#### 1. What You Will Learn (Easy Words)
- **Predictive Search API:** `/search/suggest.json?q=...` (or `?section_id=predictive-search`).
- **Product Recommendations API:** `/recommendations/products.json?product_id=...&limit=4`.
- **Debouncing:** Waiting ~250ms after the user stops typing before firing a `fetch` so you don't spam the server on every keystroke.
- **`AbortController`:** Cancels an older in-flight `fetch` if the user types something new, preventing out-of-order results!

#### 2. Step-by-Step Build in VELORA
1. Enhance VELORA's search component with a `250ms` debounce and `AbortController`.
2. Verify in Chrome DevTools Network tab that fast typing cancels stale requests.

#### 3. End-of-Day Checklist
- [ ] Implemented 250ms debounce and `AbortController` on search requests.
- [ ] Verified cancelled requests in Chrome DevTools Network tab.

---

### Day 68 — Product API (`/products/{handle}.js`), Custom Events & Delegation
#### 1. What You Will Learn (Easy Words)
- **Product API:** `GET /products/${handle}.js` returns clean JSON of all variants, options, price, and images.
- **Custom Events:** `document.dispatchEvent(new CustomEvent('velora:cart:updated', { detail: cart }))` lets unrelated components (header badge, free shipping bar, upsells) stay in sync cleanly.

#### 2. Step-by-Step Build in VELORA
1. Dispatch a `velora:cart:updated` custom event whenever any cart mutation finishes.
2. Listen for it in your header and cart components using event delegation.

#### 3. End-of-Day Checklist
- [ ] Custom events cleanly notify components when cart state changes.

---

### Day 69 — Loading States & Error Handling
#### 1. What You Will Learn (Easy Words)
- **Graceful Errors:** If a shopper tries to add 10 shirts when only 3 are in stock, Shopify returns HTTP `422` with a JSON `description` message. Never fail silently! Disable the button, show a spinner while loading, and display the friendly error message.

#### 2. Step-by-Step Build in VELORA
1. Add `aria-busy="true"` + loading spinner state to all Add-to-Cart and `+`/`-` quantity buttons.
2. Catch `422` responses and display an accessible `role="alert"` error message inside the cart drawer or product form.

#### 3. End-of-Day Checklist
- [ ] Buttons disable and show loading state during AJAX requests (no double-adds).
- [ ] Tested adding more than available stock: friendly `422` error message displays clearly.

---

### Day 70 — Week 10 Review & Network Throttling Test
#### 1. What You Will Review Today
Test your AJAX code under slow network conditions.

#### 2. End-of-Day Checklist
- [ ] Tested under Chrome DevTools "Slow 3G" throttling: loading states and `AbortController` work without race conditions.

---

## Week 11: Building the Advanced VELORA Shopping Cart Drawer

### Day 71 — Cart Drawer Quantity Updates & Line Item Removal
#### 1. What You Will Learn (Easy Words)
- **Line Keys vs. Indices:** Every cart item has a unique `key` (or 1-based `line` index). Using `key` with `/cart/change.js` is safer when items are added/removed quickly.

#### 2. Step-by-Step Build in VELORA
1. Wire `+`, `-`, and `Remove` (trash) buttons inside the VELORA cart drawer to `/cart/change.js` using the item's `key`.
2. Re-render the drawer smoothly via Section Rendering API.

#### 3. End-of-Day Checklist
- [ ] `+`, `-`, and `Remove` buttons update quantities and remove items smoothly without full page reload.

---

### Day 72 — Dynamic Totals & Cart Notifications
#### 1. What You Will Learn (Easy Words)
- **Dynamic Totals:** Show subtotal, total item discounts (if any), and estimated taxes/shipping note ("Shipping & taxes calculated at checkout").
- **Cart Notification:** Either open the slide-out drawer automatically OR show a sleek non-blocking toast notification.

#### 2. Step-by-Step Build in VELORA
1. Update the cart drawer footer to show dynamic subtotal and savings.
2. Make "Open drawer vs. Show toast on add" a merchant-configurable Theme Setting.

#### 3. End-of-Day Checklist
- [ ] Cart totals update instantly on every quantity change.
- [ ] Merchant can toggle drawer-open vs. toast notification in Theme Editor.

---

### Day 73 — Free Shipping Progress Bar
#### 1. What You Will Learn (Easy Words)
- **AOV Booster:** A progress bar saying *"You're $24.00 away from FREE shipping!"* (or *"🎉 You unlocked FREE shipping!"*) encourages shoppers to add one more item.
- **Merchant Configurable:** Store the threshold in `settings_schema.json` (in cents or dollars) so the merchant can change it anytime.

#### 2. Step-by-Step Build in VELORA
1. Add a `free_shipping_threshold` setting to `config/settings_schema.json`.
2. Build a progress bar snippet/block inside the cart drawer that calculates `remaining = threshold - cart.total_price` and animates the bar width (`0%` to `100%`).

#### 3. End-of-Day Checklist
- [ ] Free shipping bar updates dynamically as items are added, increased, or removed.
- [ ] Threshold is editable in Theme Editor → Theme Settings → Cart.

---

### Day 74 — Cart Upsells & Empty Cart Recommendations
#### 1. What You Will Learn (Easy Words)
- **Cart Upsells:** Small complementary items (like socks, belt, or cap) with a 1-click `+ Add` button right inside the drawer.
- **Empty Cart State:** Never leave an empty cart blank! Show popular collections or recommended bestsellers so shoppers keep browsing.

#### 2. Step-by-Step Build in VELORA
1. Add a **Cart Upsells** block in the drawer (pulling from a merchant-selected collection or Product Recommendations API, excluding items already in the cart).
2. Design a clean **Empty Cart** state with 4 bestseller cards and a "Continue Shopping" CTA.

#### 3. End-of-Day Checklist
- [ ] Clicking `+ Add` on a cart upsell immediately adds it to the cart and refreshes totals.
- [ ] Empty cart shows curated VELORA recommendations.

---

### Day 75 — Gift Wrapping, Cart Notes & Product Personalization
#### 1. What You Will Learn (Easy Words)
- **Cart Notes (`note`):** One message for the whole order (e.g., delivery instructions).
- **Cart Attributes (`attributes`):** Key-value pairs on the cart (e.g., `gift_wrap: "Yes"`).
- **Line Item Properties (`properties`):** Custom info attached to **one specific product** (e.g., `Monogram: "S.N."`).

#### 2. Step-by-Step Build in VELORA
1. Add an expandable **Order Note** textarea inside the cart drawer wired to `/cart/update.js`.
2. Add a **Gift Wrapping** checkbox (can either set a cart attribute or add a $5 "Gift Wrap" product to the cart).
3. Add an optional **Monogram / Personalization** text input on eligible VELORA product pages (`name="properties[Personalization]"`), and display it below the item title in the cart drawer.

#### 3. End-of-Day Checklist
- [ ] Order note, gift wrap option, and line-item personalization all save and appear in Shopify Admin when a test order is placed.

---

### Day 76 — Verifying Web Pixels / Customer Events Compatibility
#### 1. What You Will Learn (Easy Words)
- Standard Shopify `/cart/add.js` calls automatically notify Shopify's Customer Events system, as long as you pass standard `id` and `quantity` fields properly.

#### 2. Step-by-Step Build in VELORA
1. Test adding, updating, and removing items from your new cart drawer and verify in DevTools/Shopify Admin that no JS errors occur and checkout carries over all notes, gift wrap, and properties.

#### 3. End-of-Day Checklist
- [ ] Test checkout from the custom cart drawer preserves all items, discounts, notes, and line item properties.

---

### Day 77 — Phase 05 Final QA
#### 1. What You Will Review Today
Stress-test every single cart interaction on mobile and desktop.

#### 2. End-of-Day Checklist
- [ ] Tested: Empty cart → Add from PDP → Add upsell → Toggle gift wrap → Add note → Change qty → Remove item → Checkout.
- [ ] `shopify theme check` passes with 0 errors; pushed `v3.0-ajax-cart` to GitHub.
