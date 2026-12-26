# Phase 08 — Shopify Automation (Weeks 15–16 · Days 99–112)
**Goal:** Automate repetitive store operations inside Shopify with **Shopify Flow** and connect external tools (Google Sheets, Email, AI, Inventory) using **n8n**.  
**Service Unlocked:** Shopify Business Automation ($200–$1,500)  
**Official Docs:** [Shopify Flow](https://help.shopify.com/en/manual/shopify-flow) · [n8n Documentation](https://docs.n8n.io)

---

## Week 15: Shopify Flow

### Day 99 — Shopify Flow Basics + VIP Customer Tagging
#### 1. What You Will Learn (Easy Words)
- **Shopify Flow:** No-code "If This, Then That" automation inside Shopify Admin.
  - **Trigger:** What starts it (e.g., *Order paid*).
  - **Condition:** Rules to check (e.g., *Customer total spent > $300*).
  - **Action:** What happens (e.g., *Add customer tag `VIP`*).

#### 2. Step-by-Step Build in VELORA
1. Install the free **Shopify Flow** app on VELORA.
2. Build **Flow 1: VIP Customer Tagging** (`Order paid` → Check if `customer.amountSpent > 300` → `Add customer tags: VIP`).

#### 3. End-of-Day Checklist
- [ ] Installed Shopify Flow and built **VIP Customer Tagging**.

---

### Day 100 — Low-Stock Alerts & High-Value Order Notifications
#### 1. What You Will Learn (Easy Words)
- Catching low stock before bestsellers sell out, and alerting the team when a big order arrives (so they can pack it with extra care or verify fraud).

#### 2. Step-by-Step Build in VELORA
1. Build **Flow 2: Low-Stock Alerts** (`Product variant inventory quantity changed` → Condition: `quantity <= 5` and `quantity > 0` → `Send internal email`).
2. Build **Flow 3: High-Value Order Notifications** (`Order created` → Condition: `totalPrice >= 250` → `Send internal email` + `Add order tag: high-value`).

#### 3. End-of-Day Checklist
- [ ] Built **Low-Stock Alerts** and **High-Value Order Notifications**.

---

### Day 101 — Automatic Product Tagging
#### 1. What You Will Learn (Easy Words)
- Tags power Automated Collections! Automatically tagging new products (`new-arrival`) or out-of-stock products (`sold-out`) saves hours of manual admin work.

#### 2. Step-by-Step Build in VELORA
1. Build **Flow 4: Automatic Product Tagging** (`Product created` → `Add product tag: new-arrival`, plus a second rule/branch for tagging `low-stock` when total inventory drops).

#### 3. End-of-Day Checklist
- [ ] Creating a new product automatically tags it and puts it in `New Arrivals`.

---

### Day 102 — Order Risk Review & Customer Segmentation
#### 1. What You Will Learn (Easy Words)
- **Fraud Prevention:** Shopify flags suspicious orders as `HIGH` risk. Never auto-fulfill high-risk orders!

#### 2. Step-by-Step Build in VELORA
1. Build **Flow 5: Order Risk Review** (`Order risk analyzed` → Condition: `riskLevel == HIGH` → `Hold fulfillment` + `Send internal email` + `Tag: fraud-review`).
2. Build **Flow 6: Customer Segmentation Tagging** (`Order paid` → Condition: `customer.numberOfOrders == 1` → tag `first-time-buyer`; `>= 2` → remove `first-time-buyer` & add `repeat-buyer`).

#### 3. End-of-Day Checklist
- [ ] Built **Order Risk Review** and **Customer Segmentation** flows.

---

### Day 103 — Testing & Troubleshooting Flow Workflows
#### 1. What You Will Learn (Easy Words)
- **Flow Run Logs:** Every time a Flow runs, Shopify records which branch passed/failed and why—essential for debugging.

#### 2. Step-by-Step Build in VELORA
1. Place test orders and edit variant inventory on VELORA to trigger all 6 Flows.
2. Open **Shopify Flow → Activity / Run History** and inspect every step's input/output.

#### 3. End-of-Day Checklist
- [ ] Tested all 6 Shopify Flow workflows and verified green runs in Activity logs.

---

### Day 104 — Flow + External HTTP Requests
#### 1. What You Will Learn (Easy Words)
- Flow's **"Send HTTP Request"** action lets Shopify call any external API or **n8n webhook** when an event happens!

#### 2. Step-by-Step Build in VELORA
1. Practice adding a "Send HTTP Request" action in a test Flow sending JSON `{ "order_id": "{{order.id}}", "total": "{{order.totalPriceSet.shopMoney.amount}}" }` to a webhook test URL.

#### 3. End-of-Day Checklist
- [ ] Verified Flow successfully sends JSON payloads to an external HTTP endpoint.

---

### Day 105 — Week 15 Review
#### 1. What You Will Review Today
Check Shopify Flow plan limitations (some triggers/actions vary by plan) and ensure zero infinite loops (e.g., an inventory-changed trigger that changes inventory!).

#### 2. End-of-Day Checklist
- [ ] Documented all 6 VELORA Flow automations and checked for loop safety.

---

## Week 16: n8n & External Business Automation

### Day 106 — n8n Setup + Automation 1: Shopify → Google Sheets
#### 1. What You Will Learn (Easy Words)
- **n8n:** Visual workflow automation tool (self-hostable or cloud) that connects Shopify to Google Sheets, Slack, Gmail, databases, and AI APIs.

#### 2. Step-by-Step Build in VELORA
1. Set up **n8n** (local Docker/npm `npx n8n` or n8n Cloud free trial).
2. Build **Automation 1 (Shopify → Google Sheets):** Webhook/Shopify Trigger on `Order Created` → Transform JSON fields (Date, Order #, Customer, Total, Items) → Append Row to a `VELORA Orders` Google Sheet.

#### 3. End-of-Day Checklist
- [ ] n8n running and connected to Google Sheets.
- [ ] Test order on VELORA automatically appends a clean row to Google Sheets.

---

### Day 107 — Conditional Logic + Automation 2: Shopify → Email (Supplier)
#### 1. What You Will Learn (Easy Words)
- **Conditional Nodes (`IF` / `Switch`):** Route data differently based on rules (e.g., only email Supplier A for Outerwear items).

#### 2. Step-by-Step Build in VELORA
1. Build **Automation 2 (Shopify → Email):** When an order contains items from a specific vendor/tag, split line items, filter for that supplier, and send an automated Purchase Order email.

#### 3. End-of-Day Checklist
- [ ] Supplier notification email sends cleanly with filtered line items.

---

### Day 108 — Automation 3: Shopify → AI (Product Descriptions)
#### 1. What You Will Learn (Easy Words)
- Calling OpenAI/Gemini from n8n to turn rough product notes into consistent, on-brand SEO product descriptions.

#### 2. Step-by-Step Build in VELORA
1. Build **Automation 3 (Shopify → AI):** Trigger on new draft product → Send title, fabric, and bullet points to Gemini/OpenAI node → Write generated description back to Shopify (or save to Google Sheet for approval).

#### 3. End-of-Day Checklist
- [ ] AI generates clean VELORA-voiced product descriptions automatically.

---

### Day 109 — Scheduled Workflows + Automations 4 & 5 (Stock Sync & Daily Sales)
#### 1. What You Will Learn (Easy Words)
- **Cron / Schedule Trigger:** Runs automatically every hour or every evening at 8:00 PM.

#### 2. Step-by-Step Build in VELORA
1. Build **Automation 4 (Shopify → Inventory System):** Scheduled workflow that compares a simulated supplier CSV/Sheet stock list against Shopify inventory and flags mismatches.
2. Build **Automation 5 (Shopify → Dashboard/Email):** Daily 8 PM summary calculating total orders, revenue, and top-selling item for the day.

#### 3. End-of-Day Checklist
- [ ] Built scheduled **Stock Sync** and **Daily Sales Report** automations.

---

### Day 110 — Automation 6: Shopify → AI → Email Draft (Support Assistant)
#### 1. What You Will Learn (Easy Words)
- **Human-in-the-Loop:** Never let AI auto-send customer support emails unchecked! Have n8n look up the customer's real order status in Shopify, draft a polite reply with AI, and save it as a **Gmail Draft** for a human to review.

#### 2. Step-by-Step Build in VELORA
1. Build **Automation 6:** Trigger on incoming support email/form → Fetch customer's latest order from Shopify → Generate AI draft reply → Save to Gmail Drafts (or Slack approval).

#### 3. End-of-Day Checklist
- [ ] Support assistant fetches real order status and creates a clean email draft.

---

### Day 111 — Error Handling, Retries & Logging
#### 1. What You Will Learn (Easy Words)
- Real automations fail when APIs blink! Add **Retry on Fail**, **Error Trigger** workflows (sends alert if any workflow crashes), and execution logging.

#### 2. Step-by-Step Build in VELORA
1. Enable retry-on-fail on HTTP/Shopify nodes and build 1 shared **n8n Error Notifier** workflow.

#### 3. End-of-Day Checklist
- [ ] All 6 n8n workflows have retry settings and error-alert coverage.

---

### Day 112 — Phase 08 Final Review
#### 1. What You Will Review Today
Export all 6 n8n workflow `.json` files (with secrets/keys removed!) and push them to a `velora-automations` GitHub repo.

#### 2. End-of-Day Checklist
- [ ] All 6 n8n workflows tested end-to-end and exported cleanly to GitHub.
