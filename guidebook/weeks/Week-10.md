# Week 10 — Shopify AJAX APIs & Horizon JS Architecture (Days 64–70)

**Phase 05 · Goal:** Master Horizon's native JavaScript architecture without duplicating it, and wire VELORA to Shopify's **AJAX Cart API**, **Section Rendering API**, **Predictive Search & Recommendations APIs** (with debounce + `AbortController`), **Product API**, custom events, loading states, `422` error handling, and Slow 3G QA.  
**Official Docs:** [Ajax API](https://shopify.dev/docs/api/ajax) · [Section Rendering API](https://shopify.dev/docs/api/ajax/section-rendering) · [Cart API](https://shopify.dev/docs/api/ajax/reference/cart)

---

### Day 64 — Mapping Horizon's Existing JS Architecture (Zero Duplication)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand Web Components (`customElements.define`), Pub/Sub & `CustomEvent` architecture, and why duplicating Horizon's built-in cart listeners causes double-add bugs.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Theme JavaScript Architecture* best practices and inspect Horizon's `assets/` folder.
- **01:00–02:40 (100m) — Build:** Search `assets/` for `customElements.define`, `dispatchEvent`, and `cart/add`, create `docs/velora-js-map.md`, and scaffold `assets/velora-ajax.js` loaded with `defer` in `layout/theme.liquid`.
- **02:40–03:20 (40m) — Solo Practice:** Attach temporary DevTools Console listeners to Horizon's built-in cart/variant events and log `e.detail` while adding a product to cart.
- **03:20–03:45 (25m) — Debug & Test:** Verify `velora-ajax.js` loads with HTTP `200`, `defer` attribute, and zero double-firing of `<form action="/cart/add">`.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 64 work.

**Files & Tools Needed Today:**
- **Theme & Docs files:** `assets/` (read-only search), `docs/velora-js-map.md` (create), `assets/velora-ajax.js` (create), `layout/theme.liquid` (edit `<head>`)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, VS Code Search (`Ctrl+Shift+F`), Chrome DevTools (**Console** + **Network**)
- **Docs URL:** https://shopify.dev/docs/api/ajax

#### 1. Plain-English Explanation & Key Terms Glossary
Before writing new JavaScript, **read what Horizon already has!** Horizon uses **Vanilla JS Web Components** (`customElements.define(...)`) and **Custom Events** (like a radio broadcast: when Cart updates, it broadcasts an event so the Header Badge and Cart Drawer both hear it and update automatically). If you write a second cart script without checking Horizon's `assets/` folder, you'll get double add-to-cart requests and race conditions!

**Key Terms Glossary:**
- **Pub/Sub / `CustomEvent`:** Pattern where one component broadcasts `document.dispatchEvent(new CustomEvent('name', { detail }))` and other components listen independently without tight coupling.
- **`defer` Script Attribute:** Loads `velora-ajax.js` in parallel without blocking HTML parsing, executing it in order right before `DOMContentLoaded`.
- **Race Condition:** A bug where two competing async requests finish out of order, leaving the UI showing stale data.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Search assets/ for customElements.define & dispatchEvent]
                        │
                        ▼
[Document Horizon's built-in components in docs/velora-js-map.md]
                        │
                        ▼
[Add assets/velora-ajax.js (defer)] --> [Use distinct data-velora-product-form]
```
Think of Horizon's `assets/` folder like the wiring diagram of a house that already has light switches installed. Before you drill a new hole in the wall and wire a second switch to the ceiling fan, you check which switches already work so flipping one doesn't accidentally double-toggle the fan!

#### 2. Real Example / Code / Exact Clicks
In VS Code, search Horizon's `assets/` folder (`Ctrl+Shift+F` in `assets/`):
- Search for `customElements.define` to list every built-in Web Component.
- Search for `dispatchEvent` and `addEventListener` to map Horizon's event names (e.g., cart update, variant change, drawer open).
- Search for `routes.` or `cart/add` to see which file owns cart requests.

Create `docs/velora-js-map.md` using this template:
```markdown
# VELORA — Horizon JavaScript Architecture Map

| Component / File | Custom Element / Selector | Events Published | Events Listened To | Owns Request? |
| :--- | :--- | :--- | :--- | :--- |
| Horizon Cart / Product Form | `product-form-component` | `cart:update` | `submit` | Yes (Horizon native) |
| VELORA Custom Quick Add | `[data-velora-product-form]` | `velora:cart:updated` | `submit` | Yes (`VeloraCart`) |
| VELORA Cart Drawer | `#velora-cart-drawer` | `cart:refresh` | `click`, `change`, `input` | Yes (`/cart/change.js`) |
```

Load `assets/velora-ajax.js` in `layout/theme.liquid` inside `<head>`:
```liquid
<script src="{{ 'velora-ajax.js' | asset_url }}" defer></script>
```

**Line-by-Line Plain-English Walkthrough:**
- `{{ 'velora-ajax.js' | asset_url }}`: Generates Shopify's versioned CDN URL for `assets/velora-ajax.js`.
- `defer`: Tells the browser to download `velora-ajax.js` in the background without pausing HTML rendering, and run it only after the DOM is parsed.
- `docs/velora-js-map.md`: Acts as your architecture blueprint so you never accidentally attach two listeners to the same form or event.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In VS Code, press `Ctrl+Shift+F`, set **files to include** to `assets/`, and search for `customElements.define`, `dispatchEvent`, and `cart/add`.
2. Create `docs/velora-js-map.md` documenting Horizon's existing cart, product-form, and drawer JS files and event names.
3. Create `assets/velora-ajax.js` with:
   ```javascript
   console.debug('VELORA AJAX ready');
   ```
4. Open `layout/theme.liquid` and add `<script src="{{ 'velora-ajax.js' | asset_url }}" defer></script>` right before `</head>`. Save and run `shopify theme dev`.

**Expected Output / How to Verify It Worked:**
- `docs/velora-js-map.md` lists Horizon's built-in custom elements and event names.
- DevTools Network tab shows `velora-ajax.js` loading with status `200`, and only **1** `POST /cart/add` request fires when adding an item.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network & Console:**
```text
Network: GET /cdn/.../velora-ajax.js?v=...   200 OK   script   (defer)
Console: VELORA AJAX ready
```
**Single Add-to-Cart Request Check (Network → `cart`):**
```text
POST /cart/add   200 OK   (1 request total — zero duplicate requests)
```

#### 4. 40-Minute Solo Practice Challenge
Open Chrome DevTools → **Console** on your dev store, attach a temporary listener for Horizon's cart/variant events, and log `e.detail` as you add an item to the cart so you can inspect the exact payload shape in real time.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Open a product page in `shopify theme dev`, press `F12` → **Console**, and paste this snippet (replacing `'cart:update'` / `'variant:update'` with any event names you found in `docs/velora-js-map.md`):

```javascript
['cart:update', 'cart:add', 'variant:update', 'velora:cart:updated'].forEach((eventName) => {
  document.addEventListener(eventName, (e) => {
    console.log(`[Event] ${eventName}`, e.detail);
  });
});
```

2. Click **Add to Cart** or switch a variant on the page and inspect the logged `e.detail` object in Console to see the exact keys Horizon passes (`detail.resource`, `detail.data.itemCount`, `detail.sections`, etc.).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Attaching a second `submit` listener to a `<form action="/cart/add">` that Horizon *already* intercepts.  
  **Fix:** Either use Horizon's existing form component OR give your custom form a distinct attribute (like `data-velora-product-form`) and call `e.preventDefault()`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `layout/theme.liquid` and `assets/velora-ajax.js`.
2. **Script Load & Defer Check:** Open **DevTools (`F12`) → Network** (filter by `velora-ajax`), reload the page, and confirm `velora-ajax.js` returns HTTP `200`; in **Console**, confirm `VELORA AJAX ready` appears (enable Verbose/Debug log level if hidden).
3. **Single-Request Verification:** Click **Add to Cart** on a PDP with **Network** filtered by `cart`, and confirm only **1** `cart/add` request fires (no duplicate requests).

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** When freelancers bolt custom cart scripts onto Horizon without mapping its built-in Web Components first, stores suffer double-add bugs and broken drawers; auditing `assets/` first saves hours of debugging.
- **3-Question Quick Quiz:**
  1. Why should you search Horizon's `assets/` folder for `customElements.define` and `dispatchEvent` before writing custom cart JavaScript?
  2. What does the `defer` attribute do on `<script src="{{ 'velora-ajax.js' | asset_url }}" defer></script>`?
  3. How can you prevent your custom submit listener from colliding with Horizon's built-in `<form action="/cart/add">` handler?

<details>
<summary>Check Quiz Answers</summary>

1. To discover what Web Components and Pub/Sub events Horizon already provides so you don't duplicate listeners or cause double `/cart/add` requests.
2. It downloads the script in parallel without blocking HTML parsing and executes it in order right before `DOMContentLoaded`.
3. Either hook into Horizon's existing component/events or use a distinct attribute (such as `data-velora-product-form`) with `e.preventDefault()`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `assets/velora-ajax.js` loads with `defer` (`200 OK`), logs `VELORA AJAX ready`, and Add to Cart fires only 1 `cart/add` request. | Reload PDP with DevTools **Network** (`velora-ajax`) and **Console** open, then click Add to Cart. |
| Mobile (`375px`) | Deferred script initialization does not block first paint or cause layout shift on mobile PDP. | Open PDP at `375×812` in DevTools and verify Console shows `VELORA AJAX ready` with 0 errors. |
| Edge / Error Case | No duplicate event listeners fire when Horizon's native JS and `velora-ajax.js` coexist; `docs/velora-js-map.md` documents all hooks. | Filter **Network** by `cart`, click Add to Cart once, and confirm only 1 request fires. |

```bash
git status
git add .
git commit -m "Day 64: Map Horizon JS architecture and scaffold velora-ajax.js"
```

#### 6. End-of-Day Checklist
- [ ] Mapped Horizon's existing Web Components and custom events in `docs/velora-js-map.md`.
- [ ] Created `assets/velora-ajax.js` loaded with `defer` in `layout/theme.liquid`.

---

### Day 65 — AJAX Cart API & Locale-Aware URLs (`window.Shopify.routes.root`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study all 4 core Shopify Cart API endpoints (`/cart.js`, `/cart/add.js`, `/cart/change.js`, `/cart/update.js`) and locale-aware `window.Shopify.routes.root`.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Cart Ajax API Reference*.
- **01:00–02:40 (100m) — Build:** Implement `window.VeloraCart` (`getCart`, `addItem`, `changeLine`, `updateCart`) inside `assets/velora-ajax.js`.
- **02:40–03:20 (40m) — Solo Practice:** Wire `[data-velora-product-form]` submit events to `VeloraCart.addItem(new FormData(form))` and log the returned JSON item.
- **03:20–03:45 (25m) — Debug & Test:** Test `getCart()`, `addItem()`, `changeLine()`, and `updateCart({ note: '...' })` directly in DevTools Console and verify Cart updates without reload.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 65 work.

**Files & Tools Needed Today:**
- **Theme files:** `assets/velora-ajax.js` (edit)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Console** + **Network** tab)
- **Docs URL:** https://shopify.dev/docs/api/ajax/reference/cart

#### 1. Plain-English Explanation & Key Terms Glossary
Shopify's **Cart API** lets you read and edit the shopping cart in the background without reloading the page:
- `GET /cart.js` — Read current cart items, `item_count`, and `total_price`.
- `POST /cart/add.js` — Add 1 or more variants (`FormData` from a `<form>` or JSON `{ items: [...] }`).
- `POST /cart/change.js` — Change quantity of 1 specific line item (by `line` index `1, 2, 3...` or line item `key`).
- `POST /cart/update.js` — Update multiple quantities, `note`, or cart `attributes` at once.
- **Locale-Aware URLs:** If a French shopper visits `/fr/products/shirt`, calling `/cart/add.js` directly loses their language! Always prefix with `window.Shopify.routes.root` (e.g., `${window.Shopify.routes.root}cart/add.js` → `/fr/cart/add.js`).

**Key Terms Glossary:**
- **`window.Shopify.routes.root`:** Global Shopify object property containing the active locale/market path prefix (e.g., `'/'` or `'/en-ca/'`).
- **`FormData`:** Native browser API that serializes all `<input>` fields inside a `<form>` (including `id`, `quantity`, and line item properties).
- **Line Item `key`:** Unique string identifier for a specific row in the cart (safer than numeric `line` index when items shift).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Read window.Shopify.routes.root]  ("/" or "/fr/" or "/en-ca/")
               │
               ├──► GET  /cart.js         (Read current items & total)
               ├──► POST /cart/add.js     (Add FormData or { items })
               ├──► POST /cart/change.js  (Update 1 row by line key)
               └──► POST /cart/update.js  (Update note / attributes)
```
Imagine Shopify's Cart API as four walkie-talkie channels to the store's warehouse: one to **check** what's in your basket (`cart.js`), one to **drop in** an item (`add.js`), one to **change** a quantity (`change.js`), and one to **write a gift note** (`update.js`). `window.Shopify.routes.root` makes sure you're talking to the warehouse in the shopper's own language!

#### 2. Real Example / Code / Exact Clicks
**Locale-Aware Cart API Wrapper (`assets/velora-ajax.js`):**
```javascript
window.VeloraCart = {
  root() {
    return window.Shopify?.routes?.root || '/';
  },

  async getCart() {
    const res = await fetch(`${this.root()}cart.js`);
    if (!res.ok) throw new Error('Failed to fetch cart');
    return res.json();
  },

  async addItem(formDataOrJson) {
    const isFormData = formDataOrJson instanceof FormData;
    const res = await fetch(`${this.root()}cart/add.js`, {
      method: 'POST',
      headers: isFormData
        ? { 'X-Requested-With': 'XMLHttpRequest' }
        : { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: isFormData ? formDataOrJson : JSON.stringify(formDataOrJson),
    });
    const data = await res.json();
    if (!res.ok) throw data; // Throws Shopify's { status: 422, description: "..." }
    return data;
  },

  async changeLine(lineKey, quantity, sections = []) {
    const res = await fetch(`${this.root()}cart/change.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: lineKey,
        quantity,
        sections: sections.join(','),
        sections_url: window.location.pathname,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  },

  async updateCart(payload) {
    const res = await fetch(`${this.root()}cart/update.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw data;
    return data;
  },
};
```

**Line-by-Line Plain-English Walkthrough:**
- `root() { return window.Shopify?.routes?.root || '/'; }`: Centralizes the active Market/language prefix so every Cart API endpoint stays locale-aware.
- `const isFormData = formDataOrJson instanceof FormData`: Lets `addItem()` accept either a `<form>`'s `FormData` or a plain JSON object `{ items: [...] }`.
- `headers: isFormData ? ... : { 'Content-Type': 'application/json', ... }`: Omits `Content-Type` for `FormData` so the browser automatically sets the `multipart/form-data` boundary.
- `if (!res.ok) throw data;`: Unlike `fetch()` alone (which doesn't reject on `422`), this throws Shopify's parsed error JSON (`{ status: 422, description: "..." }`) so `catch` blocks can display it.
- `sections: sections.join(',')` & `sections_url`: Allows `changeLine()` to request fresh section HTML in the same response when updating quantities.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Replace the contents of `assets/velora-ajax.js` with `window.VeloraCart` from Section 2 above and save.
2. Open a product page in `shopify theme dev`, press `F12` → **Console**, and run these 4 commands one by one:
   ```javascript
   const vid = Number(document.querySelector('input[name="id"]').value);
   await VeloraCart.addItem({ items: [{ id: vid, quantity: 1 }] });
   await VeloraCart.updateCart({ note: 'Gift wrap please' });
   await VeloraCart.getCart();
   ```
3. Visit `/cart` to confirm the item and `"Gift wrap please"` note persisted on Shopify's servers.

**Expected Output / How to Verify It Worked:**
- `VeloraCart.getCart()` returns a JSON object with `item_count`, `items` array, and `note: "Gift wrap please"`.
- Network tab shows requests hitting `${Shopify.routes.root}cart/*.js` with HTTP `200`.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Console (`await VeloraCart.getCart()`):**
```json
{
  "token": "c1a2b3d4...",
  "note": "Gift wrap please",
  "item_count": 1,
  "total_price": 6800,
  "items": [
    {
      "key": "44123456789012:9f8e7d6c...",
      "title": "Linen Camp Shirt - M",
      "quantity": 1,
      "line_price": 6800
    }
  ]
}
```

#### 4. 40-Minute Solo Practice Challenge
Wire your PDP `[data-velora-product-form]` submit event (with `e.preventDefault()`) to `VeloraCart.addItem(new FormData(form))` and log the returned JSON item in the console.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Append this delegated submit listener to the bottom of `assets/velora-ajax.js`:

```javascript
document.addEventListener('submit', async (e) => {
  const form = e.target.closest('[data-velora-product-form]');
  if (!form) return;
  e.preventDefault();

  try {
    const item = await window.VeloraCart.addItem(new FormData(form));
    console.log('Added item via AJAX:', item);
  } catch (err) {
    console.error('Cart add failed:', err);
  }
});
```

Open a product page in `shopify theme dev`, click **Add to Cart**, and verify the page does not reload while Console logs `Added item via AJAX: { id: ..., title: ... }`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Setting `'Content-Type': 'application/json'` when sending `FormData`.  
  **Fix:** Never set `Content-Type` manually for `FormData`—the browser sets `multipart/form-data` with the required boundary automatically.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero syntax or Liquid errors.
2. **Console API Test:** Run `await VeloraCart.getCart()` in **DevTools → Console** and confirm it returns a valid cart JSON object (`items`, `item_count`, `total_price`).
3. **Line Change Test:** Grab `cart.items[0].key` from `getCart()`, run `await VeloraCart.changeLine(key, 2)`, and confirm `item_count` increments without a page reload.
4. **Form Submit Test:** Click **Add to Cart** on a PDP with **Network** filtered by `cart/add.js` and confirm HTTP `200` with zero full-page navigation.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Hardcoding `/cart/add.js` silently breaks multi-language Shopify Markets stores; wrapping Shopify's 4 Cart API endpoints in a locale-aware `VeloraCart` helper keeps international checkouts reliable.
- **3-Question Quick Quiz:**
  1. Which Cart API endpoint updates a single cart row's quantity by line item `key`, and which updates cart `note` or `attributes`?
  2. Why must you NOT set `'Content-Type': 'application/json'` when sending `FormData` to `/cart/add.js`?
  3. Why does `VeloraCart.addItem()` check `if (!res.ok) throw data;` after `await res.json()`?

<details>
<summary>Check Quiz Answers</summary>

1. `POST /cart/change.js` updates a single line item's quantity, while `POST /cart/update.js` updates multiple quantities, `note`, or `attributes`.
2. The browser needs to set `multipart/form-data` with its own boundary string automatically; overriding it with `application/json` breaks parsing.
3. Because `fetch()` does not reject on HTTP `422` errors; throwing `data` passes Shopify's `{ status: 422, description }` JSON into your `catch` block.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `VeloraCart.getCart()`, `addItem()`, `changeLine()`, and `updateCart()` resolve JSON via `window.Shopify.routes.root` without page reload. | Run `await VeloraCart.getCart()` and `await VeloraCart.changeLine(key, 2)` in DevTools Console. |
| Mobile (`375px`) | Tapping **Add to Cart** on mobile PDP submits `cart/add.js` (`200 OK`) via AJAX with zero full-page navigation. | Switch to `375×812`, tap Add to Cart, and verify `cart/add.js` returns `200` in Network. |
| Edge / Error Case | Passing an invalid variant ID or exceeding stock throws Shopify's `422` JSON (`{ status, description }`) into `catch` instead of failing silently. | Call `VeloraCart.addItem(0, 1)` in Console and confirm the rejected promise exposes Shopify's error JSON. |

```bash
git status
git add .
git commit -m "Day 65: Build VeloraCart AJAX wrapper with locale-aware routes"
```

#### 6. End-of-Day Checklist
- [ ] Built `window.VeloraCart` with `getCart`, `addItem`, `changeLine`, and `updateCart`.
- [ ] All endpoints use `window.Shopify.routes.root`.

---

### Day 66 — Section Rendering API (`?section_id=` & Bundled `sections`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand Shopify's **Section Rendering API** (`?section_id=` standalone vs. bundled `sections` parameter inside `/cart/add.js` and `/cart/change.js`).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Section Rendering API* documentation.
- **01:00–02:40 (100m) — Build:** Implement `addWithSections(formEl)` in `assets/velora-ajax.js` so adding to cart returns fresh HTML for both the Cart Drawer and Header in 1 request and swaps them into the DOM.
- **02:40–03:20 (40m) — Solo Practice:** Test standalone Section Rendering (`fetch(\`${Shopify.routes.root}?section_id=velora-recently-viewed\`)`) and compare its Network waterfall timing against bundled `sections`.
- **03:20–03:45 (25m) — Debug & Test:** Inspect the `/cart/add.js` JSON response in DevTools Network tab to confirm `data.sections` contains the exact section IDs and updates `[data-cart-count]` live.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 66 work.

**Files & Tools Needed Today:**
- **Theme files:** `assets/velora-ajax.js` (edit), `sections/velora-header.liquid` (inspect live `shopify-section-*` ID)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Elements** + **Network** Response tab + **Console**)
- **Docs URL:** https://shopify.dev/docs/api/ajax/section-rendering

#### 1. Plain-English Explanation & Key Terms Glossary
Suppose you add a shirt via `/cart/add.js`. Now your **Cart Drawer HTML** and **Header Cart Count** are stale! Instead of building messy HTML strings in JavaScript, Shopify's **Section Rendering API** lets Shopify's server re-render your exact Liquid sections and send back fresh HTML:
- **Standalone:** `fetch('/?section_id=velora-header')` returns the fresh HTML of just that section.
- **Bundled (Faster!):** Pass `sections: 'velora-cart-drawer,velora-header'` inside your `/cart/add.js` or `/cart/change.js` request, and Shopify returns the updated cart item **AND** the fresh HTML for both sections in **one single network request**!

**Key Terms Glossary:**
- **Section Rendering API:** Shopify feature that returns server-rendered HTML for up to 5 sections per AJAX request.
- **`sections_url`:** Parameter telling Shopify which page URL context (e.g., `window.location.pathname`) to use when rendering the requested sections.
- **`shopify-section-<id>`:** The DOM wrapper ID Shopify generates around every section—everything after `shopify-section-` is the exact `section_id`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[POST /cart/add.js + sections: "velora-cart-drawer,velora-header"]
                              │
                              ▼ (1 single HTTP round-trip)
[JSON Response: { id, quantity, sections: { "velora-cart-drawer": "<html>...", ... } }]
                              │
                              ▼
[DOMParser extracts #VeloraCartDrawerInner & [data-cart-count]] --> [Swap into live DOM]
```
Instead of asking the waiter for a burger (`add.js`), waiting for it to arrive, and then making two more trips to ask for the updated receipt (`cart-drawer`) and table number (`header`), bundled Section Rendering puts the burger **and** both fresh Liquid HTML receipts on **one** tray!

#### 2. Real Example / Code / Exact Clicks
**Bundled Section Rendering on Add-to-Cart (`assets/velora-ajax.js`):**
```javascript
async function addWithSections(formEl) {
  const formData = new FormData(formEl);
  formData.append('sections', 'velora-cart-drawer,velora-header');
  formData.append('sections_url', window.location.pathname);

  const data = await window.VeloraCart.addItem(formData);
  const parser = new DOMParser();

  // Swap fresh HTML returned by Shopify's Section Rendering API
  if (data.sections?.['velora-cart-drawer']) {
    const doc = parser.parseFromString(data.sections['velora-cart-drawer'], 'text/html');
    const freshDrawer = doc.querySelector('#VeloraCartDrawerInner');
    const liveDrawer = document.querySelector('#VeloraCartDrawerInner');
    if (freshDrawer && liveDrawer) liveDrawer.innerHTML = freshDrawer.innerHTML;
  }

  if (data.sections?.['velora-header']) {
    const doc = parser.parseFromString(data.sections['velora-header'], 'text/html');
    const freshCount = doc.querySelector('[data-cart-count]')?.textContent;
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      if (freshCount !== undefined) el.textContent = freshCount;
    });
  }

  document.dispatchEvent(new CustomEvent('velora:cart:updated', { detail: data }));
  return data;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `formData.append('sections', 'velora-cart-drawer,velora-header')`: Asks Shopify to include fresh server-rendered HTML for those two sections inside the `/cart/add.js` JSON response.
- `formData.append('sections_url', window.location.pathname)`: Tells Shopify which page URL context to render those sections against.
- `parser.parseFromString(data.sections['velora-cart-drawer'], 'text/html')`: Turns the returned HTML string into a virtual DOM so we can grab `#VeloraCartDrawerInner` cleanly.
- `liveDrawer.innerHTML = freshDrawer.innerHTML`: Replaces the stale cart drawer body with the fresh server-rendered HTML.
- `document.querySelectorAll('[data-cart-count]').forEach(...)`: Updates every cart badge on the page with the new count from the fresh header HTML.
- `document.dispatchEvent(new CustomEvent('velora:cart:updated', { detail: data }))`: Broadcasts an event so any other component (like a toast or drawer opener) can react.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `shopify theme dev`, right-click your Header → **Inspect**, find `<div id="shopify-section-...">`, and note the exact ID after `shopify-section-` (for example, `sections--12345__velora_header_abc` or `velora-header`).
2. Add `addWithSections(formEl)` from Section 2 to `assets/velora-ajax.js` (using your exact header/cart-drawer section IDs) and update your `[data-velora-product-form]` submit listener to call `await addWithSections(form)`. Save.
3. Click **Add to Cart** on a PDP with **DevTools → Network** open, click the `add.js` request, and inspect the **Response** tab.

**Expected Output / How to Verify It Worked:**
- The `POST /cart/add.js` response JSON includes a `"sections"` object containing HTML strings for your header and cart drawer.
- The header `[data-cart-count]` badge increments immediately without a second `/cart.js` fetch or page reload.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network (`POST /cart/add.js` → Response tab):**
```json
{
  "id": 44123456789012,
  "quantity": 1,
  "title": "Linen Camp Shirt - M",
  "sections": {
    "velora-cart-drawer": "<div id=\"shopify-section-velora-cart-drawer\">...</div>",
    "velora-header": "<div id=\"shopify-section-velora-header\">...<span data-cart-count>1</span>...</div>"
  }
}
```
**Live DOM:** Header badge updates `0` → `1` with only **1** network request.

#### 4. 40-Minute Solo Practice Challenge
Use standalone Section Rendering (`fetch(\`${window.Shopify.routes.root}?section_id=velora-recently-viewed\`)`) to refresh a section on demand, and compare its total Network round-trip time against bundled `sections` in DevTools.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Open **DevTools → Console** on your homepage in `shopify theme dev` and run this standalone Section Rendering test:

```javascript
(async () => {
  const root = window.Shopify?.routes?.root || '/';
  const sectionId = document.querySelector('[id^="shopify-section-"][id*="velora"]')?.id.replace('shopify-section-', '');
  if (!sectionId) {
    console.warn('No VELORA section ID found on this page.');
    return;
  }

  const t0 = performance.now();
  const res = await fetch(`${root}?section_id=${encodeURIComponent(sectionId)}`);
  const html = await res.text();
  const t1 = performance.now();

  console.log(`Standalone section_id="${sectionId}" took ${(t1 - t0).toFixed(1)} ms, ${html.length} chars`);
})();
```

Compare that duration (`t1 - t0`) in **DevTools → Network** against the single bundled `POST /cart/add.js` request—bundling `sections` saves an entire HTTP round-trip!

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Passing the wrong `section_id` (e.g., `header` when the file is `velora-header.liquid` or inside a section group like `sections--123__velora-header`).  
  **Fix:** Always inspect `id="shopify-section-..."` in the live DOM—whatever comes after `shopify-section-` is the exact `section_id`!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **DOM Section ID Check:** In **DevTools → Elements**, inspect your header wrapper `<div id="shopify-section-...">` and confirm the exact string after `shopify-section-` matches what you pass in `sections`.
2. **Network Response Check:** Click **Add to Cart**, open **DevTools → Network → `add.js` → Response**, and confirm `sections` is not `null` (if a key's value is `null`, the section ID string didn't match).
3. **Live DOM Swap Check:** Confirm `[data-cart-count]` in the header increments immediately and `velora:cart:updated` fires in Console.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Rebuilding Liquid cart drawer HTML inside JavaScript creates maintenance nightmares whenever a client changes prices, discounts, or translations; Shopify's Section Rendering API keeps Liquid as the single source of truth while updating the UI in one request.
- **3-Question Quick Quiz:**
  1. How do you find the exact `section_id` string to pass in `sections` for a section inside a header/footer group?
  2. Why is bundling `sections` inside `/cart/add.js` faster than calling `/cart/add.js` followed by `fetch('/?section_id=...')`?
  3. What does `sections_url: window.location.pathname` tell Shopify when rendering bundled sections?

<details>
<summary>Check Quiz Answers</summary>

1. Inspect the live DOM for `<div id="shopify-section-...">` and copy everything after `shopify-section-`.
2. Bundling returns both the added item and the fresh section HTML in **1** HTTP round-trip instead of 2+ sequential requests.
3. It tells Shopify which page URL context to use when evaluating template/route-dependent Liquid inside those sections.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Bundled `sections` in `cart/add.js` returns fresh HTML for header and cart drawer in 1 request, updating `[data-cart-count]` live. | Click Add to Cart, inspect `add.js` **Response → `sections`**, and verify header count increments. |
| Mobile (`375px`) | Mobile header cart badge updates immediately after AJAX add without layout jump or clipping. | Test Add to Cart at `375×812` and verify `[data-cart-count]` updates and `velora:cart:updated` fires. |
| Edge / Error Case | None of the returned `sections` keys are `null` (section ID matches `shopify-section-*` in DOM). | Inspect `#shopify-section-...` in **Elements** and confirm no `null` values in `add.js` response `sections`. |

```bash
git status
git add .
git commit -m "Day 66: Implement bundled Section Rendering API updates"
```

#### 6. End-of-Day Checklist
- [ ] Bundled `sections` parameter refreshes header cart count + cart drawer in 1 request.
- [ ] `velora:cart:updated` custom event dispatches after DOM swap.

---

### Day 67 — Predictive Search & Recommendations APIs + Debounce + `AbortController`

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand race conditions in live search, how `AbortController` cancels stale `fetch()` calls, and how `/recommendations/products.json` works.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Product Recommendations API* documentation.
- **01:00–02:40 (100m) — Build:** Upgrade `snippets/velora-predictive-search.liquid` with `250ms` debounce + `AbortController`, and build `sections/velora-recommendations.liquid` lazy-loaded via `IntersectionObserver`.
- **02:40–03:20 (40m) — Solo Practice:** Test `AbortController` under **Chrome DevTools → Network → Slow 3G** by typing `"lin"` then `"dress"` and verifying the first request shows `(canceled)`.
- **03:20–03:45 (25m) — Debug & Test:** Verify `AbortError` is ignored silently in `catch` and PDP recommendations render when scrolled into view.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 67 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-predictive-search.liquid` (edit), `sections/velora-recommendations.liquid` (create), `templates/product.json` (edit via Theme Editor)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Network → Slow 3G** + **Console**)
- **Docs URL:** https://shopify.dev/docs/api/ajax/reference/product-recommendations

#### 1. Plain-English Explanation & Key Terms Glossary
When a user types `"l"` → `"li"` → `"lin"` → `"line"` quickly:
- **Debounce** waits until they pause for `250ms` so you don't fire 4 useless requests.
- **`AbortController`** cancels any *previous* in-flight `fetch` if a newer one starts! That guarantees an older slow response (`"li"`) can never arrive late and overwrite newer results (`"linen"`).

**Key Terms Glossary:**
- **`AbortController`:** Browser API that creates a `signal` passed to `fetch(url, { signal })`; calling `controller.abort()` cancels the HTTP request immediately.
- **`AbortError`:** The expected error thrown when a `fetch` is intentionally aborted—must be ignored in `catch`.
- **`/recommendations/products.json`:** Shopify endpoint returning related products based on store order history and collections.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[User types "lin"] --> [250ms debounce] --> [fetch #1 (signal A)]
                                                    │
[User types "dress" before #1 finishes]             ▼
        │                                   [controller.abort() -> #1 CANCELED!]
        ▼
[fetch #2 (signal B)] --> [Returns "dress" results safely]
```
`Debounce` is like waiting until your friend finishes their sentence before answering. `AbortController` is like hanging up an old phone call the instant a newer call comes in, so yesterday's slow answer can't interrupt today's question!

#### 2. Real Example / Code / Exact Clicks
**A. Upgraded Predictive Search with Debounce + `AbortController` (`snippets/velora-predictive-search.liquid`):**
```javascript
let searchTimer;
let searchAbortController = null;

function renderPredictiveResults(resObj, resultsEl, q) {
  const products = resObj.products || [];
  resultsEl.innerHTML = products.length
    ? products
        .map(
          (p) => `
          <a href="${p.url}" class="velora-search-hit">
            <img src="${p.image || ''}" alt="" width="48" height="64">
            <div><strong>${p.title}</strong><span>${p.price}</span></div>
          </a>`
        )
        .join('')
    : `<p class="velora-search-empty">No matching products for "${q}".</p>`;
}

function handlePredictiveInput(query, resultsEl) {
  clearTimeout(searchTimer);
  const q = query.trim();
  if (q.length < 2) {
    searchAbortController?.abort();
    resultsEl.innerHTML = '';
    return;
  }

  searchTimer = setTimeout(async () => {
    searchAbortController?.abort(); // Cancel previous request if still running
    searchAbortController = new AbortController();

    try {
      const root = window.Shopify?.routes?.root || '/';
      const url = `${root}search/suggest.json?q=${encodeURIComponent(q)}&resources[type]=product,collection&resources[limit]=4`;
      const res = await fetch(url, { signal: searchAbortController.signal });
      if (!res.ok) return;
      const data = await res.json();
      renderPredictiveResults(data.resources.results, resultsEl, q);
    } catch (err) {
      if (err.name !== 'AbortError') console.error('Search error:', err);
    }
  }, 250);
}
```

**B. Complete Lazy-Loaded Product Recommendations (`sections/velora-recommendations.liquid`):**
```liquid
<section
  class="velora-recommendations page-width"
  data-velora-recs
  data-product-id="{{ product.id }}"
  data-limit="{{ section.settings.products_to_show }}"
>
  <h2>{{ section.settings.heading | escape }}</h2>
  <div class="velora-collection__grid" data-recs-grid></div>
</section>

<script>
  (function () {
    const sectionEl = document.querySelector('[data-velora-recs]');
    if (!sectionEl) return;
    const grid = sectionEl.querySelector('[data-recs-grid]');
    const productId = sectionEl.dataset.productId;
    const limit = sectionEl.dataset.limit || 4;
    let loaded = false;

    async function loadRecommendations() {
      if (loaded || !productId) return;
      loaded = true;
      const root = window.Shopify?.routes?.root || '/';
      const url = `${root}recommendations/products.json?product_id=${productId}&limit=${limit}`;
      const res = await fetch(url);
      if (!res.ok) return;
      const { products } = await res.json();
      if (!products?.length) {
        sectionEl.hidden = true;
        return;
      }

      grid.innerHTML = products
        .map(
          (p) => `
          <article class="velora-product-card">
            <a href="${p.url}" class="velora-product-card__img-wrap">
              ${p.featured_image ? `<img src="${p.featured_image}" alt="${p.title}" loading="lazy" width="360" height="450">` : ''}
            </a>
            <div class="velora-product-card__info">
              <h3 class="velora-product-card__title"><a href="${p.url}">${p.title}</a></h3>
              <p class="velora-product-card__price">$${(p.price / 100).toFixed(2)}</p>
            </div>
          </article>`
        )
        .join('');
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          loadRecommendations();
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(sectionEl);
  })();
</script>

{% stylesheet %}
  .velora-recommendations { padding-block: 3rem 4rem; }
  .velora-recommendations h2 { margin-bottom: 1.5rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Recommendations",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "You May Also Like" },
    { "type": "range", "id": "products_to_show", "label": "Products to show", "min": 2, "max": 8, "step": 2, "default": 4 }
  ],
  "presets": [{ "name": "VELORA Recommendations" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `searchAbortController?.abort()`: Safely cancels any older in-flight `fetch` before starting a new one (or when the user clears the input).
- `new AbortController()` + `{ signal: searchAbortController.signal }`: Links the new `fetch` request to this controller so it can be aborted if the user types again.
- `if (err.name !== 'AbortError') console.error(...)`: Ignores expected `AbortError` exceptions so aborted searches never clutter Console with red errors.
- `recommendations/products.json?product_id=${productId}&limit=${limit}`: Fetches up to `limit` related products for the current PDP without slowing down initial page load.
- `new IntersectionObserver(..., { rootMargin: '200px' })`: Starts fetching recommendations slightly before (`200px` above) the shopper scrolls down to the section, then calls `observer.disconnect()` so it only runs once.
- `if (!products?.length) { sectionEl.hidden = true; return; }`: Hides the entire heading cleanly if Shopify has no recommendations for a brand-new product.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `snippets/velora-predictive-search.liquid` and replace the `input` listener with `handlePredictiveInput(input.value, results)` using `AbortController` from Section 2A. Save.
2. Create `sections/velora-recommendations.liquid` with `IntersectionObserver` calling `loadRecommendations({{ product.id }}, 4)` when the section enters the viewport, rendering 4 product cards (and add `{% schema %}{ "name": "VELORA Recommendations", "presets": [{ "name": "VELORA Recommendations" }] }{% endschema %}`).
3. In **Customize → Products → Default product**, add **VELORA Recommendations** below **VELORA Main Product** and click **Save**.
4. Preview a PDP in `shopify theme dev` and scroll down to see recommendations load dynamically.

**Expected Output / How to Verify It Worked:**
- On Slow 3G, typing `"lin"`, pausing briefly, then typing `"dress"` shows the first `suggest.json` request as `(canceled)` in the Network tab.
- Scrolling to the bottom of a PDP triggers `recommendations/products.json` and renders 4 related product cards.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network (Slow 3G, typing `"lin"` then `"dress"`):**
```text
GET /search/suggest.json?q=lin...     (canceled)   fetch
GET /search/suggest.json?q=dress...   200 OK       fetch   application/json
```
**Scrolling down on PDP (Network tab):**
```text
GET /recommendations/products.json?product_id=8123456789&limit=4   200 OK
```

#### 4. 40-Minute Solo Practice Challenge
Test `AbortController` in Chrome DevTools → **Network → Slow 3G**: type `"lin"`, pause 300ms, then immediately type `"dress"`. Confirm the `(canceled)` status in Network and verify `"dress"` results remain on screen.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Ensure your `snippets/velora-predictive-search.liquid` `<script>` has this complete `AbortController` implementation:

```javascript
    let searchTimer;
    let searchAbortController = null;

    const renderPredictiveResults = (resObj, el, q) => {
      const products = resObj.products || [];
      el.innerHTML = products.length
        ? products.map((p) => `
            <a href="${p.url}" class="velora-search-hit">
              <img src="${p.image || ''}" alt="" width="48" height="64">
              <div><strong>${p.title}</strong><span>${p.price}</span></div>
            </a>`).join('')
        : `<p>No matching products for "${q}".</p>`;
    };

    input.addEventListener('input', () => {
      clearTimeout(searchTimer);
      const q = input.value.trim();
      if (q.length < 2) {
        searchAbortController?.abort();
        results.innerHTML = '';
        return;
      }

      searchTimer = setTimeout(async () => {
        searchAbortController?.abort();
        searchAbortController = new AbortController();

        try {
          const root = window.Shopify?.routes?.root || '/';
          const url = `${root}search/suggest.json?q=${encodeURIComponent(q)}&resources[type]=product,collection&resources[limit]=4`;
          const res = await fetch(url, { signal: searchAbortController.signal });
          const data = await res.json();
          renderPredictiveResults(data.resources.results, results, q);
        } catch (err) {
          if (err.name !== 'AbortError') console.error('Search error:', err);
        }
      }, 250);
    });
```

2. Open **DevTools → Network**, change throttling from **No throttling** to **Slow 3G**, filter by `suggest`, click 🔍 in the header, type `"lin"`, wait ~300ms so the first request starts, then clear and type `"dress"`.
3. Confirm in the Network table that the `q=lin` row displays status `(canceled)` in red, while `q=dress` returns `200` and renders only dress results.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Logging `AbortError` as a bug in `catch (err)`.  
  **Fix:** Always ignore `if (err.name === 'AbortError') return;` because aborting an old request is intentional.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-predictive-search.liquid` and `sections/velora-recommendations.liquid`.
2. **Slow 3G Abort Test:** Set **DevTools → Network → Slow 3G**, type `"lin"` → wait `300ms` → type `"dress"`, and confirm `q=lin` shows `(canceled)` in Network while Console logs `0` errors.
3. **Lazy Recommendations Test:** Open a PDP with **Network** filtered by `recommendations`, confirm no request fires at the top of the page, then scroll down and confirm `recommendations/products.json` fires with HTTP `200` when the section enters view.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** On mobile connections, un-aborted search requests cause stale results to flash over what the user actually typed, and eager recommendation fetches hurt Core Web Vitals; `AbortController` + `IntersectionObserver` solve both cleanly.
- **3-Question Quick Quiz:**
  1. What bug does `AbortController` prevent that `250ms` debouncing alone cannot?
  2. Why should your `catch (err)` block ignore `err.name === 'AbortError'`?
  3. Why do we trigger `/recommendations/products.json` with `IntersectionObserver` instead of on `DOMContentLoaded`?

<details>
<summary>Check Quiz Answers</summary>

1. Race conditions where an older, slower in-flight `fetch` finishes *after* a newer search and overwrites the newer results.
2. Aborting an older request intentionally throws `AbortError`, so logging it as a failure would pollute Console with false errors.
3. To avoid wasting bandwidth and slowing down initial page load if the shopper never scrolls down to the recommendations section.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Predictive search debounces at `250ms` and shows live results; PDP recommendations load lazily via `IntersectionObserver`. | Type in search bar and scroll down a PDP while watching **Network** for `recommendations/products.json` (`200`). |
| Mobile (`375px`) | Predictive search dropdown fits `375px` width cleanly; recommendations grid renders without horizontal overflow. | Test predictive search and scrolled PDP recommendations at `375×812` in DevTools. |
| Edge / Error Case | Rapid typing under **Slow 3G** cancels stale requests (`(canceled)`) via `AbortController` with `0` uncaught `AbortError`s in Console. | Set **Slow 3G**, type `"lin"` → wait `300ms` → `"dress"`, and verify `q=lin` is `(canceled)` with `0` Console errors. |

```bash
git status
git add .
git commit -m "Day 67: Add debounced predictive search with AbortController and lazy recommendations"
```

#### 6. End-of-Day Checklist
- [ ] Predictive search uses `250ms` debounce and `AbortController`.
- [ ] PDP recommendations load lazily via `/recommendations/products.json`.

---

### Day 68 — Product API (`/products/{handle}.js`), Custom Events & Event Delegation

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand Shopify's `/products/{handle}.js` endpoint and **Event Delegation** (`document.addEventListener('click', ...)` for dynamically appended DOM nodes).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Product Ajax API* (`/products/{handle}.js`) documentation.
- **01:00–02:40 (100m) — Build:** Wire `[data-quick-view-handle]` in `snippets/velora-product-card.liquid` to a delegated click listener and `velora:quickview:loaded` event in `assets/velora-ajax.js`.
- **02:40–03:20 (40m) — Solo Practice:** Dynamically populate a `<select>` of `product.variants` inside `#VeloraQuickView` (disabling sold-out variants and updating `[data-qv-variant-id]`).
- **03:20–03:45 (25m) — Debug & Test:** Click **Load More** on a Collection page, then click **Quick View** on one of the newly appended cards to verify event delegation works.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 68 work.

**Files & Tools Needed Today:**
- **Theme files:** `assets/velora-ajax.js` (edit), `snippets/velora-quick-view.liquid` (edit), `snippets/velora-product-card.liquid` (verify `data-quick-view-handle`)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Network** + **Console**)
- **Docs URL:** https://shopify.dev/docs/api/ajax/reference/product

#### 1. Plain-English Explanation & Key Terms Glossary
- **Product API (`/products/{handle}.js`):** Returns a product's complete JSON (title, variants, options, images, price) from any page—perfect for powering a **Quick View** modal!
- **Event Delegation:** Instead of attaching 24 separate `click` listeners to 24 product cards (which breaks when Load More appends 12 new cards!), attach **one** `click` listener to `document` and check `e.target.closest('[data-quick-view-handle]')`. It works for existing *and* future dynamically added cards!

**Key Terms Glossary:**
- **`/products/{handle}.js`:** Locale-aware JSON endpoint returning full product and variant data for any product handle.
- **Event Delegation:** Listening at a parent/document level and matching `e.target.closest(selector)` so dynamically injected HTML works automatically.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Quick View on ANY card (even Load More card #15)]
                        │ (click bubbles up to document)
                        ▼
[document listener checks e.target.closest('[data-quick-view-handle]')]
                        │
                        ▼
[fetch('/products/{handle}.js')] --> [dispatch velora:quickview:loaded] --> [modal.showModal()]
```
Instead of handing a walkie-talkie to every single kid in class (and forgetting the new kids who arrive late via "Load More"), **Event Delegation** puts one loudspeaker at the front of the room (`document`) that hears every click—even from cards added 5 minutes later!

#### 2. Real Example / Code / Exact Clicks
```javascript
// Event delegation for Quick View across all current + Load More cards
document.addEventListener('click', async (e) => {
  const trigger = e.target.closest('[data-quick-view-handle]');
  if (!trigger) return;

  const handle = trigger.dataset.quickViewHandle;
  const root = window.Shopify?.routes?.root || '/';
  const res = await fetch(`${root}products/${handle}.js`);
  if (!res.ok) return;
  const product = await res.json();

  document.dispatchEvent(new CustomEvent('velora:quickview:loaded', { detail: product }));
});

// Separate listener renders the modal when data arrives
document.addEventListener('velora:quickview:loaded', ({ detail: product }) => {
  const modal = document.getElementById('VeloraQuickView');
  if (!modal) return;
  modal.querySelector('[data-qv-title]').textContent = product.title;
  modal.querySelector('[data-qv-price]').textContent = `$${(product.price / 100).toFixed(2)}`;
  modal.querySelector('[data-qv-img]').src = product.featured_image || '';
  modal.querySelector('[data-qv-variant-id]').value = product.variants[0]?.id || '';
  modal.showModal();
});
```

**Line-by-Line Plain-English Walkthrough:**
- `document.addEventListener('click', ...)`: Attaches a single click listener at the document root so even cards appended later by Load More work automatically.
- `e.target.closest('[data-quick-view-handle]')`: Walks up from the clicked element (e.g., text inside a button) to find the Quick View button, or returns `null` if something else was clicked.
- `fetch(\`${root}products/${handle}.js\`)`: Fetches the full product JSON (title, price, images, variants) using the active Market root path.
- `document.dispatchEvent(new CustomEvent('velora:quickview:loaded', { detail: product }))`: Separates data fetching from UI rendering so other listeners can also react to Quick View opens.
- `modal.showModal()`: Opens `#VeloraQuickView` after all DOM fields (`title`, `price`, `img`, `variant-id`) are populated.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `snippets/velora-product-card.liquid` and verify the Quick View button has `data-quick-view-handle="{{ card_product.handle }}"`.
2. Add the delegated click listener and `velora:quickview:loaded` listener from Section 2 to `assets/velora-ajax.js` and save.
3. Open a Collection page in `shopify theme dev`, click **Load More Products**, and then click **Quick View** on one of the newly appended cards.

**Expected Output / How to Verify It Worked:**
- Clicking Quick View on a newly appended Load More card fetches `/products/<handle>.js` (HTTP `200`) and opens `#VeloraQuickView` populated with live title, image, price, and variant ID.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network (`GET /products/linen-camp-shirt.js`):**
```json
{
  "id": 8123456789,
  "title": "Linen Camp Shirt",
  "handle": "linen-camp-shirt",
  "price": 6800,
  "variants": [
    { "id": 44123456789012, "title": "Sand / M", "available": true, "price": 6800 }
  ]
}
```
**Browser:** `<dialog id="VeloraQuickView" open>` renders with product image, price, and variant ID.

#### 4. 40-Minute Solo Practice Challenge
Inside `#VeloraQuickView`, dynamically render a `<select>` of `product.variants` (showing `variant.title` and disabling sold-out variants with `disabled`) so shoppers can pick any size/color before clicking Add to Cart.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `snippets/velora-quick-view.liquid`, add a `<select>` inside `<form data-velora-product-form>` right above `<button type="submit" ... data-add-to-cart>`:

```liquid
      <label for="VeloraQvSelect" class="visually-hidden">Select variant</label>
      <select id="VeloraQvSelect" class="velora-qv__select" data-qv-select></select>
```

2. Update the `velora:quickview:loaded` listener in `assets/velora-ajax.js` to populate `[data-qv-select]` and sync `[data-qv-variant-id]` + `[data-qv-price]` on change:

```javascript
document.addEventListener('velora:quickview:loaded', ({ detail: product }) => {
  const modal = document.getElementById('VeloraQuickView');
  if (!modal) return;

  const formatMoney = (cents) =>
    new Intl.NumberFormat(document.documentElement.lang || 'en', {
      style: 'currency',
      currency: window.Shopify?.currency?.active || 'USD',
    }).format(cents / 100);

  modal.querySelector('[data-qv-title]').textContent = product.title;
  modal.querySelector('[data-qv-img]').src = product.featured_image || '';

  const select = modal.querySelector('[data-qv-select]');
  const hiddenId = modal.querySelector('[data-qv-variant-id]');
  const priceEl = modal.querySelector('[data-qv-price]');
  const submitBtn = modal.querySelector('[data-add-to-cart]');

  if (select) {
    select.innerHTML = product.variants
      .map(
        (v) =>
          `<option value="${v.id}" data-price="${v.price}" ${v.available ? '' : 'disabled'}>
            ${v.title}${v.available ? '' : ' — Sold Out'}
          </option>`
      )
      .join('');

    const firstAvailable = product.variants.find((v) => v.available) || product.variants[0];
    if (firstAvailable) {
      select.value = String(firstAvailable.id);
      hiddenId.value = firstAvailable.id;
      priceEl.textContent = formatMoney(firstAvailable.price);
      if (submitBtn) submitBtn.disabled = !firstAvailable.available;
    }

    select.onchange = () => {
      const chosen = product.variants.find((v) => String(v.id) === select.value);
      if (!chosen) return;
      hiddenId.value = chosen.id;
      priceEl.textContent = formatMoney(chosen.price);
      if (submitBtn) submitBtn.disabled = !chosen.available;
    };
  }

  modal.showModal();
});
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Attaching `querySelectorAll('.quick-view-btn').forEach(...)` on page load, then wondering why Load More buttons don't open Quick View.  
  **Fix:** Always use **event delegation** (`document.addEventListener('click', ...)` + `e.target.closest(...)`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `assets/velora-ajax.js` and `snippets/velora-quick-view.liquid`.
2. **Delegation After Load More Test:** On a collection page, click **Load More Products**, then click **Quick View** on one of the newly appended cards. Confirm `/products/<handle>.js` returns HTTP `200` and `#VeloraQuickView` opens.
3. **Variant Select & Add Test:** Switch variants in `[data-qv-select]`, confirm sold-out options are `disabled`, click **Add to Cart**, and confirm the chosen variant adds via AJAX.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Collection pages with "Load More" pagination constantly break naive click listeners on Quick View buttons; using event delegation and `/products/{handle}.js` guarantees newly loaded cards stay interactive without bloating initial HTML.
- **3-Question Quick Quiz:**
  1. Why do `querySelectorAll('.quick-view-btn').forEach(...)` listeners fail on product cards appended by "Load More"?
  2. How does `document.addEventListener('click', ...)` with `e.target.closest('[data-quick-view-handle]')` solve this?
  3. Why dispatch `velora:quickview:loaded` as a `CustomEvent` instead of hardcoding all modal DOM logic inside the `fetch` handler?

<details>
<summary>Check Quiz Answers</summary>

1. `querySelectorAll` only binds listeners to elements that existed on initial page load, missing cards injected later.
2. Events bubble up to `document`, so checking `e.target.closest(...)` handles both initial cards and future dynamically appended cards with one listener.
3. It decouples data fetching from UI rendering so other components can listen and react cleanly.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Clicking Quick View fetches `/products/<handle>.js` (`200 OK`), populates `#VeloraQuickView`, and adds the chosen variant via AJAX. | Open Quick View, switch variants in `[data-qv-select]`, and click **Add to Cart**. |
| Mobile (`375px`) | Delegated Quick View triggers work on mobile cards and the modal variant selector remains easily tappable. | Test Quick View at `375×812` and verify variant dropdown and Add to Cart button fit cleanly. |
| Edge / Error Case | Event delegation still opens Quick View on newly appended **Load More** cards, and sold-out variant `<option>`s are `disabled`. | Click **Load More Products**, open Quick View on an appended card, and verify sold-out options are `disabled`. |

```bash
git status
git add .
git commit -m "Day 68: Wire Product API Quick View and delegated Load More events"
```

#### 6. End-of-Day Checklist
- [ ] Quick View loads live product JSON from `/products/{handle}.js`.
- [ ] Event delegation works on dynamically appended Load More product cards.

---

### Day 69 — Loading States, Disabled Buttons & `422` Inventory Error Handling

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand `HTTP 422 Unprocessable Entity` from Shopify's Cart API (`err.description`), `aria-busy="true"`, and `try / catch / finally` cleanup.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Cart API Error Responses (`422`)*.
- **01:00–02:40 (100m) — Build:** Add `<div class="velora-form-error" role="alert" hidden data-cart-error></div>` to PDP and Quick View forms, and wrap `addWithSections` in `safeAddToCart()`.
- **02:40–03:20 (40m) — Solo Practice:** Add a CSS loading spinner (`@keyframes velora-spin`) inside `[aria-busy="true"]` buttons while `fetch` is in flight.
- **03:20–03:45 (25m) — Debug & Test:** Set a variant's inventory to `1` in Shopify Admin, try adding `2` (or clicking Add twice), and verify the `422` error renders inline and the button re-enables cleanly.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 69 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-main-product.liquid` (edit), `snippets/velora-quick-view.liquid` (edit), `assets/velora-ajax.js` (edit), `assets/velora-tokens.css` (edit)
- **Shopify Admin:** **Products** (set 1 variant inventory to `1` with **Continue selling when out of stock** unchecked)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Network → Slow 3G** + **Elements**)
- **Docs URL:** https://shopify.dev/docs/api/ajax/reference/cart#error-responses

#### 1. Plain-English Explanation & Key Terms Glossary
What happens if a shopper clicks **Add to Cart** twice in a row on slow Wi-Fi, or tries to add 10 shirts when only 3 are in stock?
- Without **loading states**, they click 3 times and add 3 shirts by mistake.
- Without **`422` error handling**, Shopify rejects the request (`HTTP 422 Unprocessable Entity`), and the shopper sees nothing—thinking the button is broken!
- Always disable the button (`aria-busy="true"`), show `"Adding..."`, and catch `422` errors to display `err.description` (e.g., *"You can't add more Linen Shirt - M to the cart."*) in an inline `role="alert"` banner.

**Key Terms Glossary:**
- **`HTTP 422` (Shopify Cart Error):** Returned when inventory is insufficient or a variant is unavailable, with JSON `{ status: 422, message: "...", description: "..." }`.
- **`aria-busy="true"`:** Accessibility state indicating an element is currently updating asynchronously.
- **`try / catch / finally`:** JavaScript error-handling block where `finally` *always* runs—guaranteeing the button is re-enabled even when an error occurs.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Add to Cart] --> [button.disabled = true, aria-busy="true", "Adding..."]
                                    │
        ┌───────────────────────────┴───────────────────────────┐
        ▼ (200 OK)                                              ▼ (422 Inventory Error)
[Update Cart Drawer & Badge]                            [Show err.description in role="alert"]
        │                                                       │
        └───────────────────────────┬───────────────────────────┘
                                    ▼
             [finally: Re-enable button & restore "Add to Cart"]
```
Think of `try / catch / finally` like an elevator door: `try` tries to go up, `catch` rings the alarm if the elevator is full (`422`), and `finally` **always** unlocks the door at the end so nobody gets trapped inside a frozen `"Adding..."` button!

#### 2. Real Example / Code / Exact Clicks
```javascript
async function safeAddToCart(button, formEl, errorBanner) {
  if (button.disabled) return;
  const originalText = button.textContent;
  button.disabled = true;
  button.setAttribute('aria-busy', 'true');
  button.textContent = 'Adding...';
  if (errorBanner) errorBanner.hidden = true;

  try {
    await addWithSections(formEl);
  } catch (err) {
    const message = err?.description || err?.message || 'Could not add item to cart. Please try again.';
    if (errorBanner) {
      errorBanner.textContent = message;
      errorBanner.hidden = false;
    }
  } finally {
    button.disabled = false;
    button.removeAttribute('aria-busy');
    button.textContent = originalText;
  }
}
```

**Line-by-Line Plain-English Walkthrough:**
- `if (button.disabled) return;`: Guard clause that ignores accidental double-clicks while a request is already in flight.
- `const originalText = button.textContent`: Saves the button's label (`"Add to Cart"` or `"+ Quick Add"`) so `finally` can restore it exactly.
- `button.setAttribute('aria-busy', 'true')`: Marks the button as busy for screen readers and activates the CSS loading spinner.
- `if (errorBanner) errorBanner.hidden = true`: Clears any old error banner before starting a new attempt.
- `catch (err)`: Catches Shopify's `422` JSON error (`err.description`) and displays it inside the `role="alert"` banner.
- `finally { ... }`: Always runs whether `addWithSections` succeeded or failed, guaranteeing the button never gets stuck disabled on `"Adding..."`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `sections/velora-main-product.liquid` and `snippets/velora-quick-view.liquid` and add `<div class="velora-form-error" role="alert" hidden data-cart-error></div>` right above `<button type="submit" ... data-add-to-cart>` inside each `<form data-velora-product-form>`.
2. Add `safeAddToCart(button, formEl, errorBanner)` from Section 2 to `assets/velora-ajax.js` and call it inside your delegated `[data-velora-product-form]` submit listener:
   ```javascript
   const button = form.querySelector('[data-add-to-cart]');
   const errorBanner = form.querySelector('[data-cart-error]');
   if (button) await safeAddToCart(button, form, errorBanner);
   ```
3. In **Shopify Admin → Products**, set one variant's **Available** inventory to `1` (with **Continue selling when out of stock** unchecked), click **Save**, then click **Add to Cart** twice on that variant in `shopify theme dev`.

**Expected Output / How to Verify It Worked:**
- While the request is in flight, the button is disabled, displays `"Adding..."`, and has `aria-busy="true"`.
- When Shopify returns `422`, the inline `role="alert"` banner displays Shopify's exact `err.description` and the button restores to `"Add to Cart"`.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network (`POST /cart/add.js` → `422 Unprocessable Entity`):**
```json
{
  "status": 422,
  "message": "Cart Error",
  "description": "You can't add more Linen Camp Shirt - M to the cart."
}
```
**Browser Screen (`[data-cart-error]` banner above button):**
```text
[!] You can't add more Linen Camp Shirt - M to the cart.
[ Add to Cart ]   <-- button re-enabled, aria-busy removed
```

#### 4. 40-Minute Solo Practice Challenge
Add a CSS spinner (`@keyframes velora-spin`) using `::after` on `button[aria-busy="true"]` so shoppers get a crisp visual loading indicator while `fetch` is in flight.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add these CSS rules to `assets/velora-tokens.css`:

```css
.velora-form-error {
  margin-bottom: 0.75rem;
  padding: 0.65rem 0.85rem;
  border-radius: 4px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #991b1b;
  font-size: 0.9rem;
}

button[aria-busy="true"] {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

button[aria-busy="true"]::after {
  content: "";
  width: 0.9rem;
  height: 0.9rem;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 999px;
  animation: velora-spin 0.65s linear infinite;
}

@keyframes velora-spin {
  to {
    transform: rotate(360deg);
  }
}
```

Test on **DevTools → Network → Slow 3G** and click **Add to Cart**—you will see the spinner rotate smoothly next to `"Adding..."` until the request completes.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Re-enabling the button only inside `try`, leaving it permanently stuck on `"Adding..."` if an error occurs.  
  **Fix:** Always put button cleanup inside the `finally { ... }` block!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors across `assets/velora-ajax.js`, `assets/velora-tokens.css`, `sections/velora-main-product.liquid`, and `snippets/velora-quick-view.liquid`.
2. **Loading Spinner Check:** Set **DevTools → Network → Slow 3G**, click **Add to Cart**, and confirm the button disables, shows `"Adding..."` + spinning circle, and ignores a second rapid click.
3. **`422` Error Banner Test:** On your `1`-inventory variant, click **Add to Cart** a second time. Confirm Network shows `422` on `/cart/add.js`, `[data-cart-error]` reveals Shopify's `description`, and the button re-enables cleanly in `finally`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Without `aria-busy` loading states and `422` inventory error banners, shoppers double-click on slow Wi-Fi or see a silent failure when stock runs out—leading directly to abandoned carts and support emails.
- **3-Question Quick Quiz:**
  1. What does Shopify's Cart API return when a shopper tries to add more units than are available in inventory?
  2. Why should `button.disabled = false` and `button.removeAttribute('aria-busy')` always live inside `finally { ... }`?
  3. How does `button[aria-busy="true"]::after` help both sighted and screen-reader users?

<details>
<summary>Check Quiz Answers</summary>

1. An `HTTP 422` response with JSON containing `{ status: 422, message, description }`.
2. `finally` runs whether the request succeeds or throws an error, guaranteeing the button never gets stuck permanently disabled on `"Adding..."`.
3. `aria-busy="true"` communicates the async state to assistive tech while `::after` renders the visual CSS loading spinner.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Clicking Add to Cart disables the button (`aria-busy="true"`), shows `"Adding..."` + spinner, and restores cleanly in `finally`. | Set **Slow 3G**, click Add to Cart on PDP and Quick View, and inspect button state. |
| Mobile (`375px`) | `[data-cart-error]` (`role="alert"`) wraps cleanly on `375px` mobile without pushing buttons off-screen. | Trigger a `422` error at `375×812` and verify the alert banner and button layout. |
| Edge / Error Case | Exceeding stock returns `422` on `/cart/add.js`, reveals Shopify's `description` in `[data-cart-error]`, and re-enables the button. | Add a `1`-inventory variant twice and confirm `422` banner renders and button unlocks in `finally`. |

```bash
git status
git add .
git commit -m "Day 69: Add loading states, aria-busy guards, and 422 error handling"
```

#### 6. End-of-Day Checklist
- [ ] All AJAX cart buttons disable during requests (`aria-busy="true"`) and restore in `finally`.
- [ ] `422` inventory limit errors display clearly in a `role="alert"` banner.

---

### Day 70 — Week 10 Review: Rapid Clicking, Slow 3G & Multi-Currency QA

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Review Slow 3G network throttling, race condition verification, and multi-market URL routing (`/en-ca/...`).
- **00:40–01:00 (20m) — Official Docs:** Review Chrome DevTools *Network Throttling* and Shopify *AJAX API Performance* tips.
- **01:00–02:40 (100m) — Build:** Execute all 4 stress tests (Slow 3G, Rapid Click, Predictive Search Abort, Multi-Currency URLs) and fix any race conditions or hardcoded `/` paths.
- **02:40–03:20 (40m) — Solo Practice:** Benchmark `addWithSections` (1 bundled request) vs. separate `add.js` + `getCart()` requests on Slow 3G using `console.time`.
- **03:20–03:45 (25m) — Debug & Test:** Run final `shopify theme check` and verify 0 errors.
- **03:45–04:00 (15m) — Document & Git Commit:** Commit and push Phase 05 (`Week 10`) to GitHub.

**Files & Tools Needed Today:**
- **Theme files:** `assets/velora-ajax.js`, `sections/*.liquid`, `snippets/*.liquid` (audit all `fetch(` calls for `window.Shopify?.routes?.root`)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, `git`, Chrome DevTools (**Network → Slow 3G**, **Console**)
- **Docs URL:** https://shopify.dev/docs/api/ajax

#### 1. Plain-English Explanation & Key Terms Glossary
Real shoppers don't have gigabit fiber internet—they shop on trains and coffee shop Wi-Fi. Today you stress-test every VELORA AJAX feature under **Slow 3G** throttling, rapid-fire clicks, and multi-currency URLs (`/en-ca`).

**Key Terms Glossary:**
- **Network Throttling (Slow 3G):** DevTools simulation (~400kbps, high latency) that exposes race conditions, missing loading states, and unbundled API calls.
- **Bundled vs. Sequential Requests:** Bundling `sections` into `/cart/add.js` eliminates an entire extra round-trip (~400–800ms saved on Slow 3G).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Enable Slow 3G] --> [Double-click Quick Add]  --> [Only 1 POST /cart/add.js fires]
                 --> [Type "lin" then "dress"] --> ["lin" is (canceled), "dress" wins]
                 --> [Switch Market to /en-ca] --> [All fetch() hit /en-ca/... (200 OK)]
```
Testing only on fast home Wi-Fi is like testing a raincoat inside your living room—everything looks dry until you step outside! **Slow 3G throttling** turns on the rain in DevTools so you can prove your buttons, `AbortController`, and `/en-ca` URLs hold up in the real world.

#### 2. Real Example / Code / Exact Clicks
**Slow 3G Stress Test in Chrome DevTools:**
1. Open **DevTools → Network → Throttling → Slow 3G**.
2. **Rapid Click Test:** Double-click Quick Add on a product card. Confirm only **1** request fires while disabled, and the header cart count increases by **1** (not 2).
3. **Predictive Search Race Test:** Type `"lin"`, wait 300ms, type `"dress"`. Confirm `"lin"` is `(canceled)` and `"dress"` results stay on screen.
4. **Multi-Currency URL Test:** Switch currency in the footer to a second Market (so URL has `/en-ca` or similar) and test Add-to-Cart, Predictive Search, and Quick View. Verify zero `404` errors in the Network tab.

**Line-by-Line Plain-English Walkthrough:**
- **Test 1 (Slow 3G):** Simulates real-world mobile latency so race conditions and missing loading states become obvious.
- **Test 2 (Rapid Click):** Verifies `button.disabled = true` prevents duplicate `/cart/add.js` requests.
- **Test 3 (Predictive Search Race):** Verifies `AbortController` cancels stale queries before they can overwrite newer results.
- **Test 4 (Multi-Currency URL):** Verifies every `fetch()` uses `window.Shopify?.routes?.root || '/'` so `/en-ca/...` or `/fr/...` requests never `404`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Execute all 4 stress tests from Section 2 in Chrome DevTools under **Slow 3G** and fix any race conditions or hardcoded `/` URLs (ensuring every `fetch` uses `window.Shopify?.routes?.root || '/'`).
2. Run `shopify theme check` in your terminal and verify `0 errors`.
3. Commit and push Week 10:
   ```powershell
   git add assets/ sections/ snippets/ docs/
   git commit -m "feat(phase-05): implement locale-aware AJAX Cart, Section Rendering, and Search APIs"
   git push origin main
   ```

**Expected Output / How to Verify It Worked:**
- Rapid double-clicking fires **1** `/cart/add.js` request, never 2.
- All AJAX calls under `/en-ca` (or second Market) hit `/${market}/...` with HTTP `200` and zero `404`s.
- `shopify theme check` passes with **0 errors**.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network (under `/en-ca` Market + Slow 3G):**
```text
POST /en-ca/cart/add.js                       200 OK   (1 request on double-click)
GET  /en-ca/search/suggest.json?q=lin...      (canceled)
GET  /en-ca/search/suggest.json?q=dress...    200 OK
GET  /en-ca/products/linen-camp-shirt.js      200 OK
```
**Terminal (`shopify theme check`):**
```text
Checking theme files...
✓ 0 errors, 0 warnings
```

#### 4. 40-Minute Solo Practice Challenge
Open Chrome DevTools → **Console** and run `console.time('bundled')` around `addWithSections` vs. separate `add.js` + `getCart()` calls on Slow 3G to measure how many milliseconds bundling `sections` saves.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In Chrome DevTools → **Network**, set throttling to **Slow 3G**.
2. Open a product page in `shopify theme dev`, switch to **Console**, and run this benchmark:

```javascript
(async () => {
  const form = document.querySelector('[data-velora-product-form]');
  const vid = Number(form?.querySelector('input[name="id"]')?.value);
  if (!vid) return;

  console.time('bundled');
  const fd = new FormData(form);
  fd.append('sections', 'velora-header');
  fd.append('sections_url', window.location.pathname);
  await VeloraCart.addItem(fd);
  console.timeEnd('bundled');

  console.time('sequential');
  await VeloraCart.addItem({ items: [{ id: vid, quantity: 1 }] });
  await VeloraCart.getCart();
  await fetch(`${window.Shopify?.routes?.root || '/'}?section_id=velora-header`);
  console.timeEnd('sequential');
})();
```

3. Compare the `bundled` vs. `sequential` millisecond timings printed in Console—on Slow 3G, `bundled` is typically 2×–3× faster because it uses 1 HTTP round-trip instead of 3.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Testing only on fast localhost Wi-Fi where race conditions are invisible.  
  **Fix:** Always run a final Slow 3G pass on every AJAX feature before shipping.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Hardcoded Route Audit:** In VS Code (`Ctrl+Shift+F`), search `assets/`, `sections/`, and `snippets/` for `fetch(` and confirm every URL uses `window.Shopify?.routes?.root || '/'` (or `paginate.next.url`).
2. **Slow 3G + Rapid Click Check:** Under **DevTools → Network → Slow 3G**, double-click Add to Cart and confirm only **1** `cart/add.js` request fires.
3. **Market Prefix Check:** Switch country in the footer to a second Market (`/en-ca`), test Add-to-Cart, Predictive Search, and Quick View, and confirm `0` `404` responses in Network.
4. **CLI & Git Push Check:** Run `shopify theme check` (`0` errors) and push Week 10 to `main`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Real customers shop on throttled mobile networks and international Market URLs (`/en-ca`, `/fr`); running Slow 3G, rapid-click, and multi-currency QA before handoff is what separates senior Shopify engineers from junior freelancers.
- **3-Question Quick Quiz:**
  1. Why do race conditions and missing loading states often go unnoticed when testing only on localhost Wi-Fi?
  2. What happens to AJAX Cart and Predictive Search calls on an `/en-ca` Market URL if a `fetch()` call hardcodes `'/cart/add.js'` instead of `${window.Shopify?.routes?.root || '/'}cart/add.js`?
  3. Why is bundling `sections` into `/cart/add.js` measurably faster on Slow 3G than sequential `add.js` + `getCart()` + `?section_id=` calls?

<details>
<summary>Check Quiz Answers</summary>

1. Fast local connections complete requests in milliseconds, hiding double-click windows and out-of-order responses that appear on high-latency mobile networks.
2. It drops the `/en-ca` Market prefix, causing wrong-currency responses or `404` errors on localized endpoints.
3. It eliminates extra high-latency HTTP round-trips by returning both the cart update and fresh section HTML in a single response.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Every `fetch(` uses `window.Shopify?.routes?.root || '/'`; Add-to-Cart, Predictive Search, and Quick View pass under `/en-ca` Market prefix. | Switch country to `/en-ca` in footer, test all 3 flows, and confirm `0` `404`s in Network. |
| Mobile (`375px`) | Rapid double-tapping Add to Cart under **Slow 3G** on mobile fires only **1** `cart/add.js` request with zero UI glitches. | Set `375×812` + **Slow 3G**, double-tap Add to Cart, and verify only 1 request in Network. |
| Edge / Error Case | Zero hardcoded root-relative `/cart/` or `/search/` `fetch()` calls remain; `shopify theme check` passes with `0` errors. | Search `fetch(` across `assets/`, `sections/`, `snippets/`, run `shopify theme check`, and push to `main`. |

```bash
git status
git add .
git commit -m "Day 70: Complete Week 10 AJAX, Slow 3G, and multi-currency QA"
```

#### 6. End-of-Day Checklist
- [ ] Passed Rapid Click, Slow 3G, Predictive Search Abort, and Multi-Currency URL tests.
- [ ] `shopify theme check` passes with 0 errors and Phase 05 is committed to GitHub.
