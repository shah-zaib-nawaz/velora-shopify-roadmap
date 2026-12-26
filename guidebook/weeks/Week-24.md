# Week 24 — VELORA AI Shopping Assistant (Days 162–168)

**Phase 11:** AI-Powered Shopify Development · **Level:** AI E-Commerce Developer  
**Service Unlocked:** AI-Powered E-Commerce Solutions (\$1,000–\$5,000+)

---

### Day 162 — Conversational Storefront Widget UX (Horizon Theme App Embed)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand Shopify Theme App Extensions (App Embed Blocks), Shopify App Proxy security, and accessible drawer UX (`role="dialog"`, `aria-live="polite"`, `100dvh`).
- **00:40–01:00 (20m) Official Docs:** Read Shopify's Theme App Extension & App Proxy docs (`shopify.app.toml` `[app_proxy]`).
- **01:00–02:40 (100m) Build:** Create `extensions/velora-ai-chat/blocks/ai-assistant.liquid`, `velora-ai.css`, `velora-ai.js`, and configure App Proxy `/apps/velora-ai` → `/api/ai`.
- **02:40–03:20 (40m) Solo Practice:** Add 3 context-aware quick-prompt chips based on `data-product-handle` (PDP vs. Home/Collection).
- **03:20–03:45 (25m) Debug & Test:** Enable the App Embed in Horizon Theme Editor, test `Esc` key + focus return, and verify `/apps/velora-ai/chat` round-trip.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-162): horizon theme app embed and app proxy chat drawer`.

**Files & Tools Needed Today:**
- **Folders / Files:** `extensions/velora-ai-chat/blocks/ai-assistant.liquid`, `extensions/velora-ai-chat/assets/velora-ai.js`, `extensions/velora-ai-chat/assets/velora-ai.css`, `shopify.app.toml`
- **CLI Tools:** `shopify app generate extension`, `shopify app dev`
- **Shopify Admin:** Online Store → Themes → Customize → App embeds

#### 1. Plain-English Explanation & Key Terms Glossary
A great AI Shopping Assistant shouldn't look like a generic pop-up box pasted onto a website. It should feel **native to VELORA's Horizon theme**—clean typography, smooth drawer animation, keyboard accessible (`Esc` to close), and mobile-friendly (`100dvh` so the keyboard never hides the input!).
Using a **Shopify Theme App Embed Block**, merchants can turn the assistant ON or OFF with a single toggle in the Theme Editor without touching Liquid code. And using a **Shopify App Proxy**, storefront JS calls `/apps/velora-ai/chat` on the same domain—avoiding CORS errors and hiding your backend URL.

**Key Terms Glossary:**
- **Theme App Embed (`"target": "body"`):** A Shopify App Extension block injected cleanly into the store's `<body>` and toggled in Theme Editor.
- **Shopify App Proxy:** Routes storefront requests from `https://store.com/apps/velora-ai/...` securely to your backend server with an HMAC signature.
- **`aria-live="polite"`:** An accessibility attribute that tells screen readers to announce new AI messages without interrupting the user.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Horizon Storefront] --> [App Embed Launcher] --> [POST /apps/velora-ai/chat] --> [Shopify App Proxy] --> [Your AI Backend]
```
Think of the **Shopify App Proxy** like a polite receptionist at VELORA's front door. Instead of letting customers wander straight into your private kitchen (`localhost:3000`), the browser talks to `/apps/velora-ai/chat` on the store's own domain, and Shopify's receptionist safely passes the message to your backend.

#### 2. Real Example / Code / Exact Clicks
```liquid
<!-- extensions/velora-ai-chat/blocks/ai-assistant.liquid -->
<div id="velora-ai-root" data-shop="{{ shop.permanent_domain }}" data-product-handle="{{ product.handle | default: '' }}">
  <button
    id="velora-ai-launcher"
    type="button"
    aria-label="Open VELORA AI Shopping Assistant"
    aria-expanded="false"
    style="background: {{ block.settings.accent_color }};"
  >
    Ask VELORA AI
  </button>

  <aside id="velora-ai-drawer" role="dialog" aria-label="VELORA Shopping Assistant" hidden>
    <header class="velora-ai-header">
      <span>VELORA Stylist</span>
      <button id="velora-ai-close" type="button" aria-label="Close assistant">✕</button>
    </header>
    <div id="velora-ai-messages" aria-live="polite"></div>
    <div id="velora-ai-quick-prompts"></div>
    <form id="velora-ai-form">
      <input id="velora-ai-input" type="text" placeholder="Ask about sizing, stock, outfits..." required />
      <button type="submit">Send</button>
    </form>
  </aside>
</div>

{% schema %}
{
  "name": "VELORA AI Assistant",
  "target": "body",
  "stylesheet": "velora-ai.css",
  "javascript": "velora-ai.js",
  "settings": [
    { "type": "color", "id": "accent_color", "label": "Button Accent Color", "default": "#111111" }
  ]
}
{% endschema %}
```
```js
// extensions/velora-ai-chat/assets/velora-ai.js
(() => {
  const root = document.getElementById("velora-ai-root");
  if (!root) return;
  const launcher = document.getElementById("velora-ai-launcher");
  const drawer = document.getElementById("velora-ai-drawer");
  const closeBtn = document.getElementById("velora-ai-close");
  const form = document.getElementById("velora-ai-form");
  const input = document.getElementById("velora-ai-input");
  const messages = document.getElementById("velora-ai-messages");

  const sessionId = sessionStorage.getItem("velora_ai_sid") || crypto.randomUUID();
  sessionStorage.setItem("velora_ai_sid", sessionId);

  const toggleDrawer = (open) => {
    drawer.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else launcher.focus();
  };

  launcher.addEventListener("click", () => toggleDrawer(true));
  closeBtn.addEventListener("click", () => toggleDrawer(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) toggleDrawer(false);
  });

  function appendMessage(role, text) {
    const bubble = document.createElement("div");
    bubble.className = `velora-msg velora-msg--${role}`;
    bubble.textContent = text;
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    appendMessage("user", text);

    const res = await fetch("/apps/velora-ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId,
        message: text,
        currentProductHandle: root.dataset.productHandle || null,
      }),
    });
    const data = await res.json();
    appendMessage("assistant", data.reply || "Sorry, something went wrong.");
  });
})();
```

**Line-by-Line Plain-English Walkthrough:**
- `data-product-handle="{{ product.handle | default: '' }}"` — Liquid passes the current product's handle into the HTML attribute when the shopper is on a product page (or `''` on the homepage).
- `{% schema %} { "target": "body", ... } {% endschema %}` — Tells Shopify to inject this widget once at the bottom of `<body>` as a toggleable App Embed.
- `const sessionId = sessionStorage.getItem("velora_ai_sid") || crypto.randomUUID();` — Gives each browser tab a unique anonymous ID so the backend can track rate limits and support handoffs.
- `toggleDrawer(open)` — Opens or hides the chat drawer, updates `aria-expanded` for screen readers, and moves keyboard focus cleanly between the input and the launcher button.
- `if (e.key === "Escape" && !drawer.hidden) toggleDrawer(false);` — Lets keyboard users close the chat drawer by pressing `Esc`.
- `bubble.textContent = text;` — Uses `textContent` instead of `innerHTML` so AI or user text can never execute malicious HTML/JavaScript.
- `fetch("/apps/velora-ai/chat", ...)` — Calls your backend *through* Shopify's App Proxy on the same store domain, avoiding CORS errors.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Generate the Theme App Extension inside your Shopify app folder (if not already present):
   ```bash
   shopify app generate extension --type theme_app_extension --name velora-ai-chat
   ```
2. Create `extensions/velora-ai-chat/blocks/ai-assistant.liquid` and `extensions/velora-ai-chat/assets/velora-ai.js` from Section 2, plus `extensions/velora-ai-chat/assets/velora-ai.css`:
   ```css
   #velora-ai-launcher {
     position: fixed; right: 20px; bottom: 20px; z-index: 9998;
     color: #fff; border: 0; border-radius: 999px; padding: 12px 18px; cursor: pointer;
   }
   #velora-ai-drawer {
     position: fixed; right: 20px; bottom: 20px; width: 380px; max-width: calc(100vw - 24px);
     height: 540px; max-height: 100dvh; background: #fff; border: 1px solid #e5e7eb;
     border-radius: 12px; display: flex; flex-direction: column; z-index: 9999; box-shadow: 0 12px 32px rgba(0,0,0,.15);
   }
   #velora-ai-drawer[hidden] { display: none; }
   .velora-ai-header { display: flex; justify-content: space-between; padding: 12px 16px; border-bottom: 1px solid #e5e7eb; font-weight: 600; }
   #velora-ai-messages { flex: 1; overflow-y: auto; padding: 12px; display: flex; flex-direction: column; gap: 8px; }
   .velora-msg { padding: 8px 12px; border-radius: 10px; max-width: 85%; font-size: 14px; }
   .velora-msg--user { align-self: flex-end; background: #111; color: #fff; }
   .velora-msg--assistant { align-self: flex-start; background: #f3f4f6; color: #111; }
   #velora-ai-form { display: flex; gap: 8px; padding: 12px; border-top: 1px solid #e5e7eb; }
   #velora-ai-input { flex: 1; padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 8px; }
   ```
3. Configure `[app_proxy]` in `shopify.app.toml`:
   ```toml
   [app_proxy]
   url = "https://<your-tunnel-domain>/api/ai"
   prefix = "apps"
   subpath = "velora-ai"
   ```
4. Run `shopify app dev`, then open **Shopify Admin → Online Store → Themes → Customize → App embeds**, toggle **VELORA AI Assistant** ON, and click **Save**.

**Expected Output / How to Verify It Worked:**
- Clicking **"Ask VELORA AI"** opens the drawer, focuses the input, and pressing `Esc` closes it and returns focus to the launcher.
- Submitting `"Hello"` sends a `POST /apps/velora-ai/chat` request (`200 OK` in Network tab) and renders the AI reply.

#### 3b. Exact Expected Terminal / Browser Output
```json
// Browser DevTools Network -> POST /apps/velora-ai/chat (200 OK)
// Request Payload:
{
  "sessionId": "b8c4e1a2-9f31-4c7e-8a11-2d3f4a5b6c7d",
  "message": "Hello",
  "currentProductHandle": null
}

// Response:
{
  "reply": "Welcome to VELORA! Ask me about sizing, live stock, or outfit ideas."
}
```

#### 4. 40-Minute Solo Practice Challenge
Populate `#velora-ai-quick-prompts` dynamically in `velora-ai.js`: when `root.dataset.productHandle` is non-empty, render `"Is this available in M?"` and `"Which size should I choose?"`; otherwise render `"Show me black shirts under $50"` and `"What is your return policy?"`. Clicking a chip submits it immediately.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this block inside the IIFE in `extensions/velora-ai-chat/assets/velora-ai.js` (right after `const messages = ...`):
```js
  const quickPromptsEl = document.getElementById("velora-ai-quick-prompts");
  const isPdp = Boolean(root.dataset.productHandle);
  const chips = isPdp
    ? [
        "Is this available in M?",
        "Which size should I choose?",
        "Recommend shoes with this outfit",
      ]
    : [
        "Show me black shirts under $50",
        "What is your return policy?",
        "Do you offer free shipping?",
      ];

  chips.forEach((label) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "velora-quick-chip";
    btn.textContent = label;
    btn.addEventListener("click", () => {
      input.value = label;
      form.requestSubmit();
    });
    quickPromptsEl.appendChild(btn);
  });
```
Add basic chip styling to `velora-ai.css`:
```css
#velora-ai-quick-prompts { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px 12px; }
.velora-quick-chip { font-size: 12px; padding: 4px 10px; border-radius: 999px; border: 1px solid #d1d5db; background: #fff; cursor: pointer; }
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Calling `http://localhost:3000/api/ai/chat` directly from storefront JS (fails CORS & exposes backend URL).  
  **Fix:** Always route through Shopify App Proxy (`/apps/velora-ai/chat`).
- **Mistake:** Missing `aria-live="polite"` on `#velora-ai-messages`.  
  **Fix:** Include `aria-live="polite"` so screen readers announce replies.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify the App Embed is active on your storefront:** Open your VELORA preview URL, right-click → **Inspect**, and search Elements for `id="velora-ai-root"`.
2. **Test keyboard accessibility:** Click **Ask VELORA AI**, verify cursor is inside `#velora-ai-input`, then press `Esc` and verify focus returns to `#velora-ai-launcher`.
3. **Inspect the App Proxy round-trip in Chrome DevTools → Network:** Type `"Hello"` and submit. Confirm `POST /apps/velora-ai/chat` returns `200 OK` (if `404`, re-check `[app_proxy]` in `shopify.app.toml` and restart `shopify app dev`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Storefront AI widgets must look native to the brand's Shopify theme, work seamlessly on mobile (`100dvh`), and never expose backend API keys in browser JavaScript. Using a Theme App Embed + Shopify App Proxy is the official, App-Store-ready architecture clients pay for.
- **3-Question Quick Quiz:**
  1. Why do we route storefront chat requests through a Shopify **App Proxy** (`/apps/velora-ai`) instead of calling our Node.js server URL directly from Liquid?
  2. Which HTML/CSS attributes make the chat drawer accessible and mobile-friendly (`role="dialog"`, `aria-live="polite"`, `100dvh`)?
  3. How do `data-product-handle` attributes in the App Embed enable context-aware quick-prompt chips?

<details>
<summary>Check Quiz Answers</summary>

1. App Proxy routes requests through the store's own domain (avoiding CORS issues) and lets Shopify sign the request so your backend can verify it came from the storefront.
2. `role="dialog"` identifies the modal/drawer for screen readers, `aria-live="polite"` announces incoming AI replies, and `100dvh` prevents mobile browser address-bar height glitches.
3. When `data-product-handle` is present on a Product Detail Page (PDP), the widget knows which product the shopper is viewing and can show PDP-specific prompts like sizing or stock checks.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Horizon App Embed & App Proxy | Drawer opens via button, sends message to `/apps/velora-ai/chat`, and streams/renders reply | Open storefront preview, toggle drawer, and inspect Network tab for `200 OK` |
| Security check: Shopify App Proxy HMAC verification | Backend verifies Shopify App Proxy signature on `/apps/velora-ai/chat` requests | Call backend proxy route directly without valid `signature` query param; expect `401` |
| Edge / error case: keyboard `Esc` close & offline backend | Pressing `Esc` closes drawer; backend failure shows friendly retry message in UI | Press `Esc` in open drawer, then test with backend stopped |

```bash
git status
git add .
git commit -m "Day 162: build Horizon Theme AI assistant embed and App Proxy chat route"
```

#### 6. End-of-Day Checklist
- [ ] Theme App Embed `ai-assistant.liquid` enabled in Horizon theme
- [ ] Accessible drawer opens/closes with button and `Esc` key
- [ ] App Proxy `/apps/velora-ai/chat` connected to backend AI service

---

### Day 163 — Live Product Search & Real Inventory Checks via GraphQL

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand why live GraphQL stock checks prevent stale-cache overselling on product pages.
- **00:40–01:00 (20m) Official Docs:** Read Shopify Storefront/Admin `productByHandle` GraphQL query docs.
- **01:00–02:40 (100m) Build:** Wire `check_inventory` in `src/ai/toolHandlers.ts` to live Shopify GraphQL `productByHandle` and pass `currentProductHandle` into the AI context.
- **02:40–03:20 (40m) Solo Practice:** Add a `lowStockWarning` field when `quantityAvailable` is between `1` and `3` (`"Only 2 left in Medium!"`).
- **03:20–03:45 (25m) Debug & Test:** Test both `"Show me black shirts under $50"` and `"Is this product available in medium?"` on a live PDP.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-163): live graphql inventory checks and pdp context`.

**Files & Tools Needed Today:**
- **Folders / Files:** `src/shopify/client.ts`, `src/ai/toolHandlers.ts`, `src/app.ts`
- **CLI Tools:** `curl`, `npx tsx`
- **Shopify Admin:** Products (to verify live `quantityAvailable`)

#### 1. Plain-English Explanation & Key Terms Glossary
Today you connect the chat drawer to **live Shopify data** so when a shopper asks:
- *"Show me black shirts under \$50"* → it runs Hybrid Search + verifies live price & availability.
- *"Is this product available in medium?"* → it reads the current `product.handle` from the chat widget and checks the exact Medium variant's `availableForSale` and `quantityAvailable` in real time.

**Key Terms Glossary:**
- **`productByHandle`:** A Shopify GraphQL query that fetches a product and all its variants by URL handle in a single call.
- **PDP Context (`currentProductHandle`):** Passing the active product page's handle to the AI so *"Is this available in M?"* works without the user typing the product name.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Shopper on /products/obsidian-tee] --> [data-product-handle="obsidian-tee"] --> [checkLiveInventory()] --> [Live Storefront GraphQL]
```
When you walk up to a store associate holding a shirt and ask *"Do you have this in Medium?"*, you don't need to read the full product name—they can see what you're holding! Passing `currentProductHandle` lets the AI see which product page the shopper is looking at and check live Shopify stock right away.

#### 2. Real Example / Code / Exact Clicks
```graphql
query CheckProductAvailability($handle: String!) {
  productByHandle(handle: $handle) {
    id
    title
    handle
    variants(first: 20) {
      edges {
        node {
          id
          title
          availableForSale
          quantityAvailable
          price {
            amount
            currencyCode
          }
        }
      }
    }
  }
}
```
```ts
// Inside src/ai/toolHandlers.ts
export async function checkLiveInventory(productHandle: string, size: string) {
  const data = await shopifyStorefrontGraphql(CHECK_PRODUCT_AVAILABILITY, { handle: productHandle });
  const product = data.productByHandle;
  if (!product) return { found: false };

  const match = product.variants.edges
    .map((e: any) => e.node)
    .find((v: any) => v.title.toLowerCase().includes(size.toLowerCase()));

  if (!match) return { found: true, productTitle: product.title, sizeAvailable: false };

  return {
    found: true,
    productTitle: product.title,
    variantId: match.id.split("/").pop(),
    size: match.title,
    availableForSale: match.availableForSale,
    quantityAvailable: match.quantityAvailable,
    price: `${match.price.amount} ${match.price.currencyCode}`,
  };
}
```

**Line-by-Line Plain-English Walkthrough:**
- `productByHandle(handle: $handle)` — Looks up the exact product from its URL slug (like `obsidian-tee`) in a single Shopify GraphQL call.
- `variants(first: 20) { edges { node { ... } } }` — Pulls up to 20 size/color variants along with live `availableForSale`, `quantityAvailable`, and `price`.
- `if (!product) return { found: false };` — Safely tells the AI the product handle doesn't exist instead of crashing on `null`.
- `.find((v: any) => v.title.toLowerCase().includes(size.toLowerCase()))` — Matches `"M"` or `"Medium"` against variant titles like `"M / Black"` regardless of uppercase/lowercase.
- `variantId: match.id.split("/").pop()` — Strips `"gid://shopify/ProductVariant/"` off the front so we also have the clean numeric ID ready if needed.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `shopifyStorefrontGraphql` to `src/shopify/client.ts` (calling `https://${shop}/api/2026-01/graphql.json` with `X-Shopify-Storefront-Access-Token`):
   ```ts
   // src/shopify/client.ts (Storefront API helper)
   export async function shopifyStorefrontGraphql(query: string, variables: Record<string, unknown> = {}) {
     const shop = process.env.SHOPIFY_SHOP_DOMAIN!;
     const token = process.env.SHOPIFY_STOREFRONT_TOKEN!;
     const res = await fetch(`https://${shop}/api/2026-01/graphql.json`, {
       method: "POST",
       headers: {
         "Content-Type": "application/json",
         "X-Shopify-Storefront-Access-Token": token,
       },
       body: JSON.stringify({ query, variables }),
     });
     if (!res.ok) {
       throw new Error(`Storefront GraphQL HTTP ${res.status}: ${await res.text()}`);
     }
     const json = (await res.json()) as { data?: any; errors?: any[] };
     if (json.errors?.length) {
       throw new Error(`Storefront GraphQL error: ${JSON.stringify(json.errors)}`);
     }
     return json.data;
   }
   ```
2. Add `CHECK_PRODUCT_AVAILABILITY` and `checkLiveInventory` from Section 2 to `src/ai/toolHandlers.ts` (importing `shopifyStorefrontGraphql`), and route `case "check_inventory"` to `checkLiveInventory(String(args.productHandle ?? ""), String(args.size ?? ""))`.
3. Update `POST /api/ai/chat` in `src/app.ts` to prepend PDP context when `currentProductHandle` is provided:
   ```ts
   const prompt = req.body.currentProductHandle
     ? `[Context: Shopper is currently viewing product handle "${req.body.currentProductHandle}"]\n${req.body.message}`
     : String(req.body.message ?? "");
   ```
4. Open any VELORA product page and ask `"Is this product available in medium?"`.

**Expected Output / How to Verify It Worked:**
- The assistant answers with the exact product title, price, and live Medium stock count matching Shopify Admin.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx tsx -e "import { checkLiveInventory } from './src/ai/toolHandlers.js'; checkLiveInventory('obsidian-tee', 'M').then(console.log);"
{
  found: true,
  productTitle: 'Obsidian Tee',
  variantId: '4455667788',
  size: 'M / Black',
  availableForSale: true,
  quantityAvailable: 18,
  price: '42.00 USD'
}
```

#### 4. 40-Minute Solo Practice Challenge
Add `lowStockWarning: match.quantityAvailable > 0 && match.quantityAvailable <= 3 ? "Only " + match.quantityAvailable + " left!" : null` to `checkLiveInventory` and verify the assistant naturally mentions urgency when stock is low.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update the return object in `checkLiveInventory` inside `src/ai/toolHandlers.ts`:
```ts
  const qty = Number(match.quantityAvailable ?? 0);
  const lowStockWarning = qty > 0 && qty <= 3 ? `Only ${qty} left!` : null;

  return {
    found: true,
    productTitle: product.title,
    variantId: match.id.split("/").pop(),
    size: match.title,
    availableForSale: match.availableForSale,
    quantityAvailable: qty,
    lowStockWarning,
    price: `${match.price.amount} ${match.price.currencyCode}`,
  };
```
Test on a product whose Medium variant has `quantityAvailable = 2` in Shopify Admin and verify the assistant includes `"Only 2 left!"` in its reply.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Relying on yesterday's cached stock for *"Is this available in M?"*.  
  **Fix:** Always query live Shopify GraphQL for single-product availability checks.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test `checkLiveInventory` directly from the terminal:**
   ```bash
   npx tsx -e "import { checkLiveInventory } from './src/ai/toolHandlers.js'; checkLiveInventory('obsidian-tee', 'M').then(console.log);"
   ```
   Confirm `quantityAvailable` matches Shopify Admin → Products → Obsidian Tee.
2. **Test PDP context via `curl`:**
   ```bash
   curl -X POST http://localhost:3000/api/ai/chat -H "Content-Type: application/json" -d '{"message":"Is this available in medium?","currentProductHandle":"obsidian-tee"}'
   ```
3. **Browser check:** Open a VELORA product page, open DevTools → Network, send `"Is this available in M?"`, and verify the request payload includes `currentProductHandle`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Telling a customer an item is in stock when it actually sold out 10 minutes ago creates frustration and support tickets. Wiring `check_inventory` to live Shopify GraphQL `productByHandle` turns your AI widget into a trustworthy sales assistant that even surfaces urgency (`"Only 2 left!"`).
- **3-Question Quick Quiz:**
  1. Why should `check_inventory` query Shopify GraphQL `productByHandle` live instead of relying solely on a nightly Postgres cache?
  2. How does passing `currentProductHandle` from the PDP into the AI context improve the shopper experience?
  3. When should `lowStockWarning` trigger in `toolHandlers.ts`?

<details>
<summary>Check Quiz Answers</summary>

1. Inventory changes in real time as shoppers check out; live GraphQL queries prevent the AI from promising out-of-stock variants.
2. The shopper can ask *"Is this product available in medium?"* without having to type out the full product name or SKU.
3. When `quantityAvailable` is between `1` and `3`, surfacing a helpful urgency note like `"Only 2 left in Medium!"`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: live search & current-page stock | "Black shirts under $50" & "Is this available in medium?" return live GraphQL stock | Test both prompts on a VELORA product page and compare with Shopify Admin |
| Grounding check: `productHandle` context accuracy | Widget sends current `productHandle` and backend queries that exact product's variants | Inspect request payload on PDP and verify returned variant stock matches Admin |
| Edge / error case: unavailable size or discontinued handle | Missing size (e.g. `XXXL`) or unknown handle reports unavailability honestly | Ask "Is this available in XXXL?" and confirm AI states it is unavailable |

```bash
git status
git add .
git commit -m "Day 163: wire live Storefront/Admin GraphQL product search and inventory checks"
```

#### 6. End-of-Day Checklist
- [ ] *"Show me black shirts under $50"* returns real in-stock VELORA shirts
- [ ] *"Is this product available in medium?"* uses current page `productHandle` and live GraphQL stock

---

### Day 164 — Size Guidance & Outfit / Cross-Sell Recommendations

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how RAG-grounded size charts reduce returns and how category-filtered vector search powers cross-sell outfit recommendations.
- **00:40–01:00 (20m) Official Docs:** Review `hybridProductSearch` SQL filtering patterns.
- **01:00–02:40 (100m) Build:** Index VELORA's Size Chart (`source_id = 'sizing'`), implement `recommend_outfit` tool excluding `baseProductHandle`, and test both prompts.
- **02:40–03:20 (40m) Solo Practice:** Add a **"Complete the Look"** bundle total calculation summing base product + recommended item price.
- **03:20–03:45 (25m) Debug & Test:** Test *"Which size should I choose? I'm 5'10 and 165 lbs"* and *"Recommend shoes with this outfit."*
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-164): rag size guidance and outfit cross-sell tool`.

**Files & Tools Needed Today:**
- **Folders / Files:** `src/ai/tools.ts`, `src/ai/toolHandlers.ts`, `scripts/ingest-policies.ts`
- **CLI Tools:** `psql`, `npx tsx`

#### 1. Plain-English Explanation & Key Terms Glossary
Shoppers hesitate to buy clothes online for two reasons: *"Will it fit me?"* and *"What goes with this?"*
- **Size Guidance:** Using your VELORA Size Chart stored in `pgvector` (Day 157), the AI compares height/weight/fit preference against real chest/waist measurements.
- **Outfit Recommendations:** Using `pgvector` + SQL category filtering (`category != current_category`), the AI suggests complementary shoes or trousers that are actually in stock.

**Key Terms Glossary:**
- **Cross-Sell Recommendation:** Suggesting complementary items from different categories (e.g. shoes or trousers to pair with a shirt).
- **Exclusion Filter:** Filtering out `baseProductHandle` so the AI never recommends the exact product the shopper is already viewing.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Base Product: Obsidian Tee] --> [recommendOutfitItems("shoes")] --> [Hybrid Search - Exclude Base] --> [Top 3 In-Stock Matches]
```
A great stylist never tells you to buy the exact shirt you're already holding. By excluding `baseProductHandle` and searching `pgvector` for complementary categories like `"shoes"` or `"trousers"`, the AI acts like a personal shopper who pulls real in-stock pieces from the next rack over.

#### 2. Real Example / Code / Exact Clicks
```ts
// src/ai/toolHandlers.ts
export async function recommendOutfitItems(baseProductHandle: string, targetCategory?: string) {
  const { rows: baseRows } = await pool.query(
    `SELECT title FROM wms_products WHERE handle = $1`,
    [baseProductHandle]
  );
  const baseTitle = baseRows[0]?.title ?? baseProductHandle;
  const query = `matching ${targetCategory ?? "shoes or trousers"} for ${baseTitle}`;

  const results = await hybridProductSearch({ query, limit: 6 });
  return results
    .filter((r) => r.handle !== baseProductHandle)
    .slice(0, 3);
}
```

**Line-by-Line Plain-English Walkthrough:**
- `SELECT title FROM wms_products WHERE handle = $1` — Looks up the full product title of the item the shopper is currently viewing.
- `const query = `matching ${targetCategory ?? "shoes or trousers"} for ${baseTitle}`;` — Builds a descriptive semantic search phrase (e.g. `"matching shoes for Obsidian Tee"`).
- `await hybridProductSearch({ query, limit: 6 })` — Finds up to 6 in-stock items that semantically pair well with that product.
- `.filter((r) => r.handle !== baseProductHandle).slice(0, 3)` — Removes the current product itself so we never recommend the shirt they're already looking at, and keeps the top 3 matches.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Confirm VELORA's S/M/L/XL size chart is indexed in `velora_knowledge_chunks` (`source_type = 'policy'`, `source_id = 'sizing'` from Day 157).
2. Add `recommend_outfit` to `veloraGeminiTools` in `src/ai/tools.ts`:
   ```ts
   {
     name: "recommend_outfit",
     description: "Recommend complementary in-stock items (e.g., shoes or trousers) for a given product handle.",
     parameters: {
       type: Type.OBJECT,
       properties: {
         baseProductHandle: { type: Type.STRING },
         targetCategory: { type: Type.STRING, description: "Optional category like 'shoes' or 'trousers'" },
       },
       required: ["baseProductHandle"],
     },
   }
   ```
3. Wire `recommend_outfit` in `src/ai/toolHandlers.ts` to `recommendOutfitItems()` from Section 2.
4. Test in the storefront drawer on a shirt PDP:
   - `"Which size should I choose? I'm 5'10, 165 lbs, regular fit"`
   - `"Recommend shoes with this outfit"`

**Expected Output / How to Verify It Worked:**
- Size guidance cites exact VELORA size chart measurements (`M: 39-41 in chest`).
- Outfit recommendation returns 2–3 real, in-stock footwear/trouser items (never the shirt itself).

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx tsx -e "import { recommendOutfitItems } from './src/ai/toolHandlers.js'; recommendOutfitItems('obsidian-tee', 'shoes').then(console.log);"
[
  {
    shopify_product_id: 'gid://shopify/Product/890123999',
    title: 'Velora Suede Minimalist Sneaker',
    handle: 'velora-suede-minimalist-sneaker',
    variant_title: '42 / Sand',
    price_usd: '195.00',
    stock_qty: 6,
    similarity: 0.7245
  }
]
```

#### 4. 40-Minute Solo Practice Challenge
Add a **"Complete the Look"** bundle total: when `recommend_outfit` returns items, include `bundleTotalUsd = Number(basePrice) + Number(recommendedItem.price_usd)` in the tool result so the AI displays the exact combined total.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `recommendOutfitItems` in `src/ai/toolHandlers.ts`:
```ts
export async function recommendOutfitItems(baseProductHandle: string, targetCategory?: string) {
  const { rows: baseRows } = await pool.query(
    `SELECT p.title, MIN(v.price)::numeric AS base_price
     FROM wms_products p
     JOIN wms_variants v ON v.product_id = p.id
     WHERE p.handle = $1
     GROUP BY p.id`,
    [baseProductHandle]
  );
  const baseTitle = baseRows[0]?.title ?? baseProductHandle;
  const basePriceUsd = Number(baseRows[0]?.base_price ?? 0);
  const query = `matching ${targetCategory ?? "shoes or trousers"} for ${baseTitle}`;

  const results = await hybridProductSearch({ query, limit: 6 });
  return results
    .filter((r) => r.handle !== baseProductHandle)
    .slice(0, 3)
    .map((item) => ({
      ...item,
      bundleTotalUsd: Number((basePriceUsd + Number(item.price_usd)).toFixed(2)),
    }));
}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Recommending another shirt when the user asks *"Recommend shoes with this outfit."*  
  **Fix:** Filter SQL `WHERE p.title ILIKE '%shoe%' OR p.title ILIKE '%sneaker%' OR p.title ILIKE '%boot%'` when `targetCategory` is shoes.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify sizing policy chunk is in PostgreSQL:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT source_id, content FROM velora_knowledge_chunks WHERE source_id = 'sizing';"
   ```
2. **Test `recommendOutfitItems` from terminal:**
   ```bash
   npx tsx -e "import { recommendOutfitItems } from './src/ai/toolHandlers.js'; recommendOutfitItems('obsidian-tee', 'shoes').then(console.log);"
   ```
   Confirm `obsidian-tee` is NOT in the returned array and every item has `stock_qty > 0`.
3. **Browser check:** On a shirt PDP in VELORA, ask `"Which size should I choose? I'm 5'10 and 165 lbs"` and `"Recommend shoes with this outfit"` and verify both replies match your store data.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Sizing uncertainty is the #1 driver of apparel returns, and smart cross-sells increase Average Order Value (AOV). Merchants happily pay for AI assistants that answer fit questions from their real size chart and bundle complementary items.
- **3-Question Quick Quiz:**
  1. How does indexing the store's Size Chart (`source_id = 'sizing'`) in `velora_knowledge_chunks` prevent bad fit advice?
  2. Why must `recommend_outfit` exclude `baseProductHandle` from its vector search results?
  3. What does the **"Complete the Look"** calculation add to the recommendation response?

<details>
<summary>Check Quiz Answers</summary>

1. It grounds the AI's sizing answer in the brand's actual height/weight/chest measurements instead of generic LLM guesses.
2. To prevent the AI from recommending the exact same product the shopper is already viewing.
3. It sums the price of the base product and the recommended cross-sell item(s) to show a clear bundle total.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: size guidance & outfit cross-sell | Size advice cites VELORA size chart RAG; shoe recommendation returns in-stock footwear | Ask sizing question and "Recommend shoes with this outfit" in storefront widget |
| Grounding check: cross-sell stock & price check | Recommended cross-sell items are verified in-stock in VELORA DB/GraphQL | Verify recommended shoes exist and have `inventory > 0` in Shopify Admin |
| Edge / error case: ambiguous measurements or no-match category | AI asks clarifying height/fit question instead of guessing size; handles empty category | Ask "What size should I get?" with no measurements and verify clarifying reply |

```bash
git status
git add .
git commit -m "Day 164: add RAG-grounded size guidance and in-stock outfit cross-sell recommendations"
```

#### 6. End-of-Day Checklist
- [ ] Size guidance answers grounded in VELORA size chart RAG
- [ ] *"Recommend shoes with this outfit"* returns real in-stock VELORA footwear

---

### Day 165 — Interactive Product Cards & Comparison Tables Inside Chat

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand structured UI payloads alongside chat text and XSS-safe DOM rendering (`createElement` + `textContent`, never `innerHTML`).
- **00:40–01:00 (20m) Official Docs:** Review MDN `document.createElement` and `textContent` security best practices.
- **01:00–02:40 (100m) Build:** Update `/api/ai/chat` to return `{ reply, cards?, comparisonTable? }` and build `renderProductCard` + `renderComparisonTable` in `velora-ai.js`.
- **02:40–03:20 (40m) Solo Practice:** Add a **"View Product"** button on each card and preserve chat history in `sessionStorage` across page navigation.
- **03:20–03:45 (25m) Debug & Test:** Ask `"Show me black shirts under $50"` and `"Compare Obsidian Tee vs Essential Crewneck"` on desktop & mobile.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-165): interactive product cards and comparison tables in chat`.

**Files & Tools Needed Today:**
- **Folders / Files:** `src/ai/toolLoop.ts`, `extensions/velora-ai-chat/assets/velora-ai.js`, `extensions/velora-ai-chat/assets/velora-ai.css`
- **Browser Tools:** Chrome DevTools (Desktop `1440px` & Mobile `375x812` Device Toolbar)

#### 1. Plain-English Explanation & Key Terms Glossary
Walls of plain text are hard to read on a phone. When the AI returns 2 or 3 products, your backend sends a **structured UI payload** (`cards: [...]` or `comparisonTable: {...}`) alongside the text reply, so `velora-ai.js` renders **clickable Product Cards** (image, title, price, link) and **side-by-side Comparison Tables** right inside the chat!

**Key Terms Glossary:**
- **Structured UI Payload:** Returning typed JSON arrays (`cards`, `comparisonTable`) alongside `reply` so the frontend renders rich components.
- **XSS (Cross-Site Scripting):** A security vulnerability caused by injecting untrusted strings into `innerHTML`. Using `textContent` prevents it completely.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Backend JSON { reply, cards, comparisonTable }] --> [velora-ai.js] --> [createElement + textContent] --> [Safe Cards & Table]
```
Reading a long paragraph of product specs on a phone is exhausting. Instead, the backend sends structured `cards` and `comparisonTable` data, and `velora-ai.js` builds neat visual cards using `createElement` + `textContent`—like laying out printed product cards on a counter without any risk of unsafe HTML (`innerHTML`).

#### 2. Real Example / Code / Exact Clicks
```js
// Safe DOM rendering in velora-ai.js (Zero innerHTML XSS!)
function renderProductCard(card) {
  const el = document.createElement("div");
  el.className = "velora-chat-card";

  if (card.image) {
    const img = document.createElement("img");
    img.src = card.image;
    img.alt = card.title;
    img.loading = "lazy";
    el.appendChild(img);
  }

  const info = document.createElement("div");
  info.className = "velora-chat-card-info";

  const title = document.createElement("a");
  title.href = card.url;
  title.textContent = card.title;

  const price = document.createElement("span");
  price.textContent = card.price;

  info.append(title, price);
  el.appendChild(info);
  return el;
}

function renderComparisonTable(table) {
  const wrap = document.createElement("div");
  wrap.className = "velora-compare-wrap";
  const tbl = document.createElement("table");
  const thead = tbl.createTHead();
  const hRow = thead.insertRow();
  table.headers.forEach((h) => {
    const th = document.createElement("th");
    th.textContent = h;
    hRow.appendChild(th);
  });
  const tbody = tbl.createTBody();
  table.rows.forEach((r) => {
    const tr = tbody.insertRow();
    r.forEach((cell) => {
      const td = tr.insertCell();
      td.textContent = cell;
    });
  });
  wrap.appendChild(tbl);
  return wrap;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `document.createElement("div")` & `el.className = "velora-chat-card"` — Builds the card HTML elements safely in JavaScript instead of concatenating raw HTML strings.
- `title.textContent = card.title; price.textContent = card.price;` — Inserts product names and prices as plain text, making XSS script injection impossible.
- `img.loading = "lazy"` — Tells the browser not to download card thumbnails until they are visible in the chat scroll area.
- `const wrap = document.createElement("div"); wrap.className = "velora-compare-wrap";` — Wraps the comparison table in a scrollable container so wide tables swipe sideways on a 375px phone without breaking the drawer width.
- `tbl.createTHead()` / `tbl.createTBody()` / `insertRow()` / `insertCell()` — Native DOM table methods that build clean `<thead>` and `<tbody>` rows from `table.headers` and `table.rows`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Update `runGeminiToolChat` in `src/ai/toolLoop.ts` to collect product rows returned by `search_products` / `recommend_outfit` into a `cards` array and return `{ reply, cards }`:
   ```ts
   // Inside runGeminiToolChat (in src/ai/toolLoop.ts):
   const collectedCards: Array<{ title: string; price: string; url: string; image?: string }> = [];

   // Inside the tool execution loop, after `const result = await executeTool(...)`:
   if ((call.name === "search_products" || call.name === "recommend_outfit") && Array.isArray(result)) {
     for (const r of result) {
       collectedCards.push({
         title: String(r.title ?? ""),
         price: `$${Number(r.price_usd ?? 0).toFixed(2)}`,
         url: `/products/${r.handle}`,
         image: r.image_url ? String(r.image_url) : undefined,
       });
     }
   }

   // When `calls.length === 0`, return structured UI payload:
   return {
     reply: response.text ?? "",
     cards: collectedCards.slice(0, 4),
   };
   ```
2. Add `renderProductCard` and `renderComparisonTable` from Section 2 to `extensions/velora-ai-chat/assets/velora-ai.js`, and call them when `data.cards?.length` or `data.comparisonTable` is present.
3. Add mobile-safe table scrolling CSS to `velora-ai.css`:
   ```css
   .velora-chat-card { display: flex; gap: 10px; padding: 8px; border: 1px solid #e5e7eb; border-radius: 8px; background: #fff; }
   .velora-chat-card img { width: 48px; height: 48px; object-fit: cover; border-radius: 6px; }
   .velora-chat-card-info { display: flex; flex-direction: column; gap: 2px; font-size: 13px; }
   .velora-compare-wrap { overflow-x: auto; max-width: 100%; }
   .velora-compare-wrap table { width: 100%; border-collapse: collapse; font-size: 12px; }
   .velora-compare-wrap th, .velora-compare-wrap td { border: 1px solid #e5e7eb; padding: 6px; text-align: left; }
   ```
4. Test *"Show me black shirts under $50"* and *"Compare Obsidian Tee vs. Essential Crewneck"* on desktop and Chrome DevTools Mobile (`375x812`).

**Expected Output / How to Verify It Worked:**
- Product cards render with thumbnail, title, price, and clickable link inside the chat drawer.
- Comparison table scrolls cleanly horizontally on 375px mobile without breaking layout.

#### 3b. Exact Expected Terminal / Browser Output
```json
// POST http://localhost:3000/api/ai/chat {"message":"Show me black shirts under $50"}
{
  "reply": "Here are in-stock black shirts under $50:",
  "cards": [
    {
      "title": "Obsidian Tee",
      "price": "$42.00",
      "url": "/products/obsidian-tee",
      "image": "https://cdn.shopify.com/s/files/.../obsidian-tee.jpg"
    }
  ]
}
```

#### 4. 40-Minute Solo Practice Challenge
Save the chat message array in `sessionStorage` (`velora_ai_history`) so when a shopper clicks a Product Card link and navigates to that PDP, reopening the chat restores their previous conversation.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add history persistence in `extensions/velora-ai-chat/assets/velora-ai.js`:
```js
  const HISTORY_KEY = "velora_ai_history";
  const history = JSON.parse(sessionStorage.getItem(HISTORY_KEY) || "[]");

  function saveHistoryItem(item) {
    history.push(item);
    sessionStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(-30)));
  }

  // Restore on load
  history.forEach((item) => {
    appendMessage(item.role, item.text, false);
    if (item.cards) item.cards.forEach((c) => messages.appendChild(renderProductCard(c)));
  });
```
Update `appendMessage(role, text, persist = true)` so `if (persist) saveHistoryItem({ role, text });` saves every new message (and attach `cards` on assistant replies).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `element.innerHTML = aiResponseText` (XSS vulnerability).  
  **Fix:** Always use `textContent` for AI-generated strings and `createElement` for cards/tables.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `cards` payload from backend with `curl`:**
   ```bash
   curl -X POST http://localhost:3000/api/ai/chat -H "Content-Type: application/json" -d '{"message":"Show me black shirts under $50"}'
   ```
   Confirm the JSON response includes `"cards": [...]` with `title`, `price`, and `url`.
2. **Test mobile responsiveness (`375x812`):** In Chrome DevTools, toggle Device Toolbar → `iPhone SE` (`375px` wide), open the chat drawer, and ask `"Compare Obsidian Tee vs Essential Crewneck"`. Confirm the comparison table scrolls horizontally inside `.velora-compare-wrap` without pushing the drawer wider than the screen.
3. **Verify `sessionStorage` persistence:** Click a Product Card link to navigate to the PDP, reopen the chat drawer, and confirm previous messages + cards are restored.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Shoppers don't want to read walls of text—they want clickable product cards with images, prices, and side-by-side comparison tables right inside the chat. Building XSS-safe structured UI rendering makes your custom AI widget feel like a $500/month SaaS product.
- **3-Question Quick Quiz:**
  1. Why must `velora-ai.js` build product cards and comparison tables using `document.createElement` + `textContent` instead of `innerHTML`?
  2. What payload shape does `/api/ai/chat` return so the frontend can render both text and rich UI?
  3. Why is chat history saved in `sessionStorage`?

<details>
<summary>Check Quiz Answers</summary>

1. Inserting AI-generated or product strings via `innerHTML` risks Cross-Site Scripting (XSS) vulnerabilities; `createElement` and `textContent` treat all text safely as data.
2. `{ reply, cards?, comparisonTable? }`, allowing the UI to render the conversational message plus optional product cards or comparison tables.
3. So the shopper's conversation persists as they click **"View Product"** and navigate across different pages in the same browser tab.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: product cards & comparison table | Chat renders thumbnail, title, price, link cards and responsive side-by-side comparison table | Trigger multi-product query on mobile (`375px`) and desktop viewports |
| Security / XSS check: zero `innerHTML` on AI output | All AI/product strings are rendered via `textContent` / safe DOM builders, never `innerHTML` | Test payload containing `<img src=x onerror=alert(1)>` and confirm literal text render |
| Edge / error case: missing product image or long title | Fallback placeholder image renders and long titles wrap without breaking card layout | Test product without `featuredImage` and verify layout stays intact |

```bash
git status
git add .
git commit -m "Day 165: render XSS-safe interactive product cards and comparison tables in chat"
```

#### 6. End-of-Day Checklist
- [ ] Product cards with thumbnail, title, price, and link render inside chat
- [ ] Side-by-side comparison table renders cleanly on mobile & desktop
- [ ] Zero `innerHTML` used on untrusted/AI strings

---

### Day 166 — Store Policy RAG & Confirmed Add-to-Cart (`/cart/add.js`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand Shopify's AJAX Cart API (`/cart/add.js`), numeric variant IDs vs. GIDs, and Section Rendering API (`/?sections=cart-drawer,cart-icon-bubble`).
- **00:40–01:00 (20m) Official Docs:** Read Shopify Ajax Cart API (`/cart/add.js`) and Section Rendering API docs.
- **01:00–02:40 (100m) Build:** Wire `get_store_policy` to `velora_knowledge_chunks`, render **Confirm Add to Cart** / **Cancel** buttons in `velora-ai.js`, and call `POST /cart/add.js` on click.
- **02:40–03:20 (40m) Solo Practice:** Use `fetch('/?sections=cart-drawer,cart-icon-bubble')` after `/cart/add.js` to update the Horizon cart badge live without a page reload.
- **03:20–03:45 (25m) Debug & Test:** Ask `"What is your return policy?"` and `"Add the Medium Obsidian Tee to my cart"`, click Confirm, and verify the cart drawer updates.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-166): policy rag and confirmed ajax add-to-cart`.

**Files & Tools Needed Today:**
- **Folders / Files:** `src/ai/toolHandlers.ts`, `extensions/velora-ai-chat/assets/velora-ai.js`
- **Browser Tools:** Chrome DevTools Network tab (checking `POST /cart/add.js` and `GET /?sections=cart-icon-bubble`)

#### 1. Plain-English Explanation & Key Terms Glossary
Two final storefront superpowers:
1. **Store Policy Q&A:** *"What is your return policy?"* → answered accurately via RAG over your policy chunks.
2. **Confirmed Add-to-Cart:** When a shopper says *"Add the Medium to my cart"*, the backend returns a `confirmationPrompt` (Day 160). Only when the shopper clicks **"Confirm Add to Cart"** does `velora-ai.js` call Shopify's native AJAX Cart API (`POST /cart/add.js`) and refresh the cart UI!

**Key Terms Glossary:**
- **`POST /cart/add.js`:** Shopify's native storefront endpoint for adding items to the shopper's cart without leaving the page.
- **Numeric Variant ID:** The integer ID (`4455667788`) required by `/cart/add.js` (NOT the `gid://shopify/ProductVariant/...` string).
- **Section Rendering API:** Fetching `/?sections=cart-icon-bubble` to get updated HTML fragments directly from Shopify.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[confirmationPrompt] --> [User Clicks Confirm] --> [POST /cart/add.js (Numeric ID)] --> [GET /?sections=cart-icon-bubble] --> [Cart Updated]
```
Think of **Confirmed Add-to-Cart** like a waiter asking *"Would you like me to put the Medium Obsidian Tee on your order?"* before ringing it up. Only after you click **Confirm Add to Cart** does the browser send the numeric variant ID to `/cart/add.js` and refresh the header cart icon without reloading the page.

#### 2. Real Example / Code / Exact Clicks
```js
// Inside velora-ai.js
function renderConfirmationPrompt(promptObj) {
  const box = document.createElement("div");
  box.className = "velora-confirm-box";

  const label = document.createElement("p");
  label.textContent = promptObj.label || "Confirm adding this item to your cart?";

  const confirmBtn = document.createElement("button");
  confirmBtn.type = "button";
  confirmBtn.textContent = "Confirm Add to Cart";
  confirmBtn.addEventListener("click", async () => {
    confirmBtn.disabled = true;
    await confirmAddToCart(promptObj.args.variantId, promptObj.args.quantity || 1);
    label.textContent = "Added to your cart!";
    confirmBtn.remove();
  });

  const cancelBtn = document.createElement("button");
  cancelBtn.type = "button";
  cancelBtn.textContent = "Cancel";
  cancelBtn.addEventListener("click", () => box.remove());

  box.append(label, confirmBtn, cancelBtn);
  messages.appendChild(box);
}

async function confirmAddToCart(variantId, quantity = 1) {
  const numericId = Number(String(variantId).split("/").pop());
  const res = await fetch("/cart/add.js", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ id: numericId, quantity }] }),
  });
  if (!res.ok) throw new Error("Could not add to cart");
  document.dispatchEvent(new CustomEvent("cart:refresh"));
  return res.json();
}
```

**Line-by-Line Plain-English Walkthrough:**
- `confirmBtn.disabled = true;` — Disables the Confirm button immediately on click so double-clicking doesn't add the item twice.
- `cancelBtn.addEventListener("click", () => box.remove());` — Lets the shopper dismiss the prompt without touching their cart.
- `const numericId = Number(String(variantId).split("/").pop());` — Converts `"gid://shopify/ProductVariant/4455667788"` into the plain number `4455667788` that Shopify's `/cart/add.js` requires.
- `fetch("/cart/add.js", { method: "POST", ... body: JSON.stringify({ items: [{ id: numericId, quantity }] }) })` — Calls Shopify's built-in storefront Cart API to add the item to the shopper's active session cart.
- `document.dispatchEvent(new CustomEvent("cart:refresh"));` — Fires a custom browser event so the theme knows the cart changed.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Wire `get_store_policy` in `src/ai/toolHandlers.ts` to `searchKnowledge(String(args.topic ?? "returns"), "policy", 3)`.
2. Add `renderConfirmationPrompt` and `confirmAddToCart` from Section 2 to `extensions/velora-ai-chat/assets/velora-ai.js`, and call `renderConfirmationPrompt(data.confirmationPrompt)` when `data.confirmationPrompt` is returned by `/apps/velora-ai/chat`.
3. Test *"What is your return policy?"* and *"Add the Medium to my cart"* on VELORA.

**Expected Output / How to Verify It Worked:**
- Return policy answer matches VELORA's exact 30-day policy.
- Clicking **Confirm Add to Cart** returns `200 OK` from `/cart/add.js` and adds the item to VELORA's cart.

#### 3b. Exact Expected Terminal / Browser Output
```json
// Browser DevTools Network -> POST /cart/add.js (200 OK)
{
  "items": [
    {
      "id": 4455667788,
      "title": "Obsidian Tee - M / Black",
      "quantity": 1,
      "price": 4200
    }
  ]
}
```
The header `#cart-icon-bubble` updates immediately to show `1` item in the cart without a full page reload.

#### 4. 40-Minute Solo Practice Challenge
After `confirmAddToCart` succeeds, call `fetch('/?sections=cart-icon-bubble')`, parse the returned JSON HTML string with `DOMParser`, and update the header cart count bubble live!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `confirmAddToCart` in `extensions/velora-ai-chat/assets/velora-ai.js`:
```js
async function confirmAddToCart(variantId, quantity = 1) {
  const numericId = Number(String(variantId).split("/").pop());
  const res = await fetch("/cart/add.js", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ id: numericId, quantity }] }),
  });
  if (!res.ok) throw new Error("Could not add to cart");

  const sectionRes = await fetch("/?sections=cart-icon-bubble");
  if (sectionRes.ok) {
    const sections = await sectionRes.json();
    const html = sections["cart-icon-bubble"];
    const target = document.getElementById("cart-icon-bubble");
    if (html && target) {
      const doc = new DOMParser().parseFromString(html, "text/html");
      const freshBubble = doc.getElementById("cart-icon-bubble");
      if (freshBubble) target.replaceWith(freshBubble);
    }
  }
  return res.json();
}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Passing a GraphQL GID (`gid://shopify/ProductVariant/12345`) to `/cart/add.js`.  
  **Fix:** `/cart/add.js` requires the **numeric** variant ID (`12345`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test policy RAG from terminal:**
   ```bash
   npx tsx -e "import { runGeminiToolChat } from './src/ai/toolLoop.js'; runGeminiToolChat('What is your return policy?').then(console.log);"
   ```
   Confirm the reply cites VELORA's 30-day domestic / 45-day international policy.
2. **Test Confirmed Add-to-Cart in the browser:** Open DevTools → Network, ask `"Add the Medium Obsidian Tee to my cart"`, verify **Confirm Add to Cart** appears (and `/cart/add.js` has NOT fired yet).
3. **Click Confirm Add to Cart:** Verify `POST /cart/add.js` returns `200 OK` and `GET /?sections=cart-icon-bubble` updates the header cart badge without reloading the page.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** An AI shopping assistant generates real ROI when it answers return/shipping policy questions accurately and converts intent directly into cart additions without forcing a page reload. Combining HITL confirmation with `/cart/add.js` and the Section Rendering API creates a frictionless Horizon checkout flow.
- **3-Question Quick Quiz:**
  1. What is the difference between a Shopify GraphQL GID (`gid://shopify/ProductVariant/12345`) and the ID format required by `POST /cart/add.js`?
  2. What happens in the UI before `POST /cart/add.js` is called when a user asks `"Add the Medium Obsidian Tee to my cart"`?
  3. Why does `velora-ai.js` call `fetch('/?sections=cart-drawer,cart-icon-bubble')` after adding an item to the cart?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify's AJAX `/cart/add.js` endpoint requires the **numeric** variant ID (`12345`), not the full GraphQL `gid://` string.
2. The widget renders explicit **Confirm Add to Cart** and **Cancel** buttons, waiting for the shopper's click before mutating the cart.
3. It uses Shopify's Section Rendering API to refresh the Horizon cart drawer HTML and header cart badge count live without reloading the page.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: policy RAG & confirmed `/cart/add.js` | "What is your return policy?" cites store policy; clicking Confirm adds item via `/cart/add.js` | Ask return policy, trigger add-to-cart card, click Confirm, and check cart drawer |
| Safety / HITL check: no silent cart mutations | AI never calls `/cart/add.js` without explicit user click on Confirm button | Ask "Add this shirt to my cart" and verify cart count stays 0 until Confirm clicked |
| Edge / error case: variant sold out before Confirm click | `/cart/add.js` returns `422`; UI displays clear "out of stock" error without breaking chat | Simulate `422` response or out-of-stock variant ID on Confirm click |

```bash
git status
git add .
git commit -m "Day 166: add store policy RAG and confirmed add-to-cart via /cart/add.js"
```

#### 6. End-of-Day Checklist
- [ ] *"What is your return policy?"* returns accurate RAG-grounded answer
- [ ] Add-to-cart requires explicit button click confirmation
- [ ] Clicking Confirm adds item via `/cart/add.js` and updates cart UI

---

### Day 167 — Human Support Handoff (Escalation & Conversation Summary)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand graceful AI escalation, collecting customer email first, and summarizing conversation context for human agents.
- **00:40–01:00 (20m) Official Docs:** Review PostgreSQL `support_handoffs` schema design.
- **01:00–02:40 (100m) Build:** Create `support_handoffs` table, implement `request_human_handoff` tool, and render the ticket confirmation card (`#VEL-12`) in `velora-ai.js`.
- **02:40–03:20 (40m) Solo Practice:** Surface open `support_handoffs` in your Admin Dashboard with a **"Resolve"** button.
- **03:20–03:45 (25m) Debug & Test:** Ask *"Talk to a human about a damaged order"* and verify the AI collects email, summarizes the issue, and creates a ticket.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-167): human support handoff and ticket summary`.

**Files & Tools Needed Today:**
- **Folders / Files:** `schema.sql`, `src/ai/tools.ts`, `src/ai/toolHandlers.ts`, `velora-wms/src/routes/adminApi.ts`
- **CLI Tools:** `psql`, `curl`

#### 1. Plain-English Explanation & Key Terms Glossary
Sometimes AI cannot solve a problem—like a damaged package, a custom wholesale order, or an angry customer. Knowing **when to hand off to a human** is what makes an AI assistant trustworthy.
When the user asks for a human, the AI collects their email, calls `request_human_handoff` with a 3-bullet summary, and saves a support ticket in PostgreSQL so the human agent has full context immediately.

**Key Terms Glossary:**
- **Escalation / Human Handoff:** Transferring a conversation from AI to a human support agent with a structured summary.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Damaged Order / Ask Human] --> [AI Collects Email] --> [request_human_handoff] --> [INSERT support_handoffs] --> [Ticket #VEL-1]
```
When a store kiosk can't fix a torn receipt, it doesn't argue—it asks for your email, writes a 3-bullet note of what happened, and hands a numbered ticket (`#VEL-1`) to the store manager so you don't have to repeat yourself.

#### 2. Real Example / Code / Exact Clicks
```sql
CREATE TABLE IF NOT EXISTS support_handoffs (
  id SERIAL PRIMARY KEY,
  session_id TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  summary TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```
```ts
// src/ai/toolHandlers.ts
export async function createSupportHandoff(params: {
  customerEmail: string;
  summary: string;
  sessionId: string;
}) {
  const { rows } = await pool.query(
    `INSERT INTO support_handoffs (session_id, customer_email, summary, status, created_at)
     VALUES ($1, $2, $3, 'open', NOW()) RETURNING id`,
    [params.sessionId, params.customerEmail, params.summary]
  );
  return { ticketId: `VEL-${rows[0].id}`, status: "escalated_to_human" };
}
```

**Line-by-Line Plain-English Walkthrough:**
- `status TEXT NOT NULL DEFAULT 'open'` — Marks every new handoff ticket as `'open'` so support staff can filter unresolved tickets in the Admin Dashboard.
- `INSERT INTO support_handoffs (...) VALUES ($1, $2, $3, 'open', NOW()) RETURNING id` — Saves the shopper's session ID, email, and AI-written 3-bullet summary into PostgreSQL and immediately returns the auto-generated row `id`.
- `return { ticketId: `VEL-${rows[0].id}`, status: "escalated_to_human" };` — Formats a friendly ticket number like `VEL-1` so the AI can reassure the customer with an exact reference ID.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add the `support_handoffs` table DDL from Section 2 to `schema.sql` and run:
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Add `request_human_handoff` to `veloraGeminiTools` in `src/ai/tools.ts` (`customerEmail`, `summary`) and wire it to `createSupportHandoff` in `src/ai/toolHandlers.ts`.
3. Update your AI `systemInstruction` to state: `"If the shopper asks for a human or reports a damaged/lost order, ask for their email first, then call request_human_handoff with a 3-bullet summary."`
4. Test `"Talk to a human about a damaged order"` → provide email → confirm handoff, then verify in `psql`:
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, customer_email, status, summary FROM support_handoffs ORDER BY id DESC LIMIT 1;"
   ```

**Expected Output / How to Verify It Worked:**
- Assistant replies with `"Ticket #VEL-1 created. Our team will email you shortly."` and `support_handoffs` contains the 3-bullet summary.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ psql "$DATABASE_URL" -c "SELECT id, customer_email, status, summary FROM support_handoffs ORDER BY id DESC LIMIT 1;"
 id | customer_email    | status | summary
----+-------------------+--------+---------------------------------------------------------------
  1 | alex@example.com  | open   | - Damaged Obsidian Tee received\n- Order #1005\n- Requests replacement
```

#### 4. 40-Minute Solo Practice Challenge
Add `GET /api/wms/support-handoffs` and `POST /api/wms/support-handoffs/:id/resolve` and render open tickets inside your Admin Dashboard.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add these routes to `velora-wms/src/routes/adminApi.ts`:
```ts
adminRouter.get("/support-handoffs", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM support_handoffs ORDER BY status ASC, created_at DESC LIMIT 50`
    );
    res.json({ tickets: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/support-handoffs/:id/resolve", async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `UPDATE support_handoffs SET status = 'resolved' WHERE id = $1 RETURNING *`,
      [Number(req.params.id)]
    );
    if (!rows[0]) return res.status(404).json({ error: "Ticket not found" });
    res.json({ resolved: true, ticket: rows[0] });
  } catch (err) {
    next(err);
  }
});
```
Test resolving ticket #1:
```bash
curl -X POST http://localhost:3000/api/wms/support-handoffs/1/resolve
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Escalating without collecting the customer's email address first.  
  **Fix:** Instruct the AI in its system prompt to ask for the customer's email before calling `request_human_handoff`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `support_handoffs` table exists:**
   ```bash
   psql "$DATABASE_URL" -c "\d support_handoffs"
   ```
2. **Test the full escalation flow in the chat drawer:** Ask `"Talk to a human about a damaged order"`, provide a test email when asked, and confirm the handoff.
3. **Verify the saved ticket in PostgreSQL and test resolving it:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, customer_email, status, summary FROM support_handoffs ORDER BY id DESC LIMIT 1;"
   curl -X POST http://localhost:3000/api/wms/support-handoffs/1/resolve
   ```
   Confirm `status` updates to `'resolved'`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** When an angry customer has a damaged order, forcing them to argue with a bot ruins brand trust. Clients want smart escalation that collects the customer's email, summarizes the issue into a structured support ticket, and hands it smoothly to a human agent.
- **3-Question Quick Quiz:**
  1. What information should `request_human_handoff` collect from the shopper before creating a row in `support_handoffs`?
  2. Why does saving an AI-generated conversation summary in `support_handoffs` save human support teams time?
  3. How can merchants manage open escalation tickets in the Admin Dashboard?

<details>
<summary>Check Quiz Answers</summary>

1. The customer's email address (and a clear summary of their issue) so a human agent can actually follow up.
2. The support agent can read a concise summary immediately instead of scrolling through an entire chat transcript.
3. By viewing open `support_handoffs` rows and clicking **"Resolve"** once handled.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: human escalation & summary | `request_human_handoff` saves row in `support_handoffs` with auto-generated summary | Request human agent in chat and verify new row in `support_handoffs` table |
| Security / PII check: sanitized transcript storage | Handoff record validates email/message format and avoids storing raw auth tokens | Inspect `support_handoffs` row and test invalid email rejection |
| Edge / error case: user declines or cancels handoff | Cancelling confirmation leaves `support_handoffs` untouched and keeps chat active | Trigger handoff prompt and cancel before confirming |

```bash
git status
git add .
git commit -m "Day 167: implement human support handoff table and auto-summary escalation"
```

#### 6. End-of-Day Checklist
- [ ] `support_handoffs` table created and wired to `request_human_handoff`
- [ ] Conversation summary generated automatically on escalation

---

### Day 168 — Full 6-Prompt Mobile & Desktop QA

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Prepare a comprehensive mobile (`375x812`) + desktop QA checklist for the VELORA AI Shopping Assistant.
- **00:40–01:00 (20m) Official Docs:** Review CSS `100dvh` mobile viewport behavior.
- **01:00–02:40 (100m) Build:** Run all 6 target prompts live on Desktop and Mobile DevTools, verify prices/stock against Shopify Admin, and test confirmed Add-to-Cart.
- **02:40–03:20 (40m) Solo Practice:** Test an out-of-stock variant (`stock = 0` in Shopify Admin) and verify the AI clearly states it is out of stock and suggests alternatives.
- **03:20–03:45 (25m) Debug & Test:** Fix any mobile overflow or keyboard overlap issues and capture clean screenshots for Case Study 7.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `chore(day-168): week 24 storefront ai qa sign-off`.

**Files & Tools Needed Today:**
- **Browser Tools:** VELORA Storefront (Desktop `1440px` & Chrome DevTools Mobile `375x812`), Shopify Admin → Products
- **Output Assets:** 1080p screenshots for Case Study 7 (Product Cards, Comparison Table, Confirm Add-to-Cart)

#### 1. Plain-English Explanation & Key Terms Glossary
Today you test every single target customer prompt end-to-end on both **Desktop** and **Mobile (375px)** inside your live VELORA store, verifying real prices, real stock, and zero layout bugs.

**Key Terms Glossary:**
- **`100dvh` (Dynamic Viewport Height):** CSS unit that adapts automatically when mobile browser address bars or virtual keyboards open.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Desktop 1440px + Mobile 375x812] --> [Run 6 Live Prompts] --> [Verify Stock/Price vs Admin] --> [Confirm Add-to-Cart]
```
Today is the final test drive on both a big highway (`1440px` desktop) and a narrow city lane (`375px` mobile). You test all 6 real shopper questions in a row to prove every card, table, stock number, cart button, and support ticket works smoothly without overflowing the phone screen.

#### 2. Real Example / Code / Exact Clicks
1. *"Show me black shirts under $50"* → Real cards, all `<= $50`, all in stock.
2. *"Is this product available in medium?"* (on a PDP) → Live GraphQL stock check.
3. *"Which size should I choose?"* → Grounded in VELORA size chart RAG.
4. *"Recommend shoes with this outfit"* → Real footwear recommendations.
5. *"What is your return policy?"* → Grounded in VELORA policy RAG.
6. *"Talk to a human about a damaged order"* → Creates support handoff ticket.

**Line-by-Line Plain-English Walkthrough:**
- **Prompt 1 (`"Show me black shirts under $50"`):** Exercises `hybridProductSearch` + `cards` UI rendering, proving budget and stock filters work together.
- **Prompt 2 (`"Is this product available in medium?"`):** Exercises `currentProductHandle` + live Shopify GraphQL `productByHandle` so stock is never stale.
- **Prompt 3 (`"Which size should I choose?"`):** Exercises Policy RAG (`source_id = 'sizing'`) so fit advice matches VELORA's actual chart.
- **Prompt 4 (`"Recommend shoes with this outfit"`):** Exercises `recommend_outfit` cross-sell filtering while excluding the current product.
- **Prompt 5 (`"What is your return policy?"`):** Exercises Policy RAG (`source_id = 'returns'`) for 30-day/45-day rules.
- **Prompt 6 (`"Talk to a human about a damaged order"`):** Exercises HITL escalation + PostgreSQL `support_handoffs` ticket creation.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your VELORA storefront on Desktop (`1440px`) and Chrome DevTools Mobile (`375x812`).
2. Run all 6 prompts from Section 2 one by one inside the AI chat drawer.
3. Click **Confirm Add to Cart** on a product and verify `/cart/add.js` updates the header cart bubble.
4. Save 1080p screenshots of the Product Cards, Comparison Table, and Confirm Add-to-Cart UI for Case Study 7.

**Expected Output / How to Verify It Worked:**
- 100% of prices and stock match Shopify Admin; zero horizontal scroll or hidden inputs on 375px mobile.

#### 3b. Exact Expected Terminal / Browser Output
```js
// Chrome DevTools Console at 375x812 mobile viewport:
document.documentElement.scrollWidth <= window.innerWidth
// -> true
```
All 6 prompts return `200 OK` in DevTools Network, product cards display matching Shopify Admin prices, and `POST /cart/add.js` increments the cart badge.

#### 4. 40-Minute Solo Practice Challenge
Set a test variant's stock to `0` in Shopify Admin, ask *"Is this available in XL?"*, and verify the AI says **out of stock** and suggests an in-stock size or similar item.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In Shopify Admin → Products → open `Obsidian Tee` → set **XL** available quantity to `0` and click **Save**.
2. On the `Obsidian Tee` storefront page, open the AI drawer and ask: `"Is this available in XL?"`
3. Verify `check_inventory` returns `{ availableForSale: false, quantityAvailable: 0 }` and the assistant replies clearly that XL is out of stock while suggesting in-stock sizes (e.g. `M` or `L`) or similar tees from `search_products`.
4. Restore the XL inventory count in Shopify Admin when done.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Chat input hidden behind the mobile virtual keyboard.  
  **Fix:** Use `height: 100dvh` on `#velora-ai-drawer` on mobile instead of `100vh`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run the 6-prompt QA sweep in Desktop (`1440px`) and Mobile (`375x812`):** Check DevTools → Console for zero red errors and DevTools → Network for zero `4xx`/`5xx` failures.
2. **Verify out-of-stock handling:** Set XL stock to `0` in Shopify Admin, ask `"Is this available in XL?"`, confirm the AI says out of stock, then restore the stock count.
3. **Check mobile overflow:** In DevTools Mobile (`375x812`), run `document.documentElement.scrollWidth <= window.innerWidth` in the Console—it must return `true` (no horizontal page overflow).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Most Shopify traffic is mobile (`375x812`), and a single CSS overflow or keyboard-overlap bug on iOS/Android can tank conversion rates. Running a structured 6-prompt QA pass across desktop and mobile guarantees your storefront AI is launch-ready.
- **3-Question Quick Quiz:**
  1. What viewport size and checks are essential during the Mobile Storefront AI QA pass?
  2. How should the AI assistant behave when tested against a variant whose `stock = 0` in Shopify Admin?
  3. Why should prices and stock shown in chat cards be cross-checked directly against Shopify Admin during QA?

<details>
<summary>Check Quiz Answers</summary>

1. Testing at mobile width (`375x812`) to verify no horizontal overflow, readable comparison tables, and that the on-screen keyboard does not hide the chat input or Send button.
2. It must clearly state that the variant is out of stock (never hallucinating availability) and suggest in-stock alternatives.
3. To confirm there is no stale-cache drift or currency/formatting mismatch between Shopify Admin and the AI tool responses.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: 6-prompt Desktop & Mobile QA | All 6 target prompts pass on Desktop & Mobile with real prices, stock, cards, and cart | Run full 6-prompt checklist in browser DevTools mobile & desktop modes |
| Grounding check: 100% parity with Shopify Admin | Every price, variant, and stock status shown in chat matches Shopify Admin | Cross-check 3 returned products against Shopify Admin product pages |
| Edge / error case: rapid double-submit or network drop | Submit button disables while awaiting response; network error shows clean retry state | Click Send twice quickly and test with DevTools Offline throttling |

```bash
git status
git add .
git commit -m "Day 168: complete Week 24 6-prompt mobile and desktop storefront AI QA"
```

#### 6. End-of-Day Checklist
- [ ] All 6 target prompts verified on Desktop and Mobile
- [ ] 100% real prices & stock confirmed against Shopify Admin
- [ ] Confirmed Add-to-Cart & Human Handoff working cleanly
