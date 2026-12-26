# Week 20: Webhooks, Extensions, Shopify Functions, Testing & Deployment (Phase 09 · Days 134–140)

> **Week 20 Goal:** Complete your production-ready Shopify app by adding **Webhooks + GDPR compliance**, a **Theme App Extension** (App Block + App Embed), a **Shopify Function** compiled to **WebAssembly (Wasm)**, **Billing API** test plans, **Vitest + Playwright** automated tests, and **live cloud deployment** on Railway/Render + `shopify app deploy`.

---

## Week 20 Overview

| Day | Topic | What You Build for VELORA |
| :--- | :--- | :--- |
| **Day 134** | Webhooks, GDPR & Background Jobs | `orders/create`, `inventory_levels/update`, `app/uninstalled` + GDPR compliance routes |
| **Day 135** | Theme App Extensions | **VELORA Low Stock Urgency Badge** App Block + App Embed on Horizon PDP |
| **Day 136** | Shopify Functions (Wasm) | Discount Function compiled to Wasm (10% off 2+ Outerwear, 15% off 4+) |
| **Day 137** | Billing API & Plan Limits | Free vs. Pro (`$19/mo`) subscription flow with `isTest` gating |
| **Day 138** | Automated Testing (Vitest & Playwright) | Unit tests for metrics, CSV & Shopify Function + Playwright smoke test |
| **Day 139** | Cloud Deployment (Railway / Render) | Live 24/7 app URL + managed Postgres + `shopify app deploy` |
| **Day 140** | Phase 09 Final QA | `/privacy` route + clean uninstall/reinstall test + `v1.0-app` Git tag |

---

### Day 134 — Webhooks, GDPR Compliance & Background Jobs

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `shopify.app.toml` (edit), `app/routes/webhooks.inventory.update.tsx` (new), `app/routes/webhooks.orders.create.tsx` (new), `app/routes/webhooks.compliance.tsx` (new), `app/routes/webhooks.app.uninstalled.tsx` (verify)
- **CLI Tools:** `shopify app dev`, `shopify app webhook trigger`, `npx prisma studio`, `npm run check`
- **Admin / App URLs:** `/app/activity`, `https://admin.shopify.com/store/velora-fashion-dev`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand Shopify's 5-second webhook timeout rule, HMAC signature verification via `authenticate.webhook(request)`, and mandatory GDPR compliance topics.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Declarative Webhooks (`shopify.app.toml`)](https://shopify.dev/docs/apps/build/webhooks/subscribe/get-started) and [Mandatory Privacy Webhooks](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance).
- **1:00–2:40 (100m) — Build:** Add `[[webhooks.subscriptions]]` to `shopify.app.toml` (`2026-10`), create `webhooks.inventory.update.tsx`, `webhooks.orders.create.tsx`, `webhooks.app.uninstalled.tsx`, and `webhooks.compliance.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (trigger `customers/redact` and `shop/redact` via `shopify app webhook trigger` and verify `SHOP_REDACT` purges tenant data in Postgres).
- **3:20–3:45 (25m) — Debug & Test:** Trigger `inventory_levels/update`, `orders/create`, `customers/redact`, and `shop/redact` via CLI and verify `200 OK` + Postgres logs.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-134): add declarative webhooks and GDPR compliance handlers"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Webhooks are how Shopify notifies your server when events happen *outside* your app—like a customer placing an order, a staff member editing stock in Shopify Admin, or a merchant uninstalling your app.

**Two Golden Rules of Shopify Webhooks:**
1. **Return `200 OK` within 5 seconds:** If your webhook handler takes longer than 5 seconds, Shopify marks it failed and retries up to 19 times before deleting your subscription! Keep webhook handlers fast (lightweight DB write or enqueue a background job), never block on slow external APIs.
2. **Mandatory Privacy (GDPR) Webhooks:** Every public Shopify app *must* declare `customers/data_request`, `customers/redact`, and `shop/redact` in `shopify.app.toml` and verify their HMAC signature using `authenticate.webhook(request)`.

**Key Terms Glossary:**
- **HMAC Signature:** A cryptographic header (`X-Shopify-Hmac-Sha256`) proving a webhook request genuinely came from Shopify's servers. `authenticate.webhook(request)` verifies this automatically and rejects forged requests with `401`.
- **Declarative Webhooks:** Defining webhook topics and routes inside `shopify.app.toml` so `shopify app deploy` registers them automatically—no manual GraphQL subscription scripts needed.
- **GDPR Compliance Topics:**
  - `customers/data_request`: Customer requests their stored personal data.
  - `customers/redact`: Delete/anonymize a specific customer's personal data.
  - `shop/redact`: Sent 48 hours after uninstall—delete *all* store data (`LowStockRule`, `InventoryLog`, `AppSettings`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Stock Change] --> [POST /webhooks/* + HMAC] --> [authenticate.webhook()] --> [Log & Return 200 OK]
```
Webhooks are like doorbell notifications: instead of your app knocking on Shopify's door every 10 seconds asking *"Did anything change?"*, Shopify rings your `/webhooks/...` URL the instant stock moves or a store requests GDPR cleanup, and `authenticate.webhook()` checks the caller's ID badge (HMAC) before letting them in.

#### 2. Real Example / Code / Exact Clicks
**`shopify.app.toml` Webhook Subscriptions (2026 Declarative Config):**
```toml
[webhooks]
api_version = "2026-10"

  [[webhooks.subscriptions]]
  topics = ["app/uninstalled"]
  uri = "/webhooks/app/uninstalled"

  [[webhooks.subscriptions]]
  topics = ["orders/create"]
  uri = "/webhooks/orders/create"

  [[webhooks.subscriptions]]
  topics = ["inventory_levels/update"]
  uri = "/webhooks/inventory/update"

  [[webhooks.subscriptions]]
  compliance_topics = ["customers/data_request", "customers/redact", "shop/redact"]
  uri = "/webhooks/compliance"
```

**`app/routes/webhooks.inventory.update.tsx`:**
```ts
import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop, payload } = await authenticate.webhook(request);
  console.log(`[Webhook] ${topic} from ${shop}`);

  const inventoryItemId = String(payload.inventory_item_id ?? "");
  const available = Number(payload.available ?? 0);

  if (inventoryItemId) {
    await prisma.inventoryLog.create({
      data: {
        shop,
        variantId: `inventory_item:${inventoryItemId}`,
        productTitle: "Shopify Admin / Order Sync",
        previousQty: available,
        newQty: available,
        reason: "webhook_sync",
        actor: "shopify",
      },
    });
  }

  return new Response(null, { status: 200 });
};
```

**`app/routes/webhooks.orders.create.tsx`:**
```ts
import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop, payload } = await authenticate.webhook(request);
  console.log(`[Webhook] ${topic} from ${shop} — Order ${payload.name ?? payload.id}`);
  return new Response(null, { status: 200 });
};
```

**`app/routes/webhooks.compliance.tsx`:**
```ts
import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { topic, shop } = await authenticate.webhook(request);
  console.log(`[Compliance Webhook] ${topic} for ${shop}`);

  if (topic === "SHOP_REDACT") {
    await prisma.$transaction([
      prisma.lowStockRule.deleteMany({ where: { shop } }),
      prisma.inventoryLog.deleteMany({ where: { shop } }),
      prisma.appSettings.deleteMany({ where: { shop } }),
      prisma.session.deleteMany({ where: { shop } }),
    ]);
  }

  return new Response(null, { status: 200 });
};
```

**Line-by-Line Plain-English Walkthrough:**
1. **`[[webhooks.subscriptions]]` in `shopify.app.toml`:** Declares every webhook topic and its `uri` path right in your config file using `api_version = "2026-10"` so Shopify registers them automatically.
2. **`const { topic, shop, payload } = await authenticate.webhook(request);`:** Verifies Shopify's HMAC signature header and parses the JSON body; if someone sends a fake request without Shopify's secret signature, it automatically rejects it with `401`.
3. **`prisma.inventoryLog.create({ ... reason: "webhook_sync", actor: "shopify" })`:** Logs stock changes triggered outside your app (like a checkout or manual edit in Shopify Admin) so `/app/activity` stays complete.
4. **`prisma.$transaction([...])` on `SHOP_REDACT`:** Deletes all 4 tenant tables (`LowStockRule`, `InventoryLog`, `AppSettings`, `Session`) for that `shop` together—either all succeed or none do.
5. **`return new Response(null, { status: 200 });`:** Immediately tells Shopify "received!" well within the 5-second timeout window.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add the declarative `[[webhooks.subscriptions]]` blocks above to `shopify.app.toml`.
2. Create `app/routes/webhooks.inventory.update.tsx`, `app/routes/webhooks.orders.create.tsx`, and `app/routes/webhooks.compliance.tsx`.
3. Verify `app/routes/webhooks.app.uninstalled.tsx` deletes the shop's `Session` rows in PostgreSQL when uninstalled.
4. With `shopify app dev` running, trigger a test webhook from a second terminal:
   ```bash
   shopify app webhook trigger --topic=inventory_levels/update
   ```

**Expected Output / How to Verify It Worked:**
- Terminal prints `[Webhook] INVENTORY_LEVELS_UPDATE from ...` and CLI reports `200 OK`.
- `/app/activity` shows the new `webhook_sync` entry in `InventoryLog`.

#### 3b. Exact Expected Terminal / Browser Output
```text
[Webhook] INVENTORY_LEVELS_UPDATE from velora-fashion-dev.myshopify.com: { inventory_item_id: 49102837412, available: 8 }
[react-router] POST /webhooks/inventory-levels-update 200 (14ms)
```
In `/app/activity`, a new row appears with `reason: "webhook_sync"` and `newQty: 8`.

#### 4. 40-Minute Solo Practice Challenge
Test both GDPR compliance webhooks using Shopify CLI:
1. Run `shopify app webhook trigger --topic=customers/redact` and `shopify app webhook trigger --topic=shop/redact`.
2. Verify `webhooks.compliance.tsx` logs `[Compliance Webhook] SHOP_REDACT` and returns `200 OK`.
3. Confirm in `npx prisma studio` that `LowStockRule`, `InventoryLog`, and `AppSettings` rows for the test shop are cleanly removed on `SHOP_REDACT` (then re-open your app in `velora-fashion-dev` to recreate your session).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Keep `shopify app dev` running in Terminal 1, and run in Terminal 2:**
   ```bash
   shopify app webhook trigger --topic=customers/redact
   shopify app webhook trigger --topic=shop/redact
   ```
2. **Check Terminal 1 Output:**
   You should see:
   ```text
   [Compliance Webhook] CUSTOMERS_REDACT for shop.myshopify.com
   [Compliance Webhook] SHOP_REDACT for shop.myshopify.com
   ```
   And Terminal 2 reports `Success! Webhook delivered` (`200 OK`) for both.
3. **Verify Database Purge:**
   Run `npx prisma studio` and check `LowStockRule`, `InventoryLog`, `AppSettings`, and `Session`—any rows matching the webhook's `shop` domain have been deleted inside the `prisma.$transaction([...])`.
   *(Note: `shopify app webhook trigger` uses a sample domain like `shop.myshopify.com` by default; if you want to test purging your dev store, pass `--address` or re-open **VELORA Smart Inventory** in `velora-fashion-dev` afterward to ensure your active `Session` row exists.)*

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Calling `authenticate.admin(request)` in a webhook route instead of `authenticate.webhook(request)`.  
  **Fix:** Webhooks arrive from Shopify's servers with an HMAC header (no browser JWT)—always use `authenticate.webhook(request)`.
- **Mistake 2:** Doing slow work (e.g. emailing 500 rows) before returning `new Response(null, { status: 200 })`.  
  **Fix:** Keep webhook handlers under 5 seconds; enqueue heavy tasks to a background worker.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Trigger All 4 Webhook Topics:** With `shopify app dev` running in Terminal 1, run in Terminal 2:
   - `shopify app webhook trigger --topic=inventory_levels/update`
   - `shopify app webhook trigger --topic=orders/create`
   - `shopify app webhook trigger --topic=customers/redact`
   - `shopify app webhook trigger --topic=shop/redact`
   Verify all 4 print `200 OK` in Terminal 2 and `[Webhook]` / `[Compliance Webhook]` logs in Terminal 1.
2. **Prisma Studio Sync Check:** Run `npx prisma studio`, open `InventoryLog`, and confirm the `webhook_sync` row created by `inventory_levels/update` exists.
3. **HMAC Failure Debug Tip:** If you see `401 Unauthorized` on a webhook, check that `SHOPIFY_API_SECRET` in `.env` matches your Partners Dashboard app secret and that you used `authenticate.webhook(request)` (not `authenticate.admin`).
4. **Type Check:** Run `npm run check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Apps that fail Shopify's 5-second webhook timeout or skip mandatory GDPR compliance webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) are automatically rejected by Shopify App Review and lose webhook subscriptions in production.
- **3-Question Quick Quiz:**
  1. Why must webhook routes call `authenticate.webhook(request)` instead of `authenticate.admin(request)`?
  2. What happens if your webhook handler takes longer than 5 seconds to return `200 OK`?
  3. Why do we wrap the 4 `deleteMany` calls on `SHOP_REDACT` inside `prisma.$transaction([...])`?

<details>
<summary>Check Quiz Answers</summary>

1. Webhooks are server-to-server requests signed with an HMAC header (`X-Shopify-Hmac-Sha256`) rather than a browser App Bridge JWT.
2. Shopify marks the delivery as failed and retries up to 19 times before deleting the webhook subscription.
3. So all 4 tenant tables (`LowStockRule`, `InventoryLog`, `AppSettings`, `Session`) are purged atomically together.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Webhook triggers return `200 OK` | `app/uninstalled`, `orders/create`, `inventory_levels/update`, and GDPR webhooks return `200 OK`. | Run `shopify app webhook trigger` for each configured topic in `shopify.app.toml`. |
| Auth / Validation: Invalid HMAC webhook signature | `authenticate.webhook(request)` rejects forged requests with `401 Unauthorized`. | Send a `POST` without valid `X-Shopify-Hmac-Sha256` to a webhook route and verify `401`. |
| Edge / Error: `SHOP_REDACT` cleanup & idempotent re-delivery | `SHOP_REDACT` deletes tenant rows inside `prisma.$transaction` and succeeds even if rows are already gone. | Trigger `shop/redact` twice in a row and verify both return `200 OK` with 0 rows remaining. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 134: Configure webhooks, GDPR compliance, and shop/redact cleanup"
```

#### 6. End-of-Day Checklist
- [ ] `app/uninstalled`, `orders/create`, `inventory_levels/update`, and GDPR compliance webhooks configured in `shopify.app.toml`.
- [ ] All webhook routes verified with `shopify app webhook trigger` returning `200 OK`.
- [ ] `SHOP_REDACT` cleans up all tenant data in PostgreSQL inside a `$transaction`.

---

### Day 135 — Theme App Extensions (App Blocks & App Embeds)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create:** `extensions/velora-stock-badge/blocks/low-stock-badge.liquid`, `extensions/velora-stock-badge/blocks/urgency-embed.liquid`, `extensions/velora-stock-badge/shopify.extension.toml`
- **CLI Tools:** `shopify app generate extension`, `shopify app dev`
- **Admin / Storefront URLs:** `https://admin.shopify.com/store/velora-fashion-dev/themes` (**Online Store → Themes → Customize**), `https://velora-fashion-dev.myshopify.com/products/...`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand App Blocks (section-level drag-and-drop) vs. App Embeds (global `body` toggle), and why Theme App Extensions replaced the deprecated `ScriptTag` API.
- **0:40–1:00 (20m) — Official Docs:** Skim [Theme App Extensions Docs](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions).
- **1:00–2:40 (100m) — Build:** Run `shopify app generate extension` (`velora-stock-badge`), build `blocks/low-stock-badge.liquid` and `blocks/urgency-embed.liquid`, and add the block to VELORA's Horizon PDP in Theme Editor.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (add a variant-change `<script>` inside `low-stock-badge.liquid` so switching variants updates the badge dynamically).
- **3:20–3:45 (25m) — Debug & Test:** Test on a VELORA product with stock `<= 5`, a product with stock `> 5`, and a `0`-stock product; customize colors in Theme Editor.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `extensions/velora-stock-badge/` (`git commit -m "feat(day-135): add velora-stock-badge theme app extension"`).

#### 1. Plain-English Explanation & Key Terms Glossary
How does a Shopify app place a live widget (like *"Hurry — only 3 left in stock!"*) onto a merchant's storefront **without** editing or breaking their theme's Liquid files?

Using a **Theme App Extension**!
- **App Block (`"target": "section"`):** A drag-and-drop block merchants place inside a Product Page (PDP) section in the Theme Editor.
- **App Embed (`"target": "body"`):** A global on/off toggle under *Theme Settings → App embeds* for site-wide CSS, floating badges, or tracking scripts.
- **Clean Uninstall:** When a merchant uninstalls your app, Shopify automatically removes your Theme App Extension—zero leftover broken Liquid in their theme!

**Key Terms Glossary:**
- **Theme App Extension:** A sandboxed bundle of `.liquid` blocks, CSS, and JS hosted by Shopify that integrates cleanly into Online Store 2.0 / Horizon themes.
- **App Block:** A block inserted into a specific theme section (e.g., Product Information on the PDP).
- **App Embed:** A global snippet injected into `<body>` or `<head>`, toggled in Theme Settings.
- **`block.settings`:** Merchant-configurable options (colors, threshold, prefix text) defined in the block's `{% schema %}`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Product Stock <= Threshold] --> [Liquid App Block] --> [Storefront Pill: "Only 3 left"] --> [App Embed Pulse CSS]
```
Theme App Extensions are like magnetic fridge magnets for a storefront: merchants can drag your **Stock Alert Badge** onto any product page in the Theme Editor—or snap it off later—without ever touching or breaking a single line of the theme's own Liquid files.

#### 2. Real Example / Code / Exact Clicks
**Generate the Extension:**
```bash
shopify app generate extension
```
Select **Theme app extension** and name it `velora-stock-badge`.

**`extensions/velora-stock-badge/blocks/low-stock-badge.liquid`:**
```liquid
{% assign current_variant = product.selected_or_first_available_variant %}
{% assign qty = current_variant.inventory_quantity %}

{% if current_variant.inventory_management == 'shopify' %}
  {% if qty > 0 and qty <= block.settings.threshold %}
    <div
      class="velora-low-stock-badge"
      style="
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 600;
        background-color: {{ block.settings.bg_color }};
        color: {{ block.settings.text_color }};
      "
    >
      <span class="velora-pulse-dot">●</span>
      <span>{{ block.settings.prefix_text }} {{ qty }} left in stock</span>
    </div>
  {% elsif qty <= 0 and block.settings.show_sold_out %}
    <div
      class="velora-low-stock-badge"
      style="
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        font-size: 13px;
        font-weight: 600;
        background-color: #FEE2E2;
        color: #991B1B;
      "
    >
      <span>●</span>
      <span>Sold Out</span>
    </div>
  {% endif %}
{% endif %}

{% schema %}
{
  "name": "VELORA Low Stock Badge",
  "target": "section",
  "settings": [
    {
      "type": "range",
      "id": "threshold",
      "label": "Show badge when stock is at or below",
      "min": 1,
      "max": 20,
      "step": 1,
      "default": 5
    },
    {
      "type": "text",
      "id": "prefix_text",
      "label": "Badge prefix",
      "default": "Hurry — only"
    },
    {
      "type": "checkbox",
      "id": "show_sold_out",
      "label": "Show 'Sold Out' badge when 0",
      "default": true
    },
    {
      "type": "color",
      "id": "bg_color",
      "label": "Background color",
      "default": "#FEF3C7"
    },
    {
      "type": "color",
      "id": "text_color",
      "label": "Text color",
      "default": "#92400E"
    }
  ]
}
{% endschema %}
```

**`extensions/velora-stock-badge/blocks/urgency-embed.liquid` (App Embed):**
```liquid
<style>
  @keyframes veloraPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.35; }
  }
  .velora-pulse-dot {
    animation: veloraPulse 1.6s ease-in-out infinite;
  }
</style>

{% schema %}
{
  "name": "VELORA Urgency Pulse",
  "target": "body",
  "settings": []
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`{% assign current_variant = product.selected_or_first_available_variant %}`:** Grabs whichever variant (e.g., Size M) is currently selected on the Product Page, or defaults to the first available one.
2. **`{% if current_variant.inventory_management == 'shopify' %}`:** Makes sure we only show stock counts for products where Shopify is actually tracking inventory.
3. **`{{ block.settings.bg_color }}` & `{{ block.settings.threshold }}`:** Reads the live values the merchant picked in the Theme Editor sidebar (defined in `{% schema %}`).
4. **`"target": "section"` vs. `"target": "body"`:** `"section"` makes `low-stock-badge.liquid` a drag-and-drop block inside a product section; `"body"` makes `urgency-embed.liquid` a site-wide App Embed toggle that injects the `@keyframes veloraPulse` CSS animation.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run `shopify app generate extension` → choose **Theme app extension** → name it `velora-stock-badge`.
2. Replace the starter block with `blocks/low-stock-badge.liquid` and add `blocks/urgency-embed.liquid`.
3. Run `shopify app dev`.
4. Open `velora-fashion-dev` **Online Store → Themes → Customize** (Horizon theme):
   - Navigate to a **Default product** template.
   - Click **Add block → Apps → VELORA Low Stock Badge** and drag it right below the price.
   - Enable **VELORA Urgency Pulse** under **App embeds** (left sidebar) and click **Save**.

**Expected Output / How to Verify It Worked:**
- Viewing a VELORA product with `3` in stock displays the amber pill `"● Hurry — only 3 left in stock"` with a gentle pulsing dot.
- Viewing a product with `20` in stock hides the badge cleanly.

#### 3b. Exact Expected Terminal / Browser Output
```text
[shopify-cli] Pushing theme extension "velora-stock-badge" to draft...
✔ Extension "velora-stock-badge" preview is ready
```
On the storefront product page (`velora-fashion-dev.myshopify.com`), a product with `3` units renders the amber pill `● Hurry — only 3 left in stock` with a pulsing dot, while a product with `20` units renders nothing.

#### 4. 40-Minute Solo Practice Challenge
Add a small `<script>` inside `low-stock-badge.liquid` that listens for Horizon's variant `change` event (or `location.reload()` / `fetch(window.location.href + '&variant=' + variantId)`) so switching from Size S (stock: 20) to Size M (stock: 2) updates the badge without requiring a manual page refresh!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Wrap the badge markup in `extensions/velora-stock-badge/blocks/low-stock-badge.liquid` with a container `<div id="velora-badge-container-{{ block.id }}" ...>` and add this `<script>` right before `{% schema %}`:

```liquid
<div
  id="velora-badge-container-{{ block.id }}"
  data-threshold="{{ block.settings.threshold }}"
  data-prefix="{{ block.settings.prefix_text | escape }}"
  data-show-sold-out="{{ block.settings.show_sold_out }}"
  data-bg="{{ block.settings.bg_color }}"
  data-color="{{ block.settings.text_color }}"
>
  {% assign current_variant = product.selected_or_first_available_variant %}
  {% assign qty = current_variant.inventory_quantity %}
  {% if current_variant.inventory_management == 'shopify' %}
    {% if qty > 0 and qty <= block.settings.threshold %}
      <div
        class="velora-low-stock-badge"
        style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:600;background-color:{{ block.settings.bg_color }};color:{{ block.settings.text_color }};"
      >
        <span class="velora-pulse-dot">●</span>
        <span>{{ block.settings.prefix_text }} {{ qty }} left in stock</span>
      </div>
    {% elsif qty <= 0 and block.settings.show_sold_out %}
      <div
        class="velora-low-stock-badge"
        style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:600;background-color:#FEE2E2;color:#991B1B;"
      >
        <span>●</span>
        <span>Sold Out</span>
      </div>
    {% endif %}
  {% endif %}
</div>

<script>
  (() => {
    const container = document.getElementById("velora-badge-container-{{ block.id }}");
    if (!container) return;

    const variantStock = {
      {% for v in product.variants %}
        "{{ v.id }}": {
          tracked: {{ v.inventory_management == 'shopify' | json }},
          qty: {{ v.inventory_quantity | default: 0 }}
        }{% unless forloop.last %},{% endunless %}
      {% endfor %}
    };

    function renderBadge(variantId) {
      const info = variantStock[String(variantId)];
      if (!info || !info.tracked) {
        container.innerHTML = "";
        return;
      }

      const threshold = Number(container.dataset.threshold || 5);
      const prefix = container.dataset.prefix || "Hurry — only";
      const showSoldOut = container.dataset.showSoldOut === "true";

      if (info.qty > 0 && info.qty <= threshold) {
        container.innerHTML = `
          <div class="velora-low-stock-badge" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:600;background-color:${container.dataset.bg};color:${container.dataset.color};">
            <span class="velora-pulse-dot">●</span>
            <span>${prefix} ${info.qty} left in stock</span>
          </div>`;
      } else if (info.qty <= 0 && showSoldOut) {
        container.innerHTML = `
          <div class="velora-low-stock-badge" style="display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:13px;font-weight:600;background-color:#FEE2E2;color:#991B1B;">
            <span>●</span>
            <span>Sold Out</span>
          </div>`;
      } else {
        container.innerHTML = "";
      }
    }

    document.addEventListener("change", () => {
      const variantInput = document.querySelector('form[action*="/cart/add"] input[name="id"]');
      if (variantInput && variantInput.value) {
        renderBadge(variantInput.value);
      }
    });
  })();
</script>
```
Save, then switch between Size S (20 in stock) and Size M (2 in stock) on the VELORA product page—the badge appears and disappears immediately without reloading the page!

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Using the deprecated `ScriptTag` API instead of Theme App Extensions.  
  **Fix:** Always use Theme App Extensions (App Blocks / App Embeds) in 2026.
- **Mistake 2:** Badge never appears because `inventory_management` is `null` (Track quantity unchecked in Shopify Admin).  
  **Fix:** Ensure **Track quantity** is enabled on your test product in Shopify Admin.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Extension Preview Check:** Keep `shopify app dev` running and confirm the terminal shows `velora-stock-badge` pushed/synced to your dev store preview.
2. **Storefront 3-State Test:** Open a VELORA product page in Chrome:
   - Variant with `3` in stock → verify amber `"● Hurry — only 3 left in stock"` badge renders and dot pulses.
   - Variant with `20` in stock → verify badge disappears.
   - Variant with `0` in stock → verify red `"Sold Out"` badge renders.
3. **DevTools Elements Check:** Right-click the badge → **Inspect** (`F12`), confirm `.velora-low-stock-badge` is inside the product section and `@keyframes veloraPulse` is active on `.velora-pulse-dot` (if not pulsing, check **App embeds → VELORA Urgency Pulse** is toggled ON and saved).

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants refuse to install apps that inject messy Liquid snippets into their theme files because uninstalling leaves broken code behind; Theme App Extensions give clients drag-and-drop Theme Editor control and guarantee a spotless automatic cleanup on uninstall.
- **3-Question Quick Quiz:**
  1. What is the difference between `"target": "section"` (App Block) and `"target": "body"` (App Embed) in a Theme App Extension schema?
  2. Why do we check `{% if current_variant.inventory_management == 'shopify' %}` before displaying the low-stock badge?
  3. What happens to a Theme App Extension when a merchant uninstalls your app?

<details>
<summary>Check Quiz Answers</summary>

1. `"target": "section"` creates a drag-and-drop block inside a specific theme section (like Product Information), while `"target": "body"` creates a site-wide App Embed toggle under Theme Settings.
2. If Shopify isn't tracking inventory for that variant (`inventory_management` is `null`), `inventory_quantity` isn't meaningful and shouldn't trigger a false scarcity badge.
3. Shopify automatically removes the Theme App Extension from the storefront without leaving any orphaned Liquid or broken code in the merchant's theme.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: App Block & App Embed render on Horizon PDP | Badge shows dynamic low-stock, healthy, and sold-out states and is customizable in Theme Editor. | Preview `velora-fashion-dev` PDP across 3 variant stock states in Theme Editor. |
| Auth / Validation: Extension schema & Liquid settings validation | `shopify app dev` deploys extension schema cleanly with valid `settings` types and defaults. | Check `shopify app dev` output for zero extension validation warnings. |
| Edge / Error: Variant with `inventory_management` disabled or `0` stock | Liquid block falls back cleanly without breaking PDP layout or showing negative counts. | Select an untracked or `0`-stock variant on PDP and verify graceful badge text. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 135: Build velora-stock-badge Theme App Extension"
```

#### 6. End-of-Day Checklist
- [ ] `velora-stock-badge` Theme App Extension created with both an App Block and App Embed.
- [ ] Block added to VELORA's Horizon PDP and customizable in Theme Editor.
- [ ] Tested with low-stock, healthy-stock, and sold-out variants.

---

### Day 136 — Shopify Functions (Compiled to WebAssembly / Wasm)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `extensions/velora-outerwear-discount/src/run.graphql`, `extensions/velora-outerwear-discount/src/run.ts`, `extensions/velora-outerwear-discount/shopify.extension.toml`
- **CLI Tools:** `shopify app generate extension`, `shopify app dev`, `shopify app function build`
- **Admin / Storefront URLs:** `https://admin.shopify.com/store/velora-fashion-dev/discounts`, `https://velora-fashion-dev.myshopify.com/cart`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why Shopify Functions compile to WebAssembly (Wasm), the strict `< 256 kB` binary limit, `< 5ms` execution inside checkout, and why Functions must be 100% deterministic (no `fetch`, no `Date.now`).
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Functions Overview](https://shopify.dev/docs/api/functions) and [Discount Function API](https://shopify.dev/docs/api/functions/reference/discount).
- **1:00–2:40 (100m) — Build:** Run `shopify app generate extension` (`velora-outerwear-discount`), implement `src/run.graphql` and `src/run.ts`, compile with `shopify app dev`, and activate the Automatic App Discount in Shopify Admin.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (run `shopify app function build`, verify `.wasm` size `< 256 kB`, and test the **15% off for 4+ Outerwear** tier).
- **3:20–3:45 (25m) — Debug & Test:** Add 1, 2, and 4 products tagged `outerwear` to the VELORA cart and verify Checkout applies `0%`, `10%`, and `15%` automatically.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `extensions/velora-outerwear-discount/` (`git commit -m "feat(day-136): add Wasm outerwear bundle discount function"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Years ago, only Shopify Plus merchants could customize checkout discounts using legacy *Shopify Scripts* (written in Ruby). In **2026**, every Shopify plan supports **Shopify Functions**:
- Your discount or cart-transform code is compiled into **WebAssembly (Wasm)** (under a strict **256 kB** binary limit).
- Shopify runs your Wasm binary **directly inside Shopify's checkout servers** in under **5 milliseconds**!
- You can write Shopify Functions in **Rust** (`shopify_function`) for maximum speed and tiny Wasm size, **or** in **TypeScript/JavaScript** (`@shopify/shopify_function`, compiled to Wasm via **Javy**).

Today we build an automatic **VELORA Outerwear Bundle Discount**:
- **2–3 Outerwear items** in cart → **10% off** all Outerwear lines.
- **4+ Outerwear items** in cart → **15% off** all Outerwear lines.

**Key Terms Glossary:**
- **WebAssembly (Wasm):** A fast, sandboxed binary format that executes near-native speed inside Shopify's checkout infrastructure.
- **Javy:** The JavaScript-to-WebAssembly toolchain used by Shopify CLI to compile TypeScript/JS Functions into `.wasm`.
- **Input Query (`src/run.graphql`):** The exact GraphQL slice of cart/product data Shopify passes into your Function at checkout.
- **Deterministic Execution:** Shopify Functions cannot make network requests (`fetch`), read clocks, or use random numbers—given the same input JSON, they must always return the same output.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Cart JSON (src/run.graphql)] --> [Wasm Function (run.ts)] --> [Discount Operations JSON] --> [Shopify Checkout]
```
A Shopify Function is like a pocket calculator built right into Shopify's cash register: it runs offline in milliseconds (`Wasm`), reads the cart lines, and if it sees 2+ `outerwear` items, it hands the register a `10% off` slip without ever waiting on the internet.

#### 2. Real Example / Code / Exact Clicks
**Generate the Function:**
```bash
shopify app generate extension
```
Select **Discount** (or **Product Discount**), choose **TypeScript**, and name it `velora-outerwear-discount`.

**Input Query (`extensions/velora-outerwear-discount/src/run.graphql`):**
```graphql
query RunInput {
  cart {
    lines {
      id
      quantity
      merchandise {
        __typename
        ... on ProductVariant {
          id
          product {
            hasAnyTag(tags: ["outerwear", "Outerwear"])
          }
        }
      }
    }
  }
}
```

**Function Logic (`extensions/velora-outerwear-discount/src/run.ts`):**
```ts
import type { RunInput, FunctionRunResult } from "../generated/api";
import { DiscountApplicationStrategy } from "../generated/api";

const EMPTY_DISCOUNT: FunctionRunResult = {
  discountApplicationStrategy: DiscountApplicationStrategy.First,
  discounts: [],
};

export function run(input: RunInput): FunctionRunResult {
  const outerwearLines = input.cart.lines.filter(
    (line) =>
      line.merchandise.__typename === "ProductVariant" &&
      line.merchandise.product.hasAnyTag
  );

  const totalOuterwearQty = outerwearLines.reduce(
    (sum, line) => sum + line.quantity,
    0
  );

  if (totalOuterwearQty < 2) {
    return EMPTY_DISCOUNT;
  }

  const percentage = totalOuterwearQty >= 4 ? "15.0" : "10.0";
  const label =
    totalOuterwearQty >= 4
      ? "VELORA 15% Outerwear Bundle"
      : "VELORA 10% Outerwear Bundle";

  return {
    discountApplicationStrategy: DiscountApplicationStrategy.First,
    discounts: [
      {
        message: label,
        targets: outerwearLines.map((line) => ({
          cartLine: { id: line.id },
        })),
        value: {
          percentage: { value: percentage },
        },
      },
    ],
  };
}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`... on ProductVariant { product { hasAnyTag(tags: ["outerwear", "Outerwear"]) } }` in `run.graphql`:** Asks Shopify to tell your Function (`true`/`false`) whether each cart line's product has the `outerwear` tag.
2. **`input.cart.lines.filter(...)`:** Keeps only cart lines that are `ProductVariant`s with `hasAnyTag === true` so scarves or non-outerwear items don't get discounted.
3. **`outerwearLines.reduce((sum, line) => sum + line.quantity, 0)`:** Sums up the total quantity of outerwear items (e.g., 1 coat with `quantity: 2` counts as 2).
4. **`if (totalOuterwearQty < 2) return EMPTY_DISCOUNT;`:** Exits early with zero discounts if fewer than 2 outerwear items are in the cart.
5. **`targets: outerwearLines.map((line) => ({ cartLine: { id: line.id } }))`:** Tells Shopify Checkout to apply the `10.0%` or `15.0%` discount *only* to those specific outerwear cart lines.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run `shopify app generate extension` → choose **Discount** → **TypeScript** → name it `velora-outerwear-discount`.
2. Update `src/run.graphql` and `src/run.ts` with the code above.
3. Run `shopify app dev` (Shopify CLI compiles `src/run.ts` to `.wasm` automatically).
4. In `velora-fashion-dev` Shopify Admin → **Discounts** → **Create discount** → select your **velora-outerwear-discount** automatic app discount → **Save**.
5. Tag 2 VELORA coats with `outerwear` in Shopify Admin, add 2 to your cart on the storefront, and proceed to Checkout.

**Expected Output / How to Verify It Worked:**
- Cart & Checkout automatically display `VELORA 10% Outerwear Bundle` subtracting 10% from the outerwear lines (and non-outerwear items remain full price).

#### 3b. Exact Expected Terminal / Browser Output
```text
[shopify-cli] Building function "velora-outerwear-discount" (Javy -> Wasm)...
✔ Function compiled to dist/function.wasm (42.8 kB)
```
At checkout with 2 `outerwear`-tagged coats, the order summary displays the automatic discount line `VELORA 10% Outerwear Bundle (-10%)`.

#### 4. 40-Minute Solo Practice Challenge
1. `cd extensions/velora-outerwear-discount` and run `shopify app function build`.
2. Inspect the `dist/function.wasm` file size and confirm it is under `256 kB`.
3. Test adding 4 outerwear items to the VELORA cart and verify Checkout switches automatically to `VELORA 15% Outerwear Bundle`!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Build & Check Wasm Size in PowerShell:**
   ```powershell
   cd extensions\velora-outerwear-discount
   shopify app function build
   Get-ChildItem .\dist\*.wasm | Select-Object Name, @{Name="SizeKB";Expression={[math]::Round($_.Length / 1KB, 2)}}
   ```
   Confirm `SizeKB` is well below `256` (typically ~45–90 KB for TypeScript/Javy).

2. **Test the 15% Tier in Storefront Checkout:**
   - Return to `velora-fashion-dev.myshopify.com` storefront.
   - Increase the `outerwear`-tagged product quantity in the cart from `2` to `4` (or add 2 more outerwear items).
   - Proceed to Checkout: the discount line updates automatically from `VELORA 10% Outerwear Bundle` to `VELORA 15% Outerwear Bundle`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Using `fetch()` or `setTimeout()` inside `src/run.ts`.  
  **Fix:** Shopify Functions are pure Wasm with no network/timer APIs; all inputs must be queried in `src/run.graphql`.
- **Mistake 2:** Creating the extension but forgetting to activate it in **Shopify Admin → Discounts**.  
  **Fix:** A Function only runs at checkout after you create an Automatic (or Code) Discount backed by that Function in Admin.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Wasm Compile & Size Check:** From `extensions\velora-outerwear-discount`, run `shopify app function build` and confirm `dist\function.wasm` is `< 256 KB`.
2. **Checkout 3-Tier Test:** On `velora-fashion-dev.myshopify.com`, test with `1`, `2`, and `4` `outerwear`-tagged items in the cart and confirm Checkout shows:
   - `1` item → no discount
   - `2` items → `VELORA 10% Outerwear Bundle`
   - `4` items → `VELORA 15% Outerwear Bundle`
3. **Function Run Logs Check:** In `shopify app dev` terminal output (or Shopify Partners Dashboard → **App → Extensions → velora-outerwear-discount → Function runs**), inspect the JSON input/output and confirm execution time is `< 5ms`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Standard Shopify discounts can't express custom tiered bundle rules targeting specific product tags without workarounds; Shopify Functions run natively inside Shopify's checkout in under 5ms on *every* Shopify plan (not just Plus), unlocking high-value custom discount projects.
- **3-Question Quick Quiz:**
  1. Why can't a Shopify Function call `fetch()` or `setTimeout()` inside `src/run.ts`?
  2. What is the maximum compiled `.wasm` binary size limit for a Shopify Function?
  3. After deploying or running `shopify app dev` for a Discount Function, what extra step in Shopify Admin is required before it applies at checkout?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify Functions compile to deterministic WebAssembly (Wasm) sandboxed inside Shopify's checkout servers, with no network or timer APIs.
2. Under `256 kB`.
3. You must create and activate an Automatic (or Code) Discount backed by that Function under **Shopify Admin → Discounts**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Automatic 10% (2+ items) & 15% (4+ items) discounts | Function compiles to `.wasm` under 256 kB and applies tiered discounts in VELORA cart/checkout. | Add 2 then 4 qualifying outerwear items to cart on `velora-fashion-dev` and verify discount. |
| Auth / Validation: Wasm binary size & Function input/output schema | Compiled `.wasm` stays under 256 kB and returns valid `FunctionRunResult` JSON. | Check `.wasm` file size after build and run Function unit tests. |
| Edge / Error: Cart with 1 qualifying item or mixed non-qualifying items | Function returns empty `discounts: []` (0% discount) without errors at checkout. | Test cart with 1 outerwear item + non-qualifying items and verify no discount applies. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 136: Build velora-outerwear-discount Shopify Function (Wasm)"
```

#### 6. End-of-Day Checklist
- [ ] `velora-outerwear-discount` compiles cleanly to `.wasm` under 256 kB.
- [ ] Automatic 10% (2+ items) and 15% (4+ items) discounts apply in VELORA cart & checkout.

---

### Day 137 — Billing API, Distribution & Plan Limits

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `app/shopify.server.ts` (edit), `app/routes/app.billing.tsx` (new), `app/routes/app.tsx` (edit), `app/routes/app.inventory.tsx` (edit)
- **CLI Tools:** `npm run check`, `shopify app dev`
- **Admin / App URLs:** `/app/billing`, `/app/inventory`, Shopify's hosted **Approve subscription** page

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand Custom App vs. Public App distribution, why Public Apps must use the Shopify Billing API (never Stripe), and how `isTest` works on dev stores.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify App Billing Docs](https://shopify.dev/docs/apps/launch/billing) and [`@shopify/shopify-app-react-router` Billing API](https://shopify.dev/docs/api/shopify-app-react-router/v1/apis/billing).
- **1:00–2:40 (100m) — Build:** Configure `PRO_PLAN` (`$19/30 days`) in `app/shopify.server.ts`, create `app/routes/app.billing.tsx`, and add `<s-link href="/app/billing">Billing</s-link>` to `app/routes/app.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (gate **Bulk Inventory Updates** in `app/routes/app.inventory.tsx` behind `PRO_PLAN` when `hasActivePayment` is false).
- **3:20–3:45 (25m) — Debug & Test:** Click **Upgrade to Pro**, approve the test charge on Shopify's official billing screen, and verify `/app/billing` shows `Active: VELORA Pro Plan` and Pro features unlock.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-137): add Shopify Billing API pro plan and feature gating"`).

#### 1. Plain-English Explanation & Key Terms Glossary
If you build an app for a single client, you choose **Custom App** distribution (no App Store review, you invoice the client directly). If you sell your app to merchants on the Shopify App Store, you choose **Public App** distribution and **must** use the **Shopify Billing API** (Shopify requires all recurring app charges to go through their unified invoice).

With `@shopify/shopify-app-react-router`, billing is built into `shopify.server.ts`:
- `billing.check({ plans: [PRO_PLAN], isTest })` checks if the store has an active subscription.
- `billing.request({ plan: PRO_PLAN, isTest })` redirects the merchant to Shopify's official **Approve Subscription** screen.
- **`isTest: true`** lets you test the entire approval flow on `velora-fashion-dev` without spending real money!

**Key Terms Glossary:**
- **Billing API:** Shopify's native subscription/usage-charge system that bills merchants on their monthly Shopify invoice.
- **`isTest` Flag:** Set via `process.env.SHOPIFY_BILLING_TEST === "true"` in dev/staging so test stores can approve charges without real credit cards.
- **Feature Gating:** Checking `hasActivePayment` in a `loader`/`action` to unlock Pro features (`Bulk Updates`, `CSV Export`) only for subscribed stores.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Upgrade to Pro] --> [billing.request(isTest)] --> [Shopify Approval Screen] --> [billing.check() -> Active]
```
The Billing API is like a movie-theater ticket booth run by Shopify itself: your app sends the merchant to Shopify's official confirmation screen, and once they click **Approve**, `billing.check()` hands them a stamped `ACTIVE` ticket that unlocks Pro features.

#### 2. Real Example / Code / Exact Clicks
**Complete `app/shopify.server.ts` (with `PRO_PLAN` Billing Configuration):**
```ts
import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  BillingInterval,
  shopifyApp,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";

export const PRO_PLAN = "VELORA Pro Plan";

const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.October26,
  scopes: process.env.SCOPES?.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  sessionStorage: new PrismaSessionStorage(prisma),
  distribution: AppDistribution.AppStore,
  billing: {
    [PRO_PLAN]: {
      lineItems: [
        {
          amount: 19,
          currencyCode: "USD",
          interval: BillingInterval.Every30Days,
        },
      ],
    },
  },
  future: {
    expiringOfflineAccessTokens: true,
  },
});

export default shopify;
export const apiVersion = ApiVersion.October26;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;
```

**`app/routes/app.billing.tsx`:**
```tsx
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { Form, useLoaderData } from "react-router";
import { authenticate, PRO_PLAN } from "../shopify.server";

const isTestBilling = process.env.SHOPIFY_BILLING_TEST !== "false";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { billing } = await authenticate.admin(request);
  const { hasActivePayment, appSubscriptions } = await billing.check({
    plans: [PRO_PLAN],
    isTest: isTestBilling,
  });

  return { hasActivePayment, subscription: appSubscriptions[0] ?? null };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { billing } = await authenticate.admin(request);
  await billing.request({
    plan: PRO_PLAN,
    isTest: isTestBilling,
  });
  return null;
};

export default function BillingPage() {
  const { hasActivePayment, subscription } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Plans & Billing">
      <s-layout>
        <s-layout-section>
          <s-card heading="Free Plan">
            <s-stack direction="block" gap="small">
              <s-text>$0 / month</s-text>
              <s-text tone="subdued">Dashboard KPIs, Search & Filters, Single-Row Edits, Per-SKU Rules</s-text>
              {!hasActivePayment && <s-badge tone="info">Current Plan</s-badge>}
            </s-stack>
          </s-card>
        </s-layout-section>

        <s-layout-section>
          <s-card heading="VELORA Pro Plan">
            <s-stack direction="block" gap="small">
              <s-text>$19 / 30 days</s-text>
              <s-text tone="subdued">Includes Bulk Inventory Updates & Filtered CSV Exports</s-text>
              {hasActivePayment ? (
                <s-badge tone="success">Active ({subscription?.status ?? "ACTIVE"})</s-badge>
              ) : (
                <Form method="post">
                  <s-button type="submit" variant="primary">
                    Upgrade to Pro (Test Mode)
                  </s-button>
                </Form>
              )}
            </s-stack>
          </s-card>
        </s-layout-section>
      </s-layout>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`billing: { [PRO_PLAN]: { lineItems: [{ amount: 19, currencyCode: "USD", interval: BillingInterval.Every30Days }] } }`:** Registers your `$19/month` subscription plan inside `shopifyApp()` so Shopify knows its price and billing cycle.
2. **`const isTestBilling = process.env.SHOPIFY_BILLING_TEST !== "false";`:** Keeps test billing enabled in development unless explicitly turned off in production.
3. **`await billing.check({ plans: [PRO_PLAN], isTest: isTestBilling })`:** Queries Shopify to see if the current store has an active `VELORA Pro Plan` subscription (`hasActivePayment` boolean).
4. **`await billing.request({ plan: PRO_PLAN, isTest: isTestBilling })`:** Creates a charge with Shopify and redirects the merchant to Shopify's official **Approve subscription** page.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `PRO_PLAN` and `billing` config to `app/shopify.server.ts`.
2. Create `app/routes/app.billing.tsx` and add `<s-link href="/app/billing">Billing</s-link>` to `app/routes/app.tsx`.
3. Open **Billing** inside `velora-fashion-dev` and click **Upgrade to Pro (Test Mode)**.
4. Approve the test subscription on Shopify's official confirmation screen.

**Expected Output / How to Verify It Worked:**
- Shopify redirects you back to `/app/billing` showing a green badge `Active (ACTIVE)`.

#### 3b. Exact Expected Terminal / Browser Output
```text
[Billing] Store velora-fashion-dev.myshopify.com: hasActivePayment=true, plan="Pro Plan"
[react-router] GET /app/billing?charge_id=3190284712 200 (84ms)
```
In Shopify Admin, `/app/billing` displays the green status badge `Active (ACTIVE)`.

#### 4. 40-Minute Solo Practice Challenge
Gate **Bulk Inventory Updates** in `app/routes/app.inventory.tsx`:
1. Call `billing.check({ plans: [PRO_PLAN], isTest: isTestBilling })` in the `loader` and return `hasProPlan: hasActivePayment`.
2. If `!hasProPlan`, display an `<s-banner tone="info">` with a `<s-button href="/app/billing">Upgrade to Pro</s-button>` instead of the Bulk Update bar (and reject `intent === "bulk_update"` in `action` with `{ ok: false, error: "Pro Plan required." }`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **In `app/routes/app.inventory.tsx` `loader`:**
   ```ts
   import { authenticate, PRO_PLAN } from "../shopify.server";
   const isTestBilling = process.env.SHOPIFY_BILLING_TEST !== "false";

   export const loader = async ({ request }: LoaderFunctionArgs) => {
     const { admin, session, billing } = await authenticate.admin(request);
     const { hasActivePayment } = await billing.check({
       plans: [PRO_PLAN],
       isTest: isTestBilling,
     });
     // ... existing Promise.all(...)
     return { /* existing fields */, hasProPlan: hasActivePayment };
   };
   ```

2. **In `app/routes/app.inventory.tsx` `action` (`intent === "bulk_update"`):**
   ```ts
   const { admin, session, billing } = await authenticate.admin(request);
   // Inside if (intent === "bulk_update"):
   const { hasActivePayment } = await billing.check({
     plans: [PRO_PLAN],
     isTest: isTestBilling,
   });
   if (!hasActivePayment) {
     return data({ ok: false, error: "VELORA Pro Plan required for bulk updates." }, { status: 402 });
   }
   ```

3. **In `InventoryPage` JSX:**
   ```tsx
   {selectedIds.size > 0 && (
     hasProPlan ? (
       <s-card heading={`Bulk Update (${selectedIds.size} selected)`}>
         {/* existing bulk update form */}
       </s-card>
     ) : (
       <s-banner tone="info" heading="Bulk Updates require VELORA Pro">
         <s-stack direction="inline" gap="small">
           <s-text>Upgrade to edit multiple variants in one click.</s-text>
           <s-button href="/app/billing" variant="primary">Upgrade to Pro</s-button>
         </s-stack>
       </s-banner>
     )
   )}
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Hardcoding `isTest: false` in development—Shopify rejects real charges on development stores!  
  **Fix:** Control `isTest` via `process.env.SHOPIFY_BILLING_TEST` so dev stores always use test mode.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Free Plan Gate Check:** Before upgrading, open `/app/inventory`, check 2 variants, and verify the **Bulk Updates require VELORA Pro** `<s-banner>` appears instead of the Bulk Update form.
2. **Test Charge Approval Check:** Open `/app/billing`, click **Upgrade to Pro (Test Mode)**, and approve the charge on Shopify's confirmation page. Verify you are redirected back to `/app/billing` with the green `Active (ACTIVE)` badge.
3. **Pro Unlock Check:** Return to `/app/inventory`, check 2 variants, and confirm the full **Bulk Update** form is now unlocked.
4. **Type Check:** Run `npm run check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Public Shopify App Store apps are legally required to use Shopify's Billing API (not Stripe) for recurring subscriptions, and SaaS founders rely on clean server-side `billing.check()` gating to monetize Pro tiers without leaking paid actions.
- **3-Question Quick Quiz:**
  1. When should you use Custom App distribution vs. Public App distribution with the Shopify Billing API?
  2. Why must `billing.check()` also run inside `action` (not just `loader`) before executing `bulk_update`?
  3. How do you test subscriptions on `velora-fashion-dev` without using a real credit card?

<details>
<summary>Check Quiz Answers</summary>

1. Use Custom App distribution when building for a single client (invoiced directly); use Public App distribution + Shopify Billing API when listing on the Shopify App Store.
2. Hiding the UI button alone doesn't stop forged `POST` requests—gating inside `action` enforces the Pro Plan requirement on the server.
3. Pass `isTest: true` (controlled via `process.env.SHOPIFY_BILLING_TEST`) to `billing.check` and `billing.request`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Merchant approves `PRO_PLAN` ($19/30 days) test charge | `app/shopify.server.ts` creates test subscription; `hasActivePayment` unlocks Pro features. | Approve the test charge in `velora-fashion-dev` and access Bulk Updates / CSV Export. |
| Auth / Validation: Unpaid merchant accessing Pro routes | `hasActivePayment` check blocks `/app/export.csv` or Bulk Updates and prompts upgrade. | Test with a store lacking an active `PRO_PLAN` subscription and verify gated UI/redirect. |
| Edge / Error: Merchant declines billing confirmation screen | App returns cleanly to `/app` with a clear message instead of throwing an unhandled `500`. | Click Cancel/Decline on Shopify's test billing screen and verify graceful return. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 137: Implement Shopify Billing API and Pro plan gating"
```

#### 6. End-of-Day Checklist
- [ ] Billing API configured in `app/shopify.server.ts` with `PRO_PLAN` (`$19/30 days`).
- [ ] Merchant can approve the test subscription on Shopify's billing screen.
- [ ] Pro features (`Bulk Updates` / `CSV Export`) gated cleanly behind `hasActivePayment`.

---

### Day 138 — Automated Testing (Vitest & Playwright)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `package.json` (edit `"test"` script), `app/utils/__tests__/inventory-metrics.test.ts` (new), `app/routes/privacy.tsx` (new), `tests/smoke.spec.ts` (new), `extensions/velora-outerwear-discount/src/__tests__/run.test.ts` (new)
- **CLI Tools:** `npm install -D vitest`, `npx vitest run`, `npm init playwright@latest`, `npx playwright test`, `npm run build`, `npm run start`
- **Local URLs:** `http://localhost:3000/privacy`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand the Testing Pyramid (fast **Vitest** unit tests for pure helpers & Shopify Functions vs. **Playwright** E2E smoke tests for live HTTP/DOM checks).
- **0:40–1:00 (20m) — Official Docs:** Skim [Vitest Getting Started](https://vitest.dev/guide/) and [Playwright Docs](https://playwright.dev/docs/intro).
- **1:00–2:40 (100m) — Build:** Install `vitest`, add `"test": "vitest run"` to `package.json`, write `app/utils/__tests__/inventory-metrics.test.ts`, create `app/routes/privacy.tsx`, install Playwright, and create `tests/smoke.spec.ts`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (write 4 Vitest unit tests for `extensions/velora-outerwear-discount/src/run.ts` covering 0, 1, 2, and 4 outerwear items).
- **3:20–3:45 (25m) — Debug & Test:** Run `npx vitest run` and `npx playwright test` and verify 100% pass rate.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit tests (`git commit -m "test(day-138): add vitest unit tests and playwright smoke test"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Manual clicking works when an app has 2 pages. When it has 8 routes, webhooks, CSV exports, and Wasm discount logic, you need **automated tests** that verify everything in seconds before every deploy:
- **Vitest (Unit Tests):** Tests pure TypeScript functions (`computeInventoryKpis`, `escapeCsvCell`, and your Shopify Function `run()`) in milliseconds without starting a server or browser.
- **Playwright (End-to-End Smoke Tests):** Launches a real headless Chromium browser to verify public routes (`/privacy`, health checks) return `200 OK` and render expected content.

**Key Terms Glossary:**
- **Unit Test:** Testing a single function in isolation with controlled inputs and `expect(result).toEqual(...)` assertions.
- **Smoke Test:** A fast browser check confirming the server boots and key pages render without `500` errors.
- **Pure Function:** A function with no side effects (no DB, no network)—why we extracted `inventory-metrics.server.ts` and `csv.server.ts` earlier!

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Pure Helpers] --> [npx vitest run (Unit Tests)]
[Built Server] --> [npx playwright test (Browser Smoke)]
```
Vitest is like testing a car's brakes on a workbench, while Playwright is like sitting in the driver's seat and turning the key: together they prove your math helpers are exact and your real server boots without crashing.

#### 2. Real Example / Code / Exact Clicks
**Install Vitest:**
```bash
npm install -D vitest
```

**`app/utils/__tests__/inventory-metrics.test.ts`:**
```ts
import { describe, it, expect } from "vitest";
import { computeInventoryKpis } from "../inventory-metrics.server";
import { escapeCsvCell, buildInventoryCsv } from "../csv.server";

describe("computeInventoryKpis", () => {
  it("counts out-of-stock, low-stock, and healthy variants using custom thresholds", () => {
    const custom = new Map<string, number>([["v2", 10]]);
    const result = computeInventoryKpis(
      [
        { variantId: "v1", quantity: 0 },
        { variantId: "v2", quantity: 8 },
        { variantId: "v3", quantity: 12 },
      ],
      5,
      custom
    );

    expect(result).toEqual({
      totalVariants: 3,
      outOfStock: 1,
      lowStock: 1,
      healthy: 1,
    });
  });
});

describe("CSV utilities", () => {
  it("escapes commas, quotes, and formula injection prefixes", () => {
    expect(escapeCsvCell('Coat, "Camel"')).toBe('"Coat, ""Camel"""');
    expect(escapeCsvCell("=SUM(A1:A2)")).toBe("\"'=SUM(A1:A2)\"");
  });

  it("builds valid CRLF-separated CSV output", () => {
    const csv = buildInventoryCsv([
      { product: "Trench", variant: "M", sku: "VLR-1", price: "189.00", quantity: 4, status: "low" },
    ]);
    expect(csv).toContain("Product,Variant,SKU,Price,Quantity,Status");
    expect(csv).toContain('"Trench","M","VLR-1","189.00","4","low"');
  });
});
```

**`tests/smoke.spec.ts` (Playwright):**
```ts
import { test, expect } from "@playwright/test";

test("privacy page loads with 200 OK", async ({ page }) => {
  const response = await page.goto("http://localhost:3000/privacy");
  expect(response?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText("Privacy Policy");
});
```

**Line-by-Line Plain-English Walkthrough:**
1. **`describe("computeInventoryKpis", () => { it("...", () => { ... }); });`:** Groups related unit tests together so Vitest prints a readable report of what passed or failed.
2. **`expect(result).toEqual({ totalVariants: 3, outOfStock: 1, lowStock: 1, healthy: 1 });`:** Asserts that `v2` (quantity `8`) is counted as `lowStock` because its custom threshold is `10`, even though the default is `5`.
3. **`expect(escapeCsvCell("=SUM(A1:A2)")).toBe("\"'=SUM(A1:A2)\"");`:** Proves formula-injection protection works before any merchant ever opens a CSV in Excel.
4. **`await page.goto("http://localhost:3000/privacy");`:** Launches a real headless browser via Playwright, checks HTTP status `200`, and verifies the `<h1>` contains `"Privacy Policy"`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run `npm install -D vitest` and add `"test": "vitest run"` to `package.json`.
2. Create `app/utils/__tests__/inventory-metrics.test.ts` and run `npx vitest run`.
3. Create `app/routes/privacy.tsx` (using the Privacy Policy component from Day 140), build (`npm run build`), start the server (`npm run start`), install Playwright (`npm init playwright@latest`), create `tests/smoke.spec.ts`, and run `npx playwright test`.

**Expected Output / How to Verify It Worked:**
- `npx vitest run` prints `Test Files  1 passed` / `3 passed`.
- `npx playwright test` prints `1 passed`.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx vitest run
 ✓ app/utils/__tests__/inventory-metrics.test.ts (3 tests) 6ms
 Test Files  1 passed (1)
      Tests  3 passed (3)

$ npx playwright test
 Running 1 test using 1 worker
  1 passed (1.4s)
```

#### 4. 40-Minute Solo Practice Challenge
Add `extensions/velora-outerwear-discount/src/__tests__/run.test.ts` and write 4 Vitest cases for `run(input)`:
1. `0` outerwear items → `discounts: []`
2. `1` outerwear item → `discounts: []`
3. `2` outerwear items → `10.0%` discount targeting only the outerwear lines
4. `4` outerwear items → `15.0%` discount targeting only the outerwear lines!
Run `npx vitest run` and confirm all tests pass.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `extensions/velora-outerwear-discount/src/__tests__/run.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { run } from "../run";
import type { RunInput } from "../../generated/api";

function makeInput(lines: Array<{ id: string; qty: number; isOuterwear: boolean }>): RunInput {
  return {
    cart: {
      lines: lines.map((l) => ({
        id: l.id,
        quantity: l.qty,
        merchandise: {
          __typename: "ProductVariant",
          id: `gid://shopify/ProductVariant/${l.id}`,
          product: {
            hasAnyTag: l.isOuterwear,
          },
        },
      })),
    },
  };
}

describe("velora-outerwear-discount Function", () => {
  it("returns no discount when 0 outerwear items are in cart", () => {
    const res = run(makeInput([{ id: "1", qty: 3, isOuterwear: false }]));
    expect(res.discounts).toEqual([]);
  });

  it("returns no discount when only 1 outerwear item is in cart", () => {
    const res = run(makeInput([{ id: "1", qty: 1, isOuterwear: true }]));
    expect(res.discounts).toEqual([]);
  });

  it("applies 10.0% discount to outerwear lines only when 2 outerwear items are in cart", () => {
    const res = run(
      makeInput([
        { id: "coat-1", qty: 2, isOuterwear: true },
        { id: "scarf-1", qty: 1, isOuterwear: false },
      ])
    );
    expect(res.discounts).toHaveLength(1);
    expect(res.discounts[0].value).toEqual({ percentage: { value: "10.0" } });
    expect(res.discounts[0].targets).toEqual([{ cartLine: { id: "coat-1" } }]);
  });

  it("applies 15.0% discount when 4+ outerwear items are in cart", () => {
    const res = run(
      makeInput([
        { id: "coat-1", qty: 2, isOuterwear: true },
        { id: "coat-2", qty: 2, isOuterwear: true },
      ])
    );
    expect(res.discounts).toHaveLength(1);
    expect(res.discounts[0].value).toEqual({ percentage: { value: "15.0" } });
    expect(res.discounts[0].targets).toEqual([
      { cartLine: { id: "coat-1" } },
      { cartLine: { id: "coat-2" } },
    ]);
  });
});
```
Run `npx vitest run` from the project root and confirm both test files (`7` total tests) pass.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Trying to unit-test a full `loader` with `authenticate.admin` before extracting pure business logic.  
  **Fix:** Keep math, CSV formatting, and filter logic in pure helper files (`*.server.ts`) so Vitest can test them cleanly without mocking HTTP requests.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Vitest Suite:** Run `npx vitest run` and verify `2` test files and `7` tests pass (`computeInventoryKpis`, `CSV utilities`, and `velora-outerwear-discount Function`).
2. **Playwright Server Check:** In Terminal 1 run `npm run build && npm run start` (confirm it listens on port `3000`); in Terminal 2 run `npx playwright test` and verify `1 passed`.
3. **Playwright Debug Tip:** If `tests/smoke.spec.ts` fails with `ERR_CONNECTION_REFUSED`, verify Terminal 1 is still running `npm run start` on `http://localhost:3000` (or configure `webServer` in `playwright.config.ts`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies and senior teams require automated tests before deploying updates to live stores—catching a broken discount tier or CSV formula regression in milliseconds with Vitest prevents costly production incidents.
- **3-Question Quick Quiz:**
  1. Why is it much easier to unit-test `computeInventoryKpis` and `run()` with Vitest than testing a full React Router `loader`?
  2. What does our Playwright smoke test verify against the running production server?
  3. Which 4 edge cases should your Shopify Function unit tests cover for `velora-outerwear-discount`?

<details>
<summary>Check Quiz Answers</summary>

1. Pure functions have zero database, HTTP, or `authenticate.admin` side effects, so they run in milliseconds with plain input/output assertions.
2. That the built server boots cleanly and public routes like `/privacy` return HTTP `200` with the expected heading in a real browser.
3. `0` outerwear items (no discount), `1` outerwear item (no discount), `2` outerwear items (`10.0%` on outerwear lines only), and `4+` outerwear items (`15.0%`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `npx vitest run` & `npx playwright test` pass | 100% of unit tests (metrics, CSV, Shopify Function) and Playwright smoke test pass. | Run `npx vitest run` and `npx playwright test` in PowerShell. |
| Auth / Validation: Unauthenticated route protection tested | Smoke/unit tests assert protected routes do not leak merchant data without auth. | Verify Playwright/Vitest checks unauthenticated redirect or status behavior. |
| Edge / Error: Edge inputs in metrics/CSV/Function unit tests | Tests cover 0-stock, empty arrays, and boundary quantities (1, 2, 4 items). | Inspect `npx vitest run` output to confirm zero skipped tests. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 138: Add Vitest unit tests and Playwright smoke tests"
```

#### 6. End-of-Day Checklist
- [ ] `npx vitest run` passes 100% of unit tests (metrics, CSV, and Shopify Function).
- [ ] Playwright smoke test installed and passing.

---

### Day 139 — Live Cloud Deployment (Railway / Render) & `shopify app deploy`

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Edit:** `shopify.app.toml` (`application_url`, `[auth] redirect_urls`), `package.json` (start script)
- **CLI Tools:** `npx prisma migrate deploy`, `shopify app deploy`, `git push`
- **Cloud / Admin Dashboards:** Railway or Render Dashboard (**Variables** & **Deploy Logs**), Shopify Partners Dashboard, `https://admin.shopify.com/store/velora-fashion-dev`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand cloud hosting (Railway/Render), managed PostgreSQL, `prisma migrate deploy` vs. `prisma migrate dev`, and how `shopify app deploy` publishes extensions + webhooks.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify App Deployment Docs](https://shopify.dev/docs/apps/launch/deployment/deploy-web-app) and [`shopify app deploy` CLI Reference](https://shopify.dev/docs/api/shopify-cli/app/app-deploy).
- **1:00–2:40 (100m) — Build:** Provision Railway/Render + PostgreSQL, set production env vars (`SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SCOPES`, `SHOPIFY_APP_URL`, `DATABASE_URL`), update `shopify.app.toml`, and run `shopify app deploy`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (stop `shopify app dev` completely, edit stock in Shopify Admin, and watch the live webhook hit your cloud server logs with `200 OK`).
- **3:20–3:45 (25m) — Debug & Test:** Open `velora-fashion-dev` Shopify Admin and test every route (`/app`, `/app/inventory`, `/app/reports`, `/app/activity`, `/app/billing`) running 100% from the cloud!
- **3:45–4:00 (15m) — Document & Git Commit:** Commit updated `shopify.app.toml` (`git commit -m "chore(day-139): configure production URLs and deploy to cloud"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Right now, your app only works while your laptop is awake and `shopify app dev` is running. Today you move **VELORA Smart Inventory Manager** onto a real 24/7 cloud server (**Railway** or **Render**) with a managed PostgreSQL database, and publish your app version + extensions with **`shopify app deploy`**.

**Key Terms Glossary:**
- **`prisma migrate deploy`:** The production-safe migration command that applies pending SQL migrations to your cloud Postgres without ever resetting data.
- **`SHOPIFY_APP_URL`:** Your live HTTPS domain (`https://velora-inventory.up.railway.app`)—must match `application_url` in `shopify.app.toml` with **no trailing slash**.
- **`shopify app deploy`:** Pushes your `shopify.app.toml` (URLs, scopes, declarative webhooks), Theme App Extension (`velora-stock-badge`), and Wasm Shopify Function (`velora-outerwear-discount`) to Shopify's production infrastructure.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[GitHub Repo] --> [Railway/Render (prisma migrate deploy + start)] --> [shopify app deploy] --> [Live Cloud App]
```
Deploying to the cloud is like moving your food truck out of your driveway and into a permanent downtown kitchen: Railway/Render runs your Node.js server 24/7 with managed Postgres, and `shopify app deploy` updates Shopify's directory with your new permanent address.

#### 2. Real Example / Code / Exact Clicks
**Required Production Environment Variables on Railway / Render:**
```env
DATABASE_URL=postgresql://...          # Provided automatically by Railway/Render Postgres
SHOPIFY_API_KEY=...                    # From Shopify Partners Dashboard
SHOPIFY_API_SECRET=...                 # From Shopify Partners Dashboard
SCOPES=read_products,read_inventory,write_inventory,read_orders
SHOPIFY_APP_URL=https://velora-inventory.up.railway.app
SHOPIFY_BILLING_TEST=true              # Keep true while testing on dev stores!
NODE_ENV=production
```

**Production Start Command (in `package.json` or Railway/Render settings):**
```bash
npx prisma migrate deploy && npm run start
```

**Deploy App Config & Extensions to Shopify:**
```bash
shopify app deploy
```

**Line-by-Line Plain-English Walkthrough:**
1. **`DATABASE_URL=postgresql://...`:** Points Prisma at your cloud PostgreSQL database instead of your local laptop database.
2. **`SHOPIFY_APP_URL=https://...`:** Tells `@shopify/shopify-app-react-router` your live public HTTPS address for OAuth callbacks and embedded app checks (must have no trailing `/`).
3. **`npx prisma migrate deploy && npm run start`:** Every time the cloud container boots, it first applies any new database migrations safely, then starts the React Router production server.
4. **`shopify app deploy`:** Uploads your `shopify.app.toml` URLs/webhooks, your Liquid Theme App Extension, and your compiled Wasm Function to Shopify's servers so your app works 24/7 with your laptop off.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create a new project on **Railway** (or **Render**), connect your `velora-smart-inventory` GitHub repo, and add a **PostgreSQL** service.
2. Add all required environment variables in the cloud host's **Variables** tab.
3. Ensure the start command runs `npx prisma migrate deploy && npm run start` and wait for the build (`Dockerfile` / `npm run build`) to turn **Active / Live**.
4. Update `shopify.app.toml` locally with your live `application_url` and `[auth] redirect_urls` (`https://<your-domain>/auth/callback`, `https://<your-domain>/auth/shopify/callback`, `https://<your-domain>/api/auth/callback`).
5. Run `shopify app deploy` in your terminal and confirm `New version released`.
6. **Stop `shopify app dev` completely** (`Ctrl+C`), open `velora-fashion-dev` Shopify Admin, and open **VELORA Smart Inventory**.

**Expected Output / How to Verify It Worked:**
- Your app loads inside `velora-fashion-dev` with `shopify app dev` turned OFF.
- Theme App Extension (`velora-stock-badge`) and Wasm Discount (`velora-outerwear-discount`) are live on Shopify's CDN.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify app deploy
╭─ success ────────────────────────────────────────────────────────────────────╮
│  New version released to users: velora-smart-inventory-1                     │
│  ✔ velora-stock-badge (Theme App Extension)                                  │
│  ✔ velora-outerwear-discount (Shopify Function)                              │
╰──────────────────────────────────────────────────────────────────────────────╯
```
With `shopify app dev` stopped, opening **VELORA Smart Inventory** inside `velora-fashion-dev` loads directly from your live Railway/Render HTTPS domain.

#### 4. 40-Minute Solo Practice Challenge
Trigger a **live production webhook** without `shopify app dev`:
1. Edit a product's stock quantity directly in `velora-fashion-dev` **Shopify Admin → Products**.
2. Open your Railway/Render **Deploy Logs** and watch `[Webhook] INVENTORY_LEVELS_UPDATE from velora-fashion-dev.myshopify.com` appear in real time!
3. Open `/app/activity` in your cloud app and confirm the `webhook_sync` row is saved in your cloud PostgreSQL database.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Edit Stock in Shopify Admin:**
   Open `velora-fashion-dev` **Shopify Admin → Products** → select any tracked product → change its Available quantity (e.g., from `10` to `9`) → click **Save**.
2. **Inspect Cloud Logs:**
   Open your Railway or Render **Deploy Logs** tab. Within 2–5 seconds you will see:
   `[Webhook] INVENTORY_LEVELS_UPDATE from velora-fashion-dev.myshopify.com`
   with HTTP status `200`.
3. **Confirm in Cloud UI:**
   In Shopify Admin → **Apps → VELORA Smart Inventory → Activity**, the top row displays `Shopify Admin / Order Sync` | `9 → 9` | `webhook_sync`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Forgetting `npx prisma migrate deploy` on the cloud host, causing `relation "Session" does not exist`.  
  **Fix:** Always run `npx prisma migrate deploy` before `npm run start`.
- **Mistake 2:** Mismatched `SHOPIFY_APP_URL` vs. `shopify.app.toml` `application_url` (e.g., trailing `/` on one).  
  **Fix:** Ensure both use the exact same `https://...` URL with no trailing slash.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Local Tunnel Off Check:** Confirm `shopify app dev` is stopped (`Ctrl+C`) in your local terminal before testing so you know 100% of traffic is hitting your live cloud server.
2. **Cloud Health & Privacy Check:** Visit `https://<your-domain>/privacy` in your browser and confirm HTTP `200 OK`.
3. **Cloud Embedded App Check:** Open `velora-fashion-dev` Shopify Admin → **Apps → VELORA Smart Inventory** and click through `/app`, `/app/inventory`, `/app/reports`, `/app/activity`, and `/app/billing`.
4. **Live Webhook & Logs Check:** Edit stock on a product in Shopify Admin, then check Railway/Render **Deploy Logs** for `[Webhook] INVENTORY_LEVELS_UPDATE` (`200`) and verify the row appears on `/app/activity`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** A Shopify app only has real business value once it runs 24/7 on cloud infrastructure with managed PostgreSQL and Shopify-hosted CDN extensions—knowing how to deploy cleanly with `prisma migrate deploy` and `shopify app deploy` is what turns a local prototype into a live product.
- **3-Question Quick Quiz:**
  1. Why must production servers run `npx prisma migrate deploy` instead of `npx prisma migrate dev`?
  2. What happens if `SHOPIFY_APP_URL` has a trailing slash (`/`) while `shopify.app.toml` `application_url` does not?
  3. Which three things does `shopify app deploy` publish to Shopify's servers?

<details>
<summary>Check Quiz Answers</summary>

1. `migrate deploy` safely applies pending migrations without interactive prompts or resetting production data.
2. OAuth callback URLs and embedded app URL checks can mismatch, causing authentication redirects to fail.
3. Your `shopify.app.toml` config (URLs, scopes, declarative webhooks), your Theme App Extension, and your compiled Wasm Shopify Function.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Live cloud app + PostgreSQL works with `shopify app dev` OFF | `shopify app deploy` publishes webhooks, Theme App Extension, and Function; app loads 24/7. | Stop `shopify app dev`, open `velora-fashion-dev` Admin, and verify app loads from production URL. |
| Auth / Validation: Production env vars (`SHOPIFY_API_KEY`, `DATABASE_URL`, `SHOPIFY_APP_URL`) | Production host boots cleanly and runs Prisma migrations without missing-env crashes. | Check Railway/Render deploy logs for clean startup and DB connection. |
| Edge / Error: Stale `shopify.app.toml` URLs after deploy | Webhooks or embedded iframe fail if `application_url` doesn't match live domain; `shopify app deploy` syncs them. | Verify `application_url` in Partners Dashboard matches the live Railway/Render URL. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 139: Deploy to Railway/Render and run shopify app deploy"
```

#### 6. End-of-Day Checklist
- [ ] App + PostgreSQL live 24/7 on Railway/Render.
- [ ] `shopify app deploy` succeeded (webhooks + Theme App Extension + Shopify Function live).
- [ ] App works inside `velora-fashion-dev` with `shopify app dev` turned OFF.

---

### Day 140 — Phase 09 Final QA & Release Tag

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Verify/Edit:** `app/routes/privacy.tsx`, `shopify.app.toml`
- **CLI Tools:** `npx vitest run`, `npx playwright test`, `npm run check`, `git tag v1.0-app`, `git push origin main --tags`
- **Admin / Cloud Dashboards:** `https://admin.shopify.com/store/velora-fashion-dev/settings/apps`, Shopify Partners Dashboard (**Install link**), Railway/Render **Deploy Logs**

- **0:00–0:40 (40m) — Learn:** Review the Shopify App Store Readiness Checklist (`/privacy` route, GDPR webhooks, clean uninstall/reinstall OAuth, automated tests).
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify App Store Review Requirements](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review).
- **1:00–2:40 (100m) — Build:** Polish `app/routes/privacy.tsx`, deploy final commit, run `npx vitest run && npm run check`, and perform the **Clean Uninstall & Reinstall Test** on `velora-fashion-dev`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (record a 2-minute portfolio walkthrough covering all features from Dashboard to Wasm Discount).
- **3:20–3:45 (25m) — Debug & Test:** Verify cloud logs show `app/uninstalled` deleting stale `Session` rows and fresh reinstall completing cleanly.
- **3:45–4:00 (15m) — Document & Git Commit:** Tag `v1.0-app` and push to GitHub (`git push origin main --tags`).

#### 1. Plain-English Explanation & Key Terms Glossary
The ultimate test of a production Shopify app is the **Clean Uninstall & Reinstall Test**. If a merchant uninstalls your app and installs it again 5 minutes later, does OAuth work smoothly without stale database session errors or duplicate records?

**Key Terms Glossary:**
- **Clean Uninstall / Reinstall:** Uninstalling from Shopify Admin, verifying `app/uninstalled` deletes `Session` rows, and reinstalling via Partners Dashboard to confirm fresh OAuth succeeds.
- **Git Release Tag (`v1.0-app`):** A permanent milestone bookmark in Git marking your production v1.0 release.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Uninstall App] --> [app/uninstalled deletes Session] --> [Reinstall App] --> [Fresh OAuth] --> [git tag v1.0-app]
```
The Clean Uninstall & Reinstall test is like checking that a hotel room is spotless before the next guest checks in: uninstalling clears old session keys, reinstalling issues a fresh key without errors, and `v1.0-app` stamps your release in Git.

#### 2. Real Example / Code / Exact Clicks
**Public Privacy Policy Route (`app/routes/privacy.tsx`):**
```tsx
export default function PrivacyPolicy() {
  return (
    <main style={{ maxWidth: "720px", margin: "48px auto", padding: "0 20px", fontFamily: "system-ui, sans-serif", lineHeight: 1.6 }}>
      <h1>Privacy Policy — VELORA Smart Inventory Manager</h1>
      <p>Last updated: October 2026</p>
      <h2>Data We Collect</h2>
      <p>
        We store only the store domain, OAuth access token (<code>Session</code>), merchant-configured
        low-stock thresholds (<code>LowStockRule</code>, <code>AppSettings</code>), and inventory
        adjustment audit logs (<code>InventoryLog</code>).
      </p>
      <h2>Data Retention & Deletion</h2>
      <p>
        Upon app uninstallation, active session tokens are deleted immediately. All remaining store data
        is permanently purged upon receiving Shopify&apos;s mandatory <code>shop/redact</code> webhook.
      </p>
    </main>
  );
}
```

**Tag Your Release:**
```bash
git add .
git commit -m "chore(phase-09): finalize v1.0-app production release"
git tag v1.0-app
git push origin main --tags
```

**Line-by-Line Plain-English Walkthrough:**
1. **`export default function PrivacyPolicy()` without `authenticate.admin`:** Leaves `/privacy` publicly accessible without a Shopify login, which Shopify App Store reviewers and merchants require.
2. **`git tag v1.0-app`:** Creates a permanent version tag on your final Phase 09 commit so you can always inspect or roll back to your exact v1.0 release.
3. **`git push origin main --tags`:** Pushes both your `main` branch commits and the `v1.0-app` release tag up to GitHub.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Ensure `app/routes/privacy.tsx` is committed and deployed to Railway/Render.
2. Run `npx vitest run && npm run check` locally—verify 100% pass.
3. In `velora-fashion-dev` Shopify Admin → *Apps*, **Uninstall** VELORA Smart Inventory.
4. Wait 10 seconds and check your cloud logs to confirm `app/uninstalled` fired and deleted the `Session` row.
5. Reinstall the app from your Shopify Partners Dashboard **Install link** and test `/app` and `/app/inventory`.
6. Tag `v1.0-app` and push to GitHub.

**Expected Output / How to Verify It Worked:**
- `https://<your-domain>/privacy` returns `200 OK`.
- Uninstall + reinstall completes cleanly with zero OAuth errors.
- `v1.0-app` tag is visible on GitHub Releases/Tags.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ curl -I https://velora-inventory.up.railway.app/privacy
HTTP/2 200

$ git tag v1.0-app && git push origin v1.0-app
To https://github.com/<your-username>/velora-smart-inventory.git
 * [new tag]         v1.0-app -> v1.0-app
```

#### 4. 40-Minute Solo Practice Challenge
Record a 2-minute Loom/screen walkthrough of **VELORA Smart Inventory Manager** demonstrating:
1. `/app` Dashboard KPIs
2. `/app/inventory` Search, Status Filters, Custom Rules & Bulk Update
3. `/app/export.csv` download & `/app/reports`
4. Storefront Horizon PDP showing **VELORA Low Stock Badge** (Theme App Extension)
5. Storefront Checkout applying **VELORA 10% Outerwear Bundle** (Wasm Shopify Function)!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Use this exact 5-shot 2-minute script so your portfolio video is crisp and client-ready:
1. **0:00–0:20 (`/app` Dashboard):** Show the 4 live KPI cards (`Total Variants`, `Healthy`, `Low Stock`, `Out of Stock`) and `Recent Inventory Activity` running inside `velora-fashion-dev` Shopify Admin.
2. **0:20–0:55 (`/app/inventory`):** Search `"Trench"`, click the **Low Stock** tab, set a custom `LowStockRule` threshold (`15`) to flip the badge, and select 2 variants to run a **Bulk Update** (`+5`).
3. **0:55–1:15 (`/app/export.csv` & `/app/reports`):** Click **Export CSV** to show the instant download, then click **Reports** to show Top-Selling & Slow-Moving SKUs.
4. **1:15–1:35 (Storefront PDP):** Switch to `velora-fashion-dev.myshopify.com` on a low-stock product—point out the pulsing **VELORA Low Stock Badge** Theme App Extension.
5. **1:35–2:00 (Storefront Checkout):** Add 2 `outerwear`-tagged coats to the cart, open Checkout, and highlight the **VELORA 10% Outerwear Bundle** automatic discount powered by your Wasm Shopify Function!

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Leaving `isTest: true` hardcoded if submitting to the public Shopify App Store.  
  **Fix:** Use `process.env.SHOPIFY_BILLING_TEST !== "false"` (or `=== "true"` in production) so you can toggle test billing via environment variable without editing code.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Pre-Release Automated Suite:** Run `npx vitest run && npx playwright test && npx tsc --noEmit && npm run build` and confirm every command exits with `0`.
2. **Clean Uninstall & Reinstall Check:** Uninstall **VELORA Smart Inventory** from `velora-fashion-dev` **Settings → Apps and sales channels**, confirm `app/uninstalled` appears in Railway/Render **Deploy Logs**, then reinstall from Partners Dashboard and verify `/app` loads with zero OAuth errors.
3. **Git Tag Verification:** Run `git tag -l` and verify `v1.0-app` is listed and pushed to `origin`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Passing Shopify App Store review—or handing off a production custom app to a client—requires a public `/privacy` route, verified GDPR compliance, clean uninstall/reinstall OAuth behavior, and a tagged release (`v1.0-app`) that can be audited or rolled back at any time.
- **3-Question Quick Quiz:**
  1. Why must `app/routes/privacy.tsx` omit `authenticate.admin(request)`?
  2. What does the **Clean Uninstall & Reinstall Test** verify?
  3. Why do we push a `v1.0-app` Git tag with `git push origin main --tags`?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify App Store reviewers and merchants must be able to read the Privacy Policy publicly without being logged into Shopify Admin.
2. That `app/uninstalled` deletes stale `Session` rows in PostgreSQL so a merchant who reinstalls the app immediately goes through fresh OAuth without errors.
3. It creates a permanent release milestone bookmark on GitHub so you can always inspect or roll back to the exact v1.0 production code.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `/privacy` returns `200 OK`, uninstall/reinstall & all tests pass | All Vitest, Playwright, `tsc --noEmit`, and `npm run build` checks pass on final release. | Run `npx vitest run`, `npx playwright test`, `npx tsc --noEmit`, `npm run build`, and `curl` `/privacy`. |
| Auth / Validation: Mandatory GDPR webhooks verified | `customers/data_request`, `customers/redact`, and `shop/redact` return `200 OK` with HMAC verification. | Trigger all 3 GDPR topics via CLI/test and confirm `200 OK`. |
| Edge / Error: Clean uninstall followed by immediate reinstall | `app/uninstalled` cleans session state so reinstalling on `velora-fashion-dev` succeeds cleanly. | Uninstall app in `velora-fashion-dev`, reinstall, and verify fresh onboarding. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 140: Complete Phase 09 final QA, GDPR verification, and release tag"
```

#### 6. End-of-Day Checklist
- [ ] Public `/privacy` route live and returning `200 OK`.
- [ ] Mandatory GDPR webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) verified.
- [ ] Clean uninstall and reinstall test passed on `velora-fashion-dev`.
- [ ] `npx vitest run`, `npx playwright test`, `npx tsc --noEmit`, and `npm run build` all pass.
- [ ] Tagged `v1.0-app` and pushed to GitHub—Phase 09 complete!
