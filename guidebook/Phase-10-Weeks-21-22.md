# Phase 10 — Advanced Integrations & Backend Engineering (Weeks 21–22 · Days 141–154)
**Goal:** Connect **VELORA** to an external **Simulated Warehouse Management System (WMS)** using **GraphQL Bulk Operations**, **Idempotent Webhooks**, **Background Queues**, and practice **WooCommerce → Shopify Migration** workflows.  
**Service Unlocked:** API Integrations, Migration & Enterprise Workflows ($500–$3,000)  
**Official Docs:** [Bulk Operations](https://shopify.dev/docs/api/usage/bulk-operations/imports) · [Webhooks Best Practices](https://shopify.dev/docs/apps/build/webhooks/best-practices)

---

## Week 21: Bulk Operations, Idempotency, Queues & WMS Sync

### Day 141 — GraphQL Bulk Operations & WMS Project Setup
#### 1. What You Will Learn (Easy Words)
- **Bulk Operations:** If a brand has 50,000 products, normal pagination takes 1,000 API calls. `bulkOperationRunQuery` asks Shopify to export everything in the background into one `.jsonl` (JSON Lines) file and notify you via webhook when ready!

#### 2. Step-by-Step Build in VELORA
1. Scaffold a separate Node.js + TypeScript + PostgreSQL project: `velora-wms`.
2. Write a service that runs `bulkOperationRunQuery` on VELORA to export all 30 products + variants and streams the `.jsonl` file into the WMS database.

#### 3. End-of-Day Checklist
- [ ] `velora-wms` project initialized with PostgreSQL.
- [ ] Bulk Query exported VELORA's catalog and seeded the WMS database.

---

### Day 142 — Webhook Verification & Idempotency
#### 1. What You Will Learn (Easy Words)
- **HMAC Verification:** Proves a webhook actually came from Shopify and wasn't faked by an attacker (`crypto.createHmac('sha256', secret)` + `timingSafeEqual`).
- **Idempotency:** Shopify may send the *same* webhook twice! Always store `X-Shopify-Webhook-Id` (or event ID) in a unique DB column so duplicate deliveries are safely ignored instead of shipping 2 orders.

#### 2. Step-by-Step Build in VELORA
1. Build `/webhooks/shopify` in `velora-wms` with strict raw-body HMAC-SHA256 verification.
2. Save `webhook_id` in a `ProcessedWebhook` table with a unique constraint; return `200 OK` immediately if already processed.

#### 3. End-of-Day Checklist
- [ ] Replaying the exact same webhook twice only processes it once.
- [ ] Invalid HMAC signature returns `401 Unauthorized`.

---

### Day 143 — Queue Systems, Background Workers & API Throttling
#### 1. What You Will Learn (Easy Words)
- **Queue + Worker:** Instead of doing slow database/API work inside the HTTP request, push a job onto a queue (e.g., **BullMQ** with Redis, or a PostgreSQL job table) and let a background worker process it with **exponential backoff** retries.

#### 2. Step-by-Step Build in VELORA
1. Add a job queue (BullMQ or DB-backed worker) to `velora-wms`.
2. Route incoming `orders/create` and `inventory_levels/update` webhooks into the queue and configure 3 automatic retries with exponential backoff.

#### 3. End-of-Day Checklist
- [ ] Webhooks respond `200 OK` in `<50ms` and push work to the background queue.

---

### Day 144 — Product & Inventory Bi-Directional Sync
#### 1. What You Will Learn (Easy Words)
- **Database Indexing & Caching:** Adding indexes on `sku` and `shopify_variant_id` makes lookups instant (`<1ms`) even with 100,000 rows.
- **Sync Loop Prevention:** When WMS updates Shopify stock, Shopify fires `inventory_levels/update` back to WMS! Track `last_synced_source` or compare quantities so you don't create an infinite ping-pong loop.

#### 2. Step-by-Step Build in VELORA
1. Add DB indexes on `sku` and `shopify_variant_id` in `velora-wms`.
2. Implement **Product Sync** and **Inventory Sync** (WMS ↔ Shopify) with loop-prevention checks.

#### 3. End-of-Day Checklist
- [ ] Updating stock in WMS updates VELORA without triggering an infinite webhook loop.

---

### Day 145 — Order Sync & Fulfillment / Shipment Tracking
#### 1. What You Will Learn (Easy Words)
- **Fulfillment Flow:** Order placed on Shopify → WMS creates a Pick/Pack task → Warehouse marks "Shipped" with tracking number → WMS calls Shopify `fulfillmentCreate` GraphQL mutation → Customer gets "Your order has shipped!" email.

#### 2. Step-by-Step Build in VELORA
1. Sync new VELORA orders into `velora-wms`.
2. Add a **"Ship Order"** button in WMS that generates a tracking number and calls Shopify's `fulfillmentCreate` mutation.

#### 3. End-of-Day Checklist
- [ ] Marking an order shipped in WMS marks the real order **Fulfilled** with tracking in VELORA Admin.

---

### Day 146 — Supplier Management, Data Validation & Error Monitoring
#### 1. What You Will Learn (Easy Words)
- **Data Validation (Zod):** Never trust external API payloads—validate shapes with **Zod** before touching your database.

#### 2. Step-by-Step Build in VELORA
1. Add **Supplier Management** (assign suppliers to SKUs, track reorder points) and Zod payload validation across all WMS endpoints.

#### 3. End-of-Day Checklist
- [ ] Suppliers linked to SKUs; malformed webhook/API payloads fail cleanly with Zod validation errors.

---

### Day 147 — Week 21 Review & Failure Simulation
#### 1. What You Will Review Today
Simulate a Shopify API failure (e.g., temporary 503/throttle) and watch your queue retry and recover.

#### 2. End-of-Day Checklist
- [ ] Simulated failure retried automatically and succeeded without data loss.

---

## Week 22: Recovery Dashboard & Store Migrations

### Day 148 — Failed Sync Recovery, Activity Logs & WMS Admin Dashboard
#### 1. What You Will Learn (Easy Words)
- **Dead-Letter / Replay UI:** When a job fails all retries, store it in a `FailedSync` table so an engineer/admin can inspect the error and click **"Retry"** once fixed.

#### 2. Step-by-Step Build in VELORA
1. Build a clean **WMS Admin Dashboard** showing: Orders Pending Fulfillment, Inventory Levels, **Activity Logs**, and a **Failed Syncs** tab with a 1-click **Replay** button.

#### 3. End-of-Day Checklist
- [ ] WMS Admin Dashboard displays live sync logs and can replay a failed job.

---

### Day 149 — WooCommerce to Shopify Migration Script
#### 1. What You Will Learn (Easy Words)
- **Store Migration:** Agencies charge $1,000–$5,000+ to migrate brands from WooCommerce/Magento to Shopify without losing products, customers, or Google rankings.

#### 2. Step-by-Step Build in VELORA
1. Create a sample `woocommerce-export.json` / `.csv` with 10 mock products (including variants, prices, SKUs, descriptions).
2. Write a Node/TS migration script that transforms WooCommerce fields into Shopify `productSet` GraphQL mutations (or clean Shopify CSV).

#### 3. End-of-Day Checklist
- [ ] Migration script cleanly transforms sample WooCommerce products into Shopify format.

---

### Day 150 — Customer Migration (Test Data) & Bulk 301 URL Redirects
#### 1. What You Will Learn (Easy Words)
- **Customer Passwords:** You *cannot* migrate encrypted passwords from WooCommerce to Shopify! Instead, import customers via API/CSV and send Shopify Account Activation links.
- **URL Redirects:** WooCommerce uses `/product/black-hoodie/` while Shopify uses `/products/black-hoodie`. Without 301 redirects, Google traffic hits 404 errors!

#### 2. Step-by-Step Build in VELORA
1. Write a script to import 5 test customers and run `urlRedirectCreate` GraphQL mutations for 10 legacy `/product/...` URLs on VELORA.

#### 3. End-of-Day Checklist
- [ ] Visiting `/product/sample-old-url` on VELORA redirects cleanly (301) to `/products/...`.

---

### Day 151 — CRM & Accounting Integration Patterns
#### 1. What You Will Learn (Easy Words)
- **CRM Sync:** Pushing customer lifetime value, tags, and order history to a CRM.
- **Accounting Sync:** Pushing paid orders, taxes, shipping, and refunds as invoices/credit notes to accounting software.

#### 2. Step-by-Step Build in VELORA
1. Add simulated **CRM Sync** and **Accounting Invoice Sync** workers in `velora-wms` triggered on `orders/paid` and `refunds/create`.

#### 3. End-of-Day Checklist
- [ ] Paid test order generates clean CRM profile update + Accounting invoice JSON payload.

---

### Day 152 — Integration Testing
#### 1. What You Will Learn (Easy Words)
- Testing full pipelines with mocked Shopify GraphQL responses so your sync logic is bulletproof.

#### 2. Step-by-Step Build in VELORA
1. Write Vitest integration tests covering webhook signature verification, idempotency, and fulfillment sync.

#### 3. End-of-Day Checklist
- [ ] All WMS integration tests pass green.

---

### Day 153 — Architecture Documentation
#### 1. What You Will Learn (Easy Words)
- Enterprise clients buy *clarity*. A clear diagram + README showing how webhooks, queues, retries, and Shopify GraphQL fit together wins big contracts.

#### 2. Step-by-Step Build in VELORA
1. Add a Mermaid architecture diagram and setup/recovery guide to `velora-wms/README.md`.

#### 3. End-of-Day Checklist
- [ ] `velora-wms/README.md` has a clear architecture diagram and runbook.

---

### Day 154 — Phase 10 Final QA
#### 1. What You Will Review Today
Run the full live loop: Place order on VELORA → WMS receives → WMS fulfills → VELORA shows tracking number.

#### 2. End-of-Day Checklist
- [ ] Full Shopify ↔ WMS round-trip passed end-to-end; pushed to GitHub.
