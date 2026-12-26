# Week 16: n8n & External Business Automation (Phase 08 · Days 106–112)

> **Phase 08 Goal:** Connect **VELORA** (`velora-fashion-dev.myshopify.com`) to external tools—Google Sheets, Supplier Emails, Gemini/OpenAI, and Gmail—using **n8n** so repetitive back-office operations run automatically, reliably, and safely.  
> **Service Unlocked:** Shopify Business Automation ($200–$1,500 per client project)  
> **Official Docs:** [n8n Documentation](https://docs.n8n.io) · [Shopify Admin API Webhooks](https://shopify.dev/docs/api/admin-graphql/latest/enums/WebhookSubscriptionTopic) · [Shopify GraphQL Admin API 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10)

---

## Week 16 Overview

| Day | Topic | What You Build for VELORA |
| :--- | :--- | :--- |
| **Day 106** | n8n Setup, Webhooks & JSON Transformation | **Automation 1:** Shopify Order Created → Google Sheets (`VELORA Orders`) |
| **Day 107** | Conditional Logic (`IF` & `Switch` Nodes) | **Automation 2:** Shopify Order → Filtered Supplier Purchase Order Email |
| **Day 108** | Shopify → AI Product Descriptions | **Automation 3:** New Draft Product → AI SEO Description Writer (`2026-10` GraphQL) |
| **Day 109** | Cron Scheduled Workflows | **Automations 4 & 5:** Hourly Stock Sync Check & 8 PM Daily Sales Report |
| **Day 110** | Human-in-the-Loop AI Support | **Automation 6:** Support Email → Shopify Order Lookup → AI Gmail Draft |
| **Day 111** | Error Triggers, Retries & Logging | Shared **n8n Error Notifier** workflow + retry policies on all 6 workflows |
| **Day 112** | Sanitized Export & GitHub Delivery | Clean JSON exports (zero secrets) pushed to `velora-automations` on GitHub |

---

### Day 106 — n8n Setup, Webhooks & JSON Transformation (Shopify → Google Sheets)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** Local terminal (`npx n8n --tunnel` or Docker + `cloudflared`), browser at `http://localhost:5678`, Shopify Admin (`https://velora-fashion-dev.myshopify.com/admin` → *Settings → Apps and sales channels → Develop apps*), Google Sheets (`https://sheets.google.com` → `VELORA Orders`), and local repo `velora-automations/README.md`.
- **0:00–0:40 (40m) — Learn:** Read Section 1 carefully. Understand what a Webhook is (push vs. polling), how n8n nodes pass arrays of `{ json: { ... } }` items, and why raw Shopify payloads must be flattened before writing to spreadsheets.
- **0:40–1:00 (20m) — Official Docs:** Skim [n8n Webhook Node Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/) and [n8n Code Node Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.code/) focusing on `$input.first().json` and Test vs. Production webhook URLs.
- **1:00–2:40 (100m) — Build:** Install/start n8n locally (`npx n8n --tunnel` or Docker), create the `VELORA Orders` Google Sheet, connect Google OAuth2 + Shopify credentials, and build **Automation 1** (`VELORA - 01 - Order to Google Sheets`).
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (`item_count` and `order_tier` columns) using pinned test data.
- **3:20–3:45 (25m) — Debug & Test:** Place a live Bogus Gateway test order on `velora-fashion-dev` with the workflow **Active** (Production URL) and verify guest checkout edge cases (`customer: null`).
- **3:45–4:00 (15m) — Document & Git Commit:** Export your workflow draft locally, write down your sheet schema in a `README.md` inside `velora-automations/`, and commit initial docs.

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine your Shopify store is a busy café cash register, and Google Sheets is the manager's daily ledger book. Without automation, someone has to copy every receipt from the cash register into the ledger by hand—making typos, skipping orders, and wasting hours every week.

**n8n** (pronounced *"n-eight-n"*) is a visual workflow engine that connects apps together like digital Lego bricks. Instead of building and hosting a custom Express/Fastify server from scratch, you snap together visual blocks called **nodes**:
1. **Trigger Node:** Listens for an event (for example, *"A new order was just created on Shopify"*).
2. **Transform / Code Node:** Cleans and reshapes messy nested data into neat columns.
3. **Action Node:** Sends the clean data somewhere useful (for example, *"Append a new row to Google Sheets"*).

Under the hood, n8n passes data between nodes as an **array of items**, where every item has a `{ json: { ... } }` wrapper. Even if only 1 order arrived, n8n wraps it in `[{ json: { ... } }]`. When you understand that single rule, every n8n expression and `Code` node becomes predictable.

**Key Terms Glossary:**
- **Webhook:** A special HTTPS URL that n8n generates for you. When an order happens in Shopify, Shopify immediately sends an HTTP `POST` request to that URL carrying the order data—like a doorbell that also hands you a delivery box.
- **Polling vs. Push:** Polling means asking *"Any new orders yet?"* every 5 minutes; Push (Webhook) means Shopify notifies you the instant an order happens.
- **JSON (JavaScript Object Notation):** A structured text format using `{}` (objects) and `[]` (arrays). Shopify's raw order webhook contains 80+ nested fields.
- **JSON Transformation / Flattening:** Extracting only the fields you care about (Order Number, Date, Customer Name, Total, Items) and turning nested arrays like `line_items` into a single human-readable string so it fits in one spreadsheet cell.
- **Test URL vs. Production URL:** n8n gives every Webhook two URLs: `/webhook-test/...` (only active while you click *Listen for test event* in the editor) and `/webhook/...` (active 24/7 once the workflow toggle is **Active**).
- **Pin Data:** An n8n editor feature that freezes a real sample payload on a Trigger node so you can test downstream nodes 20 times without placing 20 new orders on Shopify.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Order Created] --(Webhook POST)--> [n8n Code Node (Flatten JSON)] --> [Google Sheets (1 Clean Row)]
```
Think of n8n like a mailroom sorting table: Shopify drops a huge, messy cardboard box of 80+ order fields onto the table (Webhook), your `Code` node pulls out just the 8 items you need onto a neat clipboard, and the Google Sheets node writes one tidy line in your ledger book.

#### 2. Real Example / Code / Exact Clicks
**Option A — Run n8n locally with tunnel (Node.js 20+ required, easiest for dev webhooks):**
```bash
npx n8n --tunnel
```
Then open `http://localhost:5678` in your browser and create your local owner account.

**Option B — Run n8n with Docker (recommended for persistent local storage):**
```bash
docker volume create n8n_data
docker run -it --rm --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8nio/n8n
```
*(If using Docker without `--tunnel`, run `cloudflared tunnel --url http://localhost:5678` or `ngrok http 5678` in a second terminal so Shopify's servers can reach your local n8n over HTTPS.)*

**Complete n8n `Code` Node (JavaScript) to Flatten Shopify Order JSON into 1 Google Sheet Row:**
```javascript
// Runs once for each incoming order item in n8n (Mode: Run Once for All Items)
const raw = $input.first().json;
const order = raw.body ?? raw; // Handles both Webhook (.body) and Shopify Trigger

const customerName = order.customer
  ? `${order.customer.first_name ?? ''} ${order.customer.last_name ?? ''}`.trim()
  : 'Guest';

const lineItems = order.line_items ?? [];
const itemsSummary = lineItems
  .map((item) => `${item.quantity}x ${item.title} (${item.sku || 'NO-SKU'})`)
  .join(', ');

const itemCount = lineItems.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0);
const totalUsd = Number(order.total_price ?? 0);

let orderTier = 'Small';
if (totalUsd >= 250) {
  orderTier = 'VIP';
} else if (totalUsd >= 75) {
  orderTier = 'Standard';
}

return [
  {
    json: {
      order_number: order.name ?? `#${order.order_number ?? 'UNKNOWN'}`,
      date: (order.created_at ?? new Date().toISOString()).slice(0, 10),
      customer_name: customerName || 'Guest',
      customer_email: order.customer?.email ?? order.email ?? 'N/A',
      total_usd: totalUsd,
      items: itemsSummary,
      item_count: itemCount,
      order_tier: orderTier,
    },
  },
];
```

**Complete Importable n8n Workflow JSON (`workflows/01-order-to-google-sheets.json`):**
```json
{
  "name": "VELORA - 01 - Order to Google Sheets",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "velora-order-created",
        "options": {}
      },
      "id": "webhook-order-created",
      "name": "Webhook (Order Created)",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2,
      "position": [240, 300]
    },
    {
      "parameters": {
        "mode": "runOnceForAllItems",
        "jsCode": "const raw = $input.first().json;\nconst order = raw.body ?? raw;\nconst customerName = order.customer ? `${order.customer.first_name ?? ''} ${order.customer.last_name ?? ''}`.trim() : 'Guest';\nconst lineItems = order.line_items ?? [];\nconst itemsSummary = lineItems.map((item) => `${item.quantity}x ${item.title} (${item.sku || 'NO-SKU'})`).join(', ');\nconst itemCount = lineItems.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0);\nconst totalUsd = Number(order.total_price ?? 0);\nlet orderTier = 'Small';\nif (totalUsd >= 250) orderTier = 'VIP';\nelse if (totalUsd >= 75) orderTier = 'Standard';\nreturn [{ json: { order_number: order.name ?? `#${order.order_number ?? 'UNKNOWN'}`, date: (order.created_at ?? new Date().toISOString()).slice(0, 10), customer_name: customerName || 'Guest', customer_email: order.customer?.email ?? order.email ?? 'N/A', total_usd: totalUsd, items: itemsSummary, item_count: itemCount, order_tier: orderTier } }];"
      },
      "id": "code-flatten-order",
      "name": "Flatten Order JSON",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [480, 300]
    },
    {
      "parameters": {
        "operation": "append",
        "documentId": { "__rl": true, "mode": "name", "value": "VELORA Orders" },
        "sheetName": { "__rl": true, "mode": "name", "value": "Orders" },
        "columns": { "mappingMode": "autoMapInputData" }
      },
      "id": "sheets-append-order",
      "name": "Google Sheets (Append Order)",
      "type": "n8n-nodes-base.googleSheets",
      "typeVersion": 4.5,
      "position": [720, 300],
      "retryOnFail": true,
      "maxTries": 3,
      "waitBetweenTries": 2000
    }
  ],
  "connections": {
    "Webhook (Order Created)": {
      "main": [[{ "node": "Flatten Order JSON", "type": "main", "index": 0 }]]
    },
    "Flatten Order JSON": {
      "main": [[{ "node": "Google Sheets (Append Order)", "type": "main", "index": 0 }]]
    }
  },
  "settings": { "executionOrder": "v1" }
}
```

**Line-by-Line Plain-English Walkthrough:**
- `const raw = $input.first().json;` — Grabs the very first data item entering this n8n `Code` node.
- `const order = raw.body ?? raw;` — If the data came from a generic `Webhook` node, Shopify's order sits inside `.body`; if it came from a `Shopify Trigger` node, it sits at the top level. `??` picks whichever exists.
- `const customerName = order.customer ? ... : 'Guest';` — Safely checks if a `customer` object exists (guest or POS orders can have `customer: null`) and joins first + last name without extra spaces.
- `(order.line_items ?? []).map(...)` — Loops over every product in the order, formats each one as `"1x VELORA Trench Coat (VLR-TRN-M)"`, and `.join(', ')` glues them into one spreadsheet cell.
- `lineItems.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0)` — Sums the total unit count across all line items (so `1 Coat + 2 Scarves = 3`).
- `if (totalUsd >= 250) orderTier = 'VIP' ...` — Classifies every order into `VIP`, `Standard`, or `Small` for instant spreadsheet filtering.
- `"mappingMode": "autoMapInputData"` in `Google Sheets` — Automatically matches each JSON key (`order_number`, `date`, ..., `order_tier`) to the exact same lowercase header in Row 1 of `VELORA Orders`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Create the Google Sheet:**
   - Open Google Sheets (`https://sheets.google.com`) and create a blank spreadsheet named `VELORA Orders`.
   - Double-click the bottom tab (`Sheet1`) and rename it to `Orders`.
   - Type these exact lowercase header columns into Row 1 (`A1:H1`):
     `order_number` | `date` | `customer_name` | `customer_email` | `total_usd` | `items` | `item_count` | `order_tier`
2. **Start a New Workflow in n8n (or Import the JSON from Section 2):**
   - Open `http://localhost:5678`, click **Add workflow**, and rename it `VELORA - 01 - Order to Google Sheets`.
   - Add a **Shopify Trigger** (`orders/create` with your `velora-fashion-dev` Access Token) **or** a **Webhook** node (`POST`, path `velora-order-created` connected to Shopify Flow's `Send HTTP Request`).
3. **Add the `Code` Node:**
   - Click `+` after the trigger → search **Code** → set **Mode** to `Run Once for All Items` → paste the JavaScript snippet from Section 2.
   - Click **Listen for test event** on the trigger, place a test order on `velora-fashion-dev` using the Bogus Gateway (`1` as card number), then click **Pin data** (top-right of the Trigger output panel) so you can re-test freely.
   - Click **Test step** on the `Code` node.
4. **Add the `Google Sheets` Node:**
   - Click `+` → search **Google Sheets** → select **Append Row in Sheet**.
   - Connect your Google account (OAuth2), choose **Document:** `VELORA Orders`, **Sheet:** `Orders`, and set **Mapping Column Mode** to `Map Automatically`.
5. **Activate & Test Production Mode:**
   - Toggle the workflow **Active** (top-right switch turns green) and place a second test order on `velora-fashion-dev` without touching n8n's editor.

**Expected Output / How to Verify It Worked:**
- In n8n **Executions** tab, you see a green `Success` execution within 2–5 seconds of placing the order.
- In `VELORA Orders` → `Orders`, Row 2 contains all 8 columns populated cleanly with `item_count` and `order_tier`.

#### 3b. Exact Expected Terminal / Browser Output
In the n8n `Flatten Order JSON` **Output** panel, you see:
```json
[
  {
    "order_number": "#1042",
    "date": "2026-12-26",
    "customer_name": "Jane Doe",
    "customer_email": "jane@example.com",
    "total_usd": 275,
    "items": "1x VELORA Trench Coat (VLR-TRN-M), 2x VELORA Silk Scarf (VLR-SCF-ONE)",
    "item_count": 3,
    "order_tier": "VIP"
  }
]
```
And in `VELORA Orders` → `Orders`, Row 2 displays those exact 8 columns with a green `Success` badge in n8n **Executions**.

#### 4. 40-Minute Solo Practice Challenge
Test edge-case resilience on **Automation 1** using Pinned Data:
1. Click **Pin data** on your Trigger node and temporarily edit the pinned JSON so `customer` is `null` and `line_items` has 2 items with quantities `1` and `2` totaling `$275.00`.
2. Re-run `Flatten Order JSON` and `Google Sheets (Append Order)` and verify `customer_name` becomes `"Guest"`, `item_count` is `3`, and `order_tier` is `"VIP"`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Edit Pinned Data on the Trigger Node:**
   - Open your Trigger node → click **Edit** on the pinned JSON panel.
   - Set `"customer": null`, `"email": "guest-checkout@example.com"`, `"total_price": "275.00"`, and `"line_items": [{ "title": "VELORA Trench Coat", "quantity": 1, "sku": "VLR-TRN-M" }, { "title": "VELORA Silk Scarf", "quantity": 2, "sku": "VLR-SCF-ONE" }]`.
   - Click **Save**.
2. **Re-run & Verify:**
   - Click **Test step** on `Flatten Order JSON`: confirm `customer_name: "Guest"`, `customer_email: "guest-checkout@example.com"`, `item_count: 3`, and `order_tier: "VIP"`.
   - Click **Test step** on `Google Sheets (Append Order)` and confirm the new row appends cleanly into `VELORA Orders` with zero errors.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** `Cannot read properties of undefined (reading 'first_name')` on guest checkouts or POS orders.  
  **Fix:** Always use optional chaining (`order.customer?.first_name ?? ''`) and fallback to `order.email ?? 'N/A'` because not every Shopify order has a `customer` object.
- **Mistake 2:** Webhook works in "Test" mode (`webhook-test/...`) but stops working when you close the browser tab.  
  **Fix:** Always switch external callers to the **Production URL** (`/webhook/...`) and ensure the workflow **Active** toggle is ON.
- **Mistake 3:** Google Sheets puts data into the wrong columns or creates duplicate headers.  
  **Fix:** Never rely on positional column order; use exact lowercase `snake_case` header names in Row 1 matching your `Code` node's `json` keys.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify n8n & Tunnel Connectivity:** Run `Invoke-WebRequest http://localhost:5678/healthz` in PowerShell and confirm status `200 OK`. If using Docker + `cloudflared`, copy the `https://*.trycloudflare.com` URL and confirm it loads n8n.
2. **Test the `Code` Node with Pinned Data:** In n8n, open your Trigger node, click **Pin data**, and temporarily edit `customer` to `null` in the pinned JSON. Click **Test step** on the `Code` node and verify `customer_name` becomes `"Guest"` instead of throwing a `TypeError`.
3. **Inspect Live Webhook Executions:** Place a Bogus Gateway order on `velora-fashion-dev.myshopify.com`, then open n8n → **Executions**. Click the latest run, inspect the `Google Sheets` node output, and confirm `total_usd` is a number and Row 2 appears in `VELORA Orders`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants hate manually copying Shopify order receipts into accounting, fulfillment, or ops spreadsheets—a reliable webhook-to-Sheets pipeline saves hours of data entry every week and eliminates copy-paste typos. Clients happily pay $200–$400 for a clean, zero-maintenance order logger that handles guest checkouts without crashing.
- **3-Question Quick Quiz:**
  1. What shape does every n8n node pass data as between steps?
  2. Why does a Webhook node stop working when you close the editor if you registered the `/webhook-test/...` URL in Shopify?
  3. How do you prevent a `TypeError` in your `Code` node when a guest or POS order arrives with `customer: null`?

<details>
<summary>Check Quiz Answers</summary>

1. An array of item objects, each wrapped in `{ json: { ... } }` (e.g., `[{ json: { order_number: "#1042" } }]`).
2. `/webhook-test/...` only listens while you actively click **Listen for test event** in the editor; live stores must use the **Production URL** (`/webhook/...`) with the workflow **Active** toggle turned ON.
3. Use optional chaining (`order.customer?.first_name ?? ''`) and provide a fallback like `'Guest'` for the name and `order.email ?? 'N/A'` for the email.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Order → Sheets)** | Active Production webhook (`/webhook/...`) flattens live Shopify order JSON and appends a row to `VELORA Orders` with exact `snake_case` columns | Place a Bogus Gateway order, check n8n **Executions**, and verify Row 2 in `VELORA Orders` |
| **Health & Tunnel Check** | Local n8n returns `200 OK` on `/healthz` and HTTPS tunnel (`trycloudflare.com`) + **Active** toggle stay live when editor tab is closed | Run `Invoke-WebRequest http://localhost:5678/healthz` in PowerShell and confirm Production URL (not `webhook-test`) |
| **Edge Case (`customer: null` Guest)** | Guest/POS order with `customer: null` falls back to `customer_name: "Guest"` and `order_tier: "VIP"` (`$275.00`) without `TypeError` | Pin `customer: null` in Trigger node, click **Test step** on `Flatten Order JSON`, and append test row to Sheet |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 106: Build n8n Workflow 01 Shopify Order to Google Sheets with guest fallback"
```

#### 6. End-of-Day Checklist
- [ ] n8n is running and accessible at `http://localhost:5678` (with tunnel/HTTPS active for webhooks).
- [ ] `VELORA Orders` Google Sheet created with exact header columns (`order_number` through `order_tier`).
- [ ] `VELORA - 01 - Order to Google Sheets` workflow is active and verified with a live test order.
- [ ] Solo challenge completed (`customer: null` guest checkout edge case verified).

---

### Day 107 — Conditional Logic (`IF` & `Switch`) + Automation 2: Shopify → Supplier Email

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** n8n editor (`http://localhost:5678`), Shopify Admin (*Products* → set `Vendor` to `Nordic Textile` or `VELORA Studio`), Gmail / SMTP credentials in n8n, and `velora-automations/README.md`.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand `IF` vs. `Switch` routing, why `line_items` must be split before filtering by vendor, and why items must be re-aggregated before sending emails.
- **0:40–1:00 (20m) — Official Docs:** Skim [n8n IF Node Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.if/) and [n8n Switch Node Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.switch/).
- **1:00–2:40 (100m) — Build:** Set up `Vendor` fields on VELORA products, build `VELORA - 02 - Supplier PO Email` with `Code` split → `Switch` → HTML PO Builder → `Gmail` / `SMTP`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (High-Quantity `[URGENT BULK ORDER]` `IF` branch when any item `quantity >= 5`).
- **3:20–3:45 (25m) — Debug & Test:** Place a mixed-cart test order (1 `Nordic Textile` coat + 1 `VELORA Studio` scarf) and verify the supplier email contains *only* the coat.
- **3:45–4:00 (15m) — Document & Git Commit:** Document the vendor routing table in `velora-automations/README.md` and commit.

#### 1. Plain-English Explanation & Key Terms Glossary
Not every order should trigger the same email. Suppose VELORA sells **Outerwear** supplied by *Nordic Textile* and **Accessories** made in-house by *VELORA Studio*. If a customer buys a Trench Coat AND a Silk Scarf in the same cart, you must **not** email Nordic Textile about the scarf, and you must **not** email Nordic Textile at all if the order only contains a scarf.

This requires **split → filter/route → aggregate** thinking:
1. **Split:** Break 1 order (containing 3 line items) into 3 separate n8n items so each product can be inspected individually.
2. **Route (`Switch` / `IF`):** Send `Nordic Textile` items down Lane 0, `VELORA Studio` items down Lane 1, and ignore everything else.
3. **Aggregate:** Group all `Nordic Textile` items from that order back into **one** clean HTML Purchase Order table so the supplier gets 1 email per order, not 3 separate emails!

**Key Terms Glossary:**
- **`IF` Node:** A binary fork in the road (`true` branch vs. `false` branch). Best for yes/no checks like `quantity >= 5`.
- **`Switch` Node:** A multi-lane router (Output 0, Output 1, Output 2, Fallback). Best for routing by category, vendor, or country.
- **Item Splitting:** Turning a nested array (`order.line_items`) into multiple n8n items (`[{ json: item1 }, { json: item2 }]`) so n8n's built-in nodes can filter each line independently.
- **Aggregation:** Combining multiple n8n items back into a single `{ json: { ... } }` item (using `$input.all()` in a `Code` node or the `Aggregate` node) before sending a single email or API call.
- **String Normalization:** Converting text with `.trim().toLowerCase()` before comparing so `"Nordic Textile "` still matches `"nordic textile"`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[1 Order (2 Items)] --> [Split Items] --> [Switch by Vendor] --(Nordic Textile)--> [Aggregate 1 HTML Table] --> [1 Email]
```
Imagine a bakery box containing 1 croissant from Bakery A and 1 cake from Bakery B. Before emailing Bakery A to restock, you separate the items (`Split`), send only Bakery A's items down their lane (`Switch`), and put them back onto one order sheet (`Aggregate`) so Bakery A never sees Bakery B's products.

#### 2. Real Example / Code / Exact Clicks
**Flow Architecture for Automation 2:**
`Shopify Trigger (orders/create)` → `Code (Flatten Line Items)` → `Switch (by vendor)` → `Code (Build HTML PO Table)` → `IF (Bulk Qty >= 5?)` → `Gmail / Send Email`

**`Code` Node 1 — Flatten `line_items` into Individual n8n Items:**
```javascript
const raw = $input.first().json;
const order = raw.body ?? raw;

return (order.line_items ?? []).map((item) => ({
  json: {
    order_name: order.name ?? `#${order.order_number}`,
    created_at: (order.created_at ?? '').slice(0, 10),
    title: item.title,
    variant_title: item.variant_title || 'Default',
    sku: item.sku || 'NO-SKU',
    quantity: Number(item.quantity ?? 1),
    vendor: (item.vendor ?? '').trim(),
  },
}));
```

**`Code` Node 2 — Aggregate Matching Supplier Items into 1 HTML Purchase Order:**
```javascript
const items = $input.all().map((i) => i.json);
if (items.length === 0) return []; // Stop cleanly if no matching items

const orderName = items[0].order_name;
const orderDate = items[0].created_at;
const hasBulkItem = items.some((i) => i.quantity >= 5);
const totalUnits = items.reduce((sum, i) => sum + i.quantity, 0);

const rows = items
  .map(
    (item) => `
      <tr>
        <td style="padding:8px;border:1px solid #e5e7eb;font-family:monospace;">${item.sku}</td>
        <td style="padding:8px;border:1px solid #e5e7eb;">${item.title} (${item.variant_title})</td>
        <td style="padding:8px;border:1px solid #e5e7eb;text-align:center;font-weight:bold;">${item.quantity}</td>
      </tr>`
  )
  .join('');

const htmlBody = `
  <div style="font-family:sans-serif;max-width:600px;">
    <h2 style="margin-bottom:4px;">VELORA Purchase Order — ${orderName}</h2>
    <p style="color:#6b7280;margin-top:0;">Order Date: ${orderDate} · Total Units: ${totalUnits}</p>
    <p>Please prepare the following items for fulfillment:</p>
    <table style="border-collapse:collapse;width:100%;">
      <thead>
        <tr style="background:#f9fafb;">
          <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">SKU</th>
          <th style="padding:8px;border:1px solid #e5e7eb;text-align:left;">Product</th>
          <th style="padding:8px;border:1px solid #e5e7eb;text-align:center;">Qty</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  </div>
`;

return [{ json: { orderName, htmlBody, itemCount: items.length, totalUnits, hasBulkItem } }];
```

**Complete Importable `Switch` + `IF` Routing JSON Snippet (`workflows/02-supplier-po-email.json`):**
```json
{
  "name": "VELORA - 02 - Supplier PO Email",
  "nodes": [
    {
      "parameters": { "httpMethod": "POST", "path": "velora-supplier-po" },
      "id": "webhook-po",
      "name": "Webhook (Order Created)",
      "type": "n8n-nodes-base.webhook",
      "typeVersion": 2,
      "position": [200, 300]
    },
    {
      "parameters": {
        "mode": "runOnceForAllItems",
        "jsCode": "const raw = $input.first().json;\nconst order = raw.body ?? raw;\nreturn (order.line_items ?? []).map((item) => ({\n  json: {\n    order_name: order.name ?? `#${order.order_number}`,\n    created_at: (order.created_at ?? '').slice(0, 10),\n    title: item.title,\n    variant_title: item.variant_title || 'Default',\n    sku: item.sku || 'NO-SKU',\n    quantity: Number(item.quantity ?? 1),\n    vendor: (item.vendor ?? '').trim()\n  }\n}));"
      },
      "id": "code-split-items",
      "name": "Flatten Line Items",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [420, 300]
    },
    {
      "parameters": {
        "rules": {
          "values": [
            {
              "conditions": {
                "conditions": [
                  {
                    "leftValue": "={{ ($json.vendor || '').toLowerCase() }}",
                    "rightValue": "nordic textile",
                    "operator": { "type": "string", "operation": "equals" }
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "Nordic Textile"
            },
            {
              "conditions": {
                "conditions": [
                  {
                    "leftValue": "={{ ($json.vendor || '').toLowerCase() }}",
                    "rightValue": "velora studio",
                    "operator": { "type": "string", "operation": "equals" }
                  }
                ]
              },
              "renameOutput": true,
              "outputKey": "VELORA Studio"
            }
          ]
        },
        "options": { "fallbackOutput": "none" }
      },
      "id": "switch-vendor",
      "name": "Switch by Vendor",
      "type": "n8n-nodes-base.switch",
      "typeVersion": 3.2,
      "position": [640, 300]
    }
  ],
  "connections": {
    "Webhook (Order Created)": {
      "main": [[{ "node": "Flatten Line Items", "type": "main", "index": 0 }]]
    },
    "Flatten Line Items": {
      "main": [[{ "node": "Switch by Vendor", "type": "main", "index": 0 }]]
    }
  },
  "settings": { "executionOrder": "v1" }
}
```

**Line-by-Line Plain-English Walkthrough:**
- **Code Node 1 (`return (order.line_items ?? []).map(...)`):** Turns 1 order with 3 products into 3 separate n8n items so the `Switch` node can route each product by its `vendor` field independently.
- **`vendor: (item.vendor ?? '').trim()`:** Strips accidental leading/trailing spaces from Shopify's Vendor field so `"Nordic Textile "` still matches `"Nordic Textile"`.
- **Switch Node (`"fallbackOutput": "none"`):** Routes `nordic textile` to Output 0, `velora studio` to Output 1, and safely drops any other vendor instead of sending unrouted items downstream.
- **Code Node 2 (`const items = $input.all().map((i) => i.json);`):** Unlike `$input.first()`, `$input.all()` gathers *all* matching items that arrived on this branch so we send 1 combined email instead of 1 email per item.
- **`const hasBulkItem = items.some((i) => i.quantity >= 5);`:** Checks if *any* line item in the supplier's list has 5 or more units, outputting `true` or `false` for the downstream `IF` node.
- **`const rows = items.map(...).join('');`:** Builds one HTML `<tr>` table row per item and joins them into a clean `<table>` for the `htmlBody` field.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Prepare VELORA Products:**
   - In Shopify Admin → *Products*, set the **Vendor** field on 2 outerwear products to `Nordic Textile` and 2 accessories to `VELORA Studio`. Click **Save**.
2. **Create Workflow `VELORA - 02 - Supplier PO Email`:**
   - Trigger: `Shopify Trigger` (`orders/create`).
   - Add **Code Node 1** (`Flatten Line Items`, Mode: `Run Once for All Items`) with the first snippet above.
3. **Add a `Switch` Node:**
   - Mode: `Rules`.
   - Rule 0: `{{ ($json.vendor || '').toLowerCase() }}` **equals** `nordic textile` → Output Name: `Nordic Textile`.
   - Rule 1: `{{ ($json.vendor || '').toLowerCase() }}` **equals** `velora studio` → Output Name: `VELORA Studio`.
   - Fallback Output: `None` (ignore other vendors).
4. **Build the Supplier Email Branch:**
   - Connect `Nordic Textile` output to **Code Node 2** (`Build HTML PO Table`, Mode: `Run Once for All Items`).
   - Connect that to a **Gmail** (or **Send Email / SMTP**) node:
     - **Resource:** `Message` → **Operation:** `Send`
     - **To:** your own test email (simulating the supplier)
     - **Subject:** `[PO] VELORA Order {{ $json.orderName }} ({{ $json.totalUnits }} units)`
     - **Email Type:** `HTML`
     - **Message:** `{{ $json.htmlBody }}`
5. **Activate & Test with a Mixed Cart:**
   - Toggle the workflow **Active** and place a test order containing 1 `Nordic Textile` coat and 1 `VELORA Studio` scarf.

**Expected Output / How to Verify It Worked:**
- Your test inbox receives **1** email with subject `[PO] VELORA Order #1043 (1 units)`.
- The HTML table inside the email lists **only** the `Nordic Textile` coat—the `VELORA Studio` scarf is completely excluded.
- Placing an order with *only* a `VELORA Studio` scarf sends **0** emails to Nordic Textile.

#### 3b. Exact Expected Terminal / Browser Output
In n8n **Executions** for a mixed-cart order (1 `Nordic Textile` coat + 1 `VELORA Studio` scarf):
```text
Flatten Line Items  --> 2 items
Switch by Vendor    --> Output 0 (Nordic Textile): 1 item | Output 1 (VELORA Studio): 1 item
Build HTML PO Table --> 1 item { orderName: "#1043", totalUnits: 1, hasBulkItem: false }
Gmail (Send)        --> 200 OK { labelIds: ["SENT"] }
```
And the received email renders a clean HTML table showing only the `Nordic Textile` coat SKU and quantity.

#### 4. 40-Minute Solo Practice Challenge
Add a **High-Quantity Alert** rule using an `IF` node *between* `Build HTML PO Table` and `Gmail`:
1. Check `{{ $json.hasBulkItem }}` **is equal to** `true`.
2. On the **True** branch: send the email with subject `[URGENT BULK ORDER] [PO] VELORA Order {{ $json.orderName }}` and CC a secondary test email you control.
3. On the **False** branch: send the normal `[PO]` email without CC.
4. Test with a 1-unit order and a 6-unit order to verify both branches work.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Insert the `IF` Node:**
   - Click the `+` between `Build HTML PO Table` and `Gmail` and add an **IF** node named `Bulk Qty >= 5?`.
   - Under **Conditions**:
     - Value 1: `{{ $json.hasBulkItem }}`
     - Data Type: **Boolean**
     - Operation: **is true**

2. **Configure the `True` Branch (`Gmail - Urgent Bulk`):**
   - Connect the **true** output to a **Gmail → Send a Message** node:
     - **To:** `supplier-test@example.com` (your test inbox)
     - **Subject:** `[URGENT BULK ORDER] [PO] VELORA Order {{ $json.orderName }} ({{ $json.totalUnits }} units)`
     - **Email Type:** `HTML`
     - **Message:** `{{ $json.htmlBody }}`
     - **Options → CC:** `ops-backup@example.com` (a secondary test email you control)

3. **Configure the `False` Branch (`Gmail - Standard PO`):**
   - Connect the **false** output to your existing **Gmail** node with Subject `[PO] VELORA Order {{ $json.orderName }} ({{ $json.totalUnits }} units)` and no CC.

4. **Verify Both Branches:**
   - Place a test order with `1x` `Nordic Textile` coat → arrives via `False` branch without `[URGENT BULK ORDER]` or CC.
   - Place a test order with `6x` `Nordic Textile` coat → `hasBulkItem` evaluates to `true`, routing via `True` branch with `[URGENT BULK ORDER]` in the subject and CC'ing your secondary email.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Sending 3 separate emails when an order has 3 items from the same supplier.  
  **Fix:** Ensure `Code Node 2` has Mode set to **Run Once for All Items** (not *Run Once for Each Item*) so `$input.all()` combines them into 1 email.
- **Mistake 2:** Case-sensitivity mismatch (`"nordic textile"` vs `"Nordic Textile"`).  
  **Fix:** Always normalize with `.toLowerCase().trim()` inside the `Switch` expression.
- **Mistake 3:** Leaving Fallback Output on `Extra Output` and accidentally sending unrouted items downstream.  
  **Fix:** Set Fallback Output to `None` unless you explicitly want a catch-all branch.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Mixed-Cart Splitting:** Place a test order containing 1 `Nordic Textile` item and 1 `VELORA Studio` item. In n8n **Executions**, click `Code (Flatten Line Items)` and verify the output badge says `2 items`.
2. **Inspect `Switch` Routing:** Click the `Switch` node in the execution log and confirm Output 0 (`Nordic Textile`) received 1 item and Output 1 (`VELORA Studio`) received 1 item—never both on the same branch.
3. **Verify HTML Email & Bulk Branch:** Open the sent email in Gmail/Mailtrap and confirm only `Nordic Textile` items appear in the table. Re-run with `quantity: 5` in pinned data and verify the `IF` node routes to the `[URGENT BULK ORDER]` subject line.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Dropshippers and multi-vendor boutiques lose hours manually splitting mixed-cart orders and emailing each supplier only their SKUs. Automating vendor-filtered Purchase Orders prevents suppliers from seeing competitor products and speeds up fulfillment—a $400–$800 automation deliverable.
- **3-Question Quick Quiz:**
  1. Why must we flatten `order.line_items` into separate n8n items before the `Switch` node?
  2. In `Code Node 2`, why must Mode be set to `Run Once for All Items` instead of `Run Once for Each Item`?
  3. What happens if `Fallback Output` on the `Switch` node is left on `Extra Output` instead of `None`?

<details>
<summary>Check Quiz Answers</summary>

1. Because a single Shopify order can contain products from multiple vendors; splitting `line_items` lets the `Switch` node route each product independently by its `vendor` field.
2. `Run Once for All Items` lets `$input.all()` gather all matching items for that vendor into a single HTML Purchase Order email instead of sending one email per line item.
3. Unmatched vendors would still flow downstream instead of being ignored, potentially triggering unintended emails or errors.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Mixed-Cart Split)** | `Code (Flatten Line Items)` splits 2-vendor order into 2 items, `Switch` routes each vendor cleanly, and `$input.all()` sends 1 HTML PO per supplier | Place mixed-cart order (`Nordic Textile` + `VELORA Studio`) and verify `Nordic Textile` email lists only its items |
| **Threshold Check (Bulk `IF >= 5`)** | `1x` item routes to `False` (`[PO] VELORA Order ...`); `>= 5x` item routes to `True` (`[URGENT BULK ORDER]` + CC `ops-backup@example.com`) | Test pinned/live order with `quantity: 1` vs. `quantity: 6` and inspect Gmail subject + CC |
| **Edge Case (Vendor Casing / Unmatched)** | `.toLowerCase().trim()` prevents case mismatches, and `Switch` Fallback Output `None` drops unknown vendors without sending emails | Check `Switch` expression normalization and verify `Fallback Output` is set to `None` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 107: Implement n8n Workflow 02 vendor Switch routing and bulk PO email"
```

#### 6. End-of-Day Checklist
- [ ] VELORA products have consistent `Vendor` values (`Nordic Textile`, `VELORA Studio`) in Shopify Admin.
- [ ] `VELORA - 02 - Supplier PO Email` routes items using `Switch` and re-aggregates with `$input.all()`.
- [ ] Mixed-cart test order sends a clean HTML table containing *only* that supplier's items.
- [ ] Bulk order `IF` branch tested with `quantity >= 5`.

---

### Day 108 — Automation 3: Shopify → AI (Product Descriptions)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** n8n editor (`http://localhost:5678`), Gemini or OpenAI API key (stored in n8n Credentials), Shopify Admin (*Products* → create a `Draft` product), and Shopify GraphQL endpoint (`https://velora-fashion-dev.myshopify.com/admin/api/2026-10/graphql.json`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand System Prompts vs. User Prompts, grounding AI to prevent hallucinations, and how to prevent infinite webhook loops on `products/update`.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify `productUpdate` Mutation (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/productUpdate) and [n8n HTTP Request Node Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/).
- **1:00–2:40 (100m) — Build:** Configure Gemini/OpenAI credentials in n8n, build `VELORA - 03 - AI Product Descriptions` with the `draft` + `ai-describe` guard, and wire up the `2026-10` GraphQL `productUpdate` call.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (structured JSON output with `seoTitle` and `seoDescription` updating Shopify's SEO fields).
- **3:20–3:45 (25m) — Debug & Test:** Create a draft product in Shopify Admin tagged `ai-describe`, verify the formatted HTML + SEO fields update in 5 seconds, and test that an `active` product is ignored.
- **3:45–4:00 (15m) — Document & Git Commit:** Save prompt templates in `velora-automations/README.md` and commit.

#### 1. Plain-English Explanation & Key Terms Glossary
Writing 50 product descriptions by hand is slow, and different writers sound inconsistent. With n8n + an LLM (Google Gemini or OpenAI), you can feed rough warehouse notes—like *"Oversized wool coat, camel color, double-breasted, dry clean only"*—and get back polished, SEO-friendly HTML copy in VELORA's exact brand voice.

**Golden Rule of Production AI Automation:** Never let an AI invent facts (like *"100% organic cashmere"* when the coat is wool, or *"Free 2-day shipping"*). You enforce this with two guardrails:
1. **Strict System Prompt:** Defines VELORA's brand voice, allowed HTML tags (`<p>`, `<ul>`, `<li>`), and explicitly forbids inventing materials, measurements, or certifications.
2. **Draft-Only Guard (`IF` Node):** Only runs on products where `status === 'draft'` AND `tags` contains `ai-describe`. That way, your automation *never* overwrites live, merchant-approved product pages!

**Key Terms Glossary:**
- **System Prompt:** High-priority instructions that set the AI's role, tone, formatting rules, and safety boundaries.
- **Hallucination:** When an AI confidently invents false product specs (e.g., fabric percentages) not present in the source data.
- **JSON Mode / Structured Output:** Instructing the AI to return valid JSON (`{ "descriptionHtml": "...", "seoTitle": "..." }`) instead of conversational prose so downstream nodes can parse fields reliably.
- **Webhook Loop:** A dangerous bug where updating a product triggers `products/update`, which runs the AI again, which updates the product again forever. Prevented by triggering on `products/create` (or removing the `ai-describe` tag).
- **`JSON.stringify()` Escaping:** Converting a JavaScript object into a valid JSON string so quotes (`"`), newlines (`\n`), and HTML tags inside AI output never break your GraphQL request body.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Product Created] --> [IF: status == "draft" AND tag "ai-describe"?] --(Yes)--> [AI Copywriter] --> [GraphQL productUpdate]
```
Think of the `IF` node like a "Drafts Only" stamp on a copywriter's desk: the AI assistant is only allowed to rewrite products sitting in the **Draft** tray with an `ai-describe` sticky note. Live **Active** products are locked behind glass so the AI can never accidentally overwrite a finished product page.

#### 2. Real Example / Code / Exact Clicks
**1. Prompt Template for the AI Node (Gemini / OpenAI — Structured JSON Mode):**
- **System Message:**
  ```text
  You are the senior copywriter for VELORA, a modern minimalist fashion brand.
  Never invent fabric percentages, certifications, origins, or measurements not provided in the input.
  Return ONLY a valid raw JSON object (no markdown fences) with these exact keys:
  {
    "descriptionHtml": "<p>Short hook paragraph</p><ul><li>Bullet 1</li><li>Bullet 2</li><li>Bullet 3</li></ul><p>Care note</p>",
    "seoTitle": "Max 60 characters SEO title",
    "seoDescription": "Max 155 characters SEO meta description"
  }
  ```
- **User Message:**
  ```text
  Write product copy and SEO metadata for:
  Title: {{ $json.title }}
  Product Type: {{ $json.product_type || 'Apparel' }}
  Tags: {{ $json.tags }}
  Rough Notes: {{ $json.body_html || 'No additional notes provided.' }}
  ```

**2. Complete Safe GraphQL Body Builder (`Code` Node before `HTTP Request`):**
```javascript
const triggerData = $('Shopify Trigger').first().json;
const rawText = ($input.first().json.text ?? $input.first().json.message?.content ?? '').trim();

// Strip accidental ```json ... ``` markdown fences if the model included them
const cleanJson = rawText
  .replace(/^```(?:json)?\s*/i, '')
  .replace(/\s*```$/, '')
  .trim();

const parsed = JSON.parse(cleanJson);

const graphqlBody = {
  query: `
    mutation UpdateProductDescriptionAndSeo($product: ProductUpdateInput!) {
      productUpdate(product: $product) {
        product {
          id
          descriptionHtml
          seo {
            title
            description
          }
        }
        userErrors {
          field
          message
        }
      }
    }
  `,
  variables: {
    product: {
      id: triggerData.admin_graphql_api_id,
      descriptionHtml: String(parsed.descriptionHtml ?? '').trim(),
      seo: {
        title: String(parsed.seoTitle ?? '').slice(0, 60),
        description: String(parsed.seoDescription ?? '').slice(0, 155),
      },
    },
  },
};

return [{ json: { graphqlBody } }];
```

**3. `HTTP Request` Node Settings (Shopify Admin GraphQL `2026-10`):**
- **Method:** `POST`
- **URL:** `https://velora-fashion-dev.myshopify.com/admin/api/2026-10/graphql.json`
- **Headers:**
  - `Content-Type`: `application/json`
  - `X-Shopify-Access-Token`: `{{ $env.SHOPIFY_ADMIN_TOKEN }}` *(or n8n Header Auth Credential—never hardcode!)*
- **Body Content Type:** `JSON` → **Specify Body:** `Using JSON` → `{{ JSON.stringify($json.graphqlBody) }}`

**Line-by-Line Plain-English Walkthrough:**
- **System Message Rules:** Force the AI to return raw JSON containing `descriptionHtml`, `seoTitle`, and `seoDescription` while forbidding invented fabric percentages or certifications.
- **`const triggerData = $('Shopify Trigger').first().json;`:** Reaches back across the workflow to grab the original product's `admin_graphql_api_id` (e.g., `gid://shopify/Product/12345`).
- **`cleanJson = rawText.replace(...)`:** Safely strips any accidental ` ```json ` markdown fences before calling `JSON.parse(cleanJson)` so the workflow doesn't crash if the LLM adds formatting wrappers.
- **`mutation UpdateProductDescriptionAndSeo($product: ProductUpdateInput!)`:** Uses Shopify Admin GraphQL `2026-10` `productUpdate` mutation to update `descriptionHtml` and `seo` fields together in one atomic API call.
- **`.slice(0, 60)` & `.slice(0, 155)`:** Hard-caps SEO title and meta description lengths so Google never truncates them mid-word.
- **`{{ JSON.stringify($json.graphqlBody) }}`:** Serializes the entire `{ query, variables }` object into valid JSON so quotes or newlines inside the AI's HTML never break the HTTP request.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Save AI Credentials in n8n:**
   - Create an API key in Google AI Studio (`GEMINI_API_KEY`) or OpenAI (`OPENAI_API_KEY`) and save it in n8n **Credentials**.
2. **Create Workflow `VELORA - 03 - AI Product Descriptions`:**
   - Trigger: `Shopify Trigger` → Topic: `products/create`.
   - Add an **`IF` Node** immediately after the trigger:
     - Condition 1: `{{ $json.status }}` **is equal to** `draft`
     - Condition 2 (AND): `{{ ($json.tags || '').toLowerCase() }}` **contains** `ai-describe`
3. **Add the AI Node (`Google Gemini` or `OpenAI`):**
   - Connect the **True** branch of the `IF` node to the AI node using the System & User messages in Section 2.
4. **Add the `Code` Node + `HTTP Request` Node:**
   - Connect AI output → `Code` node (`graphqlBody` builder, Mode: `Run Once for All Items`) → `HTTP Request` node (`2026-10` `productUpdate` with `Retry On Fail: 3 tries`).
5. **Activate & Test:**
   - Toggle the workflow **Active**.
   - In Shopify Admin → *Products → Add product*, set Status to **Draft**, Title to `Merino Ribbed Cardigan`, Tags to `ai-describe`, and Description to `100% merino wool, ivory, horn buttons, relaxed fit`. Click **Save**.

**Expected Output / How to Verify It Worked:**
- Wait 5 seconds and refresh the `Merino Ribbed Cardigan` product page in Shopify Admin.
- The Description box now contains a polished minimalist paragraph, 3 bullet points, and a care note, and **Search engine listing** at the bottom is populated—without any hallucinated specs.
- In n8n **Executions**, `productUpdate.userErrors` is `[]` (empty array).

#### 3b. Exact Expected Terminal / Browser Output
In n8n's `HTTP Request` (`productUpdate`) **Output** panel, Shopify GraphQL `2026-10` returns:
```json
{
  "data": {
    "productUpdate": {
      "product": {
        "id": "gid://shopify/Product/8912345678901",
        "descriptionHtml": "<p>Wrap yourself in effortless warmth...</p><ul><li>100% merino wool</li><li>Horn button closure</li><li>Relaxed, modern fit</li></ul><p>Dry clean or hand wash cold.</p>",
        "seo": {
          "title": "Merino Ribbed Cardigan | VELORA",
          "description": "Minimalist ivory ribbed cardigan in 100% merino wool with horn buttons and a relaxed fit."
        }
      },
      "userErrors": []
    }
  }
}
```

#### 4. 40-Minute Solo Practice Challenge
Test the **Safety Guardrails** on **Automation 3**:
1. Create an **Active** product (not Draft) tagged `ai-describe` with a hand-written description, and verify the `IF` node routes to `False` so the live description is **never** overwritten.
2. Create a **Draft** product *without* the `ai-describe` tag and verify it is also safely ignored.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Test 1 — Active Product Protection:**
   - In Shopify Admin → *Products → Add product*, set Title to `Live Silk Scarf`, Status to **Active**, Tags to `ai-describe`, and Description to `Hand-rolled silk scarf — do not overwrite.` Click **Save**.
   - Open n8n **Executions** → click the latest run: confirm the `IF` node evaluated `status === "draft"` to **`False`**, stopping before the AI node.
   - Refresh `Live Silk Scarf` in Shopify Admin: the original description is 100% untouched.

2. **Test 2 — Draft Without `ai-describe` Tag:**
   - Create a **Draft** product titled `Untagged Linen Trouser` with no tags.
   - Confirm in n8n **Executions** that the `IF` node evaluated `tags contains ai-describe` to **`False`**, so no AI call or GraphQL mutation ran.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Infinite loop from triggering on `products/update`.  
  **Fix:** Trigger on `products/create`, or have your mutation also strip `ai-describe` from `tags` after updating.
- **Mistake 2:** Unescaped quotes or newlines in AI HTML break the GraphQL JSON payload (`400 Bad Request`).  
  **Fix:** Build `graphqlBody` as a JS object in a `Code` node and serialize with `JSON.stringify($json.graphqlBody)`.
- **Mistake 3:** Using `input:` instead of `product:` in `2026-10` `productUpdate`.  
  **Fix:** Modern GraphQL `2026-10` `productUpdate` uses `product: ProductUpdateInput!` (always verify against `2026-10` docs).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Check the Draft-Only `IF` Gate:** Test the workflow with an `active` product first and verify the `IF` node (`status === "draft"`) stops on the `false` branch so live descriptions are never overwritten.
2. **Inspect the GraphQL Response:** In n8n, open the `HTTP Request` node output after running on a `Draft` product. Confirm `data.productUpdate.userErrors` is an empty array `[]` and `data.productUpdate.product.descriptionHtml` contains your HTML.
3. **Verify in Shopify Admin:** Refresh the Draft product page in Shopify Admin and switch the description editor to `<>` (HTML view) to confirm there are no stray ` ```html ` markdown fences.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Brands launching seasonal catalogs with 50–500 SKUs spend days writing product descriptions and SEO meta tags; an AI copywriting pipeline grounded in warehouse notes cuts merchandising time by 80% while keeping brand voice consistent across every listing.
- **3-Question Quick Quiz:**
  1. Why do we gate this workflow with an `IF` node checking `status === 'draft'` and `tags` containing `ai-describe`?
  2. Why is it safer to build `graphqlBody` in a `Code` node and serialize it with `JSON.stringify()` instead of pasting `{{ $json.text }}` directly into raw JSON?
  3. What happens if you trigger this workflow on `products/update` without removing the `ai-describe` tag?

<details>
<summary>Check Quiz Answers</summary>

1. To guarantee the AI never overwrites live, merchant-approved product descriptions on `active` products.
2. Quotes (`"`), newlines, or HTML tags inside the AI output would break raw JSON syntax and cause a `400 Bad Request`; `JSON.stringify()` escapes them safely.
3. Calling `productUpdate` fires another `products/update` webhook, creating an infinite loop that repeatedly rewrites the product and burns API credits.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Draft AI Copy)** | `Draft` product tagged `ai-describe` generates clean HTML + SEO metadata and updates via GraphQL `2026-10` `productUpdate` with `userErrors: []` | Create a tagged `Draft` product, inspect `HTTP Request` output (`userErrors: []`), and check HTML `<>` view in Admin |
| **Safety Gate Check (`Active` / Untagged)** | `Active` product (`Live Silk Scarf`) or `Draft` without `ai-describe` stops at the `IF` gate (`False`) before calling AI or GraphQL | Create both test products and confirm in n8n **Executions** that `IF` stopped on `False` and descriptions stayed untouched |
| **Edge Case (Quotes / Newlines in AI HTML)** | `Code` node builds `graphqlBody` and serializes via `JSON.stringify($json.graphqlBody)` so quotes/HTML never cause `400 Bad Request` | Verify `HTTP Request` body uses `JSON.stringify` and check `<>` HTML view for zero ` ```html ` fences |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 108: Add n8n Workflow 03 Draft-gated AI product descriptions via GraphQL"
```

#### 6. End-of-Day Checklist
- [ ] `VELORA - 03 - AI Product Descriptions` only runs on `draft` products tagged `ai-describe`.
- [ ] AI generates clean HTML copy + SEO metadata without inventing fake specs.
- [ ] Shopify draft product updates automatically via GraphQL `2026-10` with `userErrors: []`.

---

### Day 109 — Scheduled Workflows (Cron) + Automations 4 & 5 (Stock Sync & Daily Sales)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** n8n editor (`http://localhost:5678`), Google Sheet (`VELORA Supplier Stock`), Shopify GraphQL `2026-10` endpoint, and Gmail / Slack node in n8n.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand Cron syntax (`m h dom mon dow`), timezone pitfalls, and how `Merge` joins Shopify data with Google Sheets by SKU.
- **0:40–1:00 (20m) — Official Docs:** Skim [n8n Schedule Trigger Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger/) and [n8n Merge Node Docs](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.merge/).
- **1:00–2:40 (100m) — Build:** Build **Automation 4** (`VELORA - 04 - Hourly Stock Sync Check`) with `VELORA Supplier Stock` sheet + `Merge`, and **Automation 5** (`VELORA - 05 - Daily 8PM Sales Report`) with GraphQL `orders` query.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (handle zero-order days cleanly + add Average Order Value `AOV` to the daily report).
- **3:20–3:45 (25m) — Debug & Test:** Set an intentional SKU stock mismatch in `VELORA Supplier Stock` and verify Automation 4 emails the exact diff; run Automation 5 manually and verify AOV math.
- **3:45–4:00 (15m) — Document & Git Commit:** Document both cron schedules and sheet schemas in `README.md` and commit.

#### 1. Plain-English Explanation & Key Terms Glossary
So far, your workflows only woke up when Shopify knocked on the door (Webhooks). What if you need something to happen **on a schedule**—like checking a supplier's stock sheet every hour, or emailing the store owner a daily sales summary at 8:00 PM?

That's what a **Schedule Trigger (Cron)** does. Think of it like a reliable alarm clock inside n8n:
- **Every 1 hour:** Fetch supplier stock from Google Sheets, fetch live Shopify variant stock via GraphQL, join them by `sku`, and email an alert *only* if they disagree.
- **Every day at 20:00 (8:00 PM):** Query all orders created since midnight today, calculate revenue and top-selling product, and email a 5-second executive summary.

**Key Terms Glossary:**
- **Cron Expression:** A 5-part schedule string: `minute hour day-of-month month day-of-week`.
  - `0 * * * *` = At minute 0 of every hour (hourly).
  - `0 20 * * *` = At 20:00 (8:00 PM) every day.
- **Workflow Timezone:** A setting per n8n workflow (gear icon → *Timezone*) that controls when Cron triggers fire and what `$now.startOf('day')` means. Without it, n8n defaults to UTC!
- **`Merge` Node (Combine by Matching Fields):** Works like a SQL `INNER JOIN` or Excel `VLOOKUP`—it pairs up a Shopify variant row and a Google Sheet row whenever `sku` matches.
- **AOV (Average Order Value):** Total daily revenue divided by total number of orders (`totalRevenue / totalOrders`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Cron: Every 1h]  --> [Sheet SKUs + Shopify SKUs] --> [Merge on SKU] --> [Mismatches > 0? Email Alert]
[Cron: Daily 8PM] --> [Shopify Today's Orders]    --> [Sum Revenue & AOV] --> [Executive Summary Email]
```
Think of a Cron Schedule Trigger like an automatic coffee maker with a timer: nobody has to press a button. Every hour it compares your supplier's clipboard against Shopify's shelf (`Merge` on `sku`) and stays quiet unless a number disagrees; at 8:00 PM it totals up the day's register and emails the manager a 5-second recap.

#### 2. Real Example / Code / Exact Clicks
**1. Automation 4 — GraphQL Query + Normalization + Mismatch Detection:**
```graphql
query GetVariantStock {
  productVariants(first: 100) {
    edges {
      node {
        sku
        inventoryQuantity
        product {
          title
        }
      }
    }
  }
}
```

```javascript
// Branch A (Google Sheets -> Code): Normalize Supplier Sheet SKUs
return $input.all().map((item) => ({
  json: {
    sku: String(item.json.sku ?? '').trim().toUpperCase(),
    supplier_qty: Number(item.json.supplier_qty ?? 0),
  },
}));
```

```javascript
// Branch B (Shopify GraphQL -> Code): Flatten & Normalize Shopify SKUs
const edges = $input.first().json.data?.productVariants?.edges ?? [];
return edges
  .filter((e) => e.node.sku)
  .map((e) => ({
    json: {
      sku: e.node.sku.trim().toUpperCase(),
      title: e.node.product.title,
      shopify_qty: Number(e.node.inventoryQuantity ?? 0),
    },
  }));
```

```javascript
// After Merge (Combine by Matching Field: sku): Find Stock Mismatches
const mismatches = [];

for (const item of $input.all()) {
  const { sku, shopify_qty, supplier_qty, title } = item.json;
  if (Number(shopify_qty) !== Number(supplier_qty)) {
    mismatches.push({
      sku,
      title,
      shopify_qty: Number(shopify_qty),
      supplier_qty: Number(supplier_qty),
      diff: Number(supplier_qty) - Number(shopify_qty),
    });
  }
}

if (mismatches.length === 0) return []; // Stop cleanly if everything matches!
return [{ json: { mismatchCount: mismatches.length, mismatches } }];
```

**2. Automation 5 — Daily Sales GraphQL Query & Complete Aggregation `Code` Node (with AOV + 0-Order Safety):**
```graphql
query DailyOrders($query: String!) {
  orders(first: 100, query: $query) {
    edges {
      node {
        name
        createdAt
        totalPriceSet {
          shopMoney {
            amount
            currencyCode
          }
        }
        lineItems(first: 20) {
          edges {
            node {
              title
              quantity
            }
          }
        }
      }
    }
  }
}
```
Dynamic `query` variable expression: `created_at:>={{ $now.startOf('day').toISO() }}`

```javascript
// Automation 5 Code Node (Run Once for All Items)
const edges = $input.first().json.data?.orders?.edges ?? [];
const totalOrders = edges.length;

if (totalOrders === 0) {
  return [
    {
      json: {
        totalOrders: 0,
        totalRevenue: '0.00',
        aov: '0.00',
        topProduct: 'None (0 orders today)',
      },
    },
  ];
}

let totalRevenue = 0;
const productCounts = {};

for (const { node } of edges) {
  totalRevenue += Number(node.totalPriceSet?.shopMoney?.amount ?? 0);
  for (const line of node.lineItems?.edges ?? []) {
    const title = line.node.title ?? 'Unknown Product';
    productCounts[title] = (productCounts[title] ?? 0) + Number(line.node.quantity ?? 0);
  }
}

const aov = (totalRevenue / totalOrders).toFixed(2);
const topEntry = Object.entries(productCounts).sort((a, b) => b[1] - a[1])[0];

return [
  {
    json: {
      totalOrders,
      totalRevenue: totalRevenue.toFixed(2),
      aov,
      topProduct: topEntry ? `${topEntry[0]} (${topEntry[1]} sold)` : 'None',
    },
  },
];
```

**Line-by-Line Plain-English Walkthrough:**
- **`productVariants(first: 100)`:** GraphQL query fetching up to 100 product variants along with each variant's `sku`, `inventoryQuantity`, and parent `product.title`.
- **`sku: String(...).trim().toUpperCase()`:** Normalizes SKUs on *both* branches (`" vlr-trn-m "` → `"VLR-TRN-M"`) so the `Merge` node pairs rows accurately.
- **`if (mismatches.length === 0) return [];`:** Returning an empty array tells n8n to stop quietly—so you don't get empty alert emails when stock matches 100%.
- **`created_at:>={{ $now.startOf('day').toISO() }}`:** Filters `orders` to only those created from midnight today onward in your workflow's configured timezone.
- **`if (totalOrders === 0) return [...]`:** Guards against dividing by zero (`0 / 0 = NaN`) on quiet days when zero orders arrived.
- **`const aov = (totalRevenue / totalOrders).toFixed(2);`:** Calculates Average Order Value formatted to 2 decimal places (`"142.50"`).
- **`Object.entries(productCounts).sort((a, b) => b[1] - a[1])[0]`:** Finds the highest-selling product title and unit count for the day.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Build Automation 4 (`VELORA - 04 - Hourly Stock Sync Check`):**
   - Create a Google Sheet `VELORA Supplier Stock` with Tab `Stock` and Row 1 headers: `sku` | `supplier_qty`. Add 3–4 real SKUs from VELORA, intentionally making 1 `supplier_qty` different from Shopify.
   - In n8n: `Schedule Trigger` (Trigger Interval: `Hours`, `1`) fans out to two parallel branches:
     - **Branch A:** `Google Sheets (Get Row(s))` → `Code` node (`Run Once for All Items`) from Section 2.
     - **Branch B:** `HTTP Request` (`POST https://velora-fashion-dev.myshopify.com/admin/api/2026-10/graphql.json` with `GetVariantStock`) → `Code` node flattening edges from Section 2.
   - Combine Branch A & B with a **`Merge` Node** (Mode: `Combine`, Combine By: `Matching Fields`, Input 1 Field: `sku`, Input 2 Field: `sku`).
   - Connect `Merge` → mismatch `Code` node (Mode: `Run Once for All Items`) → `Gmail` alert listing `{{ JSON.stringify($json.mismatches, null, 2) }}`.
2. **Build Automation 5 (`VELORA - 05 - Daily 8PM Sales Report`):**
   - Open Workflow Settings (gear icon) and set **Timezone** to your store's timezone (e.g., `America/New_York`).
   - Add `Schedule Trigger` (Trigger Interval: `Days`, Trigger at Hour: `20`, Trigger at Minute: `0`) → `HTTP Request` (Shopify GraphQL `DailyOrders`) → `Code` node (`Run Once for All Items`) from Section 2 → `Gmail` (`Send Email` to yourself with `Orders: {{ $json.totalOrders }}`, `Revenue: ${{ $json.totalRevenue }}`, `AOV: ${{ $json.aov }}`, `Top Item: {{ $json.topProduct }}`).

**Expected Output / How to Verify It Worked:**
- Running Automation 4 sends 1 email listing *only* the 1 SKU you intentionally mismatched (showing `shopify_qty` vs `supplier_qty`).
- Running Automation 5 sends a clean daily summary email with today's order count, total revenue, AOV, and top-selling VELORA item.

#### 3b. Exact Expected Terminal / Browser Output
In Automation 4's mismatch `Code` node **Output** (with 1 intentional SKU difference):
```json
[
  {
    "mismatchCount": 1,
    "mismatches": [
      { "sku": "VLR-TRN-M", "title": "VELORA Trench Coat", "shopify_qty": 12, "supplier_qty": 8, "diff": -4 }
    ]
  }
]
```
And Automation 5's summary `Code` node outputs:
```json
[
  { "totalOrders": 3, "totalRevenue": "427.50", "aov": "142.50", "topProduct": "VELORA Trench Coat (2 sold)" }
]
```

#### 4. 40-Minute Solo Practice Challenge
Test **Zero-Order Day Safety** on **Automation 5**:
1. Temporarily **Pin Data** on Automation 5's `HTTP Request` node with `{ "data": { "orders": { "edges": [] } } }`.
2. Click **Test step** on your `Code` node and verify it outputs `totalOrders: 0`, `totalRevenue: "0.00"`, `aov: "0.00"`, and `topProduct: "None (0 orders today)"` (never `NaN` or `undefined`).
3. Unpin the data and re-run against live orders.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Pin Empty Orders Payload:**
   - Open Automation 5's `HTTP Request` node → click **Pin data** → paste:
     ```json
     {
       "data": {
         "orders": {
           "edges": []
         }
       }
     }
     ```
   - Click **Save**.
2. **Test & Verify:**
   - Click **Test step** on the `Code` node: confirm output is `[{ json: { totalOrders: 0, totalRevenue: "0.00", aov: "0.00", topProduct: "None (0 orders today)" } }]`.
   - Click **Unpin data** on the `HTTP Request` node and run **Test workflow** to confirm real orders compute `aov` accurately.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Timezone mismatch—8:00 PM runs at UTC instead of your store's local time, missing evening orders.  
  **Fix:** Set the workflow's **Timezone** in n8n Workflow Settings so both `Schedule Trigger` and `$now` match your store.
- **Mistake 2:** `Merge` node returns 0 items even though SKUs look identical.  
  **Fix:** Normalize both sides with `.trim().toUpperCase()` before the `Merge` node—hidden trailing spaces or lowercase letters break exact matching.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Timezone & Cron Expression:** In n8n **Settings** (or workflow settings), confirm the timezone matches your store's local time so `8:00 PM` and `$now.startOf('day')` align with your business day.
2. **Test Stock Mismatch Detection:** Change one SKU's `supplier_qty` in `VELORA Supplier Stock` by `1` unit and click **Test workflow** on Automation 4. Verify the mismatch `Code` node outputs `diff` accurately, then revert the number and verify it outputs `0 items` (no email sent).
3. **Verify Daily Sales Math:** Run Automation 5 manually and compare its `totalRevenue` and `orderCount` against Shopify Admin → **Analytics → Reports → Sales over time** for today.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Store owners love waking up or ending their day with a 5-second executive digest in their inbox, and wholesale/supplier-backed stores desperately need automated stock-discrepancy alerts before overselling out-of-stock SKUs.
- **3-Question Quick Quiz:**
  1. Why must you configure the **Timezone** in n8n Workflow Settings when using `Schedule Trigger` and `$now.startOf('day')`?
  2. In Automation 4, what does returning `[]` from the mismatch `Code` node accomplish?
  3. Why do we normalize SKUs with `.trim().toUpperCase()` on *both* branches before the `Merge` node?

<details>
<summary>Check Quiz Answers</summary>

1. Without a workflow timezone, n8n defaults to UTC, causing an 8:00 PM report to fire at the wrong local hour and `$now.startOf('day')` to slice orders at UTC midnight.
2. Returning an empty array tells n8n to stop execution cleanly so no alert email is sent when all inventory counts match.
3. Hidden trailing spaces or case differences (`vlr-trn-m` vs `VLR-TRN-M`) prevent the `Merge` node's exact field matching from pairing rows.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Cron Sync & Digest)** | Automation 4 detects intentional `1`-unit Sheet vs. Shopify SKU mismatch; Automation 5 matches Shopify Analytics `totalRevenue` and `orderCount` | Adjust 1 SKU in `VELORA Supplier Stock`, run Automation 4, then run Automation 5 and compare against Shopify Reports |
| **Timezone & Normalization Check** | Workflow Settings Timezone matches store local time (`8:00 PM` + `$now.startOf('day')`), and `.trim().toUpperCase()` normalizes SKUs before `Merge` | Check Workflow Settings → Timezone and revert Sheet qty to confirm mismatch node returns `[]` (`0` emails) |
| **Edge Case (`0`-Order Day Division)** | Automation 5 handles `0` orders cleanly (`aov: "0.00"`, `topProduct: "None (0 orders today)"`) without `NaN` or division-by-zero errors | Pin empty orders in `HTTP Request`, run `Code` node, and verify `aov: "0.00"` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 109: Build n8n Workflows 04 Stock Sync and 05 Daily 8PM Sales Report"
```

#### 6. End-of-Day Checklist
- [ ] `VELORA - 04 - Hourly Stock Sync Check` detects intentional SKU mismatches between Google Sheets and Shopify.
- [ ] `VELORA - 05 - Daily 8PM Sales Report` calculates orders, revenue, AOV, and top-selling item without crashing on 0-order days.
- [ ] Workflow Timezone configured in Settings.

---

### Day 110 — Automation 6: Shopify → AI → Gmail Draft (Support Assistant)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** n8n editor (`http://localhost:5678`), Gmail OAuth2 credential (with Drafts permission), and Shopify Admin GraphQL `2026-10` endpoint.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand Human-in-the-Loop (HITL) AI architecture, why auto-sending AI replies to customers is dangerous, and how `threadId` keeps Gmail drafts in the same conversation.
- **0:40–1:00 (20m) — Official Docs:** Skim [n8n Gmail Trigger Docs](https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.gmailtrigger/) and [Shopify `orders` Query Filter Docs](https://shopify.dev/docs/api/admin-graphql/2026-10/queries/orders).
- **1:00–2:40 (100m) — Build:** Build `VELORA - 06 - AI Support Drafts`: `Gmail Trigger` → `Code` (extract email) → `HTTP Request` (Shopify `FindCustomerOrder`) → `Code` (`Format Order Context`) → `AI` → `Gmail (Create a Draft)`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (Regex `#1042` order number extraction fallback when a customer emails from a different address).
- **3:20–3:45 (25m) — Debug & Test:** Send test emails from both a known customer email and an unknown email; verify Gmail Drafts appear in the same thread with accurate tracking/fulfillment status.
- **3:45–4:00 (15m) — Document & Git Commit:** Document the HITL safety rules in `README.md` and commit.

#### 1. Plain-English Explanation & Key Terms Glossary
Customer support emails like *"Where is my order #1042?!"* take up 50% of a store's inbox. You want AI to save time—**but never auto-send an AI email to a real customer without human review.** Why? One hallucinated tracking link, wrong delivery date, or unauthorized refund promise can cost money and destroy customer trust.

This pattern is called **Human-in-the-Loop (HITL)**:
1. A customer emails your support inbox.
2. n8n reads the sender's email (or `#1042` order number).
3. n8n looks up the **real** order status and tracking number in Shopify GraphQL `2026-10`.
4. n8n asks AI to draft a polite, accurate reply using *only* that verified Shopify data.
5. n8n saves the reply as a **Gmail Draft** (never sent!). A human opens Gmail, checks it in 5 seconds, and clicks **Send**.

**Key Terms Glossary:**
- **Human-in-the-Loop (HITL):** An automation design where AI prepares the work (a draft, a recommendation, a staging change) and a human makes the final send/approve click.
- **Gmail `threadId`:** A unique ID tying an email and all its replies into one conversation thread. Passing `threadId` when creating a draft makes it appear directly inside the customer's email thread.
- **Search Filter (`-from:me -in:sent`):** A Gmail query filter that stops the trigger from firing on your own replies.
- **Regex Extraction:** Using a small pattern like `/#\d{4,6}/` to pull an order number like `#1042` out of messy email text.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Customer Email] --> [Extract Email / #Order] --> [Shopify Order Lookup] --> [AI Draft] --> [Gmail Draft (Human Reviews & Sends)]
```
Think of Human-in-the-Loop (HITL) like a sharp assistant who reads your mail, checks the warehouse clipboard for the real tracking number, and types a polite reply on your desk—but **never** puts the letter in the mailbox without your signature. You save 90% of the typing time while keeping 100% control over what reaches customers.

#### 2. Real Example / Code / Exact Clicks
**1. `Code` Node 1 — Extract Clean Sender Email & Optional Order Number (`Extract Email`):**
```javascript
const email = $input.first().json;
const rawFrom = email.from?.text ?? email.From ?? '';
const emailMatch = rawFrom.match(/<([^>]+)>/) || [null, rawFrom.trim()];
const fromEmail = (emailMatch[1] ?? '').toLowerCase();

const bodyText = `${email.subject ?? ''} ${email.snippet ?? ''} ${email.text ?? ''}`;
const orderMatch = bodyText.match(/#\d{4,6}/);

return [
  {
    json: {
      fromEmail,
      subject: email.subject ?? 'Your VELORA Order',
      snippet: email.snippet ?? email.text ?? '',
      threadId: email.threadId,
      orderNumber: orderMatch ? orderMatch[0] : null,
      shopifyQuery: orderMatch ? `name:${orderMatch[0]}` : `email:${fromEmail}`,
    },
  },
];
```

**2. GraphQL Query (`FindCustomerOrder` — `2026-10`):**
```graphql
query FindCustomerOrder($query: String!) {
  orders(first: 1, sortKey: CREATED_AT, reverse: true, query: $query) {
    edges {
      node {
        name
        displayFinancialStatus
        displayFulfillmentStatus
        fulfillments(first: 3) {
          trackingInfo(first: 3) {
            company
            number
            url
          }
        }
      }
    }
  }
}
```
Variable: `{ "query": "{{ $json.shopifyQuery }}" }`

**3. `Code` Node 2 — `Format Order Context`:**
```javascript
const edges = $input.first().json.data?.orders?.edges ?? [];
if (edges.length === 0) {
  return [
    {
      json: {
        orderName: null,
        financialStatus: null,
        fulfillmentStatus: null,
        trackingSummary: 'None',
      },
    },
  ];
}

const order = edges[0].node;
const trackingList = (order.fulfillments ?? [])
  .flatMap((f) => f.trackingInfo ?? [])
  .map((t) => `${t.company || 'Carrier'}: ${t.number}${t.url ? ` (${t.url})` : ''}`);

return [
  {
    json: {
      orderName: order.name,
      financialStatus: order.displayFinancialStatus,
      fulfillmentStatus: order.displayFulfillmentStatus,
      trackingSummary: trackingList.length > 0 ? trackingList.join('; ') : 'None',
    },
  },
];
```

**4. AI Prompt for Support Draft:**
```text
Draft a warm, concise customer support reply for VELORA.
Customer message: "{{ $('Extract Email').item.json.snippet }}"
Verified Shopify Order Data:
- Order: {{ $json.orderName || 'Not found' }}
- Payment Status: {{ $json.financialStatus || 'Unknown' }}
- Fulfillment Status: {{ $json.fulfillmentStatus || 'Unknown' }}
- Tracking: {{ $json.trackingSummary || 'None' }}

Rules:
- If Order is "Not found", politely ask for their order number (e.g. #1042) and the email used at checkout.
- If Fulfillment Status is UNFULFILLED, say our studio is preparing their order and it will ship within 1-2 business days.
- Never invent a tracking number if Tracking is "None".
- Sign off as "VELORA Client Care".
```

**Line-by-Line Plain-English Walkthrough:**
- **`rawFrom.match(/<([^>]+)>/)`:** Extracts the pure email address from headers like `"Maya Lin <maya@example.com>"` and lowercases it.
- **`bodyText.match(/#\d{4,6}/)`:** Searches the email subject and body for a Shopify order number like `#1042` (`#` followed by 4–6 digits).
- **`shopifyQuery: orderMatch ? ... : ...`:** Builds a Shopify search filter—searching by exact order number if found, or falling back to `email:maya@example.com` if the customer forgot to include their order number.
- **`orders(first: 1, sortKey: CREATED_AT, reverse: true, query: $query)`:** Fetches the customer's single most recent matching order, including payment status, fulfillment status, and up to 3 tracking numbers.
- **`Format Order Context` (`if (edges.length === 0)`):** Returns safe `null` / `'None'` values when no order exists so the AI prompt politely asks for their order number instead of crashing or hallucinating.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Create Workflow `VELORA - 06 - AI Support Drafts`:**
   - Trigger: **Gmail Trigger** (Poll every `1` minute, Search/Query: `subject:(order OR shipping OR where) -from:me -in:sent`).
   - Add the **Extract Email** `Code` node (`Run Once for All Items`) from Section 2.
   - Add an **`HTTP Request`** node (`POST https://velora-fashion-dev.myshopify.com/admin/api/2026-10/graphql.json`) running `FindCustomerOrder` with `{ "query": "{{ $json.shopifyQuery }}" }`.
   - Add the **Format Order Context** `Code` node (`Run Once for All Items`) from Section 2.
   - Add the **AI Node** (`Google Gemini` or `OpenAI`) using the prompt above.
   - Add **Gmail** node → Resource: `Draft`, Operation: `Create`:
     - **To:** `{{ $('Extract Email').item.json.fromEmail }}`
     - **Subject:** `Re: {{ $('Extract Email').item.json.subject }}`
     - **Message:** `{{ $json.text ?? $json.message?.content }}`
     - **Options → Thread ID:** `{{ $('Extract Email').item.json.threadId }}`
2. **Activate & Test:**
   - Toggle the workflow **Active** and send a test email from the customer email used on one of your VELORA test orders asking *"Hi, has my order shipped yet?"*

**Expected Output / How to Verify It Worked:**
- Within 1–2 minutes, open Gmail → **Drafts** (and check the original email thread).
- A reply draft sits inside the thread referencing the exact order number (e.g. `#1042`) and its real fulfillment/tracking status—and **nothing** was auto-sent.

#### 3b. Exact Expected Terminal / Browser Output
In n8n, `Format Order Context` outputs:
```json
[
  {
    "orderName": "#1042",
    "financialStatus": "PAID",
    "fulfillmentStatus": "UNFULFILLED",
    "trackingSummary": "None"
  }
]
```
And the `Gmail (Create a Draft)` node returns `{ "id": "r-12345...", "message": { "threadId": "194a...", "labelIds": ["DRAFT"] } }`—confirming it saved as a **Draft** inside the customer's thread.

#### 4. 40-Minute Solo Practice Challenge
Test and verify the **Order Number Extraction** fallback:
1. Send an email from a *different* email address (not on the order) with `#1042` in the body.
2. Verify your `Extract Email` `Code` node builds `shopifyQuery: "name:#1042"` and still finds the right order!
3. Send a third email with *neither* a matching email nor an order number and verify the AI draft politely asks for their order number without hallucinating.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Test 1 — Order Number Fallback (`#1042` from a different email):**
   - From a secondary email address (not on any VELORA order), send an email to your support Gmail with Subject `Shipping question` and Body `Hi, can you check order #1042?` (replace `#1042` with a real order number from `velora-fashion-dev`).
   - Open n8n **Executions** → inspect `Extract Email` output:
     - `orderNumber`: `"#1042"`
     - `shopifyQuery`: `"name:#1042"`
   - Inspect `Format Order Context` output: `orderName` is `"#1042"` and `fulfillmentStatus` matches Shopify Admin.
   - Check Gmail **Drafts**: the draft is nested in the thread and cites `#1042`'s real status.

2. **Test 2 — Unknown Email & No Order Number:**
   - From that same secondary email, send Subject `Order status` and Body `Hi, when will my package arrive?` (no `#` order number).
   - `Extract Email` outputs `orderNumber: null` and `shopifyQuery: "email:<secondary>"`.
   - `HTTP Request` returns `edges: []` → `Format Order Context` outputs `orderName: null`.
   - AI receives `Order: Not found` and drafts a polite reply asking for their `#XXXX` order number and checkout email—with zero invented tracking numbers.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Gmail Trigger fires on your own sent replies, creating an infinite draft loop.  
  **Fix:** Always include `-from:me -in:sent` in the Gmail Trigger search query.
- **Mistake 2:** Draft starts a brand-new email instead of replying in the customer's thread.  
  **Fix:** Pass `threadId` in the Gmail **Create a Draft** options.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test Both Lookup Paths:** Send yourself two test emails: one containing `#1042` (a real dev order) and one with *no* order number from a non-existent email. Verify `Extract Email` outputs `name:#1042` for the first and `email:...` for the second.
2. **Verify Zero Hallucination:** Inspect the Gmail Draft created for the unfulfilled or unknown order. Confirm the AI did *not* invent a tracking number and followed the fallback rule.
3. **Check Threading (`threadId`):** Open the Draft in Gmail and confirm it sits inside the customer's original email thread (not as a separate detached email) and is saved as a **Draft**, never auto-sent.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** "Where is my order?" (WISMO) tickets make up roughly half of an e-commerce support inbox; a Human-in-the-Loop AI draft assistant cuts reply time from 3 minutes to 10 seconds per ticket without risking rogue auto-sent promises or fake tracking numbers.
- **3-Question Quick Quiz:**
  1. Why do we save the AI's reply as a **Gmail Draft** instead of sending it automatically?
  2. What does passing `threadId` to the Gmail **Create a Draft** node do?
  3. Why is `-from:me -in:sent` included in the Gmail Trigger search query?

<details>
<summary>Check Quiz Answers</summary>

1. To enforce Human-in-the-Loop (HITL) review so a staff member verifies tone and order details before a customer ever sees the message.
2. It attaches the draft directly inside the customer's existing email conversation thread instead of starting a detached new email.
3. It prevents the Gmail Trigger from firing on your own sent replies, avoiding an infinite loop.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Threaded HITL Draft)** | Email mentioning `#1042` queries GraphQL `name:#1042`, cites real `fulfillmentStatus`, and saves a **Gmail Draft** inside the same `threadId` | Send test email with `#1042`, verify `Format Order Context`, and confirm Draft sits inside the thread (never auto-sent) |
| **Loop Prevention Check (`-from:me`)** | Gmail Trigger query includes `-from:me -in:sent` so your own replies never re-trigger the AI draft assistant | Inspect Gmail Trigger Search query for `-from:me -in:sent` |
| **Edge Case (Unknown Email / No `#`)** | Email with no order number and unknown address (`edges: []`) outputs `orderName: null` and drafts a polite request for `#XXXX` with zero fake tracking | Send `Order status` from an unknown secondary email and verify no invented tracking numbers appear in the Draft |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 110: Create n8n Workflow 06 HITL AI Support Drafts in Gmail thread"
```

#### 6. End-of-Day Checklist
- [ ] `VELORA - 06 - AI Support Drafts` looks up real order data from Shopify GraphQL `2026-10`.
- [ ] AI never sends emails automatically—it only creates **Gmail Drafts** in the matching `threadId`.
- [ ] Tested with known customer email, `#orderNumber` fallback, and unknown email.

---

### Day 111 — Error Handling, Retries & Execution Logging

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** n8n editor (`http://localhost:5678`), Google Sheet (`VELORA Automation Logs`), and Gmail credential for error alerts.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand the 3 layers of defensive automation: Node-level Retries, Global Error Trigger, and Execution Audit Logging.
- **0:40–1:00 (20m) — Official Docs:** Skim [n8n Error Handling & Error Trigger Docs](https://docs.n8n.io/flow-logic/error-handling/).
- **1:00–2:40 (100m) — Build:** Create the `VELORA Automation Logs` Google Sheet, build `VELORA - 00 - Error Notifier`, attach it to all 6 workflows, and enable `Retry On Fail` (3 tries, 2000ms) on every external API/Sheet/Email node.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (add `SUCCESS` logging to Workflows 01 & 02 and trigger a real `ERROR` log).
- **3:20–3:45 (25m) — Debug & Test:** Intentionally break a test copy's URL in active mode and confirm you receive the error alert email + `ERROR` row in `VELORA Automation Logs`.
- **3:45–4:00 (15m) — Document & Git Commit:** Document the monitoring & retry policy in `README.md` and commit.

#### 1. Plain-English Explanation & Key Terms Glossary
In tutorials, APIs always reply in 200ms with `200 OK`. In production, Google Sheets times out, Shopify rate-limits you for 1 second (`429 Too Many Requests`), or an AI API returns `503 Service Unavailable`.

Professional automation engineers build **defensive workflows** using three layers:
1. **Node-Level Retries (`Retry On Fail`):** If an API blinks, try again 3 times with a 2-second wait before giving up.
2. **Global Error Trigger Workflow (`VELORA - 00 - Error Notifier`):** A dedicated safety-net workflow that wakes up *automatically* whenever **any** of your 6 workflows fails in production, emailing you the exact workflow name, failed node, and execution link.
3. **Execution Logging (`VELORA Automation Logs`):** Writing a 1-line audit row (`timestamp`, `workflow`, `status`, `details`) to Google Sheets so you have proof of every run.

**Key Terms Glossary:**
- **Retry On Fail:** A per-node setting in n8n that automatically re-runs a failed HTTP/API call up to `Max. Tries` times before throwing an error.
- **Error Trigger:** A special n8n trigger node that only fires when *another* active workflow crashes.
- **Audit Log:** A chronological record of successes and failures used for client reporting and debugging.
- **Infinite Error Loop:** What happens if you attach `VELORA - 00 - Error Notifier` as the Error Workflow *of itself*—if Gmail goes down, it triggers itself forever!

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Any Active Workflow Fails (After 3 Retries)] --> [Error Trigger (00)] --+--> [Gmail Alert Email]
                                                                        \--> [Google Sheet: ERROR Row]
```
Think of `VELORA - 00 - Error Notifier` like a building's smoke alarm connected to a logbook: if an API blinks, `Retry On Fail` tries 3 times first; if it still fails, the smoke alarm rings your inbox with the exact broken node link and writes an `ERROR` line in `VELORA Automation Logs` so nothing ever fails silently.

#### 2. Real Example / Code / Exact Clicks
**1. Complete Importable Error Notifier Workflow JSON (`workflows/00-error-notifier.json`):**
```json
{
  "name": "VELORA - 00 - Error Notifier",
  "nodes": [
    {
      "parameters": {},
      "id": "error-trigger",
      "name": "Error Trigger",
      "type": "n8n-nodes-base.errorTrigger",
      "typeVersion": 1,
      "position": [240, 300]
    },
    {
      "parameters": {
        "mode": "runOnceForAllItems",
        "jsCode": "const err = $input.first().json;\nreturn [{\n  json: {\n    timestamp: new Date().toISOString(),\n    workflow: err.workflow?.name ?? 'Unknown Workflow',\n    failedNode: err.execution?.error?.node?.name ?? 'Unknown Node',\n    errorMessage: err.execution?.error?.message ?? 'Unknown Error',\n    executionUrl: err.execution?.url ?? '',\n    status: 'ERROR',\n    details: `${err.execution?.error?.node?.name ?? 'Node'}: ${err.execution?.error?.message ?? 'Error'}`\n  }\n}];"
      },
      "id": "code-format-error",
      "name": "Format Error Payload",
      "type": "n8n-nodes-base.code",
      "typeVersion": 2,
      "position": [480, 300]
    },
    {
      "parameters": {
        "sendTo": "ops@velora-store.com",
        "subject": "=[n8n ERROR] {{ $json.workflow }}",
        "emailType": "text",
        "message": "=🚨 n8n Workflow Failed!\nWorkflow: {{ $json.workflow }}\nFailed Node: {{ $json.failedNode }}\nError: {{ $json.errorMessage }}\nInspect Execution: {{ $json.executionUrl }}"
      },
      "id": "gmail-error-alert",
      "name": "Gmail (Error Alert)",
      "type": "n8n-nodes-base.gmail",
      "typeVersion": 2.1,
      "position": [720, 200]
    },
    {
      "parameters": {
        "operation": "append",
        "documentId": { "__rl": true, "mode": "name", "value": "VELORA Automation Logs" },
        "sheetName": { "__rl": true, "mode": "name", "value": "Logs" },
        "columns": { "mappingMode": "autoMapInputData" }
      },
      "id": "sheets-log-error",
      "name": "Google Sheets (Log Error)",
      "type": "n8n-nodes-base.googleSheets",
      "typeVersion": 4.5,
      "position": [720, 400]
    }
  ],
  "connections": {
    "Error Trigger": {
      "main": [[{ "node": "Format Error Payload", "type": "main", "index": 0 }]]
    },
    "Format Error Payload": {
      "main": [[
        { "node": "Gmail (Error Alert)", "type": "main", "index": 0 },
        { "node": "Google Sheets (Log Error)", "type": "main", "index": 0 }
      ]]
    }
  },
  "settings": { "executionOrder": "v1" }
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`Error Trigger`:** A built-in n8n trigger that wakes up automatically whenever *any* active workflow pointing to it crashes.
- **`Format Error Payload` (`Code` node):** Extracts `workflow.name`, `execution.error.node.name`, `execution.error.message`, and `execution.url` into clean, null-safe fields.
- **Parallel Fan-Out (`Gmail` + `Google Sheets`):** Sends an immediate email alert to your inbox *and* appends a permanent `ERROR` row to `VELORA Automation Logs` at the same time.
- **`{{ $json.executionUrl }}`:** Gives you a direct clickable link to open the failed execution trace in your browser.
- **Settings (`errorWorkflow` left blank):** `VELORA - 00 - Error Notifier` must *never* point to itself, preventing an infinite error loop if Gmail or Sheets goes down.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Create `VELORA Automation Logs` Google Sheet:**
   - Tab `Logs`, Row 1 headers (`A1:D1`): `timestamp` | `workflow` | `status` | `details`.
2. **Build `VELORA - 00 - Error Notifier` (or import the JSON from Section 2):**
   - Trigger: **Error Trigger** → **Format Error Payload** `Code` node → parallel **Gmail** alert + **Google Sheets** (`Append Row` to `VELORA Automation Logs` → `Logs`).
   - Update `sendTo` to your own inbox and toggle **Active** ON. *(Do NOT set an Error Workflow on this workflow itself!)*
3. **Attach Error Workflow to All 6 Automations:**
   - Open each of `VELORA - 01` through `VELORA - 06` → **Settings** (gear icon) → **Error Workflow** → select `VELORA - 00 - Error Notifier`. Save.
4. **Enable Retries on External Nodes:**
   - On every `HTTP Request`, `Google Sheets`, `Gmail`, and `AI` node across all 6 workflows → **Settings** tab → toggle **Retry On Fail** ON (`Max. Tries: 3`, `Wait Between Tries (ms): 2000`).

**Expected Output / How to Verify It Worked:**
- Temporarily set an invalid URL on a **copy** of a workflow, activate it, and trigger it.
- Within seconds, your inbox receives the `🚨 n8n Workflow Failed!` email with the exact failed node name, and `VELORA Automation Logs` records a new `ERROR` row. (Delete the broken test copy afterward.)

#### 3b. Exact Expected Terminal / Browser Output
In `Format Error Payload` inside `VELORA - 00 - Error Notifier`, n8n outputs:
```json
[
  {
    "timestamp": "2026-12-26T18:45:12.304Z",
    "workflow": "VELORA - 01 - Order to Google Sheets (Test Copy)",
    "failedNode": "Google Sheets (Append Order)",
    "errorMessage": "404 - Requested entity was not found.",
    "status": "ERROR"
  }
]
```
And `VELORA Automation Logs` → `Logs` appends a new `ERROR` row while your inbox receives `[n8n ERROR] VELORA - 01 - Order to Google Sheets (Test Copy)`.

#### 4. 40-Minute Solo Practice Challenge
Add **Success Logging** to `VELORA - 01 - Order to Google Sheets` and `VELORA - 02 - Supplier PO Email`:
1. At the end of each workflow, add a `Google Sheets (Append Row)` node writing to `VELORA Automation Logs` with `status: SUCCESS` and `details: Order {{ $json.order_number || $json.orderName }} processed`.
2. Place 1 test order and watch both `SUCCESS` rows appear in `VELORA Automation Logs`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **In `VELORA - 01 - Order to Google Sheets`:**
   - Click `+` after the `Google Sheets (Append Order)` node → add another **Google Sheets → Append Row in Sheet** node named `Log Success`.
   - **Document:** `VELORA Automation Logs` | **Sheet:** `Logs`
   - **Mapping Column Mode:** `Map Each Column Manually`
   - Set values:
     - `timestamp`: `{{ $now.toISO() }}`
     - `workflow`: `{{ $workflow.name }}`
     - `status`: `SUCCESS`
     - `details`: `Order {{ $('Flatten Order JSON').item.json.order_number }} logged to VELORA Orders`

2. **In `VELORA - 02 - Supplier PO Email`:**
   - After your `Gmail` node(s) (both standard and urgent bulk branches), connect to a **Google Sheets → Append Row in Sheet** node named `Log Success`:
     - `timestamp`: `{{ $now.toISO() }}`
     - `workflow`: `{{ $workflow.name }}`
     - `status`: `SUCCESS`
     - `details`: `PO email sent for {{ $('Build HTML PO Table').item.json.orderName }} ({{ $('Build HTML PO Table').item.json.totalUnits }} units)`

3. **Verify:**
   Place 1 test order containing a `Nordic Textile` product on `velora-fashion-dev`. Open `VELORA Automation Logs` → `Logs` and confirm 2 new `SUCCESS` rows appear—one from Workflow 01 and one from Workflow 02.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Error Trigger doesn't fire when clicking *Test Workflow* manually in the editor.  
  **Fix:** By design in n8n, `Error Trigger` only fires for **active (production)** executions—use *Test Workflow* on the Error Notifier itself with mock data, or trigger an active copy.
- **Mistake 2:** Setting `VELORA - 00 - Error Notifier` as its own Error Workflow.  
  **Fix:** Leave `Error Workflow` blank on `VELORA - 00 - Error Notifier`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Force a Safe Failure:** Temporarily add a `Code` node with `throw new Error("Test failure");` in a test copy and run it in **Active** mode (note: n8n `Error Trigger` only fires for active/scheduled/webhook executions, not manual *Test workflow* clicks).
2. **Verify Retry Behavior:** Check n8n **Executions** and confirm the failing node attempted 3 retries with a 2000ms wait before marking the execution as `Error`.
3. **Confirm Alert & Log:** Verify you received the Gmail alert with the clickable `execution.url` and a new `ERROR` row appeared in `VELORA Automation Logs`. Remove your test error afterward.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Amateur automations break silently and lose orders for weeks before anyone notices; adding retries, a global `Error Trigger` alert, and an audit log sheet turns a fragile script into production-grade infrastructure that clients trust and pay retainer fees to maintain.
- **3-Question Quick Quiz:**
  1. Why didn't `VELORA - 00 - Error Notifier` fire when you clicked *Test Workflow* manually on a broken workflow in the editor?
  2. Why must you leave **Error Workflow** blank on `VELORA - 00 - Error Notifier` itself?
  3. Which two settings do we configure under **Retry On Fail** to survive temporary `429` or `503` API blips?

<details>
<summary>Check Quiz Answers</summary>

1. In n8n, `Error Trigger` only fires for **active (production)** executions (webhooks, schedules, etc.), not manual editor test clicks.
2. Assigning it to itself creates an infinite error loop if its own Gmail or Google Sheets node fails.
3. `Max. Tries` (e.g., `3`) and `Wait Between Tries (ms)` (e.g., `2000`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Retries + Success Log)** | External nodes retry `3` times (`2000ms` wait) on transient errors, and Workflows `01`–`02` append `SUCCESS` rows to `VELORA Automation Logs` | Place 1 `Nordic Textile` test order and confirm 2 `SUCCESS` rows in `VELORA Automation Logs → Logs` |
| **Production Error Alert Check** | Active-mode failure (`throw new Error("Test failure")`) triggers `VELORA - 00 - Error Notifier`, sends Gmail alert with `execution.url`, and logs `ERROR` | Trigger a temporary test error in **Active** mode, verify Gmail alert + `ERROR` Sheet row, then remove test error |
| **Edge Case (Self-Referential Error Loop)** | `VELORA - 00 - Error Notifier` leaves its own **Error Workflow** blank so an alert failure never loops infinitely | Open `VELORA - 00 - Error Notifier` → Settings and confirm **Error Workflow** is empty |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 111: Add Error Notifier workflow, API retries, and Sheets audit logging"
```

#### 6. End-of-Day Checklist
- [ ] `VELORA - 00 - Error Notifier` created and active.
- [ ] All 6 VELORA workflows point to `VELORA - 00 - Error Notifier` in Settings.
- [ ] All external API/Sheet/Email nodes have `Retry On Fail` enabled (3 tries, 2000ms).
- [ ] `VELORA Automation Logs` records both `SUCCESS` and `ERROR` events.

---

### Day 112 — Phase 08 Final Review & Exporting Clean JSON to GitHub

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** n8n editor (`http://localhost:5678`), PowerShell terminal, Git (`git init`, `git push`), and local folder `velora-automations/` with `workflows/`, `README.md`, and `.env.example`.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why n8n `.json` exports can still leak hardcoded tokens or pinned customer PII, and how clients import `.json` deliverables.
- **0:40–1:00 (20m) — Official Docs:** Skim [n8n Export & Import Workflows Docs](https://docs.n8n.io/workflows/export-import/).
- **1:00–2:40 (100m) — Build:** Export all 7 workflows to `velora-automations/workflows/`, clear pinned PII, run the PowerShell secret scan, and write a comprehensive `README.md` + `.env.example`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (delete 1 workflow, re-import it from your `.json` file, re-attach credentials, and verify it runs 100%).
- **3:20–3:45 (25m) — Debug & Test:** Re-run the secret scan (`Select-String`) and verify `git status` shows zero `.env` or secret files.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit and push `velora-automations` to GitHub (`main` branch).

#### 1. Plain-English Explanation & Key Terms Glossary
When you finish an automation project for a client (or for your developer portfolio), you must **version control** your workflows in GitHub. Every n8n workflow exports as a single `.json` file!

**Critical Security Rule:** Never commit API keys (`shpat_...`, `AIza...`, `sk-...`), OAuth tokens, or real customer emails inside exported `.json` files. When n8n exports a workflow, it strips stored Credential secrets—**however**, if you ever pasted a token inside an `HTTP Request` header or left real customer data in **Pinned Data**, that *will* be saved inside the `.json` file! Always audit before pushing.

**Key Terms Glossary:**
- **Secret Scanning:** Running a regex search across your exported `.json` files to guarantee zero tokens (`shpat_`, `sk-`, `AIza`, `Bearer `) were accidentally committed.
- **`.env.example`:** A template file showing which environment variables are required (with blank values) so another developer or client can set up the project.
- **Portability:** Proof that someone else can import your `.json` file into a brand-new n8n instance, connect their credentials, and run it immediately.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Unpin PII in n8n] --> [Download 7 .json Files] --> [verify-exports.ps1 Secret Scan] --> [GitHub Push (velora-automations)]
```
Think of exporting n8n workflows like packing flat-pack furniture for a client: you remove your personal house keys (API tokens and pinned customer emails), run a metal detector over the box (`verify-exports.ps1`), include the instruction manual (`README.md` + `.env.example`), and prove it assembles cleanly by re-importing one file from scratch.

#### 2. Real Example / Code / Exact Clicks
**1. Recommended GitHub Repo Structure (`velora-automations`):**
```text
velora-automations/
├── README.md
├── .env.example
└── workflows/
    ├── 00-error-notifier.json
    ├── 01-order-to-google-sheets.json
    ├── 02-supplier-po-email.json
    ├── 03-ai-product-descriptions.json
    ├── 04-hourly-stock-sync.json
    ├── 05-daily-sales-report.json
    └── 06-ai-support-drafts.json
```

**2. Complete `velora-automations/.env.example`:**
```env
SHOPIFY_STORE_DOMAIN=velora-fashion-dev.myshopify.com
SHOPIFY_ADMIN_TOKEN=
GEMINI_API_KEY=
OPENAI_API_KEY=
N8N_ENCRYPTION_KEY=
```

**3. Complete PowerShell Secret Scan & JSON Integrity Script (`verify-exports.ps1`):**
```powershell
# 1. Fail if any hardcoded secret pattern appears in exported workflows
$leaks = Select-String -Path ".\workflows\*.json" -Pattern "shpat_|sk-|AIza|password|Bearer "
if ($leaks) {
  Write-Error "SECURITY BLOCK: Potential secret found in exported JSON!"
  $leaks | Format-Table Filename, LineNumber, Line -AutoSize
  exit 1
}

# 2. Verify every exported workflow is valid JSON with zero pinned PII
Get-ChildItem .\workflows\*.json | ForEach-Object {
  $parsed = Get-Content $_.FullName -Raw | ConvertFrom-Json
  $hasPinData = $parsed.pinData -and ($parsed.pinData | Get-Member -MemberType NoteProperty).Count -gt 0
  if ($hasPinData) {
    Write-Warning "Pinned data detected in $($_.Name) — unpin before committing!"
  } else {
    Write-Host "OK (clean JSON, no pinData): $($_.Name)" -ForegroundColor Green
  }
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`velora-automations/workflows/*.json`:** Stores each n8n workflow as portable JSON without credential secrets so clients or teammates can import them cleanly.
- **`.env.example`:** Lists the required environment variable names (like `SHOPIFY_ADMIN_TOKEN=`) with blank values so others know what to configure without leaking your real keys.
- **`Select-String -Pattern "shpat_|sk-|AIza|password|Bearer "`:** Scans every exported JSON file for leaked Shopify tokens (`shpat_`), OpenAI keys (`sk-`), Gemini keys (`AIza`), passwords, or Bearer headers—exiting with error code `1` if any leak is found.
- **`ConvertFrom-Json` & `$parsed.pinData`:** Parses every `.json` file to guarantee valid JSON syntax *and* warns you if you forgot to unpin real customer PII from any Trigger node.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Clean & Export All 7 Workflows from n8n:**
   - Open each workflow, click any node with a **Pin** icon, and click **Unpin data** if it contains real emails.
   - Click `...` menu (top right) → **Download** → save into `velora-automations/workflows/` using the filenames in Section 2.
2. **Audit for Secrets & JSON Validity:**
   - Run the `verify-exports.ps1` script from Section 2 in PowerShell. If any hardcoded token or `pinData` appears, fix it in n8n and re-export.
3. **Create `.env.example` and `README.md`:**
   - Save `velora-automations/.env.example` from Section 2.
   - In `velora-automations/README.md`, document all 7 workflows, their triggers, required credentials (Shopify, Google Sheets, Gmail, Gemini/OpenAI), and exact Google Sheet tab/column names (`VELORA Orders → Orders`, `VELORA Supplier Stock → Stock`, `VELORA Automation Logs → Logs`).
4. **Push to GitHub:**
   ```bash
   cd velora-automations
   git init
   git add .
   git commit -m "feat(phase-08): add 6 VELORA n8n workflows and error notifier"
   git branch -M main
   git remote add origin https://github.com/<your-username>/velora-automations.git
   git push -u origin main
   ```

**Expected Output / How to Verify It Worked:**
- `verify-exports.ps1` prints `OK (clean JSON, no pinData)` for all 7 `.json` files with 0 secret matches.
- All 7 `.json` files, `.env.example`, and `README.md` are visible on GitHub under `velora-automations`.

#### 3b. Exact Expected Terminal / Browser Output
Running `.\verify-exports.ps1` in PowerShell outputs:
```text
OK (clean JSON, no pinData): 00-error-notifier.json
OK (clean JSON, no pinData): 01-order-to-google-sheets.json
OK (clean JSON, no pinData): 02-supplier-po-email.json
OK (clean JSON, no pinData): 03-ai-product-descriptions.json
OK (clean JSON, no pinData): 04-hourly-stock-sync.json
OK (clean JSON, no pinData): 05-daily-sales-report.json
OK (clean JSON, no pinData): 06-ai-support-drafts.json
```
And `git status` shows only clean `.json`, `README.md`, and `.env.example` files tracked.

#### 4. 40-Minute Solo Practice Challenge
Test **Portability** end-to-end:
1. Export and then **delete** `VELORA - 01 - Order to Google Sheets` from n8n (or open a fresh n8n workspace).
2. Create a new blank workflow → `...` menu → **Import from File** → select `01-order-to-google-sheets.json`.
3. Re-attach your Shopify & Google Sheets credentials, activate it, and run a test order to prove your exported JSON works out of the box.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Verify Backup First:**
   Confirm `velora-automations/workflows/01-order-to-google-sheets.json` exists on disk before deleting from n8n.
2. **Delete & Re-Import:**
   - In n8n **Workflows** list, click `...` on `VELORA - 01 - Order to Google Sheets` → **Delete**.
   - Click **Add workflow** → `...` (top right) → **Import from File** → select `velora-automations/workflows/01-order-to-google-sheets.json`.
3. **Re-Attach Credentials & Settings:**
   - Click `Shopify Trigger` / `Webhook` → select your saved `velora-fashion-dev` Shopify credential (if using Shopify Trigger).
   - Click `Google Sheets` (and `Log Success`) → select your saved Google OAuth2 credential and confirm `VELORA Orders` / `VELORA Automation Logs` document IDs resolve.
   - Open **Settings** (gear icon) → re-select `VELORA - 00 - Error Notifier` as the **Error Workflow**.
4. **Activate & Verify:**
   - Toggle **Active** ON and place a Bogus Gateway test order on `velora-fashion-dev`.
   - Confirm a new row appears in `VELORA Orders` and `VELORA Automation Logs` (`SUCCESS`), proving your exported JSON is 100% portable.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Pushing `shpat_...` Shopify tokens to a public GitHub repo—Shopify's secret scanner revokes leaked tokens automatically within minutes!  
  **Fix:** Always use n8n Credentials and run `Select-String` before `git push`.
- **Mistake 2:** Exporting workflows without documenting Google Sheet column names in `README.md`.  
  **Fix:** Include exact tab names and Row 1 headers in `README.md`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run the Secret Scan:** Execute `Select-String -Path ".\workflows\*.json" -Pattern "shpat_|sk-|AIza|password|Bearer "` in PowerShell and confirm zero matches are returned.
2. **Validate JSON Syntax:** Run `Get-ChildItem .\workflows\*.json | ForEach-Object { Get-Content $_.FullName -Raw | ConvertFrom-Json | Out-Null; "OK: $($_.Name)" }` to verify every exported file is valid JSON.
3. **Test Clean Re-Import:** Open n8n → **Add workflow → Import from File**, pick `01-order-to-google-sheets.json`, and verify the canvas loads cleanly with placeholder credential prompts.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies and freelance clients expect clean, documented, portable deliverables—not locked-in screenshots. Handing over sanitized `.json` exports, a `.env.example`, and a `README.md` with exact sheet schemas lets clients own their automations and proves your engineering professionalism.
- **3-Question Quick Quiz:**
  1. Even though n8n strips stored Credentials on export, what are two places secrets or customer PII can still leak into an exported `.json` file?
  2. What does `Select-String -Path ".\workflows\*.json" -Pattern "shpat_|sk-|AIza|password|Bearer "` verify?
  3. Why is re-importing one of your exported `.json` files into n8n an important final check?

<details>
<summary>Check Quiz Answers</summary>

1. Hardcoded tokens pasted into `HTTP Request` headers/URLs, and real customer emails/orders left in **Pinned Data** on a Trigger node.
2. That none of the exported workflow JSON files accidentally contain leaked Shopify, OpenAI, Gemini, or Bearer tokens before pushing to GitHub.
3. It proves the deliverable is 100% portable—another developer or client can import it, attach their own credentials, and run it out of the box.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Clean JSON Export)** | All 6 workflows + Error Notifier export as valid JSON to `velora-automations/workflows/` with `README.md` and `.env.example` | Run `ConvertFrom-Json` across `.\workflows\*.json` in PowerShell and confirm `OK` for every file |
| **Portability & Re-Import Check** | Deleting and re-importing `01-order-to-google-sheets.json`, re-attaching credentials + Error Notifier, and placing a Bogus order logs `SUCCESS` | Run the Delete → Import from File → Bogus order test and verify `VELORA Orders` + `VELORA Automation Logs` |
| **Edge Case (Leaked Secrets / Pinned PII)** | Secret scan (`shpat_|sk-|AIza|password|Bearer `) returns `0` matches and no Trigger nodes retain customer PII in Pinned Data | Run `Select-String -Path ".\workflows\*.json" -Pattern "shpat_|sk-|AIza|password|Bearer "` before `git push` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 112: Export sanitized n8n workflows, verify portability, and push Phase 08 repo"
```

#### 6. End-of-Day Checklist
- [ ] All 6 workflows + Error Notifier exported to `velora-automations/workflows/`.
- [ ] Zero hardcoded secrets or personal data in any `.json` file (`verify-exports.ps1` returned 0 matches).
- [ ] `README.md` and `.env.example` document setup, credentials, and sheet schemas.
- [ ] Portability import test passed and repo pushed cleanly to GitHub (`velora-automations`), completing Phase 08!
