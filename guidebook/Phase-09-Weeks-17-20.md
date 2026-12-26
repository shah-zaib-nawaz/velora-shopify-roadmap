# Phase 09 — Shopify App Development (Weeks 17–20 · Days 113–140)
**Goal:** Build and deploy your first full-stack embedded Shopify app: **VELORA Smart Inventory Manager**, using the **2026 official stack** (**React Router v7+**, **Polaris Web Components**, **App Bridge**, **Prisma + PostgreSQL**, **GraphQL Admin API 2026-10**, **Theme App Extensions**, and **Shopify Functions**).  
**Service Unlocked:** Custom Shopify Application Development ($500–$3,000)  
**Official Docs:** [Shopify Apps](https://shopify.dev/docs/apps) · [React Router App Package](https://shopify.dev/docs/api/shopify-app-react-router) · [Polaris Web Components](https://shopify.dev/docs/api/app-home/polaris-web-components)

---

## Week 17: Application Foundations

### Day 113 — Scaffolding with React Router v7+ Template
#### 1. What You Will Learn (Easy Words)
- **2026 App Stack:** Shopify replaced the old Remix template with **React Router (v7+)** (`@shopify/shopify-app-react-router`). It handles SSR, routing, `loader` (GET data), and `action` (POST mutations) in one project.

#### 2. Step-by-Step Build in VELORA
1. Run `npm init @shopify/app@latest`, name it `velora-smart-inventory`, and select the **React Router** + **TypeScript** template.
2. Run `shopify app dev` and install the app onto your `velora-fashion-dev` store.

#### 3. End-of-Day Checklist
- [ ] `velora-smart-inventory` scaffolded with React Router template and running inside Shopify Admin.

---

### Day 114 — Loaders, Actions & `shopify.server.ts`
#### 1. What You Will Learn (Easy Words)
- **`loader`:** Runs on the server *before* the page renders to fetch data securely.
- **`action`:** Runs on the server when a form/button submits data.
- **`authenticate.admin(request)`:** Verifies the merchant's session token and gives you an authenticated `admin.graphql` client!

#### 2. Step-by-Step Build in VELORA
1. Inspect `app/shopify.server.ts` and `app/routes/app._index.tsx`.
2. Add a new route `app/routes/app.inventory.tsx` and link it in the app navigation.

#### 3. End-of-Day Checklist
- [ ] Understand how `loader`, `action`, and `authenticate.admin` work together.
- [ ] New `/app/inventory` route renders inside Shopify Admin.

---

### Day 115 — PostgreSQL & Prisma Database Setup
#### 1. What You Will Learn (Easy Words)
- **Prisma:** A type-safe ORM that lets you query PostgreSQL using clean TypeScript (`prisma.lowStockRule.findMany()`).

#### 2. Step-by-Step Build in VELORA
1. Provision a PostgreSQL database (local Docker Postgres, Neon, or Railway) and set `DATABASE_URL` in `.env`.
2. Update `prisma/schema.prisma` to use `postgresql` and add models: `LowStockRule`, `InventoryLog`, and `AppSettings`.
3. Run `npx prisma migrate dev --name init`.

#### 3. End-of-Day Checklist
- [ ] PostgreSQL connected and Prisma migrations applied cleanly.

---

### Day 116 — Access Scopes, `shopify.app.toml` & Env Variables
#### 1. What You Will Learn (Easy Words)
- **Access Scopes:** Permissions your app asks the merchant for (e.g., `read_products`, `write_products`, `read_inventory`, `write_inventory`, `read_orders`). Only ask for what you truly need!

#### 2. Step-by-Step Build in VELORA
1. Update `scopes` in `shopify.app.toml` and restart `shopify app dev` to accept the updated permissions on VELORA.

#### 3. End-of-Day Checklist
- [ ] App scopes configured in `shopify.app.toml` and accepted on VELORA dev store.

---

### Day 117 — Production Build & Deployment Architecture
#### 1. What You Will Learn (Easy Words)
- How Shopify apps run in production: Node/React Router server hosted on Railway/Render/Fly.io + managed PostgreSQL + `SHOPIFY_API_KEY` / `SHOPIFY_API_SECRET` env vars.

#### 2. Step-by-Step Build in VELORA
1. Run `npm run build` and `npx tsc --noEmit` locally to confirm zero TypeScript or build errors.

#### 3. End-of-Day Checklist
- [ ] Production build and TypeScript check pass with 0 errors.

---

### Day 118 — Error Boundaries & Server Logging
#### 1. What You Will Learn (Easy Words)
- Never crash the whole embedded iframe on a single bad API call. React Router `ErrorBoundary` catches route errors gracefully.

#### 2. Step-by-Step Build in VELORA
1. Add clean `ErrorBoundary` exports and structured `try/catch` error responses to your routes.

#### 3. End-of-Day Checklist
- [ ] Route `ErrorBoundary` tested and renders a clean recovery UI.

---

### Day 119 — Week 17 Review
#### 1. What You Will Review Today
Ensure your Git repo, Prisma schema, and `shopify app dev` start cleanly every time.

#### 2. End-of-Day Checklist
- [ ] Initialized Git repo for `velora-smart-inventory` and pushed Week 17 foundation.

---

## Week 18: Embedded App Fundamentals, Polaris Web Components & GraphQL

### Day 120 — OAuth, Session Tokens & Embedded Auth
#### 1. What You Will Learn (Easy Words)
- **Session Tokens (JWT):** Because embedded apps run inside an iframe in Shopify Admin, third-party cookies are often blocked! App Bridge automatically attaches a short-lived **Session Token** to requests, and `@shopify/shopify-app-react-router` verifies it for you.

#### 2. Step-by-Step Build in VELORA
1. Verify token exchange and authenticated navigation between `/app` and `/app/inventory` without cookie issues.

#### 3. End-of-Day Checklist
- [ ] Embedded navigation and authenticated loaders work seamlessly in Chrome Incognito.

---

### Day 121 — App Bridge & Polaris Web Components (2026 Standard)
#### 1. What You Will Learn (Easy Words)
- **Polaris Web Components:** Light custom elements (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-stack>`, `<s-button>`, `<s-text>`) that match Shopify Admin natively with tiny bundle size.
- **App Bridge:** Controls the Admin shell around your app (`shopify.toast.show('Saved!')`, modals, contextual save bar).

#### 2. Step-by-Step Build in VELORA
1. Build the layout of `/app` and `/app/inventory` using **Polaris Web Components** (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-button>`) and trigger `shopify.toast.show()` on actions.

#### 3. End-of-Day Checklist
- [ ] Built embedded pages using Polaris Web Components and App Bridge toasts.

---

### Day 122 — GraphQL Admin API (`2026-10`) Queries & Pagination
#### 1. What You Will Learn (Easy Words)
- **GraphQL:** Unlike REST where you get 50 fields you don't need, GraphQL lets you ask for *exact* fields (`title`, `totalInventory`, `variants`).
- **Cursor Pagination:** Use `first: 25, after: $cursor` with `pageInfo { hasNextPage endCursor }` to page through products cleanly.

#### 2. Step-by-Step Build in VELORA
1. Write a GraphQL Admin API query in `/app/inventory` to fetch VELORA products, variants, SKUs, prices, and inventory quantities with Next/Previous cursor pagination.

#### 3. End-of-Day Checklist
- [ ] Inventory page displays real VELORA products & variants with working cursor pagination.

---

### Day 123 — API Rate Limits, Cost Buckets & Versioning
#### 1. What You Will Learn (Easy Words)
- **Cost Bucket:** Every GraphQL query costs points (e.g., 12 points out of a 1,000-point bucket that refills every second). Asking for fewer nested fields = lower cost = faster app!
- **API Versioning:** Shopify releases stable versions quarterly (`2026-01`, `2026-04`, `2026-07`, `2026-10`) and supports each for 12 months.

#### 2. Step-by-Step Build in VELORA
1. Create a small `app/services/shopify-graphql.server.ts` helper that logs query cost (`extensions.cost`) in dev and handles rate-limit retries (`THROTTLED`).

#### 3. End-of-Day Checklist
- [ ] GraphQL helper inspects `extensions.cost` and retries cleanly if throttled.

---

### Day 124 — GraphQL Mutations (`inventorySetQuantities`)
#### 1. What You Will Learn (Easy Words)
- **Mutations:** Change data on Shopify. Always check `userErrors { field message }` in the response—GraphQL returns HTTP `200` even when a mutation has a validation error!

#### 2. Step-by-Step Build in VELORA
1. Build an inline stock editor on `/app/inventory` that calls `inventorySetQuantities` via a React Router `action` and displays `userErrors` if invalid.

#### 3. End-of-Day Checklist
- [ ] Updating stock in your app updates the real inventory in VELORA Admin.

---

### Day 125 — TypeScript GraphQL Codegen
#### 1. What You Will Learn (Easy Words)
- **Codegen:** Automatically generates TypeScript types from your `#graphql` queries so you get autocomplete and catch typos before running code.

#### 2. Step-by-Step Build in VELORA
1. Run Shopify's GraphQL codegen script (`npm run graphql-codegen`) and verify your loaders/actions have full type safety.

#### 3. End-of-Day Checklist
- [ ] GraphQL queries and mutations are strictly typed via codegen.

---

### Day 126 — Week 18 Review
#### 1. What You Will Review Today
Check query costs, Polaris Web Component alignment, and error handling.

#### 2. End-of-Day Checklist
- [ ] Zero `any` types on GraphQL responses; `tsc --noEmit` passes.

---

## Week 19: Building VELORA Smart Inventory Manager Features

### Day 127 — Dashboard KPIs
#### 1. What You Will Learn (Easy Words)
- Merging live Shopify GraphQL counts with your PostgreSQL/Prisma alert rules to show instant store health.

#### 2. Step-by-Step Build in VELORA
1. Build the main `/app` **Dashboard** showing: Total Products/Variants, Low-Stock Items, Out-of-Stock Items, and Recent Inventory Changes.

#### 3. End-of-Day Checklist
- [ ] Dashboard displays accurate live metrics from VELORA + Prisma.

---

### Day 128 — Product Search & Filters
#### 1. What You Will Learn (Easy Words)
- Using Shopify GraphQL `query` parameter (`title:*shirt* OR sku:*VLR*`) and URL search params (`?q=...&status=low`) so filters survive page refresh.

#### 2. Step-by-Step Build in VELORA
1. Add live search (by title/SKU) and status filter tabs (`All`, `Low Stock`, `Out of Stock`) to `/app/inventory`.

#### 3. End-of-Day Checklist
- [ ] Search and status filters update the inventory table accurately.

---

### Day 129 — Low-Stock Alerts System
#### 1. What You Will Learn (Easy Words)
- Letting merchants set a global threshold (e.g., `5`) or per-variant custom threshold in PostgreSQL.

#### 2. Step-by-Step Build in VELORA
1. Build a **Low-Stock Rules** modal/drawer where merchants can set custom alert thresholds per SKU and highlight matching items in the table.

#### 3. End-of-Day Checklist
- [ ] Low-stock rules save to Prisma and highlight matching VELORA variants.

---

### Day 130 — Bulk Inventory Updates
#### 1. What You Will Learn (Easy Words)
- Selecting 5–20 variants with checkboxes and setting/adjusting their quantities in one batch mutation, while recording every change in `InventoryLog`.

#### 2. Step-by-Step Build in VELORA
1. Add multi-row checkboxes + a **Bulk Update Stock** action bar that updates Shopify via `inventorySetQuantities` and writes audit rows to Prisma `InventoryLog`.

#### 3. End-of-Day Checklist
- [ ] Bulk update changes multiple variants in Shopify and logs who/what/when in Prisma.

---

### Day 131 — CSV Export & Sales Reports
#### 1. What You Will Learn (Easy Words)
- Returning a `Response` with `Content-Type: text/csv` and `Content-Disposition: attachment; filename="velora-inventory.csv"` from a React Router resource route.

#### 2. Step-by-Step Build in VELORA
1. Build `/app/export.csv` to download the current inventory report.
2. Build `/app/reports` fetching recent VELORA orders via GraphQL to show top-selling vs. slow-moving SKUs.

#### 3. End-of-Day Checklist
- [ ] CSV download works cleanly in browser; Sales Reports page shows real test order data.

---

### Day 132 — Application Settings & Activity History
#### 1. What You Will Learn (Easy Words)
- Giving merchants control over default thresholds, alert emails, and a searchable audit log.

#### 2. Step-by-Step Build in VELORA
1. Build `/app/settings` (backed by `AppSettings` in Prisma) and `/app/activity` (backed by `InventoryLog`).

#### 3. End-of-Day Checklist
- [ ] Settings persist in PostgreSQL and Activity History shows all manual/bulk stock changes.

---

### Day 133 — Week 19 Review
#### 1. What You Will Review Today
Test every single feature of VELORA Smart Inventory Manager end-to-end.

#### 2. End-of-Day Checklist
- [ ] Dashboard, Search, Filters, Low-Stock Alerts, Bulk Updates, CSV Export, Sales Reports, Settings, and Activity History all work smoothly.

---

## Week 20: Webhooks, Extensions, Shopify Functions & Deployment

### Day 134 — Webhooks & Background Jobs
#### 1. What You Will Learn (Easy Words)
- **Webhooks:** Shopify calls your server when something happens (`orders/create`, `inventory_levels/update`, `app/uninstalled`, plus mandatory privacy webhooks).
- **Rule:** Return HTTP `200` within 5 seconds! Do heavy work in a background job/queue, never block the webhook response.

#### 2. Step-by-Step Build in VELORA
1. Configure `orders/create`, `inventory_levels/update`, and `app/uninstalled` webhooks in `shopify.app.toml` and handle them in `app/routes/webhooks.*.tsx`.

#### 3. End-of-Day Checklist
- [ ] Webhooks verify HMAC automatically via `authenticate.webhook(request)` and log incoming events.

---

### Day 135 — Theme App Extensions (App Blocks & App Embeds)
#### 1. What You Will Learn (Easy Words)
- **Theme App Extensions:** The *only* clean way for an app to add UI to a merchant's storefront without editing theme files! Merchants can toggle your **App Block** or **App Embed** right in the Theme Editor.

#### 2. Step-by-Step Build in VELORA
1. Run `shopify app generate extension` → choose **Theme app extension**.
2. Build a **"VELORA Low Stock Urgency Badge"** App Block (`blocks/low-stock-badge.liquid`) and add it to the VELORA Horizon PDP in Theme Editor.

#### 3. End-of-Day Checklist
- [ ] Theme App Extension renders cleanly on the VELORA PDP and is toggleable in Theme Editor.

---

### Day 136 — Shopify Functions (Wasm Discounts / Cart Transform)
#### 1. What You Will Learn (Easy Words)
- **Shopify Functions (2026):** Replaced legacy Ruby Shopify Scripts. Compiled to **WebAssembly (Wasm)** (256 kB limit) using **Rust** (`shopify_function` + `typegen`) or **JS/TS** (`@shopify/shopify_function` + Javy) so they run in sub-milliseconds inside Shopify's checkout!

#### 2. Step-by-Step Build in VELORA
1. Run `shopify app generate extension` → choose **Discount Function** (JS/TS or Rust).
2. Implement a simple rule (e.g., *10% off when buying 2+ items from Outerwear*) and test it in the VELORA cart & checkout.

#### 3. End-of-Day Checklist
- [ ] Shopify Function compiles to Wasm and applies the discount automatically at VELORA checkout.

---

### Day 137 — Billing API, Distribution & Plan Limits
#### 1. What You Will Learn (Easy Words)
- **Distribution:** *Custom App* (1 store, no App Store review) vs. *Public App* (App Store review, requires Shopify Billing API).
- **Billing API:** `billing.request()` / `appSubscriptionCreate` lets you charge monthly subscriptions or usage fees.

#### 2. Step-by-Step Build in VELORA
1. Add a test subscription plan check (`Free` vs `Pro`) in your app using Shopify's Billing API in test mode (`isTest: true`).

#### 3. End-of-Day Checklist
- [ ] Test billing approval screen works and updates the merchant's plan in your app.

---

### Day 138 — Automated Testing (Vitest & Playwright)
#### 1. What You Will Learn (Easy Words)
- **Vitest:** Fast unit/integration tests for your business logic (low-stock calculations, CSV formatting).
- **Playwright:** Automated browser tests clicking through real pages.

#### 2. Step-by-Step Build in VELORA
1. Write Vitest tests for your low-stock evaluation and CSV export helpers.
2. Add a basic Playwright smoke test verifying the app renders cleanly.

#### 3. End-of-Day Checklist
- [ ] `npx vitest run` passes 100% of unit tests.

---

### Day 139 — Live Cloud Deployment (Railway / Render)
#### 1. What You Will Learn (Easy Words)
- Moving off `localhost` tunnels onto a permanent cloud URL so webhooks and embedded pages stay online 24/7.

#### 2. Step-by-Step Build in VELORA
1. Deploy **VELORA Smart Inventory Manager** + PostgreSQL to **Railway** or **Render**.
2. Update `shopify.app.toml` with the live production URL, run `shopify app deploy`, and test the deployed app inside `velora-fashion-dev`!

#### 3. End-of-Day Checklist
- [ ] App is live on a cloud URL, connected to PostgreSQL, and works inside VELORA Admin without a local tunnel.

---

### Day 140 — Phase 09 Final QA
#### 1. What You Will Review Today
Verify App Store readiness checklist (privacy policy route, GDPR webhooks, clean uninstall/reinstall).

#### 2. End-of-Day Checklist
- [ ] Uninstalled and reinstalled the deployed app on VELORA dev store: clean OAuth and zero errors.
- [ ] Tagged `v1.0-app` and pushed to GitHub.
