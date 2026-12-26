# Week 15 — Shopify Flow Automation (Days 99–105)

**Phase 08:** Shopify Automation · **Level:** Automation Developer  
**Weekly Goal:** Master **Shopify Flow** architecture (Triggers, Conditions, Actions, Liquid Variables, and Plan Availability), build 6+ production-ready workflows for **VELORA** (VIP Tagging, Low-Stock Alerts, High-Value Order Notifications, Automatic Product Tagging, Order Risk Review, Customer Segmentation), inspect **Run Logs** & troubleshoot failures, connect Flow's **Send HTTP Request** action to external webhooks, and audit every workflow for **infinite-loop safety**.

**Official Docs:** [Shopify Flow Overview](https://help.shopify.com/en/manual/shopify-flow) · [Flow Variables & Liquid](https://help.shopify.com/en/manual/shopify-flow/reference/variables) · [Send HTTP Request Action](https://help.shopify.com/en/manual/shopify-flow/reference/actions/send-http-request)

---

### Day 99 — Shopify Flow Architecture & Workflow 1: VIP Customer Tagging

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand Shopify Flow's 3-part architecture (**Trigger → Condition → Action**), plan availability (Basic, Shopify, Advanced, Plus, Dev Stores), and why Flow uses GraphQL camelCase variables (`customer.firstName`).
- **0:40–1:00 (20m Official Docs):** Read [Shopify Flow Overview](https://help.shopify.com/en/manual/shopify-flow) and [Flow Variables & Liquid](https://help.shopify.com/en/manual/shopify-flow/reference/variables).
- **1:00–2:40 (100m Build):** Install **Shopify Flow**, build `VELORA — 01 VIP Customer Tagging` (`Order paid` + `amountSpent >= 500` + `tags` does not include `VIP` → `Add customer tags: VIP` + internal email), and turn it on.
- **2:40–3:20 (40m Solo Practice):** Place a `$550` Bogus Gateway test order and verify the `VIP` tag appears on the customer profile.
- **3:20–3:45 (25m Debug & Test):** Inspect the workflow's **Recent runs** log and verify the Liquid email variables rendered cleanly.
- **3:45–4:00 (15m Document & Git Commit):** Document Workflow 1 in `docs/velora-flow-qa.md` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow**, **Customers**, and **Settings → Payments** (Bogus Gateway).
- **Workspace File:** `docs/velora-flow-qa.md` (new).

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine hiring a super-reliable assistant who works 24/7, never sleeps, and follows exact **"If This Happens → Check That → Do This"** rules:
1. **Trigger ("When this happens..."):** The starting event (e.g., `Order paid`, `Inventory quantity changed`, `Customer created`).
2. **Condition ("Check if..."):** A yes/no filter (e.g., `Is customer's lifetime spend >= $500?`).
3. **Action ("Then do this..."):** What Flow does automatically (e.g., `Add customer tag: VIP`, `Send internal email`, `Send HTTP request`).

**Plan Availability Note:** Shopify Flow is free on **Basic, Shopify, Advanced, and Plus** plans (plus Development Stores!). Inside Flow's action fields, you can use **Liquid variables** like `{{ order.customer.displayName }}` to insert live store data.

**Key Terms Glossary:**
- **Trigger:** The Shopify event that starts a Flow run.
- **Guard Condition:** A safety check (like `customer tags does not include VIP`) preventing redundant updates or loops.
- **GraphQL camelCase Variables:** Flow uses camelCase (`firstName`, `amountSpent`) instead of Theme Liquid's snake_case (`first_name`, `total_spent`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Order Paid] --> [Spend >= $500 AND No "VIP" Tag?] --(Yes)--> [Add Tag: VIP + Send Email]
```
Think of Shopify Flow like a smart security guard at the store entrance with a checklist: "Did they actually pay? Have they spent `$500+` total? Do they *not* already have a VIP wristband?" Only when all three answers are Yes does the guard hand out the `VIP` tag and notify the manager.

#### 2. Real Example / Code / Exact Clicks
**Complete Workflow 1 Specification (`VELORA — 01 VIP Customer Tagging`):**
- **Trigger:** `Shopify → Order paid`
- **Condition (`AND` — All criteria must be met):**
  1. `order.customer.amountSpent.amount` **Greater than or equal to** `500`
  2. `order.customer.tags` **None of customer tags is equal to** `VIP`
- **Action 1 (`Shopify → Add customer tags`):**
  - **Customer:** `order.customer`
  - **Tags:** `VIP`
- **Action 2 (`Shopify → Send internal email`):**
  - **To:** `ops@velora-store.com` *(your test inbox)*
  - **Subject:** `New VIP Customer: {{ order.customer.displayName | default: order.customer.email }}`
  - **Message (Complete Liquid Template):**
```liquid
New VELORA VIP Milestone Reached!

Customer: {{ order.customer.displayName | default: 'Valued Customer' }}
Email: {{ order.customer.email | default: 'No email on file' }}
Qualifying Order: {{ order.name }} ({{ order.currentTotalPriceSet.shopMoney.amount }} {{ order.currentTotalPriceSet.shopMoney.currencyCode }})
Lifetime Spend: {{ order.customer.amountSpent.amount }} {{ order.customer.amountSpent.currencyCode }}
Total Orders: {{ order.customer.numberOfOrders }}

Admin Customer Profile:
https://admin.shopify.com/store/{{ shop.myshopifyDomain | split: '.' | first }}/customers/{{ order.customer.legacyResourceId }}
```

**Line-by-Line Plain-English Walkthrough:**
- **Trigger (`Order paid`):** Only starts the automation once payment is confirmed (so declined checkouts never earn VIP status).
- `order.customer.amountSpent.amount >= 500`: Checks the customer's *lifetime* spending across all paid orders, not just the current single order.
- `order.customer.tags` **None of customer tags is equal to** `VIP`: Guard condition—if they *already* have the `VIP` tag from an earlier order, Flow stops here so you never get spammed with duplicate "New VIP" emails.
- `{{ order.customer.displayName | default: 'Valued Customer' }}`: Uses Flow's GraphQL camelCase variable for the customer's full name, with a safe fallback if a guest checked out with only an email.
- `{{ order.currentTotalPriceSet.shopMoney.amount }}`: Reads the exact dollar total of the qualifying order in the store's currency.
- `{{ shop.myshopifyDomain | split: '.' | first }}` + `{{ order.customer.legacyResourceId }}`: Builds a direct 1-click Shopify Admin URL straight to the customer's profile so your team can review their history immediately.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Apps**, search for **Shopify Flow** (by Shopify) and click **Install**.
2. Open **Apps → Flow → Create workflow → Select a trigger → Shopify → Order paid**.
3. Click **Then → Condition → Add a criteria**:
   - Criteria 1: `Order → customer → amountSpent → amount` → **Greater than or equal to** → `500`.
   - Click **Add criteria (AND)**: `Order → customer → tags` → **None of customer tags is equal to** → `VIP`.
4. From the **Then** branch of the Condition, click **Action → Shopify → Add customer tags**, type `VIP`, and press `Enter`.
5. Click **Then → Action → Shopify → Send internal email**, enter your email address, set the Subject and paste the complete Liquid Message template from Section 2.
6. Rename the workflow at the top to `VELORA — 01 VIP Customer Tagging` and click **Turn on workflow**.

**Expected Output / How to Verify It Worked:**
- Workflow status says **On**.
- Placing a `$550` Bogus Gateway order adds the `VIP` tag to the customer in **Shopify Admin → Customers** within seconds.

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Flow → `VELORA — 01 VIP Customer Tagging` → Recent runs**, clicking the test order run displays:
```text
Status: Succeeded
1. Trigger: Order paid (#1042)
2. Condition: amountSpent (550.00) >= 500 AND tags !include "VIP"  --> TRUE
3. Action: Add customer tags ("VIP")                                --> Succeeded
4. Action: Send internal email ("New VIP Customer: Jane Doe")       --> Succeeded
```
And on the **Customers** page in Shopify Admin, the **Tags** card shows `VIP`.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Test Workflow 1 with a real Bogus Gateway order.
1. Place a test order on VELORA totaling `$550+` using a test customer email.
2. Confirm the order is marked Paid (Bogus Gateway marks it paid automatically).
3. Open **Shopify Admin → Customers** and verify the **`VIP`** tag was automatically added.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Place the `$550+` Bogus Gateway Order:**
   - Open your VELORA storefront, add enough quantity of a product so the subtotal is `>= $550.00`, and click **Checkout**.
   - Enter a test email (e.g., `vip-test@example.com`) and shipping address.
   - Under **Payment** (Bogus Gateway), enter Card number `1`, Name `Bogus Gateway`, Expiry any future `MM/YY`, Security code `111`, and click **Pay now**.
2. **Verify Customer Tag:**
   - Go to **Shopify Admin → Customers** and click `vip-test@example.com`.
   - Scroll to the **Tags** card on the right: **`VIP`** appears automatically.
3. **Verify Flow Run Log:**
   - Go to **Shopify Admin → Apps → Flow → `VELORA — 01 VIP Customer Tagging` → Recent runs**.
   - Click the latest run: confirm **Status: Succeeded**, `Order paid` triggered, both conditions evaluated to `True`, and `Add customer tags` + `Send internal email` executed cleanly.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `Order created` instead of `Order paid` for VIP tagging—so someone whose card *declined* gets tagged `VIP`!  
  **Fix:** Always use **`Order paid`** for financial/VIP rewards.
- **Mistake:** Typing `{{ customer.first_name }}` (theme Liquid) instead of Flow's `{{ customer.firstName }}`.  
  **Fix:** Always use Flow's **Add a variable** picker button.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Inspect Flow Run Log:**
   - Go to **Shopify Admin → Apps → Flow → `VELORA — 01 VIP Customer Tagging` → Recent runs**.
   - Click your test order's run: confirm **Status: Succeeded**, expand the **Condition** step to verify both criteria evaluated to `True`, and inspect the rendered email text inside **Send internal email**.
2. **Verify Guard Condition (No Duplicate Alert):**
   - Place a 2nd `$50` order using the *same* `vip-test@example.com` email.
   - Check **Recent runs**: confirm the run shows **Succeeded** with the `tags does not include VIP` condition evaluating to **`False`**, so no duplicate email was sent.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Merchants happily pay for Shopify Flow automations that eliminate repetitive manual tagging and VIP outreach—and knowing how to use GraphQL camelCase variables (`order.customer.amountSpent`) and guard conditions prevents duplicate alert spam.
- **3-Question Quick Quiz:**
  1. Why should a VIP Customer Tagging workflow trigger on **`Order paid`** instead of `Order created`?
  2. Why does `{{ customer.first_name }}` fail inside Shopify Flow, and what should you use instead?
  3. What is the purpose of adding `AND customer tags does not include VIP` to Workflow 01?

<details>
<summary>Check Quiz Answers</summary>

1. `Order created` fires even if a payment fails or declines; `Order paid` ensures VIP status is only granted after confirmed payment.
2. Theme Liquid uses snake_case, whereas Shopify Flow uses GraphQL camelCase (`{{ order.customer.firstName }}` or `{{ order.customer.displayName }}`), best inserted via Flow's **Add a variable** picker.
3. It acts as a **guard condition** so repeat orders from an existing VIP don't trigger duplicate "New VIP" alert emails.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (VIP Tagging)** | `VELORA — 01 VIP Customer Tagging` triggers on `Order paid`, applies `VIP` tag, and sends internal email using camelCase variables | Place a qualifying Bogus order and inspect **Flow → Recent runs** for `Status: Succeeded` and customer `VIP` tag |
| **Threshold & Guard Check** | Existing `VIP` customer placing a 2nd `$50` order does **not** trigger a duplicate internal VIP alert email | Place a 2nd `$50` order as `vip-test@example.com` and confirm `tags does not include VIP` evaluates to `False` |
| **Edge Case (Declined / Unpaid Order)** | `Order paid` trigger does **not** fire on declined checkouts or unpaid Draft orders | Verify workflow trigger is `Order paid` (not `Order created`) and check `Add a variable` camelCase syntax (`{{ order.customer.firstName }}`) |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 99: Build Shopify Flow 01 VIP Customer Tagging with guard condition"
```

#### 6. End-of-Day Checklist
- [ ] Installed Shopify Flow and understood Triggers, Conditions, Actions, and GraphQL-style variables.
- [ ] Built and activated `VELORA — 01 VIP Customer Tagging`.
- [ ] Verified with a test order that the `VIP` tag is applied automatically.

---

### Day 100 — Inventory Triggers, Scheduled Workflows & Workflows 2 & 3

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand `Inventory quantity changed` + `inventoryQuantityPrior` threshold guards, `Scheduled time` triggers + `Get product variant data`, and High-Value Order alerts.
- **0:40–1:00 (20m Official Docs):** Read Shopify Flow's [`Inventory quantity changed`](https://help.shopify.com/en/manual/shopify-flow/reference/triggers/inventory-quantity-changed) and [`Scheduled time`](https://help.shopify.com/en/manual/shopify-flow/reference/triggers/scheduled-time) docs.
- **1:00–2:40 (100m Build):** Build and activate `VELORA — 02 Low-Stock Alert` (with `prior > 5` guard) and `VELORA — 03 High-Value Order Alert` (`>= 300` → tag `High-Value` + internal email).
- **2:40–3:20 (40m Solo Practice):** Build a daily `Scheduled time` (9:00 AM) Low-Stock Digest using `Get product variant data` (`inventory_quantity:<=5 AND inventory_quantity:>0`).
- **3:20–3:45 (25m Debug & Test):** Drop a product's inventory from `8 → 4 → 3` and verify Workflow 2 emails you **only once** (at `8 → 4`, not at `4 → 3`).
- **3:45–4:00 (15m Document & Git Commit):** Update `docs/velora-flow-qa.md` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow**, **Products** (inventory editor), and **Orders** (Bogus Gateway `$320+` test order).
- **Workspace File:** `docs/velora-flow-qa.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
Running out of your bestselling Linen Shirt without noticing costs thousands in lost sales. Similarly, when a customer places a huge `$800` order, your warehouse team wants an instant heads-up!
Today we build:
- **Workflow 2 (Low-Stock Alerts):** Uses `Inventory quantity changed`. Checking **both** `current <= 5` **AND** `prior > 5` ensures you get alerted **once** when stock crosses `5`, instead of getting spammed on `4`, `3`, `2`, `1`!
- **Workflow 3 (High-Value Order Alerts):** Tags orders `>= $300` as `High-Value` and emails fulfillment.

**Key Terms Glossary:**
- **`inventoryQuantityPrior`:** The stock count *immediately before* the current inventory change—essential for one-time threshold alerts.
- **`Scheduled time` Trigger:** A cron-like Flow trigger (hourly/daily/weekly) paired with `Get ... data` actions to run batch reports.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Inventory Changed (8 -> 4)] --> [Current <= 5 AND Prior > 5?] --(Yes)--> [Send 1 Alert Email]
[Inventory Changed (4 -> 3)] --> [Prior is 4 (Not > 5)]        --(No)---> [Stop (No Spam)]
```
Think of `inventoryQuantityPrior` like a low-fuel warning light in a car: you want the chime to ring *once* when the tank crosses below a quarter-full, not every single mile until empty. Checking `current <= 5` AND `prior > 5` guarantees one clean alert at the crossing point.

#### 2. Real Example / Code / Exact Clicks
**1. Workflow 2 (`VELORA — 02 Low-Stock Alert`):**
- **Trigger:** `Shopify → Product variant inventory quantity changed`
- **Condition (`AND`):**
  1. `productVariant.inventoryQuantity` **Less than or equal to** `5`
  2. `inventoryQuantityPrior` **Greater than** `5`
- **Action (`Send internal email`):**
  - **Subject:** `⚠️ Low Stock Alert: {{ productVariant.product.title }} ({{ productVariant.title }})`
  - **Message:**
```liquid
Low Stock Threshold Crossed (<= 5 units remaining)

Product: {{ productVariant.product.title }}
Variant: {{ productVariant.title }}
SKU: {{ productVariant.sku | default: 'NO-SKU' }}
Remaining Stock: {{ productVariant.inventoryQuantity }}
Previous Stock: {{ inventoryQuantityPrior }}

Admin Link:
https://admin.shopify.com/store/{{ shop.myshopifyDomain | split: '.' | first }}/products/{{ productVariant.product.legacyResourceId }}
```

**2. Workflow 3 (`VELORA — 03 High-Value Order Alert`):**
- **Trigger:** `Shopify → Order paid`
- **Condition:** `order.currentTotalPriceSet.shopMoney.amount` **Greater than or equal to** `300`
- **Action 1 (`Add order tags`):** `High-Value`
- **Action 2 (`Send internal email`):**
  - **Subject:** `💰 High-Value Order {{ order.name }} ({{ order.currentTotalPriceSet.shopMoney.amount }} {{ order.currentTotalPriceSet.shopMoney.currencyCode }})`
  - **Message:**
```liquid
High-Value Order Alert (>= $300)

Order: {{ order.name }}
Customer: {{ order.customer.displayName | default: order.email | default: 'Guest' }}
Total: {{ order.currentTotalPriceSet.shopMoney.amount }} {{ order.currentTotalPriceSet.shopMoney.currencyCode }}

Line Items:
{% for lineItem in order.lineItems %}
- {{ lineItem.quantity }}x {{ lineItem.title }} (SKU: {{ lineItem.sku | default: 'N/A' }})
{% endfor %}
```

**Line-by-Line Plain-English Walkthrough:**
- `productVariant.inventoryQuantity <= 5 AND inventoryQuantityPrior > 5`: Fires *only* at the exact moment stock crosses from above `5` down to `5` or below (`8 → 4`). When stock later drops `4 → 3`, `inventoryQuantityPrior` is `4` (not `> 5`), preventing repeat spam emails.
- `{{ productVariant.sku | default: 'NO-SKU' }}`: Prevents blank lines if a test variant has no SKU configured yet.
- `{{ shop.myshopifyDomain | split: '.' | first }}`: Extracts your store slug (`velora-fashion-dev`) to build a working Shopify Admin product link.
- `order.currentTotalPriceSet.shopMoney.amount >= 300`: Reads the paid order total after discounts so `High-Value` reflects real revenue.
- `{% for lineItem in order.lineItems %}`: Loops through every item in the order so the warehouse team sees exact quantities and SKUs right inside the email.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Build Workflow 2 (`VELORA — 02 Low-Stock Alert`):**
   - **Trigger:** `Shopify → Product variant inventory quantity changed` (or `Inventory quantity changed`).
   - **Condition:** `productVariant → inventoryQuantity` **Less than or equal to** `5` **AND** `inventoryQuantityPrior` **Greater than** `5`.
   - **Action:** `Send internal email` with the exact Subject and Message from Section 2 → **Turn on workflow**.
2. **Build Workflow 3 (`VELORA — 03 High-Value Order Alert`):**
   - **Trigger:** `Shopify → Order paid`.
   - **Condition:** `Order → currentTotalPriceSet → shopMoney → amount` **Greater than or equal to** `300`.
   - **Action 1:** `Add order tags` → `High-Value`.
   - **Action 2:** `Send internal email` with the exact Subject and Message from Section 2 → **Turn on workflow**.

**Expected Output / How to Verify It Worked:**
- Reducing inventory from `8` to `4` triggers 1 Low-Stock email; reducing `4` to `3` triggers `0` emails.
- Placing a `$320` order adds the `High-Value` order tag and sends the internal email.

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Flow → `VELORA — 02 Low-Stock Alert` → Recent runs**, dropping stock `8 → 4` then `4 → 3` logs:
```text
Run #1 (8 -> 4): Condition (4 <= 5 AND 8 > 5) = TRUE   --> Send internal email (Succeeded)
Run #2 (4 -> 3): Condition (3 <= 5 AND 4 > 5) = FALSE  --> Stopped (0 emails sent)
```
And for **Workflow 03**, placing a `$320` order logs `Action: Add order tags ("High-Value") --> Succeeded` and renders the order's line items in the email preview.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Build a daily Scheduled Low-Stock Digest.
1. Create a workflow with **Trigger:** `Scheduled time` (Daily at 9:00 AM).
2. Add **Action:** `Get product variant data` (Query: `inventory_quantity:<=5 AND inventory_quantity:>0`, Max: `20`).
3. Add **Condition:** `getProductVariantData` is not empty → **Action:** `Send internal email` looping `{% for item in getProductVariantData %}`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In **Shopify Flow → Create workflow**, select **Trigger → Flow → Scheduled time**.
   - Set **Start at** to tomorrow at `9:00 AM` and **Repeat every** `1 day`.
2. Click **Then → Action → Shopify → Get product variant data**:
   - **Maximum number of items:** `20`
   - **Query:** `inventory_quantity:<=5 AND inventory_quantity:>0`
3. Click **Then → Condition**:
   - `getProductVariantData` → **Is not empty** (or `Count > 0`).
4. On the **Then** branch, click **Action → Shopify → Send internal email**:
   - **Subject:** `Daily Low-Stock Digest ({{ getProductVariantData.size }} variants)`
   - **Message:**
     ```liquid
     The following VELORA variants have 1 to 5 units remaining:

     {% for item in getProductVariantData %}
     - {{ item.product.title }} ({{ item.title }}) | SKU: {{ item.sku | default: 'N/A' }} | Qty: {{ item.inventoryQuantity }}
     {% endfor %}
     ```
5. Name it `VELORA — Daily Low-Stock Digest` and click **Turn on workflow**.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Omitting `inventoryQuantityPrior > 5`, causing 5 identical emails as stock drops from 5 to 0.  
  **Fix:** Always pair `current <= threshold` with `prior > threshold`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `inventoryQuantityPrior` Threshold Guard:**
   - In **Shopify Admin → Products**, set a test variant's stock to `8` (Save), then `4` (Save), then `3` (Save).
   - Open **Flow → `VELORA — 02 Low-Stock Alert` → Recent runs**:
     - Run for `8 → 4`: Condition is **`True`** (1 email sent).
     - Run for `4 → 3`: Condition is **`False`** (`inventoryQuantityPrior` was `4`, not `> 5` — 0 emails sent).
2. **Verify High-Value Order Tag & Email:**
   - Place a `$320` Bogus Gateway order, open **Shopify Admin → Orders**, and confirm the `High-Value` tag appears; check Workflow 03 **Recent runs** for `Status: Succeeded`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Stockouts on hero SKUs and missed high-value orders cost brands real revenue; building one-time `inventoryQuantityPrior` low-stock alerts and scheduled daily digests gives operations teams peace of mind without paid inventory apps.
- **3-Question Quick Quiz:**
  1. Why must a Low-Stock Alert check **both** `inventoryQuantity <= 5` AND `inventoryQuantityPrior > 5`?
  2. Which Flow trigger + action pair lets you email a daily 9:00 AM summary of all low-stock variants?
  3. In Workflow 03, which action flags orders `>= $300` in Shopify Admin before sending the internal email?

<details>
<summary>Check Quiz Answers</summary>

1. Pairing current `<= 5` with `prior > 5` ensures the alert fires **once** when stock crosses the threshold (`8 → 4`), instead of spamming alerts at `4`, `3`, `2`, `1`, and `0`.
2. **`Scheduled time`** trigger paired with **`Get product variant data`** (using query `inventory_quantity:<=5 AND inventory_quantity:>0`).
3. **`Add order tags`** (`High-Value`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Alerts 02 & 03)** | `VELORA — 02 Low-Stock Alert` fires once on `8 → 4` drop; `VELORA — 03 High-Value Order Alert` tags `>= $300` orders `High-Value` and emails ops | Drop test variant `8 → 4`, place a `$320` Bogus order, and check **Orders** + **Recent runs** (`Succeeded`) |
| **Threshold Crossing Check** | Dropping stock further from `4 → 3` evaluates `inventoryQuantityPrior > 5` to `False` and sends `0` duplicate emails | Change stock from `4 → 3` (Save) and confirm Workflow 02 **Recent runs** shows `Condition: False` |
| **Edge Case (Scheduled Digest Empty/0)** | Daily 9:00 AM digest query `inventory_quantity:<=5 AND inventory_quantity:>0` excludes already-`0` out-of-stock variants | Inspect the `Get product variant data` query filter in `VELORA — Daily Low-Stock Digest` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 100: Implement Flow 02 Low-Stock prior guard, Digest, and 03 High-Value Alert"
```

#### 6. End-of-Day Checklist
- [ ] Built and activated `VELORA — 02 Low-Stock Alert` with `prior > 5` threshold guard.
- [ ] Built and activated `VELORA — 03 High-Value Order Alert` (`High-Value` tag + internal email).

---

### Day 101 — Product & Metafield Automation: Workflow 4 (Automatic Product Tagging)

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand how Flow's `Wait` step automates 30-day `New Arrival` lifecycles, and how 3-branch stock tagging (`Sold Out`, `Low Stock`, Restock Cleanup) powers Automated Collections.
- **0:40–1:00 (20m Official Docs):** Read Shopify Flow's [`Wait`](https://help.shopify.com/en/manual/shopify-flow/reference/actions/wait) and [`Update product metafield`](https://help.shopify.com/en/manual/shopify-flow/reference/actions/update-product-metafield) docs.
- **1:00–2:40 (100m Build):** Build `VELORA — 04 Auto Product Tagging (New Arrival)` (`Product created` → tag → `Wait 30 days` → remove tag) and `VELORA — 04B Auto Stock Status Tags` (3-branch `totalInventory` logic).
- **2:40–3:20 (40m Solo Practice):** Create product metafield `custom.badge_text` and update Workflow 4B to write `"Limited Stock"` on low stock and clear it on restock.
- **3:20–3:45 (25m Debug & Test):** Test creating a product with `3` units (confirm `New Arrival` + `Low Stock`), then restock to `20` units (confirm `Low Stock` is removed).
- **3:45–4:00 (15m Document & Git Commit):** Update `docs/velora-flow-qa.md` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow**, **Products**, and **Settings → Custom data → Products** (`custom.badge_text` metafield).
- **Workspace File:** `docs/velora-flow-qa.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
Merchants hate manually adding and removing `"New Arrival"` or `"Low Stock"` tags on 200 products every week. In Shopify, **Automated Collections** dynamically include products based on tags! When Flow manages those tags automatically, your collections and product badges stay accurate 24/7.

**Key Terms Glossary:**
- **`Wait` Action:** Pauses a Flow run for a set duration (e.g., `30 days`) before executing the next action (`Remove product tags`).
- **`product.totalInventory`:** Combined inventory across all variants of a product.
- **Restock Cleanup Branch:** The `Else` branch that removes `Low Stock` and `Sold Out` tags when inventory rises above the threshold.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Product Created]    --> [Add "New Arrival"] --> [Wait 30 Days] --> [Remove "New Arrival"]
[Inventory Changed]  --> [0? Sold Out | <=5? Low Stock | >5? Remove Both Tags + Metafield]
```
Think of this like an automatic store shelf labeler: when a new shirt arrives, it puts a "New Arrival" sticker on it and sets a 30-day timer to peel it off. When stock runs low, it swaps the sticker to "Limited Stock," and the moment a restock box arrives, the `Else` branch peels the warning sticker right off.

#### 2. Real Example / Code / Exact Clicks
**1. Workflow 4A (`VELORA — 04 Auto Product Tagging (New Arrival)`):**
- **Trigger:** `Shopify → Product created`
- **Action 1 (`Shopify → Add product tags`):** `New Arrival`
- **Action 2 (`Flow → Wait`):** `30` `days`
- **Action 3 (`Shopify → Remove product tags`):** `New Arrival`

**2. Workflow 4B (`VELORA — 04B Auto Stock Status Tags` — 3-Branch Decision Tree + Metafield):**
- **Trigger:** `Shopify → Product variant inventory quantity changed`
- **Branch 1 (`IF`):** `productVariant.product.totalInventory` **Equal to** `0`
  - `Add product tags`: `Sold Out`
  - `Remove product tags`: `Low Stock`
  - `Update product metafield`: `namespace: custom`, `key: badge_text`, `value: Sold Out`, `type: single_line_text_field`
- **Branch 2 (`ELSE IF`):** `productVariant.product.totalInventory` **Less than or equal to** `5`
  - `Add product tags`: `Low Stock`
  - `Remove product tags`: `Sold Out`
  - `Update product metafield`: `namespace: custom`, `key: badge_text`, `value: Limited Stock`, `type: single_line_text_field`
- **Branch 3 (`OTHERWISE / ELSE` — Restocked `> 5`):**
  - `Remove product tags`: `Low Stock`, `Sold Out`
  - `Remove product metafield`: `namespace: custom`, `key: badge_text`

**Line-by-Line Plain-English Walkthrough:**
- **Workflow 4A (`Wait: 30 days`):** Pauses *that specific product's* workflow run in Shopify's cloud for 30 days, then wakes up and removes `New Arrival` automatically without any manual calendar reminders.
- **Workflow 4B Branch 1 (`totalInventory == 0`):** Checks total stock across *all* sizes/colors first; if `0`, tags `Sold Out`, removes `Low Stock`, and sets `custom.badge_text = "Sold Out"`.
- **Branch 2 (`totalInventory <= 5`):** Runs only when Branch 1 was false (`1` to `5` units left), tagging `Low Stock`, clearing `Sold Out`, and setting `custom.badge_text = "Limited Stock"`.
- **Branch 3 (`OTHERWISE` / `> 5`):** Cleans up *both* `Low Stock` and `Sold Out` tags plus `custom.badge_text` automatically the moment you receive a restock shipment.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Build Workflow 4A (`VELORA — 04 Auto Product Tagging (New Arrival)`):**
   - Create the workflow with `Product created` → `Add product tags: New Arrival` → `Wait: 30 days` → `Remove product tags: New Arrival` → **Turn on workflow**.
2. **Build Workflow 4B (`VELORA — 04B Auto Stock Status Tags`):**
   - Create the workflow with `Product variant inventory quantity changed` and the 3-branch `totalInventory` logic above (`== 0`, `<= 5`, `Otherwise`) → **Turn on workflow**.
3. Create a test product in **Shopify Admin → Products** titled `VELORA Test Jacket` with inventory `3` and click **Save**.

**Expected Output / How to Verify It Worked:**
- `VELORA Test Jacket` automatically receives `New Arrival` and `Low Stock` tags.
- Restocking it to `25` units automatically removes `Low Stock`.

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Flow → Recent runs** for Workflow 04A and 04B:
```text
Workflow 04A: Trigger (Product created: VELORA Test Jacket) -> Add tag "New Arrival" -> Wait (30 days: Waiting)
Workflow 04B (Stock = 3):  Branch 2 (totalInventory <= 5) -> Add tag "Low Stock" + Metafield "Limited Stock"
Workflow 04B (Stock = 25): Branch 3 (Otherwise > 5)      -> Remove tags ("Low Stock", "Sold Out") + Clear Metafield
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Auto-update a **Product Metafield** via Flow.
1. In **Shopify Admin → Settings → Custom data → Products**, add metafield `custom.badge_text` (Single line text).
2. Add the **Update product metafield** / **Remove product metafield** actions from Section 2 to Workflow 4B so `custom.badge_text` updates to `"Limited Stock"` at `<= 5` and clears when restocked.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Create the Metafield Definition in Shopify Admin:**
   - Go to **Shopify Admin → Settings → Custom data → Products → Add definition**.
   - **Name:** `Badge Text`
   - **Namespace and key:** `custom.badge_text`
   - **Select type:** `Single line text` (One value) → click **Save**.
2. **Update Workflow 4B (`VELORA — 04B Auto Stock Status Tags`):**
   - In **Branch 2 (`totalInventory <= 5`)**, click **Add action → Shopify → Update product metafield**:
     - **Metafield namespace:** `custom`
     - **Key:** `badge_text`
     - **Value:** `Limited Stock`
     - **Type:** `single_line_text_field`
   - In **Branch 3 (`Otherwise` / restocked `> 5`)**, click **Add action → Shopify → Remove product metafield** (or **Update product metafield** with blank/empty value) for `custom.badge_text`.
   - Click **Apply changes**.
3. **Verify:** Set `VELORA Test Jacket` inventory to `4` → open the product page in Shopify Admin and confirm **Metafields → Badge Text** shows `Limited Stock`; restock to `20` and confirm `Badge Text` is cleared.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Adding `"Low Stock"` on low inventory, but forgetting to **remove** it when restocked!  
  **Fix:** Always build the restock `Else` branch to clean up outdated tags.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `New Arrival` + `Wait` State in Run Logs:**
   - After creating `VELORA Test Jacket`, open **Flow → `VELORA — 04 Auto Product Tagging` → Recent runs**: confirm `Add product tags` succeeded and the `Wait` step shows **In progress / Waiting**.
2. **Verify 3-Branch Stock & Metafield Transitions:**
   - Change `VELORA Test Jacket` inventory to `4` → reload the product in Shopify Admin and check **Tags** (`Low Stock`) and **Metafields** (`Limited Stock`).
   - Change inventory to `0` → reload and confirm `Sold Out` replaced `Low Stock`.
   - Change inventory to `25` → reload and confirm both `Sold Out` and `Low Stock` (and `custom.badge_text`) are cleared.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Store teams waste hours every week manually tagging "New Arrivals" and cleaning up "Low Stock" badges for Automated Collections; automating tag and metafield lifecycles in Flow keeps storefronts accurate 24/7.
- **3-Question Quick Quiz:**
  1. How does Workflow 04A automatically remove the `New Arrival` tag 30 days after a product is created?
  2. Why is the **Restock Cleanup (`Else`) branch** critical in Workflow 04B?
  3. Which Flow action writes `"Limited Stock"` into `custom.badge_text` when inventory drops to `<= 5`?

<details>
<summary>Check Quiz Answers</summary>

1. It uses Flow's **`Wait: 30 days`** action between `Add product tags: New Arrival` and `Remove product tags: New Arrival`.
2. Without the `Else` cleanup branch (`totalInventory > 5`), restocked products would stay stuck with `Low Stock` or `Sold Out` tags forever.
3. **`Update product metafield`** (`namespace: custom`, `key: badge_text`, `value: Limited Stock`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Tag & Metafield Sync)** | New product gets `New Arrival` tag + enters `Wait 30 days`; stock `4` sets `Low Stock` tag + `custom.badge_text = "Limited Stock"` | Create `VELORA Test Jacket`, set stock to `4`, and verify tags, metafield, and `Wait` state in **Recent runs** |
| **Threshold Transition Check** | Dropping stock to `0` swaps `Low Stock` → `Sold Out` without leaving stale tags behind | Set inventory to `0`, reload Admin product page, and verify `Sold Out` replaced `Low Stock` |
| **Edge Case (Restock Cleanup `Else`)** | Restocking to `25` (`totalInventory > 5`) removes both `Low Stock` / `Sold Out` tags and clears `custom.badge_text` | Set inventory to `25`, reload Admin product page, and confirm tags and `Badge Text` metafield are cleared |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 101: Automate New Arrival 30-day tags and stock badge metafield cleanup"
```

#### 6. End-of-Day Checklist
- [ ] Built `New Arrival` 30-day auto-tag + auto-remove workflow.
- [ ] Built `Low Stock` / `Sold Out` auto-tag + restock cleanup workflow.

---

### Day 102 — Fraud/Order Risk & Customer Segmentation: Workflows 5 & 6

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand Shopify's built-in Fraud Analysis (`LOW`, `MEDIUM`, `HIGH`), why holding fulfillment beats auto-canceling, and automated customer lifecycle tagging.
- **0:40–1:00 (20m Official Docs):** Read Shopify Flow's [`Order risk analyzed`](https://help.shopify.com/en/manual/shopify-flow/reference/triggers/order-risk-analyzed) and [`Hold fulfillment order`](https://help.shopify.com/en/manual/shopify-flow/reference/actions/hold-fulfillment-order) docs.
- **1:00–2:40 (100m Build):** Build and activate `VELORA — 05 High-Risk Order Review` (`HIGH` risk → tag + hold fulfillment + internal email) and `VELORA — 06 Customer Lifecycle Tagging` (`First-Time-Buyer`, `Repeat-Buyer`, `Loyal-5x`).
- **2:40–3:20 (40m Solo Practice):** Add an `Else If` branch to Workflow 5 for `MEDIUM` risk orders (`Medium-Risk-Check` tag without holding fulfillment).
- **3:20–3:45 (25m Debug & Test):** Create a Customer Segment in **Shopify Admin → Customers → Segments** filtering by `customer_tags CONTAINS 'Repeat-Buyer'`.
- **3:45–4:00 (15m Document & Git Commit):** Update `docs/velora-flow-qa.md` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow**, **Customers → Segments**, and **Orders**.
- **Workspace File:** `docs/velora-flow-qa.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
Two high-value automations every store owner loves:
1. **Workflow 5 (Order Risk Review):** Shopify automatically checks every order for fraud signals and assigns `LOW`, `MEDIUM`, or `HIGH` risk. If a **HIGH** risk order arrives, Flow can **hold fulfillment**, tag `High-Risk-Review`, and email you before the warehouse ships it!
2. **Workflow 6 (Customer Segmentation Tagging):** Automatically tags customers (`First-Time-Buyer`, `Repeat-Buyer`, `Loyal-5x`) so support and marketing tools know who they are talking to.

**Key Terms Glossary:**
- **`Order risk analyzed`:** Trigger firing after Shopify finishes fraud scoring on a new checkout order.
- **`Hold fulfillment order`:** Flow action pausing warehouse shipping without canceling/refunding the order prematurely.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Order Risk Analyzed] --> [HIGH?]   --> [Tag + For Each FulfillmentOrder: Hold + Email]
                      \-> [MEDIUM?] --> [Tag Only (No Hold)]
[Order Paid]          --> [1st? First-Time-Buyer | 2nd? Swap to Repeat-Buyer | 5+? Loyal-5x]
```
Think of **Hold fulfillment order** like putting a yellow "Check ID Before Shipping" sticky note on a package in the warehouse instead of throwing the box in the trash. If a real customer was just traveling abroad, a human can verify and release it without losing the sale!

#### 2. Real Example / Code / Exact Clicks
**1. Workflow 5 (`VELORA — 05 High-Risk Order Review`):**
- **Trigger:** `Shopify → Order risk analyzed`
- **Branch 1 (`IF`):** `order.risk.recommendation` (or `riskLevel`) **Equal to** `HIGH`
  - **Action 1 (`Add order tags`):** `High-Risk-Review`
  - **Action 2 (`Flow → For each`):** Loop `order.fulfillmentOrders` → **`Hold fulfillment order`** (Reason: `High risk of fraud`)
  - **Action 3 (`Send internal email`):**
    - **Subject:** `🚨 HIGH RISK ORDER {{ order.name }} — Fulfillment Held for Review`
    - **Message:**
```liquid
Urgent Fraud Review Required

Order: {{ order.name }}
Total: {{ order.currentTotalPriceSet.shopMoney.amount }} {{ order.currentTotalPriceSet.shopMoney.currencyCode }}
Customer: {{ order.customer.displayName | default: order.email | default: 'Guest' }}
Fulfillment Status: HELD automatically by Shopify Flow.

Review Order in Admin:
https://admin.shopify.com/store/{{ shop.myshopifyDomain | split: '.' | first }}/orders/{{ order.legacyResourceId }}
```
- **Branch 2 (`ELSE IF`):** `order.risk.recommendation` **Equal to** `MEDIUM`
  - **Action 1 (`Add order tags`):** `Medium-Risk-Check` *(do NOT hold fulfillment)*
  - **Nested `IF`:** `order.currentTotalPriceSet.shopMoney.amount >= 250` → `Send internal email` alerting ops.

**2. Workflow 6 (`VELORA — 06 Customer Lifecycle Tagging`):**
- **Trigger:** `Shopify → Order paid`
- **Branch 1 (`IF`):** `order.customer.numberOfOrders` **Equal to** `1` → `Add customer tags`: `First-Time-Buyer`
- **Branch 2 (`ELSE IF`):** `order.customer.numberOfOrders` **Equal to** `2` → `Remove customer tags`: `First-Time-Buyer` + `Add customer tags`: `Repeat-Buyer`
- **Branch 3 (`ELSE IF`):** `order.customer.numberOfOrders` **Greater than or equal to** `5` → `Add customer tags`: `Loyal-5x`

**Line-by-Line Plain-English Walkthrough:**
- **Trigger (`Order risk analyzed`):** Waits until Shopify's fraud engine finishes scoring the order (instead of `Order created`, when the risk score might not be ready yet).
- `For each (order.fulfillmentOrders) → Hold fulfillment order`: One order can be split into multiple warehouse shipments (`fulfillmentOrders`); looping with `For each` ensures every shipment is paused safely.
- `{{ order.legacyResourceId }}`: Inserts the numeric Shopify order ID into the Admin URL so your team lands directly on the order's fraud analysis card in 1 click.
- **Workflow 6 (`numberOfOrders == 1`, `== 2`, `>= 5`):** Checks the customer's total paid order count—and on order #2, explicitly **removes** `First-Time-Buyer` before adding `Repeat-Buyer` so customer tags stay mutually exclusive.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Build Workflow 5 (`VELORA — 05 High-Risk Order Review`):**
   - **Trigger:** `Shopify → Order risk analyzed`.
   - Add the `HIGH` risk branch (`Add order tags`, `For each` → `Hold fulfillment order`, `Send internal email` with the Liquid template above), and click **Turn on workflow**.
2. **Build Workflow 6 (`VELORA — 06 Customer Lifecycle Tagging`):**
   - **Trigger:** `Shopify → Order paid`.
   - Add the 3 `order.customer.numberOfOrders` branches (`== 1`, `== 2`, `>= 5`) with `Add/Remove customer tags` as shown in Section 2, and click **Turn on workflow**.
3. In **Shopify Admin → Customers → Segments → Create segment**, enter `customer_tags CONTAINS 'Repeat-Buyer'`, click **Apply**, and save it as `Repeat Buyers`.

**Expected Output / How to Verify It Worked:**
- Both workflows are **On** with valid `For each` fulfillment-order hold and lifecycle branches.
- Placing a 1st order tags `First-Time-Buyer`; placing a 2nd order swaps it to `Repeat-Buyer`.

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Flow → `VELORA — 06 Customer Lifecycle Tagging` → Recent runs** across two test orders:
```text
Order #1045 (numberOfOrders == 1): Branch 1 TRUE -> Add customer tags ("First-Time-Buyer") -> Succeeded
Order #1046 (numberOfOrders == 2): Branch 2 TRUE -> Remove ("First-Time-Buyer") + Add ("Repeat-Buyer") -> Succeeded
```
And in **Shopify Admin → Customers → Segments**, the `Repeat Buyers` segment query (`customer_tags CONTAINS 'Repeat-Buyer'`) lists that customer immediately.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Handle `MEDIUM` risk orders gracefully without blocking fulfillment.
1. Add the `Else If` branch to Workflow 5 for `MEDIUM` risk (`Medium-Risk-Check` tag without holding fulfillment) and send an internal alert if `totalPrice >= 250`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Open `VELORA — 05 High-Risk Order Review` in **Shopify Flow**.
2. Click **Otherwise (Else If)** on the `HIGH` risk Condition node:
   - Set **Condition:** `Order → risk → recommendation` (or `riskLevel`) **Equal to** `MEDIUM`.
3. Under the `MEDIUM` **Then** branch:
   - **Action 1:** `Shopify → Add order tags` → `Medium-Risk-Check` (do **not** add `Hold fulfillment order`).
   - **Condition (nested):** `Order → currentTotalPriceSet → shopMoney → amount` **Greater than or equal to** `250`.
   - Under the nested **Then** branch, add **Action:** `Shopify → Send internal email`:
     - **Subject:** `⚠️ Medium-Risk High-Value Order {{ order.name }}`
     - **Message:** `Order {{ order.name }} ({{ order.currentTotalPriceSet.shopMoney.amount }}) was flagged MEDIUM risk. Tagged Medium-Risk-Check (fulfillment not held).`
4. Click **Apply changes**.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Auto-*canceling* `HIGH` risk orders without human review—false positives happen when real customers travel abroad!  
  **Fix:** **Hold fulfillment + tag + notify** a human to review.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `Order risk analyzed` Run Log:**
   - Place a Bogus Gateway checkout order (do not use Draft Orders, which skip fraud scoring), then open **Flow → `VELORA — 05 High-Risk Order Review` → Recent runs**.
   - Confirm the run triggered and evaluated `HIGH` and `MEDIUM` conditions to `False` (since Bogus Gateway orders are `LOW` risk) with `0` errors.
2. **Verify Lifecycle Tag Swap & Customer Segment:**
   - Place a 1st and 2nd Bogus Gateway order with the same test email, open **Customers**, confirm `First-Time-Buyer` was replaced by `Repeat-Buyer`, and verify that customer appears inside **Customers → Segments → `Repeat Buyers`**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Fraudulent chargebacks can wipe out a small brand's monthly profit, yet auto-canceling orders angers legitimate travelers; holding fulfillment on `HIGH` risk orders for human review plus lifecycle customer tagging is a high-trust agency deliverable.
- **3-Question Quick Quiz:**
  1. Why should Workflow 05 use **`Hold fulfillment order`** instead of auto-canceling `HIGH` risk orders?
  2. Why do we wrap `Hold fulfillment order` inside a **`For each`** loop over `order.fulfillmentOrders`?
  3. When a customer places their 2nd paid order in Workflow 06, what two tag actions happen?

<details>
<summary>Check Quiz Answers</summary>

1. Fraud checks can produce false positives (such as legitimate customers traveling abroad); holding fulfillment stops the warehouse from shipping while a human reviews the order.
2. A single order can be split across multiple warehouse shipments (`fulfillmentOrders`), so `For each` ensures every fulfillment order is held.
3. It **removes** `First-Time-Buyer` and **adds** `Repeat-Buyer`, keeping lifecycle tags mutually exclusive.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Lifecycle Tag Swap)** | 1st paid order tags `First-Time-Buyer`; 2nd paid order removes `First-Time-Buyer`, adds `Repeat-Buyer`, and adds customer to `Repeat Buyers` segment | Place 2 Bogus orders with the same test email and check **Customers → Segments → `Repeat Buyers`** |
| **Threshold & Risk Check** | `Order risk analyzed` evaluates `HIGH` (hold all `fulfillmentOrders` via `For each`) vs. `MEDIUM` (`>= $250` alerts without holding) | Place a Bogus checkout order (`LOW` risk) and confirm Workflow 05 **Recent runs** evaluates both branches `False` (`0` errors) |
| **Edge Case (Draft Order Risk Skip)** | Manual Draft Orders marked paid bypass online checkout fraud analysis; testing fraud rules requires storefront checkout | Confirm Workflow 05 is tested via storefront Bogus Gateway checkout, never Draft Orders |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 102: Add Flow 05 Fraud Hold and 06 Customer Lifecycle Tagging"
```

#### 6. End-of-Day Checklist
- [ ] Built and activated `VELORA — 05 High-Risk Order Review`.
- [ ] Built and activated `VELORA — 06 Customer Lifecycle Tagging`.

---

### Day 103 — Testing Workflows, Inspecting Run Logs & Troubleshooting Failures

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand how to read Flow's **Recent runs** (Run Logs), why `Condition evaluated to false` is normal, and how to diagnose Liquid syntax or draft-order pitfalls.
- **0:40–1:00 (20m Official Docs):** Read Shopify Flow's [Monitoring & Troubleshooting Workflows](https://help.shopify.com/en/manual/shopify-flow/manage) docs.
- **1:00–2:40 (100m Build):** Place 2 test orders (`$60` first-time + `$520` high-value) and drop inventory `10 → 3`; inspect **Recent runs** across all 6 workflows (checking both `Succeeded` and `Condition not met` traces).
- **2:40–3:20 (40m Solo Practice):** Document your complete 6-workflow QA table in `docs/velora-flow-qa.md`.
- **3:20–3:45 (25m Debug & Test):** Intentionally test a broken variable in a scratch workflow, observe the red Run Log error, and fix it.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "docs(flow): complete 6-workflow Run Log QA verification"`).

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow → Activity** (and each workflow's **Recent runs** tab), **Products**, and Bogus Gateway checkout.
- **Workspace File:** `docs/velora-flow-qa.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
When a workflow doesn't do what you expected, never guess—open Flow's **Recent runs** (Run Logs)! Every time a workflow triggers, Flow records an X-ray of the exact trigger payload, whether each Condition evaluated to `True` or `False` (and *why*), and whether every Action succeeded.

**Key Terms Glossary:**
- **Recent Runs (Run Logs):** Flow's execution history showing step-by-step inputs, condition evaluations, and action results.
- **Action Error:** A red failure in a Run Log (e.g., Liquid syntax error or missing required field) that prevented an action from completing.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Flow Activity / Recent Runs] --> [Green: Succeeded] | [Gray: Condition False (Normal)] | [Red: Action Error (Fix!)]
```
Think of Flow's **Recent runs** like a flight data recorder (black box) for your store automations. When something doesn't fire, you don't guess—you open the trace to see whether a condition simply evaluated to `False` (gray, totally normal) or a Liquid variable typo caused an action error (red).

#### 2. Real Example / Code / Exact Clicks
**1. Common Run Log Errors & Fixes:**
1. **`Liquid syntax error`:** Missing `}}` or invalid variable name → use Flow's **Add a variable** picker.
2. **`Order risk analyzed` didn't fire on manual draft order:** Draft orders marked paid without a gateway often skip fraud analysis → test with **Bogus Gateway** checkout.
3. **Condition returned `False` unexpectedly:** Click the condition step in the Run Log to see the *actual* runtime value (e.g., `amount = "49.99"` vs `>= 50`).

**2. Broken vs. Fixed Flow Liquid Variables Reference:**
```liquid
{%- comment -%} ❌ BROKEN (Theme Liquid snake_case — fails or prints blank in Flow) {%- endcomment -%}
Customer: {{ order.customer.first_name }} {{ order.customer.last_name }}
Total Spent: {{ order.customer.total_spent | money }}

{%- comment -%} ✅ FIXED (Shopify Flow GraphQL camelCase — works in Flow) {%- endcomment -%}
Customer: {{ order.customer.firstName }} {{ order.customer.lastName }}
Total Spent: {{ order.customer.amountSpent.amount }} {{ order.customer.amountSpent.currencyCode }}
```

**Line-by-Line Plain-English Walkthrough:**
- **Broken vs. Fixed (`first_name` vs `firstName`):** Shopify Themes use REST/Liquid snake_case (`first_name`, `total_spent`), whereas Shopify Flow runs on the GraphQL Admin API (`firstName`, `amountSpent.amount`). Mixing them up is the #1 reason Flow emails print blank values.
- **`Order risk analyzed` on Draft Orders:** Marking a manual Draft Order as paid bypasses online checkout fraud checks, so `Order risk analyzed` never triggers—always test fraud workflows through storefront checkout with Bogus Gateway.
- **Inspecting Runtime Values in Run Logs:** Clicking any Condition step inside **Recent runs** reveals the exact runtime numbers (for example, `49.99` vs `50`), immediately showing why a branch evaluated to `False`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Place 2 Bogus Gateway test orders on VELORA:
   - **Order A:** `$60.00` using a brand-new email (`qa-first@example.com`).
   - **Order B:** `$520.00` using the same email (`qa-first@example.com`, now their 2nd order!).
2. In **Shopify Admin → Products**, lower a test product's inventory from `10` to `3` and click **Save**.
3. Open **Shopify Admin → Apps → Flow → Activity** (or click into each workflow's **Recent runs** tab).
4. Inspect at least one **Succeeded** run (where actions ran) and one **Condition not met** run (e.g., Order A in Workflow 01 VIP Tagging where `amountSpent < 500` evaluated to `False`).

**Expected Output / How to Verify It Worked:**
- All 6 workflows show `Succeeded` runs with `0` red Action errors.

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Admin → Apps → Flow → Activity**, filtering by **Status** shows:
```text
VELORA — 01 VIP Customer Tagging     | Order #1047 ($60)  | Succeeded (Condition not met: 60 < 500)
VELORA — 01 VIP Customer Tagging     | Order #1048 ($520) | Succeeded (Actions executed: 2/2)
VELORA — 03 High-Value Order Alert   | Order #1048 ($520) | Succeeded (Actions executed: 2/2)
VELORA — 06 Customer Lifecycle Tags  | Order #1048 (2nd)  | Succeeded (Actions executed: 2/2)
Failed runs: 0
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Document your full 6-workflow QA table.
1. Update `docs/velora-flow-qa.md` listing all 6 workflows, the exact test action performed, and the observed Run Log status.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this complete QA Verification Table to `docs/velora-flow-qa.md`:
```markdown
# VELORA Shopify Flow QA Log

| ID | Workflow Name | Trigger | Test Action Performed | Expected Outcome | Run Log Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 01 | `VELORA — 01 VIP Customer Tagging` | `Order paid` | Placed `$520` Bogus order (`qa-first@example.com`, total `$580`) | Customer tagged `VIP` + internal email sent | `Succeeded` |
| 02 | `VELORA — 02 Low-Stock Alert` | `Inventory quantity changed` | Dropped product stock `10 → 3` | 1 email sent (`prior > 5` guard passed) | `Succeeded` |
| 03 | `VELORA — 03 High-Value Order Alert` | `Order paid` | Placed `$520` Bogus order (`>= $300`) | Order tagged `High-Value` + internal email sent | `Succeeded` |
| 04A | `VELORA — 04 Auto Product Tagging` | `Product created` | Created `VELORA Test Jacket` | Tagged `New Arrival` + entered `Wait 30 days` | `Succeeded (Waiting)` |
| 04B | `VELORA — 04B Auto Stock Status Tags` | `Inventory quantity changed` | Dropped stock `10 → 3`, then restocked `3 → 25` | Tagged `Low Stock` + `custom.badge_text`, then cleared on restock | `Succeeded` |
| 05 | `VELORA — 05 High-Risk Order Review` | `Order risk analyzed` | Placed Bogus checkout order (`LOW` risk) | Condition evaluated `False` (no false hold) | `Succeeded (No action)` |
| 06 | `VELORA — 06 Customer Lifecycle Tagging` | `Order paid` | Placed Order A (1st) then Order B (2nd) | Tagged `First-Time-Buyer` → swapped to `Repeat-Buyer` | `Succeeded` |
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Editing a workflow and forgetting to click **Apply changes** / **Turn on workflow**.  
  **Fix:** Always verify the workflow header says **On** with zero unsaved draft banners.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Check Global Flow Activity Feed:**
   - Go to **Shopify Admin → Apps → Flow → Activity** and filter **Status: Failed** (or **Action error**).
   - Confirm **0 failed runs** across your 6 workflows.
2. **Practice Diagnosing a Run Log Error:**
   - Create a temporary scratch workflow (`Order paid` → `Send internal email` with `{{ order.name` missing `}}`), trigger or preview, inspect the red error badge in **Recent runs**, fix `{{ order.name }}`, and delete the scratch workflow.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Anyone can click together a workflow, but clients pay experienced developers to read **Recent runs** traces, distinguish normal `Condition not met` runs from red Action errors, and test edge cases before going live.
- **3-Question Quick Quiz:**
  1. In Flow **Recent runs**, does `Condition evaluated to false` mean the workflow is broken?
  2. Why does `Order risk analyzed` often fail to trigger when testing with manual Draft Orders marked paid?
  3. Where can you see the exact runtime values Flow compared when a Condition unexpectedly evaluated to `False`?

<details>
<summary>Check Quiz Answers</summary>

1. **No.** It is normal—it means the trigger fired, the guard/filter condition didn't match that specific order/item, and Flow safely stopped without running the actions.
2. Manual Draft Orders marked paid bypass online checkout fraud analysis; you must test fraud workflows through storefront checkout using **Bogus Gateway**.
3. Click the **Condition** step inside that execution's **Recent runs** log to inspect the actual runtime values.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Zero Failed Runs)** | All 6 active workflows (`01`–`06`) show **On** with `0` failed or action-error runs in **Flow → Activity** | Open **Shopify Admin → Apps → Flow → Activity** and filter **Status: Failed / Action error** |
| **Condition Trace Check** | Non-matching triggers log `Condition evaluated to false` (`Succeeded`) rather than red action errors | Click a `Condition not met` run in **Recent runs** and inspect the compared runtime values |
| **Edge Case (Broken Liquid Syntax)** | Intentionally malformed Liquid (`{{ order.name` without `}}`) surfaces a red error badge in **Recent runs** that resolves once fixed | Test in a temporary scratch workflow, verify the red error badge, fix syntax, and delete the scratch workflow |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 103: Verify Flow 01-06 run logs and document QA test matrix"
```

#### 6. End-of-Day Checklist
- [ ] Tested all 6 VELORA workflows with simulated orders and inventory changes.
- [ ] Inspected Flow **Recent runs** logs and confirmed zero failed action runs.

---

### Day 104 — Connecting Shopify Flow's "Send HTTP Request" Action to External Webhooks

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand how `Send HTTP Request` (`POST` + JSON + `| json` escaping + secret headers) connects Shopify Flow to Discord, Slack, Notion, or **n8n** (Week 16).
- **0:40–1:00 (20m Official Docs):** Read Shopify Flow's [Send HTTP Request](https://help.shopify.com/en/manual/shopify-flow/reference/actions/send-http-request) docs.
- **1:00–2:40 (100m Build):** Generate a test URL on [webhook.site](https://webhook.site/), build `VELORA — 07 External Order Webhook` (`Order paid` → `Send HTTP request` with `X-Velora-Secret` header and complete `| json` body including `line_items`), and trigger a test order.
- **2:40–3:20 (40m Solo Practice):** Test a multi-item order and verify valid JSON on `webhook.site` with zero trailing commas.
- **3:20–3:45 (25m Debug & Test):** Confirm `webhook.site` receives `200 OK`, `X-Velora-Secret`, and valid JSON.
- **3:45–4:00 (15m Document & Git Commit):** Save your Flow HTTP JSON template in `docs/velora-flow-webhook.json` and commit.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow** (`VELORA — 07 External Order Webhook`).
- **External Testing Tool:** [webhook.site](https://webhook.site/).
- **Workspace File:** `docs/velora-flow-webhook.json` (new).

#### 1. Plain-English Explanation & Key Terms Glossary
Shopify Flow is amazing *inside* Shopify—but what if you want to send order data to **Discord**, **Slack**, **Notion**, **Airtable**, or your **n8n** automation server (Week 16)?
That is what Flow's **`Send HTTP Request`** action does! It packages order or customer data as **JSON** and `POST`s it to any external webhook URL on the internet.

**Key Terms Glossary:**
- **Webhook:** An HTTP URL waiting to receive real-time `POST` JSON notifications when an event happens.
- **`{% unless forloop.last %},{% endunless %}`:** Liquid pattern that puts a comma between JSON array items, but omits the trailing comma after the last item so JSON stays valid.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Order Paid] --> [Flow Liquid JSON + X-Velora-Secret] --(HTTP POST)--> [webhook.site / n8n]
```
Think of `Send HTTP Request` like sending a sealed envelope from Shopify to an outside app (like Discord, Notion, or n8n). `| json` neatly packs each value so quotes never tear the envelope, `{% unless forloop.last %},{% endunless %}` keeps the list valid, and `X-Velora-Secret` is the wax seal proving it came from you.

#### 2. Real Example / Code / Exact Clicks
**Complete `Send HTTP request` Configuration (`docs/velora-flow-webhook.json`):**
- **HTTP method:** `POST`
- **URL:** `https://webhook.site/your-unique-id`
- **Headers:**
  - `Content-Type`: `application/json`
  - `X-Velora-Secret`: `dev-test-token-2026`
- **Body (100% Complete Null-Safe Liquid JSON):**
```json
{
  "event": "order_paid",
  "order_id": {{ order.legacyResourceId | json }},
  "order_name": {{ order.name | json }},
  "created_at": {{ order.createdAt | json }},
  "total_amount": {{ order.currentTotalPriceSet.shopMoney.amount | json }},
  "currency": {{ order.currentTotalPriceSet.shopMoney.currencyCode | json }},
  "customer": {
    "name": {{ order.customer.displayName | default: "Guest" | json }},
    "email": {{ order.customer.email | default: order.email | default: "" | json }}
  },
  "tags": {{ order.tags | json }},
  "line_items": [
    {% for item in order.lineItems %}
      {
        "title": {{ item.title | json }},
        "sku": {{ item.sku | default: "" | json }},
        "quantity": {{ item.quantity }},
        "unit_price": {{ item.originalUnitPriceSet.shopMoney.amount | json }}
      }{% unless forloop.last %},{% endunless %}
    {% endfor %}
  ]
}
```

**Line-by-Line Plain-English Walkthrough:**
- **HTTP method `POST` + `Content-Type: application/json`:** Tells the receiving server (`webhook.site` or n8n) that we are sending structured JSON data in the request body.
- **`X-Velora-Secret: dev-test-token-2026`:** A custom authentication header acting like a shared password so your external server can verify the request genuinely came from Shopify Flow.
- `{{ order.name | json }}`: The `| json` filter wraps `#1001` in quotes and safely escapes any inner double quotes (`"`) or newlines so the JSON never breaks.
- `{{ order.customer.email | default: order.email | default: "" | json }}`: Checks `order.customer.email` first, falls back to `order.email`, and finally falls back to `""` for phone-only guest orders so JSON never receives an unquoted blank value.
- `{{ order.tags | json }}`: Converts Shopify's list of order tags into a valid JSON array like `["High-Value"]`.
- `{% for item in order.lineItems %} ... {% unless forloop.last %},{% endunless %} {% endfor %}`: Builds a clean `line_items` JSON array and omits the comma after the final item so external APIs never throw `400 Bad Request`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open [webhook.site](https://webhook.site/) in your browser and click **Copy** next to **Your unique URL**.
2. In **Shopify Flow → Create workflow**, name it `VELORA — 07 External Order Webhook`, select **Trigger → Shopify → Order paid**.
3. Click **Then → Action → Flow → Send HTTP request**, configure `POST`, URL, Headers, and paste the complete JSON Body from Section 2 (also save a copy to `docs/velora-flow-webhook.json`).
4. Click **Turn on workflow** and place a Bogus Gateway test order on VELORA.

**Expected Output / How to Verify It Worked:**
- `webhook.site` displays the incoming `POST` request in real time with the `X-Velora-Secret` header and valid JSON body.

#### 3b. Exact Expected Terminal / Browser Output
In **webhook.site** (with **Format JSON** enabled), the incoming `POST` request displays:
```text
Headers:
  content-type: application/json
  x-velora-secret: dev-test-token-2026

Body (Valid JSON):
{
  "event": "order_paid",
  "order_name": "#1048",
  "total_amount": "520.00",
  "currency": "USD",
  "line_items": [
    { "title": "Classic Linen Shirt", "sku": "VLR-SHIRT-M", "quantity": 2, "unit_price": "65.00" }
  ]
}
```
And in Flow **Recent runs**, `Send HTTP request` logs `Response status: 200`.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Verify multi-item `line_items` array serialization.
1. Add **2 different products** to your VELORA cart and complete a Bogus Gateway checkout.
2. Inspect the incoming payload on `webhook.site` with **Format JSON** toggled ON and confirm both items appear inside `"line_items"` with zero trailing-comma syntax errors.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add **2 distinct products** (e.g., `Classic Linen Shirt` + `Silk Scarf`) to your VELORA cart and complete a Bogus Gateway checkout.
2. Open `webhook.site` and click the newest `POST` entry in the left panel.
3. Confirm **Headers** shows `x-velora-secret: dev-test-token-2026`.
4. Toggle **Format JSON**: confirm `"line_items"` renders as a valid 2-element array with `title`, `sku`, `quantity`, and `unit_price`, zero trailing comma after the 2nd item, and `200 OK` in Flow's **Recent runs**.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving a trailing comma after the last item in a JSON array (`[{"sku": "A"},]`), causing external APIs to return `400 Bad Request`.  
  **Fix:** Always use `{% unless forloop.last %},{% endunless %}`.
- **Mistake:** Sending unauthenticated webhooks to production endpoints without a secret header.  
  **Fix:** Always include an `Authorization` or `X-Webhook-Secret` header.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Webhook Delivery on `webhook.site`:**
   - Click the incoming `POST` request in `webhook.site`'s left sidebar and toggle **Format JSON**.
   - If **Format JSON** fails or shows a red syntax warning, check your Flow Body for a missing `{% unless forloop.last %},{% endunless %}` or a missing `| json` filter.
2. **Verify HTTP Response in Flow Run Logs:**
   - Open **Flow → `VELORA — 07 External Order Webhook` → Recent runs**: click the `Send HTTP request` step and confirm the response status is `200` (if `400` or `404`, re-check the URL and JSON syntax).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Shopify Flow's `Send HTTP Request` action bridges Shopify to external tools like Slack, Notion, Discord, and **n8n**—letting agencies build custom warehouse alerts and ERP syncs without building a full custom Shopify App.
- **3-Question Quick Quiz:**
  1. Why should every `Send HTTP Request` payload include a secret header like `X-Velora-Secret`?
  2. What does `{% unless forloop.last %},{% endunless %}` prevent inside a `line_items` JSON array?
  3. Why do we pair `| default: "" | json` on optional fields like `order.customer.email`?

<details>
<summary>Check Quiz Answers</summary>

1. It acts as a shared authentication token so the receiving server can verify the webhook genuinely came from your Shopify Flow.
2. It prevents a trailing comma after the final array object, which would make the JSON invalid and cause external APIs to return `400 Bad Request`.
3. If the customer checked out with a phone number only (blank email), `| default: ""` turns it into a valid empty JSON string `""` instead of breaking the JSON payload.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Webhook `200 OK`)** | Multi-item Bogus order sends valid JSON `POST` with `x-velora-secret: dev-test-token-2026` and `line_items` array to `webhook.site` | Place a 2-product Bogus order, toggle **Format JSON** on `webhook.site`, and check Flow **Recent runs** for `200` |
| **Payload Auth & Array Check** | `{% unless forloop.last %},{% endunless %}` prevents trailing commas after the last `line_items` object | Inspect raw JSON body on `webhook.site` and verify zero red syntax warnings |
| **Edge Case (Blank Optional Fields)** | Phone-only orders with no customer email serialize safely as `"email": ""` via `| default: "" | json` without `400 Bad Request` | Check Flow Body template for `| default: "" | json` on `order.customer.email` and `sku` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 104: Connect Flow 07 Send HTTP Request webhook with JSON escaping"
```

#### 6. End-of-Day Checklist
- [ ] Configured Flow's `Send HTTP request` action with `POST`, `Content-Type: application/json`, and `| json` escaping.
- [ ] Verified live JSON payload delivery (including `line_items` array) on `webhook.site`.

---

### Day 105 — Review & Verify: Infinite-Loop Safety & Edge-Case Audit

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand how self-triggering **Infinite Loops** happen in automation, how Guard Conditions stop them, and how to handle `null`/guest-checkout edge cases.
- **0:40–1:00 (20m Official Docs):** Review Shopify Flow [Best Practices & Rate Limits](https://help.shopify.com/en/manual/shopify-flow/best-practices).
- **1:00–2:40 (100m Build):** Audit all 7 VELORA workflows against the Loop-Safe Audit Table; add missing tag-existence guards to Workflow 04B and `| default: ""` fallbacks to Workflow 07; disable temporary `webhook.site` workflows when done.
- **2:40–3:20 (40m Solo Practice):** Break-test edge cases on purpose: create a product with double quotes (`VELORA 10" Linen Short`), blank SKU, and missing customer email.
- **3:20–3:45 (25m Debug & Test):** Check **Recent runs** across all workflows after the edge-case test to confirm zero errors.
- **3:45–4:00 (15m Document & Git Commit):** Finalize `docs/velora-flow-qa.md` and commit (`git commit -m "chore(flow): complete Week 15 infinite-loop and edge-case audit"`).

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** **Apps → Shopify Flow** (all 7 workflows + **Activity**), **Products**, and **Orders → Drafts**.
- **Workspace File:** `docs/velora-flow-qa.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine building a workflow that triggers on `Customer tags added` and runs `Add customer tags`. Every time it adds a tag, it triggers *itself* again—thousands of times a minute (**an Infinite Loop**)!
Before finishing Week 15, we audit every workflow for **loop safety** and **edge cases** (blank SKUs, guest orders without email, quotes in product titles).

**Key Terms Glossary:**
- **Infinite Loop:** A workflow whose Action re-triggers its own Trigger endlessly until rate-limited.
- **Null/Blank Safety:** Using `| default: ""` before `| json` so missing fields never produce invalid JSON or `null` crashes.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Trigger: Tag Added] --> [Action: Add Tag]  ===> INFINITE LOOP (Danger!)
[Trigger: Inventory] --> [Tag Already Present?] --(No)--> [Add Tag] (Loop-Safe!)
```
Think of an Infinite Loop like two walkie-talkies held next to each other: one hears the other and echoes louder and louder until the battery dies. Adding a guard condition ("only add `Low Stock` if it doesn't already have `Low Stock`") acts like a mute button that stops the echo on the very first run.

#### 2. Real Example / Code / Exact Clicks
**1. Complete 7-Workflow Loop-Safe Audit Matrix:**
| Workflow | Trigger | Mutates Same Resource? | Guard Condition Present? |
| :--- | :--- | :--- | :--- |
| 01 VIP Tagging | `Order paid` | Tags Customer | Yes (`tags` does not include `VIP`) |
| 02 Low-Stock Alert | `Inventory quantity changed` | No (Email only) | Yes (`prior > 5` prevents repeat spam) |
| 03 High-Value Order | `Order paid` | Tags Order | Yes (`amount >= 300`, runs once on payment) |
| 04A New Arrival | `Product created` | Tags Product | Yes (`Product created` fires once per product) |
| 04B Stock Tags | `Inventory quantity changed` | Tags Product + Metafield | Yes (checks if tag already present before writing) |
| 05 Risk Review | `Order risk analyzed` | Holds Fulfillment + Tags | Yes (`Order risk analyzed` fires once per order) |
| 06 Lifecycle Tags | `Order paid` | Tags Customer | Yes (`numberOfOrders` `== 1`, `== 2`, `>= 5`) |
| 07 HTTP Webhook | `Order paid` | No (External POST) | Yes (`| default: "" | json` escaping) |

**2. Expected Edge-Case Output (Verified JSON from `VELORA 10" Linen Short` + No-Email Guest Order):**
```json
{
  "event": "order_paid",
  "order_name": "#1049",
  "customer": {
    "name": "Guest",
    "email": ""
  },
  "line_items": [
    {
      "title": "VELORA 10\" Linen Short",
      "sku": "",
      "quantity": 1,
      "unit_price": "65.00"
    }
  ]
}
```

**Line-by-Line Plain-English Walkthrough:**
- **Loop-Safe Audit Matrix:** Compares every workflow's Trigger against what it modifies (`Mutates Same Resource?`), confirming each one has a strict guard condition so no workflow can trigger itself or another workflow in a cycle.
- `"name": "Guest"` & `"email": ""`: Proves `| default: "Guest" | json` and `| default: "" | json` prevented a phone-only order from producing broken or `null` JSON fields.
- `"title": "VELORA 10\" Linen Short"`: Proves Shopify's `| json` filter automatically escaped the inner double quote (`\"`) so the JSON payload remained 100% valid.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open every active workflow (`01` through `07`) in **Shopify Flow** and verify no workflow's Action mutates the exact event that triggered it without a strict guard condition.
2. In **Workflow 04B (`VELORA — 04B Auto Stock Status Tags`)**, add a tag-existence guard to each branch (e.g., before adding `Low Stock`, check `product.tags` **None of product tags is equal to** `Low Stock`) so repeated inventory changes don't fire redundant API writes.
3. In **Workflow 07 (`VELORA — 07 External Order Webhook`)**, verify every optional string field uses `| default: "" | json` (`order.customer.email`, `item.sku`).
4. Turn **Off** `VELORA — 07 External Order Webhook` once verified so it doesn't send requests to an expired `webhook.site` URL (you'll point it to **n8n** in Week 16).

**Expected Output / How to Verify It Worked:**
- All workflows pass the Loop-Safe Audit Table and show `0` errors in **Recent runs**.

#### 3b. Exact Expected Terminal / Browser Output
After creating `VELORA 10" Linen Short` (blank SKU) and placing a no-email draft order, **webhook.site** receives valid JSON with zero syntax errors:
```json
{
  "customer": { "name": "Guest", "email": "" },
  "line_items": [{ "title": "VELORA 10\" Linen Short", "sku": "", "quantity": 1, "unit_price": "65.00" }]
}
```
And **Shopify Flow → Activity** reports `0` failed runs across Workflows `01`–`07`.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Break-test edge cases safely.
1. Create a product titled `VELORA 10" Linen Short` with **no SKU** and place a draft/phone-only test order (no email).
2. Trigger your Flow workflows and verify `| json` escaping and `| default: ""` handle the double quotes and blank fields with **zero** errors in **Recent runs**.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Create the Edge-Case Product:**
   - Go to **Shopify Admin → Products → Add product**.
   - **Title:** `VELORA 10" Linen Short` (includes a double quote `"`), **Price:** `65.00`, leave **SKU** completely blank, set **Inventory** to `4`, and click **Save**.
2. **Create a Phone-Only / No-Email Test Order:**
   - Temporarily turn **On** Workflow 07 (`webhook.site`) for this test.
   - Go to **Shopify Admin → Orders → Drafts → Create order**, add `VELORA 10" Linen Short`, create/select a customer with **no email** (phone number only), and click **Collect payment → Mark as paid**.
3. **Verify `webhook.site` & Flow Recent Runs:**
   - On `webhook.site`, confirm the JSON body parses cleanly with:
     - `"email": ""` (from `| default: "" | json`)
     - `"title": "VELORA 10\" Linen Short"` (double quote safely escaped by `| json`)
     - `"sku": ""` (from `| default: "" | json`)
   - In **Shopify Flow → Activity**, confirm `0` red errors across all workflows, then turn **Off** the temporary `webhook.site` workflow.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving test workflows enabled pointing to expired `webhook.site` URLs.  
  **Fix:** Disable temporary test workflows or point them to your real endpoint in Week 16 (**n8n**).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Edge-Case JSON Escaping:**
   - After triggering the `VELORA 10" Linen Short` no-email order, inspect the `webhook.site` payload and confirm `"title": "VELORA 10\" Linen Short"` and `"email": ""` parse cleanly with zero JSON errors.
2. **Verify Zero Failed Runs in Flow Activity:**
   - Open **Shopify Admin → Apps → Flow → Activity** and confirm **0 Failed / Action error** runs across `01`–`07`.
3. **Verify Temporary Test Cleanup:**
   - Confirm `VELORA — 07 External Order Webhook` is toggled **Off** (until Week 16 when you connect it to n8n).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** A poorly designed automation that triggers itself in an infinite loop or crashes on a product title containing `"` (double quotes) can flood a merchant's inbox or hit Shopify rate limits—loop-safety audits and edge-case testing are hallmarks of senior automation work.
- **3-Question Quick Quiz:**
  1. How does an **Infinite Loop** happen in Shopify Flow, and how do you stop it?
  2. How does `| json` handle a product title containing double quotes like `VELORA 10" Linen Short`?
  3. Why should temporary `webhook.site` test workflows be toggled **Off** after QA?

<details>
<summary>Check Quiz Answers</summary>

1. When a workflow's Action mutates the exact resource/event that triggers it (or triggers another workflow in a cycle) without a guard condition; you stop it with strict tag/threshold guard conditions (like checking `tags` does not already include `Low Stock`).
2. `| json` automatically escapes the inner double quote (`\"`) and wraps the string safely so the JSON payload remains valid.
3. `webhook.site` test URLs expire and aren't production endpoints; disabling them prevents failed HTTP runs until you connect n8n in Week 16.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Loop-Safe Suite)** | All workflows `01`–`06` use strict tag/threshold guard conditions so no action re-triggers itself in an infinite loop | Review guard conditions across `01`–`06` and verify `0` failed runs in **Flow → Activity** |
| **Cleanup & State Check** | Temporary `VELORA — 07 External Order Webhook` (`webhook.site`) is toggled **Off** after QA until Week 16 n8n setup | Confirm Workflow 07 header badge is **Off** in Shopify Flow |
| **Edge Case (Quotes + Blank Email/SKU)** | Order for `VELORA 10" Linen Short` (blank SKU, no email) outputs valid JSON (`"title": "VELORA 10\" Linen Short"`, `"email": ""`, `"sku": ""`) | Trigger the Draft order test against `webhook.site` and verify clean JSON parsing + `0` Flow errors |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 105: Complete Flow infinite-loop safety audit and edge-case QA"
```

#### 6. End-of-Day Checklist
- [ ] Audited all Flow workflows for infinite-loop safety and added tag/threshold guard conditions.
- [ ] Verified edge cases (quotes in titles, blank SKUs, restock cleanup).
- [ ] All Week 15 Flow workflows are clean, documented, and passing in Run Logs.
