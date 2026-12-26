# Week 19: Building VELORA Smart Inventory Manager Features (Phase 09 · Days 127–133)

> **Week 19 Goal:** Turn your foundation into a complete, client-ready Shopify app—**VELORA Smart Inventory Manager**—with live Dashboard KPIs, product search & status filters, Prisma-backed low-stock alert rules, bulk inventory updates + audit logging, CSV export & sales reports, and full settings & activity history.

---

## Week 19 Overview

| Day | Topic | What You Build for VELORA |
| :--- | :--- | :--- |
| **Day 127** | Dashboard KPIs | `/app` showing Total Variants, Low-Stock, Out-of-Stock, Healthy & Recent Logs |
| **Day 128** | Product Search & Status Filters | `/app/inventory` search by title/SKU + `All`, `Low Stock`, `Out of Stock` tabs |
| **Day 129** | Prisma Low-Stock Alert Rules | Custom per-SKU thresholds (`LowStockRule`) + visual status badges |
| **Day 130** | Bulk Inventory Updates & Audit Log | Multi-row checkboxes + batch `inventorySetQuantities` + `InventoryLog.createMany` |
| **Day 131** | CSV Export & Sales Reports | `/app/export.csv` resource route + `/app/reports` top/slow-moving SKUs |
| **Day 132** | Settings & Activity History | `/app/settings` (`AppSettings`) + `/app/activity` searchable audit log |
| **Day 133** | Week 19 QA | End-to-end verification of all 9 app capabilities + console/responsive audit |

---

### Day 127 — Dashboard KPIs

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `app/utils/inventory-metrics.server.ts` (new), `app/routes/app._index.tsx` (edit), `app/types/admin.generated.ts` (auto-updated)
- **CLI Tools:** `npm run graphql-codegen`, `npm run check`, `npx prisma studio`, `shopify app dev`
- **Admin / App URLs:** `https://admin.shopify.com/store/velora-fashion-dev/apps` → **VELORA Smart Inventory** (`/app`, `/app/inventory`, `/app/settings`)

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand how to merge live Shopify GraphQL data with PostgreSQL rules/logs in parallel using `Promise.all`, and why extracting pure metric helpers makes unit testing easy on Day 138.
- **0:40–1:00 (20m) — Official Docs:** Skim [Polaris Web Components Grid / Layout Docs](https://shopify.dev/docs/api/app-home/polaris-web-components/layout) and [Prisma `findMany` Ordering & `take`](https://www.prisma.io/docs/orm/prisma-client/queries/pagination).
- **1:00–2:40 (100m) — Build:** Create `app/utils/inventory-metrics.server.ts`, upgrade `app/routes/app._index.tsx` `loader` with `Promise.all(...)`, and render the 4 KPI cards + Recent Activity feed.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (display `Custom SKU Overrides` count in the aside card and verify `/app/inventory?status=low` & `?status=out` links).
- **3:20–3:45 (25m) — Debug & Test:** Edit a variant's stock to `0` on `/app/inventory`, return to `/app`, and verify `Out of Stock` increments and `Recent Activity` shows the edit immediately.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-127): add live dashboard KPIs and recent activity feed"`).

#### 1. Plain-English Explanation & Key Terms Glossary
When a merchant opens your app, they don't want to click through 5 pages to know if anything is urgent. They want a **3-second health check**—just like a car dashboard showing fuel, speed, and warning lights.

Your `/app` Dashboard merges **two data sources** in one `loader`:
1. **Live Shopify Data (GraphQL `2026-10`):** Fetches variant quantities (`first: 100`) so counts are always real-time.
2. **Your PostgreSQL Data (Prisma):** Fetches the store's `defaultThreshold` (`AppSettings`), any custom per-variant overrides (`LowStockRule`), and the 5 most recent edits (`InventoryLog`).

Instead of running those 4 queries one after another (`await A; await B; await C; await D;`), we run them **in parallel** with `Promise.all([...])` so the dashboard loads in ~300ms instead of 1.2 seconds!

**Key Terms Glossary:**
- **KPI (Key Performance Indicator):** A high-level metric summarizing store health at a glance (`Total Variants`, `Low Stock`, `Out of Stock`, `Healthy`).
- **`Promise.all([...])`:** Runs multiple independent async calls (Shopify GraphQL + 3 Prisma queries) simultaneously and waits for all of them to finish.
- **Pure Helper Function:** A function like `computeInventoryKpis(variants, defaultThreshold, customThresholds)` that takes plain inputs and returns plain outputs with zero database or network calls—making it effortless to unit-test with Vitest.
- **Fallback Threshold (`??`):** Using `customThresholds.get(variantId) ?? defaultThreshold` so any variant without a custom rule automatically uses the store's global default.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Promise.all: Shopify Variants + Prisma Rules + Logs] --> [computeInventoryKpis()] --> [4 KPI Cards + Activity Feed]
```
Think of the Dashboard KPIs like a car's dashboard gauges: instead of popping the hood to inspect every spark plug, `Promise.all` gathers your Shopify stock counts and PostgreSQL rules in one parallel sweep and lights up four simple dials (`Total`, `Healthy`, `Low Stock`, `Out of Stock`).

#### 2. Real Example / Code / Exact Clicks
**Pure Helper (`app/utils/inventory-metrics.server.ts`):**
```ts
export type VariantMetricInput = {
  variantId: string;
  quantity: number;
};

export type InventoryKpis = {
  totalVariants: number;
  lowStock: number;
  outOfStock: number;
  healthy: number;
};

export function computeInventoryKpis(
  variants: VariantMetricInput[],
  defaultThreshold: number,
  customThresholds: Map<string, number>
): InventoryKpis {
  let outOfStock = 0;
  let lowStock = 0;

  for (const v of variants) {
    const threshold = customThresholds.get(v.variantId) ?? defaultThreshold;
    if (v.quantity <= 0) {
      outOfStock++;
    } else if (v.quantity <= threshold) {
      lowStock++;
    }
  }

  return {
    totalVariants: variants.length,
    lowStock,
    outOfStock,
    healthy: variants.length - lowStock - outOfStock,
  };
}
```

**Dashboard Loader & UI (`app/routes/app._index.tsx`):**
```tsx
import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { shopifyGraphql } from "../services/shopify-graphql.server";
import { computeInventoryKpis } from "../utils/inventory-metrics.server";
import type { GetDashboardVariantsQuery } from "../types/admin.generated";

const DASHBOARD_VARIANTS_QUERY = `#graphql
  query GetDashboardVariants {
    productVariants(first: 100) {
      edges {
        node {
          id
          inventoryQuantity
        }
      }
    }
  }
`;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);

  const [shopifyData, settings, rules, recentLogs] = await Promise.all([
    shopifyGraphql<GetDashboardVariantsQuery>(admin, DASHBOARD_VARIANTS_QUERY),
    prisma.appSettings.findUnique({ where: { shop: session.shop } }),
    prisma.lowStockRule.findMany({
      where: { shop: session.shop, enabled: true },
    }),
    prisma.inventoryLog.findMany({
      where: { shop: session.shop },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const defaultThreshold = settings?.defaultThreshold ?? 5;
  const customMap = new Map(rules.map((r) => [r.variantId, r.threshold]));
  const variants = shopifyData.productVariants.edges.map((e) => ({
    variantId: e.node.id,
    quantity: e.node.inventoryQuantity ?? 0,
  }));

  const kpis = computeInventoryKpis(variants, defaultThreshold, customMap);

  return { kpis, defaultThreshold, recentLogs };
};

export default function IndexPage() {
  const { kpis, defaultThreshold, recentLogs } = useLoaderData<typeof loader>();

  return (
    <s-page heading="VELORA Smart Inventory">
      <s-button slot="primary-action" variant="primary" href="/app/inventory">
        Manage Inventory
      </s-button>

      <s-layout>
        <s-layout-section>
          <s-stack direction="block" gap="base">
            <s-stack direction="inline" gap="base">
              <s-card heading="Total Variants">
                <s-heading>{kpis.totalVariants}</s-heading>
              </s-card>
              <s-card heading="Healthy">
                <s-heading>{kpis.healthy}</s-heading>
                <s-badge tone="success">Above threshold</s-badge>
              </s-card>
              <s-card heading="Low Stock">
                <s-heading>{kpis.lowStock}</s-heading>
                <s-button href="/app/inventory?status=low">View Low Stock</s-button>
              </s-card>
              <s-card heading="Out of Stock">
                <s-heading>{kpis.outOfStock}</s-heading>
                <s-button href="/app/inventory?status=out">View Out of Stock</s-button>
              </s-card>
            </s-stack>

            <s-card heading="Recent Inventory Activity">
              {recentLogs.length === 0 ? (
                <s-text tone="subdued">No inventory edits recorded yet.</s-text>
              ) : (
                <s-stack direction="block" gap="small">
                  {recentLogs.map((log) => (
                    <s-stack key={log.id} direction="inline" gap="small">
                      <s-text>{log.productTitle}</s-text>
                      <s-badge tone="info">
                        {log.previousQty} → {log.newQty}
                      </s-badge>
                      <s-text tone="subdued">({log.reason})</s-text>
                    </s-stack>
                  ))}
                </s-stack>
              )}
            </s-card>
          </s-stack>
        </s-layout-section>

        <s-layout-section variant="aside">
          <s-card heading="Active Rules">
            <s-stack direction="block" gap="small">
              <s-text>Default Threshold: ≤ {defaultThreshold} units</s-text>
              <s-button href="/app/settings">Edit Threshold</s-button>
            </s-stack>
          </s-card>
        </s-layout-section>
      </s-layout>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`computeInventoryKpis(variants, defaultThreshold, customThresholds)`:** Loops through every variant, looks up whether it has a custom threshold in `customThresholds` (or falls back to `defaultThreshold` via `??`), counts `outOfStock` (`<= 0`) and `lowStock` (`<= threshold`), and subtracts those from the total to get `healthy`.
2. **`const { admin, session } = await authenticate.admin(request);`:** Verifies the merchant's Shopify session cookie/JWT and gives you `admin` (to call Shopify GraphQL `2026-10`) and `session.shop` (your tenant ID in PostgreSQL).
3. **`Promise.all([...])`:** Fires the Shopify `GetDashboardVariants` query and three Prisma queries (`appSettings.findUnique`, `lowStockRule.findMany`, `inventoryLog.findMany`) at the exact same time so the page doesn't wait for them one by one.
4. **`orderBy: { createdAt: "desc" }, take: 5`:** Tells PostgreSQL to sort `InventoryLog` newest-first and return only the top 5 rows for the feed.
5. **`new Map(rules.map((r) => [r.variantId, r.threshold]))`:** Converts the array of Prisma rule objects into an instant lookup dictionary (`O(1)`) keyed by `variantId`.
6. **`<s-page>`, `<s-layout>`, `<s-card>`, `<s-stack>`, `<s-badge>`:** Polaris Web Components that automatically style your dashboard to match Shopify Admin's native UI, with `variant="aside"` placing the `Active Rules` card in the right sidebar.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `app/utils/inventory-metrics.server.ts` with `computeInventoryKpis`.
2. Update `app/routes/app._index.tsx` with the `loader` and UI above.
3. Run `npm run graphql-codegen` so `GetDashboardVariantsQuery` is generated in `app/types/admin.generated`.
4. Open **VELORA Smart Inventory** inside `velora-fashion-dev`.

**Expected Output / How to Verify It Worked:**
- `/app` displays 4 KPI cards (`Total Variants`, `Healthy`, `Low Stock`, `Out of Stock`) matching your real VELORA catalog counts.
- `Recent Inventory Activity` lists the edits you made during Week 18 with `previousQty → newQty` badges.

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] GET /app 200 (145ms)
```
In Shopify Admin (`/app`), the 4 KPI cards render real counts (e.g., `Total Variants: 24`, `Healthy: 19`, `Low Stock: 3`, `Out of Stock: 2`) and `Recent Inventory Activity` lists the latest stock changes with `previousQty → newQty` badges.

#### 4. 40-Minute Solo Practice Challenge
1. Add a **Custom Rules Count** line inside the `Active Rules` aside card (`Custom SKU Overrides: {customRulesCount}`).
2. Verify clicking **View Low Stock** navigates to `/app/inventory?status=low` and **View Out of Stock** navigates to `/app/inventory?status=out` (ready for Day 128!).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Return `customRulesCount` from `app/routes/app._index.tsx` `loader`:**
   ```ts
   return {
     kpis,
     defaultThreshold,
     customRulesCount: rules.length,
     recentLogs,
   };
   ```

2. **Render it inside the `Active Rules` `<s-card>`:**
   ```tsx
   const { kpis, defaultThreshold, customRulesCount, recentLogs } = useLoaderData<typeof loader>();
   // ...
   <s-layout-section variant="aside">
     <s-card heading="Active Rules">
       <s-stack direction="block" gap="small">
         <s-text>Default Threshold: ≤ {defaultThreshold} units</s-text>
         <s-text>Custom SKU Overrides: {customRulesCount}</s-text>
         <s-button href="/app/settings">Edit Threshold</s-button>
       </s-stack>
     </s-card>
   </s-layout-section>
   ```

3. **Verify:**
   Click **View Low Stock** and check the browser URL/network request targets `/app/inventory?status=low`; click **View Out of Stock** and confirm it targets `/app/inventory?status=out`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Running 4 `await` calls sequentially instead of `Promise.all([...])`, quadrupling page load time.  
  **Fix:** Always batch independent Shopify + Prisma reads with `Promise.all`.
- **Mistake 2:** Forgetting `npm run graphql-codegen` after adding a new `#graphql` query, causing `Cannot find module` or missing `GetDashboardVariantsQuery` type errors.  
  **Fix:** Run `npm run graphql-codegen` whenever you add or edit a `#graphql` query.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Typegen & TypeScript Check:** Run `npm run graphql-codegen && npx tsc --noEmit` in your terminal. If `GetDashboardVariantsQuery` is missing, verify the `#graphql` comment is the first line of the template literal.
2. **Database Check (Prisma Studio):** Run `npx prisma studio`, open `InventoryLog` and `AppSettings`, and confirm your `velora-fashion-dev.myshopify.com` rows exist.
3. **Live KPI Sync Check:** Open `/app/inventory`, edit one healthy variant's quantity to `0` and save. Return to `/app` and confirm `Out of Stock` increased by `1`, `Healthy` decreased by `1`, and the top item in `Recent Inventory Activity` shows `X → 0`.
4. **DevTools Network Check:** Open Chrome DevTools (`F12`) → **Network** tab, reload `/app`, and verify the document/data request completes with HTTP `200` and zero red errors in **Console**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Store owners want an instant 3-second health check on their app home screen—merging live Shopify inventory counts with custom PostgreSQL alert rules in parallel via `Promise.all` makes the dashboard feel snappy and immediately actionable.
- **3-Question Quick Quiz:**
  1. Why do we run the Shopify GraphQL query and the three Prisma queries inside `Promise.all([...])` instead of awaiting them sequentially?
  2. Why is `computeInventoryKpis` extracted into `app/utils/inventory-metrics.server.ts` as a pure helper function?
  3. How does `customThresholds.get(v.variantId) ?? defaultThreshold` decide which threshold applies to a variant?

<details>
<summary>Check Quiz Answers</summary>

1. Running independent network and database queries in parallel cuts total loader latency to roughly the slowest single query instead of the sum of all four.
2. Pure functions have zero database or network side effects, making them trivial to unit-test with Vitest.
3. It checks if a variant has a custom override in `LowStockRule`; if not (`undefined`), it falls back to the store's global `defaultThreshold`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `/app` displays live Shopify KPIs + Prisma data | `GetDashboardVariantsQuery` merges live variant stock with `AppSettings`, `LowStockRule`, and recent logs. | Open `/app` in Shopify Admin and verify KPI cards match actual catalog counts. |
| Auth / Validation: Strictly typed `GetDashboardVariantsQuery` | `npm run graphql-codegen` and `npx tsc --noEmit` pass with 0 errors. | Run `npm run graphql-codegen` and `npx tsc --noEmit` after any dashboard query edits. |
| Edge / Error: Store with 0 variants or 0 `InventoryLog` rows | `inventory-metrics.server.ts` returns `0` KPIs and empty-state arrays without dividing by zero. | Test `inventory-metrics.server.ts` with an empty variant list and verify safe `0` totals. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 127: Build Dashboard KPIs with inventory-metrics.server.ts"
```

#### 6. End-of-Day Checklist
- [ ] `app/utils/inventory-metrics.server.ts` created.
- [ ] `npm run graphql-codegen` generated `GetDashboardVariantsQuery`.
- [ ] `/app` Dashboard displays live Shopify KPIs merged with Prisma settings, rules, and recent logs.

---

### Day 128 — Product Search & Status Filters

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Edit:** `app/graphql/inventory.ts`, `app/routes/app.inventory.tsx`, `app/types/admin.generated.ts` (auto-updated)
- **CLI Tools:** `npm run graphql-codegen`, `npm run check`, `shopify app dev`
- **Admin / App URLs:** `/app/inventory`, `/app/inventory?q=Trench&status=all`, `/app/inventory?status=low`, `/app/inventory?status=out`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand Shopify GraphQL `query:` search syntax, why URL search params (`?q=...&status=...`) make filters shareable/bookmarkable, and why pagination cursors must reset when filters change.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify API Search Syntax](https://shopify.dev/docs/api/usage/search-syntax) for `productVariants`.
- **1:00–2:40 (100m) — Build:** Update `GetInventoryVariants` to accept `$query: String`, add the search `<Form method="get">` bar and `All` / `Low Stock` / `Out of Stock` filter tabs in `app/routes/app.inventory.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (add a **Clear Filters** button that appears only when `q` or `status !== "all"` is active + empty state banner).
- **3:20–3:45 (25m) — Debug & Test:** Test searching `"Trench"`, filtering `Low Stock` (respecting custom `LowStockRule` thresholds!), filtering `Out of Stock`, and paginating after filtering.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-128): add search and status filter tabs to inventory"`).

#### 1. Plain-English Explanation & Key Terms Glossary
If a store has 500 products, scrolling through 20 pages to find *"VELORA Trench Coat"* is frustrating. Merchants expect two things immediately:
1. **Search by Title or SKU:** Typing `"Trench"` or `"VLR-TRN"` filters the table in real time via Shopify GraphQL's `query` argument.
2. **Status Filter Tabs:** One-click tabs for `All`, `Low Stock`, and `Out of Stock`.

Storing filters in **URL Search Params** (`?q=trench&status=low`) is a React Router superpower: if the merchant refreshes the page, hits the Back button, or clicks from the Dashboard's **View Low Stock** button, the exact filter stays active!

**Key Terms Glossary:**
- **URL Search Params (`url.searchParams`):** Key-value pairs after `?` in the URL (`?q=trench&status=low`) read by `loader` via `new URL(request.url)`.
- **Input Sanitization (`replace(/["\\]/g, "")`):** Stripping quotes/backslashes from user search input before embedding it into a Shopify GraphQL `query` string.
- **Pagination Reset:** Dropping `?after=` and `?before=` whenever `q` or `status` changes so you don't end up on "Page 4" of a 1-result search.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Search Box (?q=trench&status=low)] --> [Sanitize Input] --> [Shopify query + Filter] --> [Reset Cursor to Page 1]
```
URL search params work like sharing a recipe link with exact filters already clicked: because `?q=trench&status=low` lives in the URL, refreshing the page or clicking **View Low Stock** from the Dashboard opens the exact filtered list every time.

#### 2. Real Example / Code / Exact Clicks
**Updated GraphQL Query (`app/graphql/inventory.ts`):**
```graphql
#graphql
query GetInventoryVariants(
  $first: Int
  $after: String
  $last: Int
  $before: String
  $query: String
) {
  locations(first: 5) {
    edges {
      node {
        id
        name
        isActive
      }
    }
  }
  productVariants(first: $first, after: $after, last: $last, before: $before, query: $query) {
    edges {
      node {
        id
        title
        sku
        price
        inventoryQuantity
        product {
          id
          title
        }
        inventoryItem {
          id
        }
      }
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
  }
}
```

**Building the Shopify Search Query & Status Filter in `app/routes/app.inventory.tsx` `loader`:**
```ts
const url = new URL(request.url);
const q = (url.searchParams.get("q") ?? "").trim();
const status = url.searchParams.get("status") ?? "all"; // "all" | "low" | "out"
const after = url.searchParams.get("after");
const before = url.searchParams.get("before");

const queryParts: string[] = [];
if (q) {
  const safeQ = q.replace(/["\\]/g, "");
  queryParts.push(`(title:*${safeQ}* OR sku:*${safeQ}*)`);
}
if (status === "out") {
  queryParts.push("inventory_quantity:<=0");
}
const shopifyQuery = queryParts.length > 0 ? queryParts.join(" AND ") : undefined;

// When status === "low", fetch up to 50 matching items so per-SKU Prisma thresholds apply accurately
const pageSize = status === "low" ? 50 : 10;
const variables = before
  ? { last: pageSize, before, query: shopifyQuery }
  : { first: pageSize, after: after || null, query: shopifyQuery };
```

**Filter & Search UI Snippet:**
```tsx
<s-stack direction="inline" gap="small">
  <Form method="get">
    <input type="hidden" name="status" value={status} />
    <s-stack direction="inline" gap="small">
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search by title or SKU..."
        style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc", minWidth: "240px" }}
      />
      <s-button type="submit">Search</s-button>
    </s-stack>
  </Form>

  <s-button
    variant={status === "all" ? "primary" : "secondary"}
    href={`/app/inventory?q=${encodeURIComponent(q)}&status=all`}
  >
    All
  </s-button>
  <s-button
    variant={status === "low" ? "primary" : "secondary"}
    href={`/app/inventory?q=${encodeURIComponent(q)}&status=low`}
  >
    Low Stock
  </s-button>
  <s-button
    variant={status === "out" ? "primary" : "secondary"}
    href={`/app/inventory?q=${encodeURIComponent(q)}&status=out`}
  >
    Out of Stock
  </s-button>
</s-stack>
```

**Line-by-Line Plain-English Walkthrough:**
1. **`$query: String` in `GetInventoryVariants`:** Adds a new optional GraphQL variable so Shopify filters `productVariants` on their servers before sending results back to your app.
2. **`const safeQ = q.replace(/["\\]/g, "");`:** Removes double quotes and backslashes from whatever the user typed so a search like `12" Coat` doesn't break Shopify's query parser.
3. **`(title:*${safeQ}* OR sku:*${safeQ}*)`:** Uses Shopify's wildcard syntax (`*term*`) to match partial product titles or SKUs anywhere in the text.
4. **`if (status === "out") queryParts.push("inventory_quantity:<=0");`:** Lets Shopify filter out-of-stock items directly in GraphQL, while `status === "low"` fetches 50 items so your loader can check each variant's custom Prisma `LowStockRule` threshold.
5. **`<Form method="get">` with `<input type="hidden" name="status" value={status} />`:** Submitting a GET form in React Router reloads the `loader` with `?q=...&status=...` in the URL—and automatically drops old `after`/`before` page cursors so search always starts on Page 1.
6. **`encodeURIComponent(q)`:** Safely encodes spaces or special characters in `q` when building the `All`, `Low Stock`, and `Out of Stock` tab URLs.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Update `GetInventoryVariants` in `app/graphql/inventory.ts` to accept `$query: String`, then run `npm run graphql-codegen`.
2. Update `app/routes/app.inventory.tsx` `loader` with the search + status logic above and return `q` and `status`.
3. For `status === "low"`, filter the returned variants in your `loader` where `qty > 0 && qty <= effectiveThreshold` (using `LowStockRule` + `AppSettings.defaultThreshold`).
4. Add the `<Form method="get">` search bar and 3 status tabs (`All`, `Low Stock`, `Out of Stock`) above the table.
5. Preserve `q` and `status` in your **Previous** / **Next** pagination links using `URLSearchParams`:
   ```tsx
   const prevParams = new URLSearchParams({ q, status, before: pageInfo.startCursor ?? "" });
   const nextParams = new URLSearchParams({ q, status, after: pageInfo.endCursor ?? "" });
   ```

**Expected Output / How to Verify It Worked:**
- Typing `"Trench"` and clicking **Search** shows only Trench Coat variants (`?q=Trench&status=all`).
- Clicking **Out of Stock** shows only `0`-quantity variants (`?q=Trench&status=out`).
- Clicking **View Low Stock** from `/app` opens `/app/inventory?status=low` pre-filtered.

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] GET /app/inventory?q=Trench&status=all 200 (98ms)
[react-router] GET /app/inventory?q=Trench&status=out 200 (86ms)
```
In Shopify Admin, the table updates immediately to show only matching Trench Coat variants, and the URL query string reflects `?q=Trench&status=out`.

#### 4. 40-Minute Solo Practice Challenge
Add a **Clear Filters** `<s-button href="/app/inventory">` that renders *only* when `q.length > 0 || status !== "all"`, resetting the URL cleanly back to `/app/inventory`. Also display a helpful empty state `<s-banner tone="info">No variants match your current search/filter.</s-banner>` when 0 rows match.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Add the Clear Filters Button next to your Status Tabs in `app/routes/app.inventory.tsx`:**
   ```tsx
   {(q.length > 0 || status !== "all") && (
     <s-button href="/app/inventory">Clear Filters</s-button>
   )}
   ```

**2. Add the Empty-State Banner around your Table in `app/routes/app.inventory.tsx`:**
   ```tsx
   {rows.length === 0 ? (
     <s-banner tone="info">
       No variants match your current search/filter.
     </s-banner>
   ) : (
     <div style={{ overflowX: "auto", width: "100%" }}>
       <table style={{ width: "100%", borderCollapse: "collapse" }}>
         <thead>
           <tr style={{ borderBottom: "1px solid #e5e7eb", textAlign: "left" }}>
             <th style={{ padding: "8px" }}>Product / Variant</th>
             <th style={{ padding: "8px" }}>SKU</th>
             <th style={{ padding: "8px" }}>Price</th>
             <th style={{ padding: "8px" }}>Stock</th>
           </tr>
         </thead>
         <tbody>
           {rows.map((row) => (
             <tr key={row.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
               <td style={{ padding: "8px" }}>{row.displayName}</td>
               <td style={{ padding: "8px" }}>{row.sku || "—"}</td>
               <td style={{ padding: "8px" }}>${row.price}</td>
               <td style={{ padding: "8px" }}>{row.quantity}</td>
             </tr>
           ))}
         </tbody>
       </table>
     </div>
   )}
   ```

3. **Verify:**
   Search `"ZZZZZZ"` → sees the info banner and **Clear Filters** button. Click **Clear Filters** → returns cleanly to `/app/inventory` with all products visible.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Keeping the old `?after=cursor` param inside `<Form method="get">` when searching—causing empty results!  
  **Fix:** `<Form method="get">` without a hidden `after` input automatically drops `after`/`before` and resets to Page 1.
- **Mistake 2:** Pagination links (`Next`/`Previous`) dropping `q` and `status`.  
  **Fix:** Build pagination URLs with `URLSearchParams({ q, status, after: endCursor })`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Codegen & Type Check:** Run `npm run graphql-codegen && npm run check` to confirm `GetInventoryVariantsQueryVariables` includes `query?: string | null`.
2. **Search + Tab Combination Test:** Type `"Trench"` and click **Search**, then click **Low Stock** and **Out of Stock**. In DevTools → **Network**, verify the request URL includes both `q=Trench` and `status=low` / `status=out`.
3. **Pagination Reset Test:** Click **Next** to move to Page 2 (`?after=...`), then search `"Coat"`. Confirm the URL drops `after=` so you don't see an empty Page 2.
4. **Empty State Test:** Search `"NONEXISTENT-999"` and confirm the `<s-banner tone="info">` renders with no React crash, and **Clear Filters** restores all variants.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Storing search and status filters in URL search params (`?q=...&status=...`) lets merchants bookmark filtered views, use the browser Back button naturally, and jump straight from Dashboard KPI cards into pre-filtered inventory lists.
- **3-Question Quick Quiz:**
  1. Why do we strip `"` and `\` from user search input before building the Shopify GraphQL `query` string?
  2. Why does submitting `<Form method="get">` without a hidden `after` input automatically fix stale pagination?
  3. Why is `status === "low"` filtered in the `loader` using Prisma rules instead of only relying on a static Shopify GraphQL filter?

<details>
<summary>Check Quiz Answers</summary>

1. To prevent quotes or backslashes in a search term (e.g., `12" Coat`) from breaking Shopify's GraphQL search query syntax.
2. Submitting a GET form replaces the URL query string with only the form's inputs (`q` and `status`), dropping old `after`/`before` cursors so search starts on Page 1.
3. Because each variant can have a custom per-SKU `LowStockRule` threshold stored in PostgreSQL rather than a single fixed number in Shopify.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Search by title/SKU and filter tabs | `All`, `Low Stock`, and `Out of Stock` tabs + `?q=` search update URL params and filter accurately. | Search a known SKU, switch filter tabs, and verify URL params and table rows match. |
| Auth / Validation: URL search param sanitization | Special characters in `?q=` do not break the GraphQL `query` parameter. | Search a string with quotes/colons (e.g., `"test":1`) and verify no GraphQL syntax error. |
| Edge / Error: Zero matching products for search/filter | Empty-state banner and **Clear Filters** button render cleanly and reset URL params. | Search `NONEXISTENT-SKU-999`, verify empty state, and click **Clear Filters**. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 128: Add product search and status filters on /app/inventory"
```

#### 6. End-of-Day Checklist
- [ ] Search by title or SKU works via GraphQL `2026-10` `query` parameter.
- [ ] `All`, `Low Stock`, and `Out of Stock` filter tabs update URL params and filter results accurately.
- [ ] **Clear Filters** button and empty-state banner implemented.

---

### Day 129 — Prisma Low-Stock Alert Rules

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Edit:** `app/routes/app.inventory.tsx`, `prisma/schema.prisma` (reference `LowStockRule`)
- **CLI Tools:** `npx prisma studio`, `npm run check`, `shopify app dev`
- **Admin / App URLs:** `/app/inventory`, `/app` (Dashboard KPIs)

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why per-SKU `LowStockRule` overrides beat a single global threshold, and how Prisma compound unique keys (`shop_variantId`) power clean `upsert` operations.
- **0:40–1:00 (20m) — Official Docs:** Skim [Prisma `upsert` & Compound Unique Keys](https://www.prisma.io/docs/orm/reference/prisma-client-reference#upsert).
- **1:00–2:40 (100m) — Build:** Load `LowStockRule` + `AppSettings` in `/app/inventory` `loader`, compute `effectiveThreshold` + `statusBadge` per row, wire `intent="set_rule"` in `action`, and add per-row threshold editor + `<s-badge>` UI.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (`intent="delete_rule"` **Reset to Default** button for variants with custom overrides).
- **3:20–3:45 (25m) — Debug & Test:** Set a custom threshold of `15` on a variant with `10` in stock, watch its badge flip from `Healthy` to `Low Stock (≤15)`, then reset it back to default.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-129): add per-variant LowStockRule thresholds and badges"`).

#### 1. Plain-English Explanation & Key Terms Glossary
A single global rule like *"Alert me when stock <= 5"* doesn't fit every product in a fashion store. A \$400 limited-edition wool coat might only need an alert at `<= 2`, while a best-selling white tee needs an alert at `<= 20` so you never run out before a weekend sale.

Today you connect your **`LowStockRule`** table in PostgreSQL so merchants can set **custom per-variant thresholds** right from `/app/inventory`, and see a color-coded status badge (`Healthy`, `Low Stock`, `Out of Stock`) on every row!

**Key Terms Glossary:**
- **`intent` Pattern:** Using a hidden `<input type="hidden" name="intent" value="set_rule" />` so a single route `action` can cleanly handle multiple forms (`inline_edit`, `set_rule`, `delete_rule`, `bulk_update`).
- **`shop_variantId`:** The Prisma-generated compound unique identifier from `@@unique([shop, variantId])` in `schema.prisma`.
- **`effectiveThreshold`:** `customRule?.threshold ?? defaultThreshold`—the exact number used to judge whether a variant is `Healthy` or `Low Stock`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Form (intent="set_rule")] --> [prisma.lowStockRule.upsert()] --> [effectiveThreshold = 15] --> [Badge: Low Stock (≤15)]
```
Using `intent` in a single `action` is like having one reception desk with labeled inbox trays (`inline_edit`, `set_rule`, `delete_rule`): every form goes to the same `/app/inventory` route, and the server checks the hidden `intent` slip to know which job to run.

#### 2. Real Example / Code / Exact Clicks
**Upserting & Deleting `LowStockRule` in `app/routes/app.inventory.tsx` `action`:**
```ts
const intent = String(formData.get("intent") ?? "inline_edit");

if (intent === "set_rule") {
  const variantId = String(formData.get("variantId") ?? "");
  const sku = String(formData.get("sku") ?? "");
  const threshold = Number(formData.get("threshold"));

  if (!variantId || Number.isNaN(threshold) || threshold < 0) {
    return { ok: false, error: "Threshold must be 0 or greater." };
  }

  await prisma.lowStockRule.upsert({
    where: { shop_variantId: { shop: session.shop, variantId } },
    update: { threshold, sku, enabled: true },
    create: { shop: session.shop, variantId, sku, threshold, enabled: true },
  });

  return { ok: true, message: `Custom alert threshold set to ≤${threshold}` };
}

if (intent === "delete_rule") {
  const variantId = String(formData.get("variantId") ?? "");
  await prisma.lowStockRule.deleteMany({
    where: { shop: session.shop, variantId },
  });
  return { ok: true, message: "Reset to store default threshold." };
}
```

**Status Badge Rendering in JSX:**
```tsx
{row.quantity <= 0 ? (
  <s-badge tone="critical">Out of Stock</s-badge>
) : row.quantity <= row.effectiveThreshold ? (
  <s-badge tone="warning">
    Low Stock (≤{row.effectiveThreshold})
  </s-badge>
) : (
  <s-badge tone="success">
    Healthy (≤{row.effectiveThreshold})
  </s-badge>
)}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`const intent = String(formData.get("intent") ?? "inline_edit");`:** Reads a hidden `intent` field from the submitted form so one `action` function knows whether you're editing stock, saving a rule, or deleting a rule.
2. **`Number.isNaN(threshold) || threshold < 0`:** Guards against empty or negative numbers before touching PostgreSQL.
3. **`prisma.lowStockRule.upsert({ where: { shop_variantId: { shop: session.shop, variantId } }, ... })`:** Checks if a rule already exists for this store + variant; if yes, it runs `update`; if not, it runs `create`—all in one atomic call.
4. **`prisma.lowStockRule.deleteMany({ where: { shop: session.shop, variantId } })`:** Safely deletes the custom rule if it exists (and won't crash if the user double-clicks Reset, unlike `delete()`).
5. **Ternary `<s-badge>` chain:** Shows red (`critical`) for `<= 0`, yellow (`warning`) when `quantity <= effectiveThreshold`, and green (`success`) when healthy.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `app/routes/app.inventory.tsx` `loader`, fetch `prisma.lowStockRule.findMany({ where: { shop: session.shop } })` and `prisma.appSettings.findUnique({ where: { shop: session.shop } })` inside `Promise.all`.
2. Map each variant to include `effectiveThreshold`, `hasCustomRule` (`boolean`), and `status` (`"out" | "low" | "ok"`).
3. Add `intent === "set_rule"` to `action`.
4. In `<VariantRow>`, render the `<s-badge>` and a compact threshold form (`<input type="hidden" name="intent" value="set_rule" />`, `<input type="number" name="threshold" defaultValue={row.effectiveThreshold} />`, and `<s-button type="submit">Set Rule</s-button>`).

**Expected Output / How to Verify It Worked:**
- Setting a custom threshold of `15` on a variant with `10` units shows toast `"Custom alert threshold set to ≤15"` and flips its badge from green `Healthy` to yellow `Low Stock (≤15)`.
- Navigating to `/app` Dashboard also reflects the updated `Low Stock` count!

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] POST /app/inventory 200 (31ms)  # intent=set_rule, threshold=15
```
In Shopify Admin, a toast displays `"Custom alert threshold set to ≤15"`, the variant's badge flips from green `Healthy` to yellow `Low Stock (≤15)`, and `/app` increments `Low Stock` by `1`.

#### 4. 40-Minute Solo Practice Challenge
Add the **Reset to Default** (`intent="delete_rule"`) button next to any row where `row.hasCustomRule` is `true`:
1. Submitting it deletes the `LowStockRule` row from PostgreSQL (using `deleteMany` so it never throws if already deleted).
2. Verify the variant immediately falls back to `AppSettings.defaultThreshold` and the **Reset** button disappears.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Ensure `intent === "delete_rule"` is in `app/routes/app.inventory.tsx` `action`** (from Section 2).

2. **Render the Reset Form inside `<VariantRow>` when `row.hasCustomRule` is `true`:**
   ```tsx
   {row.hasCustomRule && (
     <ruleFetcher.Form method="post">
       <input type="hidden" name="intent" value="delete_rule" />
       <input type="hidden" name="variantId" value={row.id} />
       <s-button type="submit" tone="critical">
         Reset
       </s-button>
     </ruleFetcher.Form>
   )}
   ```

3. **Verify:**
   Click **Reset** on the variant you set to `15` earlier. The toast `"Reset to store default threshold."` appears, the badge reverts to `Healthy (≤5)` (using your store default), and the **Reset** button disappears.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Using `where: { shop, variantId }` instead of `where: { shop_variantId: { shop, variantId } }` in `prisma.lowStockRule.upsert`.  
  **Fix:** Prisma names compound unique keys by joining field names with `_`.
- **Mistake 2:** Not passing `intent="inline_edit"` on the quantity form, causing `action` to fall into the wrong branch.  
  **Fix:** Give every `<Form>` / `<fetcher.Form>` an explicit `<input type="hidden" name="intent" value="..." />`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Prisma Studio Check:** Run `npx prisma studio`, open `LowStockRule`, and confirm it starts empty (or shows only your test rules).
2. **Threshold Override Test:** On `/app/inventory`, pick a variant with `10` units in stock, enter `15` in its threshold input, and click **Set Rule**. Refresh `LowStockRule` in Prisma Studio and verify a new row with `threshold: 15` appears.
3. **Cross-Page Sync Check:** Open `/app` Dashboard and verify `Custom SKU Overrides: 1` and `Low Stock` count both incremented.
4. **Reset & Validation Check:** Try submitting `-3` as a threshold—verify the error message `"Threshold must be 0 or greater."` appears without crashing. Then click **Reset** and confirm the row disappears from `LowStockRule` in Prisma Studio.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** High-velocity staples and slow-moving luxury items need very different reorder thresholds; per-SKU `LowStockRule` overrides give merchants fine-grained control without cluttering Shopify's native product admin.
- **3-Question Quick Quiz:**
  1. Why do we use a hidden `intent` field (`set_rule`, `delete_rule`, `inline_edit`) in `/app/inventory` forms?
  2. Why is `prisma.lowStockRule.deleteMany(...)` safer than `delete(...)` for the **Reset** button?
  3. How does Prisma name the compound unique key generated from `@@unique([shop, variantId])`?

<details>
<summary>Check Quiz Answers</summary>

1. It lets a single React Router `action` function route multiple different form submissions cleanly to the right handler.
2. `deleteMany` succeeds with `count: 0` if the row was already deleted (e.g., on a double-click), whereas `delete` throws a `RecordNotFound` error.
3. `shop_variantId` (joining the field names with an underscore).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Custom per-variant threshold & **Reset to Default** | Saving a custom threshold upserts `LowStockRule`; **Reset to Default** deletes the override. | Set a custom threshold on `/app/inventory`, verify badge updates, then click **Reset to Default**. |
| Auth / Validation: Negative or non-numeric threshold input | Action rejects invalid threshold numbers with a `400` validation error. | Submit `-1` as a threshold and confirm it is rejected and not saved to `LowStockRule`. |
| Edge / Error: Variant deleted in Shopify while rule exists in Prisma | Orphaned `LowStockRule` rows do not crash `/app/inventory` or `/app` KPI calculations. | Verify metric/rule lookups default safely when a `variantId` is absent from Shopify results. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 129: Implement Prisma LowStockRule per-variant thresholds"
```

#### 6. End-of-Day Checklist
- [ ] Merchants can set custom per-variant alert thresholds saved in `LowStockRule`.
- [ ] **Reset to Default** removes custom overrides cleanly.
- [ ] Inventory table highlights variants with `Healthy`, `Low Stock`, and `Out of Stock` badges.

---

### Day 130 — Bulk Inventory Updates & Audit Log

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Edit:** `app/routes/app.inventory.tsx`
- **CLI Tools:** `npx prisma studio`, `npm run check`, `shopify app dev`
- **Admin / App URLs:** `/app/inventory`, `https://admin.shopify.com/store/velora-fashion-dev/products` (verify synced stock)

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand how `inventorySetQuantities` accepts an array of up to 250 quantities in a single API call, and how `prisma.inventoryLog.createMany` writes batch audit logs efficiently.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify `InventorySetQuantitiesInput` Docs (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/InventorySetQuantitiesInput) and [Prisma `createMany`](https://www.prisma.io/docs/orm/prisma-client/queries/crud#create-multiple-records).
- **1:00–2:40 (100m) — Build:** Add row checkboxes + "Select All on Page" state (`selectedIds`), build the sticky Bulk Update Bar (`set` vs. `add` mode), and implement `intent="bulk_update"` in `action`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (confirmation guard when setting multiple variants to `0`, and clearing `selectedIds` on success).
- **3:20–3:45 (25m) — Debug & Test:** Select 3 VELORA variants, apply `+5`, and verify all 3 update in Shopify Admin AND all 3 appear in `InventoryLog`.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-130): add bulk inventory updates and batch audit logging"`).

#### 1. Plain-English Explanation & Key Terms Glossary
When a new shipment arrives at the VELORA warehouse, updating 15 variants one by one is slow and wastes API rate-limit points. `inventorySetQuantities` is already built for **batches**—its `quantities` input is an array!

Today you'll let merchants:
1. Check boxes next to multiple variants (or click **Select All**).
2. Use a **Bulk Action Bar** to choose `Set exact quantity` (e.g. `25`) or `Add / subtract (+/-)` (e.g. `+10`).
3. Update all selected variants in **one single GraphQL mutation** and write **one `InventoryLog` row per changed variant** using `prisma.inventoryLog.createMany(...)`.

**Key Terms Glossary:**
- **Batch Mutation:** Updating multiple items in 1 GraphQL request instead of looping 15 separate requests—faster and saves Leaky Bucket cost.
- **`prisma.inventoryLog.createMany(...)`:** Inserts multiple audit log rows in a single SQL `INSERT` statement.
- **Controlled Selection State (`Set<string>`):** A React `useState` holding selected `variantId`s so checkboxes stay in sync with the Bulk Action Bar.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Checkbox Set<variantId>] --> [1 GraphQL inventorySetQuantities] --> [prisma.inventoryLog.createMany()] --> [Toast]
```
Bulk updating is like sending one group text instead of 15 separate phone calls: you select 3 variants in a `Set`, send a single `inventorySetQuantities` array to Shopify, and write all 3 audit rows to PostgreSQL in one fast trip.

#### 2. Real Example / Code / Exact Clicks
**Bulk Update Handler in `app/routes/app.inventory.tsx` `action`:**
```ts
if (intent === "bulk_update") {
  const mode = String(formData.get("mode") ?? "set"); // "set" | "add"
  const amount = Number(formData.get("amount"));
  const locationId = String(formData.get("locationId") ?? "");
  const itemsJson = String(formData.get("selectedItems") ?? "[]");
  const selectedItems = JSON.parse(itemsJson) as Array<{
    variantId: string;
    inventoryItemId: string;
    sku: string;
    productTitle: string;
    previousQty: number;
  }>;

  if (selectedItems.length === 0 || Number.isNaN(amount) || !Number.isInteger(amount)) {
    return { ok: false, error: "Select at least one variant and enter a whole number." };
  }

  const prepared = selectedItems.map((item) => {
    const newQty =
      mode === "add" ? Math.max(0, item.previousQty + amount) : Math.max(0, amount);
    return { ...item, newQty };
  });

  const data = await shopifyGraphql<SetInventoryQuantitiesMutation>(
    admin,
    SET_INVENTORY_MUTATION,
    {
      input: {
        name: "available",
        reason: mode === "add" ? "received" : "correction",
        ignoreCompareQuantity: true,
        quantities: prepared.map((item) => ({
          inventoryItemId: item.inventoryItemId,
          locationId,
          quantity: item.newQty,
        })),
      },
    }
  );

  if (data.inventorySetQuantities?.userErrors.length) {
    return {
      ok: false,
      error: data.inventorySetQuantities.userErrors.map((e) => e.message).join(", "),
    };
  }

  await prisma.inventoryLog.createMany({
    data: prepared.map((item) => ({
      shop: session.shop,
      variantId: item.variantId,
      sku: item.sku,
      productTitle: item.productTitle,
      previousQty: item.previousQty,
      newQty: item.newQty,
      reason: `bulk_${mode}`,
    })),
  });

  return { ok: true, message: `Bulk updated ${prepared.length} variants!` };
}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`JSON.parse(itemsJson)`:** Unpacks the array of checked variants (their IDs, SKUs, titles, and current quantities) sent from the browser form.
2. **`Math.max(0, ...)`:** Clamps the new quantity at `0` so subtracting `-50` from `10` sets `0` instead of a negative number.
3. **`shopifyGraphql<SetInventoryQuantitiesMutation>(..., { input: { quantities: prepared.map(...) } })`:** Sends all selected variants to Shopify in **one** GraphQL `2026-10` mutation (`ignoreCompareQuantity: true` overwrites without optimistic-locking errors).
4. **`if (data.inventorySetQuantities?.userErrors.length)`:** Checks Shopify's business-logic errors array before writing to your database, so failed updates aren't falsely logged.
5. **`prisma.inventoryLog.createMany({ data: ... })`:** Inserts one audit-log row per updated variant in a single PostgreSQL query, tagging each with `bulk_add` or `bulk_set`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `app/routes/app.inventory.tsx`, add `const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());`.
2. Add a **"Select All"** checkbox in the table header and a checkbox in each row.
3. When `selectedIds.size > 0`, render a **Bulk Update Bar** `<s-card>` with:
   - Hidden `<input type="hidden" name="intent" value="bulk_update" />`
   - Hidden `<input type="hidden" name="locationId" value={primaryLocation.id} />`
   - Mode `<select name="mode">` (`set` = Set Exact Quantity, `add` = Add / Subtract)
   - Number `<input type="number" name="amount" required />`
   - Hidden `<input type="hidden" name="selectedItems" value={JSON.stringify(selectedRowsPayload)} />`
   - `<s-button type="submit" variant="primary">Apply to {selectedIds.size} items</s-button>`
4. Wire `intent === "bulk_update"` in `action` using a `bulkFetcher = useFetcher<typeof action>()`.

**Expected Output / How to Verify It Worked:**
- Selecting 3 variants, choosing `Add / subtract`, entering `5`, and clicking **Apply to 3 items** shows toast `"Bulk updated 3 variants!"`.
- All 3 rows immediately show `+5` stock, and `InventoryLog` has 3 new rows with `reason: "bulk_add"`.

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] POST /app/inventory 200 (164ms)  # intent=bulk_update, count=3, mode=add, delta=+5
```
In Shopify Admin, a toast reads `"Bulk updated 3 variants!"`, all 3 selected rows show their stock increased by `5`, and `InventoryLog` records 3 new rows with `reason: "bulk_add"`.

#### 4. 40-Minute Solo Practice Challenge
1. Automatically clear `setSelectedIds(new Set())` inside a `useEffect` when the bulk fetcher returns `{ ok: true }`.
2. Add a safety confirmation: if `mode === "set" && Number(amount) === 0 && selectedIds.size >= 3`, open an `<s-modal>` (`shopify.modal.show("confirm-zero-modal")`) asking the merchant to confirm before zeroing out stock!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

In `app/routes/app.inventory.tsx` (`InventoryPage`):
```tsx
const [bulkMode, setBulkMode] = useState<"set" | "add">("set");
const [bulkAmount, setBulkAmount] = useState<string>("0");
const bulkFetcher = useFetcher<typeof action>();
const shopify = useAppBridge();

useEffect(() => {
  if (bulkFetcher.data?.ok) {
    shopify.toast.show(bulkFetcher.data.message ?? "Bulk updated!");
    setSelectedIds(new Set());
    shopify.modal.hide("confirm-zero-modal");
  }
}, [bulkFetcher.data, shopify]);

function submitBulkUpdate() {
  const formData = new FormData();
  formData.set("intent", "bulk_update");
  formData.set("locationId", primaryLocation.id);
  formData.set("mode", bulkMode);
  formData.set("amount", bulkAmount);
  formData.set("selectedItems", JSON.stringify(selectedRowsPayload));
  bulkFetcher.submit(formData, { method: "post" });
}

function handleBulkClick(e: React.FormEvent) {
  e.preventDefault();
  if (bulkMode === "set" && Number(bulkAmount) === 0 && selectedIds.size >= 3) {
    shopify.modal.show("confirm-zero-modal");
    return;
  }
  submitBulkUpdate();
}
```
And render the confirmation modal:
```tsx
<s-modal id="confirm-zero-modal" heading="Confirm Zeroing Stock">
  <s-paragraph>
    Are you sure you want to set {selectedIds.size} variants to 0 stock?
  </s-paragraph>
  <s-button slot="primary-action" variant="primary" tone="critical" onClick={submitBulkUpdate}>
    Yes, Set to 0
  </s-button>
</s-modal>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Forgetting to clear `selectedIds` after the bulk update succeeds, so the next edit accidentally re-submits stale `previousQty` values.  
  **Fix:** Reset `setSelectedIds(new Set())` on success.
- **Mistake 2:** Allowing negative `newQty` when `mode === "add"` with `-50`.  
  **Fix:** Always clamp with `Math.max(0, ...)` so stock never goes below `0`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Batch Update Test:** Check 3 variants on `/app/inventory`, choose `Add / subtract`, enter `5`, and click **Apply to 3 items**. Confirm all 3 checkboxes clear automatically and the table shows `+5` on each row.
2. **Prisma Studio Audit Check:** Run `npx prisma studio`, open `InventoryLog`, and confirm 3 new rows exist with `reason: "bulk_add"` and accurate `previousQty` / `newQty`.
3. **Zero-Stock Modal Guard Test:** Select 3 variants, choose `Set Exact Quantity`, enter `0`, and click Apply. Confirm `<s-modal id="confirm-zero-modal">` opens before any API call fires.
4. **DevTools Network Check:** In DevTools → **Network**, verify only **1** `POST /app/inventory` request was sent for all 3 items (not 3 separate requests).

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Receiving a 50-SKU warehouse shipment shouldn't require 50 individual clicks or 50 API calls; batching `inventorySetQuantities` into one GraphQL mutation plus `createMany` in Postgres saves merchant time and respects Shopify's rate-limit bucket.
- **3-Question Quick Quiz:**
  1. Why is sending one `inventorySetQuantities` call with 15 items better than looping 15 separate `inventorySetQuantities` calls?
  2. Why must `setSelectedIds(new Set())` run after a successful bulk update?
  3. What does `Math.max(0, item.previousQty + amount)` prevent in `add` mode?

<details>
<summary>Check Quiz Answers</summary>

1. It executes in 1 network round-trip and drains far fewer points from Shopify's Leaky Bucket rate limiter.
2. Otherwise the checkboxes remain selected with stale `previousQty` values, risking accidental re-submission on the next edit.
3. It prevents subtracting a large negative number from producing an invalid negative stock quantity.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Multi-row select + bulk `inventorySetQuantities` | Multiple variants update in one GraphQL call and `prisma.inventoryLog.createMany` records all rows. | Select 2+ rows on `/app/inventory`, run Bulk Update, and verify `InventoryLog` in Prisma Studio. |
| Auth / Validation: Empty selection or invalid bulk quantity | UI disables/blocks bulk submit with 0 selected rows; server rejects negative quantities. | Attempt bulk submit with no rows checked or negative value and verify clean error handling. |
| Edge / Error: Partial `userErrors` on bulk mutation | `userErrors` are surfaced clearly and failed items are not falsely logged as succeeded. | Verify bulk action checks `userErrors.length` before writing `createMany` audit rows. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 130: Implement bulk inventory updates and createMany audit log"
```

#### 6. End-of-Day Checklist
- [ ] Multi-row checkboxes + Select All + Bulk Update bar working on `/app/inventory`.
- [ ] Batch `inventorySetQuantities` updates multiple variants in one API call.
- [ ] `prisma.inventoryLog.createMany` records every change in PostgreSQL.

---

### Day 131 — CSV Export Resource Route & Sales Reports

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `app/utils/csv.server.ts` (new), `app/routes/app.export[.]csv.tsx` (new), `app/routes/app.reports.tsx` (new), `app/routes/app.inventory.tsx` (edit), `app/routes/app.tsx` (edit)
- **CLI Tools:** `npm run graphql-codegen`, `npm run check`, `shopify app dev`
- **Admin / App URLs:** `/app/inventory`, `/app/export.csv`, `/app/export.csv?status=low`, `/app/reports`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand React Router **Resource Routes** (routes with a `loader` and no UI component), CSV escaping/formula-injection protection, and order-line aggregation for `/app/reports`.
- **0:40–1:00 (20m) — Official Docs:** Skim [React Router Resource Routes](https://reactrouter.com/how-to/resource-routes) and [Shopify `orders` Query (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/queries/orders).
- **1:00–2:40 (100m) — Build:** Create `app/utils/csv.server.ts`, `app/routes/app.export[.]csv.tsx`, add the **Export CSV** button on `/app/inventory`, and build `app/routes/app.reports.tsx` + nav link in `app.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (pass `?status=low` to `/app/export.csv` + add **Zero-Sale / Slow-Moving SKUs** to `/app/reports`).
- **3:20–3:45 (25m) — Debug & Test:** Download `velora-inventory.csv`, open it in Excel/Google Sheets to verify commas/quotes render cleanly, and verify `/app/reports` aggregates your VELORA test orders.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run graphql-codegen && npm run check` and commit (`git commit -m "feat(day-131): add CSV export resource route and sales reports"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Sometimes a route doesn't return HTML at all—it returns a **downloadable file** (like a `.csv` spreadsheet). In React Router, a route file with a `loader` and **no `export default` component** is called a **Resource Route**. When the browser visits `/app/export.csv`, your `loader` returns a `Response` with `Content-Type: text/csv` and `Content-Disposition: attachment`, triggering an instant file download!

Meanwhile, `/app/reports` uses your `read_orders` scope to fetch recent VELORA orders and aggregate **Top-Selling SKUs** (highest units sold & revenue) vs. **Slow-Moving / Zero-Sale SKUs**.

**Key Terms Glossary:**
- **Resource Route (`app.export[.]csv.tsx`):** A React Router file exporting only `loader`/`action` (no UI) to return CSV, JSON, or PDF responses. Note `[.]` escapes the dot in React Router file-based routing so the URL is `/app/export.csv`.
- **CSV Formula Injection:** A security risk where a product name starting with `=`, `+`, `-`, or `@` executes as a formula in Excel. Prefixing with `'` neutralizes it.
- **Order Aggregation:** Looping over `orders` → `lineItems` into a `Map<string, { title, sku, unitsSold, revenue }>` to rank products by sales.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[GET /app/export.csv] --> [GraphQL Variants] --> [Sanitize =/+/-/@] --> [Content-Type: text/csv Download]
```
A Resource Route (`app.export[.]csv.tsx`) is like a drive-thru window with no dining room: there is no React HTML page—it just fetches your live stock from Shopify, neutralizes any dangerous Excel formula characters, and hands the browser a `.csv` file download.

#### 2. Real Example / Code / Exact Clicks
**CSV Helper (`app/utils/csv.server.ts`):**
```ts
export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export type InventoryCsvRow = {
  product: string;
  variant: string;
  sku: string;
  price: string;
  quantity: number;
  status: string;
};

export function buildInventoryCsv(rows: InventoryCsvRow[]): string {
  const header = ["Product", "Variant", "SKU", "Price", "Quantity", "Status"].join(",");
  const body = rows.map((r) =>
    [
      escapeCsvCell(r.product),
      escapeCsvCell(r.variant),
      escapeCsvCell(r.sku),
      escapeCsvCell(r.price),
      escapeCsvCell(r.quantity),
      escapeCsvCell(r.status),
    ].join(",")
  );
  return [header, ...body].join("\r\n");
}
```

**Resource Route (`app/routes/app.export[.]csv.tsx`):**
```ts
import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { shopifyGraphql } from "../services/shopify-graphql.server";
import { buildInventoryCsv } from "../utils/csv.server";
import type { GetInventoryVariantsQuery } from "../types/admin.generated";
import { GET_INVENTORY_QUERY } from "../graphql/inventory";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status") ?? "all";

  const [data, settings, rules] = await Promise.all([
    shopifyGraphql<GetInventoryVariantsQuery>(admin, GET_INVENTORY_QUERY, { first: 100 }),
    prisma.appSettings.findUnique({ where: { shop: session.shop } }),
    prisma.lowStockRule.findMany({ where: { shop: session.shop, enabled: true } }),
  ]);

  const defaultThreshold = settings?.defaultThreshold ?? 5;
  const customMap = new Map(rules.map((r) => [r.variantId, r.threshold]));

  const rows = data.productVariants.edges
    .map(({ node }) => {
      const qty = node.inventoryQuantity ?? 0;
      const threshold = customMap.get(node.id) ?? defaultThreshold;
      const status = qty <= 0 ? "out" : qty <= threshold ? "low" : "ok";
      return {
        product: node.product.title,
        variant: node.title === "Default Title" ? "Default" : node.title,
        sku: node.sku ?? "",
        price: node.price,
        quantity: qty,
        status,
      };
    })
    .filter((row) => statusFilter === "all" || row.status === statusFilter);

  const csv = buildInventoryCsv(rows);

  return new Response(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="velora-inventory-${statusFilter}.csv"`,
    },
  });
};
```

**Sales Reports (`app/routes/app.reports.tsx`):**
```tsx
import type { LoaderFunctionArgs } from "react-router";
import { useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import { shopifyGraphql } from "../services/shopify-graphql.server";
import type { GetRecentOrdersForReportsQuery } from "../types/admin.generated";

const REPORTS_ORDERS_QUERY = `#graphql
  query GetRecentOrdersForReports {
    orders(first: 50, sortKey: CREATED_AT, reverse: true) {
      edges {
        node {
          id
          name
          lineItems(first: 25) {
            edges {
              node {
                title
                sku
                quantity
                originalTotalSet {
                  shopMoney {
                    amount
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const data = await shopifyGraphql<GetRecentOrdersForReportsQuery>(
    admin,
    REPORTS_ORDERS_QUERY
  );

  const summaryMap = new Map<string, { title: string; sku: string; unitsSold: number; revenue: number }>();

  for (const { node: order } of data.orders.edges) {
    for (const { node: line } of order.lineItems.edges) {
      const key = line.sku || line.title;
      const prev = summaryMap.get(key) ?? {
        title: line.title,
        sku: line.sku || "—",
        unitsSold: 0,
        revenue: 0,
      };
      prev.unitsSold += line.quantity;
      prev.revenue += Number(line.originalTotalSet.shopMoney.amount);
      summaryMap.set(key, prev);
    }
  }

  const topSelling = Array.from(summaryMap.values()).sort(
    (a, b) => b.unitsSold - a.unitsSold
  );

  return { topSelling, orderCount: data.orders.edges.length };
};

export default function ReportsPage() {
  const { topSelling, orderCount } = useLoaderData<typeof loader>();

  return (
    <s-page heading="VELORA Sales Reports">
      <s-card heading={`Top-Selling Items (Last ${orderCount} Orders)`}>
        {topSelling.length === 0 ? (
          <s-text tone="subdued">No orders found yet.</s-text>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                <th style={{ padding: "8px" }}>Product</th>
                <th style={{ padding: "8px" }}>SKU</th>
                <th style={{ padding: "8px" }}>Units Sold</th>
                <th style={{ padding: "8px" }}>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {topSelling.map((item) => (
                <tr key={`${item.sku}-${item.title}`} style={{ borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "8px" }}>{item.title}</td>
                  <td style={{ padding: "8px" }}>{item.sku}</td>
                  <td style={{ padding: "8px" }}>{item.unitsSold}</td>
                  <td style={{ padding: "8px" }}>${item.revenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </s-card>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`escapeCsvCell(value)`:** Checks if a cell starts with `=`, `+`, `-`, or `@` (neutralizing Excel formula injection with a leading `'`), doubles any internal quotes (`"` → `""`), and wraps the whole value in quotes so commas inside titles don't split columns.
2. **`return new Response(csv, { status: 200, headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; ..." } })`:** Returning a raw `Response` without `export default` makes React Router treat `app.export[.]csv.tsx` as a Resource Route that downloads a file directly.
3. **`orders(first: 50, sortKey: CREATED_AT, reverse: true)`:** Fetches the 50 newest orders from Shopify GraphQL `2026-10` using your `read_orders` scope.
4. **`summaryMap` nested loop:** Walks through every `lineItem` of every order, groups them by `sku || title`, adds up `unitsSold` and `revenue`, and sorts descending (`b.unitsSold - a.unitsSold`) so best-sellers appear at the top.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `app/utils/csv.server.ts` and `app/routes/app.export[.]csv.tsx`.
2. Add `<s-button slot="secondary-actions" href={`/app/export.csv?status=${status}`} target="_blank">Export CSV</s-button>` in `app/routes/app.inventory.tsx`.
3. Create `app/routes/app.reports.tsx` using the code above and run `npm run graphql-codegen`.
4. Add `<s-link href="/app/reports">Reports</s-link>` to `app/routes/app.tsx`.

**Expected Output / How to Verify It Worked:**
- Clicking **Export CSV** downloads `velora-inventory-all.csv` with clean columns and properly escaped quotes.
- Opening `/app/reports` displays your VELORA test orders aggregated into Top-Selling SKUs with total units and revenue.

#### 3b. Exact Expected Terminal / Browser Output
```csv
Product,Variant,SKU,Quantity,Status
"VELORA Trench Coat","M / Beige","VLR-TRN-M",14,"Healthy"
"VELORA Silk Scarf","One Size","VLR-SCF-OS",2,"Low Stock"
```
Clicking **Export CSV** downloads `velora-inventory-all.csv` (`200 OK`, `Content-Type: text/csv; charset=utf-8`), and `/app/reports` renders the ranked Top-Selling SKUs table.

#### 4. 40-Minute Solo Practice Challenge
1. Verify `?status=low` on `/app/export.csv?status=low` downloads *only* low-stock items (`velora-inventory-low.csv`).
2. On `/app/reports`, also fetch `productVariants(first: 50)` and display a **Zero-Sale / Slow-Moving SKUs** section listing variants that had `0` units sold across the last 50 orders!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Test Filtered CSV Export:**
   On `/app/inventory`, click the **Low Stock** tab (`?status=low`), then click **Export CSV**. Your browser downloads `velora-inventory-low.csv` containing only rows where `status === "low"`.

2. **Add Slow-Moving SKUs to `app/routes/app.reports.tsx`:**
   Add `productVariants(first: 50)` inside `REPORTS_ORDERS_QUERY`:
   ```graphql
   productVariants(first: 50) {
     edges {
       node {
         id
         title
         sku
         inventoryQuantity
         product { title }
       }
     }
   }
   ```
   Re-run `npm run graphql-codegen`, then in `loader`:
   ```ts
   const soldSkus = new Set(Array.from(summaryMap.values()).map((s) => s.sku));
   const slowMoving = data.productVariants.edges
     .map((e) => e.node)
     .filter((v) => !soldSkus.has(v.sku || v.product.title));

   return { topSelling, slowMoving, orderCount: data.orders.edges.length };
   ```
   Render a second `<s-card heading="Zero-Sale / Slow-Moving SKUs">` listing `slowMoving` items with their current `inventoryQuantity`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Product titles containing commas (e.g. `"Coat, Camel"`) split across two CSV columns.  
  **Fix:** Always wrap every cell with `escapeCsvCell(...)`.
- **Mistake 2:** Naming the file `app.export.csv.tsx` instead of `app.export[.]csv.tsx`.  
  **Fix:** In React Router file routing, `.` creates a nested path segment (`/app/export/csv`), whereas `[.]` creates a literal dot (`/app/export.csv`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Codegen & Type Check:** Run `npm run graphql-codegen && npm run check` to verify `GetRecentOrdersForReportsQuery` generated cleanly.
2. **CSV Response Headers Check:** Open DevTools → **Network**, click **Export CSV**, and inspect the `/app/export.csv` response: confirm `Status: 200`, `Content-Type: text/csv; charset=utf-8`, and `Content-Disposition: attachment; filename="velora-inventory-all.csv"`.
3. **Filtered Export Check:** Switch to the **Low Stock** tab (`?status=low`) and click **Export CSV**—verify the downloaded file is `velora-inventory-low.csv` and contains only `low` status rows.
4. **Reports Aggregation Check:** Open `/app/reports` and compare the `Units Sold` total for a product against your test orders in Shopify Admin → **Orders**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Operations teams live in spreadsheets for supplier reorders and accounting, and merchandisers need quick top-seller/slow-mover reports—a secure Resource Route CSV export plus an order-analytics page adds immediate executive value.
- **3-Question Quick Quiz:**
  1. Why is the export route file named `app.export[.]csv.tsx` instead of `app.export.csv.tsx`?
  2. What security vulnerability does prefixing cells starting with `=`, `+`, `-`, or `@` with `'` prevent?
  3. Which HTTP headers tell the browser to download the response as a `.csv` file rather than rendering it as text?

<details>
<summary>Check Quiz Answers</summary>

1. In React Router file-based routing, `[.]` escapes the dot so the URL becomes `/app/export.csv` instead of `/app/export/csv`.
2. CSV Formula Injection (prevents malicious product titles from executing formulas in Excel or Google Sheets).
3. `Content-Type: text/csv; charset=utf-8` and `Content-Disposition: attachment; filename="..."`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `/app/export.csv` downloads filtered CSV & `/app/reports` loads | CSV downloads as `velora-inventory-*.csv` respecting `?status=`; `/app/reports` ranks SKUs. | Click Export CSV with `?status=low`, open the file, and visit `/app/reports`. |
| Auth / Validation: Authenticated resource route & CSV formula injection | `/app/export.csv` calls `authenticate.admin(request)` and escapes/quotes commas and leading `=,+,-,@`. | Verify unauthenticated `/app/export.csv` redirects and check titles with commas/special chars in CSV. |
| Edge / Error: Zero orders or zero matching rows for CSV export | `/app/export.csv` returns valid CSV headers without crashing; `/app/reports` shows empty state. | Test `?status=out` when no items are out of stock and verify valid header-only CSV. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 131: Build CSV export resource route and sales reports"
```

#### 6. End-of-Day Checklist
- [ ] `/app/export.csv` downloads a clean `velora-inventory-*.csv` file respecting `?status=`.
- [ ] `/app/reports` shows Top-Selling and Slow-Moving SKUs from real VELORA test orders.

---

### Day 132 — Application Settings & Activity History

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Create/Edit:** `app/routes/app.settings.tsx` (edit), `app/routes/app.activity.tsx` (new), `app/routes/app.tsx` (edit)
- **CLI Tools:** `npx prisma studio`, `npm run check`, `shopify app dev`
- **Admin / App URLs:** `/app/settings`, `/app/activity`

- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand how `/app/settings` (`AppSettings`) and `/app/activity` (`InventoryLog`) give merchants full control and auditability.
- **0:40–1:00 (20m) — Official Docs:** Skim [Prisma `insensitive` String Filtering in PostgreSQL](https://www.prisma.io/docs/orm/prisma-client/queries/filtering-and-sorting#filter-conditions-and-operators).
- **1:00–2:40 (100m) — Build:** Polish `app/routes/app.settings.tsx` (`defaultThreshold`, `alertEmail`, `alertsEnabled` checkbox), create `app/routes/app.activity.tsx` with searchable `InventoryLog`, and link `/app/activity` in `app.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (add a **Delta** column showing `+5` / `-2` / `0` net change per row on `/app/activity`).
- **3:20–3:45 (25m) — Debug & Test:** Search by SKU, filter by `bulk_add` vs. `inline_edit`, toggle `alertsEnabled` in `/app/settings`, and verify persistence.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-132): polish settings and add searchable activity history"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Every production app needs two trust-building pages:
1. **Settings (`/app/settings`):** Where the merchant configures global defaults (`defaultThreshold`, `alertEmail`, `alertsEnabled`).
2. **Activity History (`/app/activity`):** A searchable audit log of *every* stock change made through your app or webhooks—who changed it, from what quantity to what quantity (`10 → 15`), and why (`inline_edit`, `bulk_add`, `bulk_set`, `webhook_sync`).

**Key Terms Glossary:**
- **`mode: "insensitive"`:** A PostgreSQL-supported Prisma filter option that matches `"trench"` against `"VELORA Trench Coat"` regardless of capitalization.
- **Delta (`newQty - previousQty`):** The net change in stock (e.g. `+5` or `-2`), useful for color-coding positive vs. negative badges.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[GET /app/activity?q=&reason=] --> [Prisma findMany (insensitive)] --> [Render Delta Badges (10 → 15)]
```
Activity History is like a bank statement for your warehouse: every time stock goes up or down, `InventoryLog` records the before-and-after numbers and the reason (`inline_edit`, `bulk_add`, `webhook_sync`) so you can search who changed what in seconds.

#### 2. Real Example / Code / Exact Clicks
**`app/routes/app.activity.tsx`:**
```tsx
import type { LoaderFunctionArgs } from "react-router";
import { Form, useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const reason = (url.searchParams.get("reason") ?? "all").trim();

  const logs = await prisma.inventoryLog.findMany({
    where: {
      shop: session.shop,
      ...(reason !== "all" ? { reason } : {}),
      ...(q
        ? {
            OR: [
              { productTitle: { contains: q, mode: "insensitive" } },
              { sku: { contains: q, mode: "insensitive" } },
              { reason: { contains: q, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return { logs, q, reason };
};

export default function ActivityPage() {
  const { logs, q, reason } = useLoaderData<typeof loader>();

  return (
    <s-page heading="Activity History">
      <s-card>
        <s-stack direction="block" gap="base">
          <Form method="get">
            <s-stack direction="inline" gap="small">
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search product, SKU, or reason..."
                style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc", minWidth: "240px" }}
              />
              <select
                name="reason"
                defaultValue={reason}
                style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc" }}
              >
                <option value="all">All Reasons</option>
                <option value="inline_edit">Inline Edit</option>
                <option value="bulk_set">Bulk Set</option>
                <option value="bulk_add">Bulk Add</option>
                <option value="webhook_sync">Webhook Sync</option>
              </select>
              <s-button type="submit" variant="primary">Filter</s-button>
            </s-stack>
          </Form>

          {logs.length === 0 ? (
            <s-text tone="subdued">No activity logs match your filter.</s-text>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ padding: "8px" }}>Time</th>
                  <th style={{ padding: "8px" }}>Product</th>
                  <th style={{ padding: "8px" }}>SKU</th>
                  <th style={{ padding: "8px" }}>Change</th>
                  <th style={{ padding: "8px" }}>Reason</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "8px" }}>{new Date(log.createdAt).toLocaleString()}</td>
                    <td style={{ padding: "8px" }}>{log.productTitle}</td>
                    <td style={{ padding: "8px" }}>{log.sku || "—"}</td>
                    <td style={{ padding: "8px" }}>
                      <s-badge tone={log.newQty >= log.previousQty ? "success" : "warning"}>
                        {log.previousQty} → {log.newQty}
                      </s-badge>
                    </td>
                    <td style={{ padding: "8px" }}>
                      <s-badge tone="info">{log.reason}</s-badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </s-stack>
      </s-card>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
1. **`...(reason !== "all" ? { reason } : {})`:** Conditionally adds `{ reason }` to the Prisma `where` clause only when a specific reason is selected (otherwise it returns all reasons).
2. **`OR: [{ productTitle: { contains: q, mode: "insensitive" } }, ...]`:** Searches PostgreSQL across `productTitle`, `sku`, and `reason` ignoring uppercase/lowercase differences.
3. **`orderBy: { createdAt: "desc" }, take: 50`:** Keeps the page fast by showing the 50 most recent matching audit events.
4. **`<Form method="get">`:** Submits `q` and `reason` into the URL query string so filtered audit views can be refreshed or bookmarked.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Polish `app/routes/app.settings.tsx` to include `alertsEnabled`:
   - In `loader`, return `alertsEnabled: settings?.alertsEnabled ?? true`.
   - In `action`, read `const alertsEnabled = formData.get("alertsEnabled") === "on";` and pass it into `prisma.appSettings.upsert`.
   - In JSX, add `<label><input type="checkbox" name="alertsEnabled" defaultChecked={alertsEnabled} /> Enable low-stock alerts</label>`.
2. Create `app/routes/app.activity.tsx` using the code above.
3. Add `<s-link href="/app/activity">Activity</s-link>` to `app/routes/app.tsx`.

**Expected Output / How to Verify It Worked:**
- `/app/settings` saves and reloads `defaultThreshold`, `alertEmail`, and `alertsEnabled` from PostgreSQL.
- `/app/activity` shows every inline and bulk edit you made, filterable by text and reason.

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] POST /app/settings 200 (22ms)
[react-router] GET /app/activity?reason=bulk_add 200 (19ms)
```
In Shopify Admin, `/app/settings` shows a green saved confirmation banner, and `/app/activity` renders the filtered audit rows with `+5` green delta badges.

#### 4. 40-Minute Solo Practice Challenge
Add a **Delta** column (`+5` / `-2` / `0`) to `/app/activity` so merchants can immediately see the net quantity change per row at a glance.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Add the `<th>Delta</th>` header** in `app/routes/app.activity.tsx` between `Change` and `Reason`.

2. **Compute and render `delta` inside `logs.map((log) => ...)`:**
   ```tsx
   {logs.map((log) => {
     const delta = log.newQty - log.previousQty;
     const deltaLabel = delta > 0 ? `+${delta}` : String(delta);

     return (
       <tr key={log.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
         <td style={{ padding: "8px" }}>{new Date(log.createdAt).toLocaleString()}</td>
         <td style={{ padding: "8px" }}>{log.productTitle}</td>
         <td style={{ padding: "8px" }}>{log.sku || "—"}</td>
         <td style={{ padding: "8px" }}>
           <s-badge tone={delta >= 0 ? "success" : "warning"}>
             {log.previousQty} → {log.newQty}
           </s-badge>
         </td>
         <td style={{ padding: "8px" }}>
           <s-badge tone={delta > 0 ? "success" : delta < 0 ? "critical" : "info"}>
             {deltaLabel}
           </s-badge>
         </td>
         <td style={{ padding: "8px" }}>
           <s-badge tone="info">{log.reason}</s-badge>
         </td>
       </tr>
     );
   })}
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Using `mode: "insensitive"` on SQLite (which throws a Prisma error). Because we upgraded to **PostgreSQL** on Day 115, `mode: "insensitive"` works natively!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Settings Persistence Check:** Open `/app/settings`, uncheck **Enable low-stock alerts**, change `defaultThreshold` to `8`, and save. Reload the page and check `AppSettings` in `npx prisma studio` to confirm `alertsEnabled: false` and `defaultThreshold: 8` persisted.
2. **Case-Insensitive Search Check:** On `/app/activity`, search `"trench"` in lowercase. Verify it matches `"VELORA Trench Coat"` without throwing a Prisma error.
3. **Reason Dropdown Filter Check:** Select `Bulk Add` in the `<select name="reason">` dropdown and click **Filter**. Verify only `bulk_add` rows render.
4. **Type Check:** Run `npm run check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** When multiple staff members or automated webhooks touch inventory, merchants always ask *"Who changed this stock count and when?"* A searchable, filterable `InventoryLog` audit page paired with `AppSettings` builds total operational accountability.
- **3-Question Quick Quiz:**
  1. Why does `mode: "insensitive"` work in our Prisma `OR` search filter without throwing an error?
  2. How do we read the state of an HTML `<input type="checkbox" name="alertsEnabled" />` inside a React Router `action`?
  3. Why do we pass `take: 50` alongside `orderBy: { createdAt: "desc" }` in `/app/activity`?

<details>
<summary>Check Quiz Answers</summary>

1. Because we migrated our Prisma datasource to PostgreSQL on Day 115, which natively supports case-insensitive `ILIKE` filtering.
2. `const alertsEnabled = formData.get("alertsEnabled") === "on";` (unchecked checkboxes are omitted from `FormData`, so `!== "on"` evaluates to `false`).
3. To keep page loads fast and avoid rendering thousands of historical rows at once.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `/app/settings` persists & `/app/activity` filters logs | `defaultThreshold`, `alertEmail`, and `alertsEnabled` save to PostgreSQL; `/app/activity` filters by reason. | Save settings, reload, then filter `/app/activity` by reason and search term. |
| Auth / Validation: Invalid `alertEmail` or negative `defaultThreshold` | Action returns `400` validation error and preserves user's unsaved form feedback. | Submit an invalid email or `-10` threshold on `/app/settings` and verify `400` response. |
| Edge / Error: Large `InventoryLog` table / empty search results | `/app/activity` handles 0 matching logs cleanly with an empty-state message. | Filter `/app/activity` with a non-matching query and verify clean empty state. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 132: Build application settings and searchable activity history"
```

#### 6. End-of-Day Checklist
- [ ] `/app/settings` persists `defaultThreshold`, `alertEmail`, and `alertsEnabled` in PostgreSQL.
- [ ] `/app/activity` displays searchable, reason-filterable audit logs from `InventoryLog`.

---

### Day 133 — Week 19 QA

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:**
- **Files to Audit/Edit:** All `app/routes/app.*.tsx` files (`app._index.tsx`, `app.inventory.tsx`, `app.reports.tsx`, `app.settings.tsx`, `app.activity.tsx`, `app.export[.]csv.tsx`)
- **CLI Tools:** `npm run graphql-codegen`, `npx tsc --noEmit`, `npm run build`, `npm run check`, `git status`
- **Browser / DevTools:** Chrome DevTools (`F12`) **Console**, **Network**, and **Device Toolbar (`390px` mobile)**

- **0:00–0:40 (40m) — Learn:** Review all 9 capabilities built in Week 19 and prepare a systematic QA test matrix.
- **0:40–1:00 (20m) — Official Docs:** Run `npm run graphql-codegen && npx tsc --noEmit && npm run build`.
- **1:00–2:40 (100m) — Build:** Execute the 9-point end-to-end walkthrough in `velora-fashion-dev` and fix any UI glitches, edge cases, or missing error states.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (Chrome DevTools Console + `390px` mobile width responsive audit across all pages).
- **3:20–3:45 (25m) — Debug & Test:** Re-run `npm run check` after any fixes.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit and push Week 19 to GitHub (`git commit -m "feat(week-19): complete VELORA Smart Inventory Manager features"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Before adding webhooks, storefront extensions, and Shopify Functions in Week 20, test every single feature of **VELORA Smart Inventory Manager** end-to-end like a real merchant.

**Key Terms Glossary:**
- **End-to-End QA:** Testing complete user journeys (e.g., edit stock → verify Shopify Admin → verify Dashboard KPI → verify Activity Log) rather than isolated clicks.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Edit Stock] --> [Verify Shopify Admin] --> [Verify /app KPI] --> [Verify /app/activity] --> [npm run check + git push]
```
End-to-end QA is like test-driving a car on the highway instead of just starting the engine in the driveway: you follow one real stock change all the way from Shopify Admin to your Dashboard KPIs, CSV export, and Activity Log.

#### 2. Real Example / Code / Exact Clicks
```bash
npm run graphql-codegen
npx tsc --noEmit
npm run build
```

**Line-by-Line Plain-English Walkthrough:**
1. **`npm run graphql-codegen`:** Regenerates TypeScript types for every `#graphql` query/mutation in `app/` so any schema mismatch fails fast before deploy.
2. **`npx tsc --noEmit`:** Runs the TypeScript compiler across the entire project to catch type bugs without emitting build files.
3. **`npm run build`:** Bundles both the React Router client and server production builds to prove there are no missing imports or bundler errors.

#### 3. Step-by-Step Build in VELORA + Expected Output
Walk through all 9 capabilities in `velora-fashion-dev`:
1. `/app` Dashboard KPIs match real product counts.
2. `/app/inventory` search (`q`) + status tabs (`All`, `Low Stock`, `Out of Stock`) + cursor pagination.
3. Custom `LowStockRule` creation + reset + badge highlight.
4. Inline stock edit + `userErrors` validation check.
5. Bulk stock update across 3+ variants.
6. `/app/export.csv` download opens cleanly in Excel / Google Sheets.
7. `/app/reports` shows top-selling and slow-moving items from test orders.
8. `/app/settings` saves and persists.
9. `/app/activity` shows all inline and bulk edits.

**Expected Output / How to Verify It Worked:**
- All 9 flows work smoothly with zero `500` errors and `npm run check` exits with `0`.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npm run check
> tsc --noEmit
> react-router build
✓ built in 2.31s

$ git push origin main
To https://github.com/<your-username>/velora-smart-inventory.git
   e4f5g6h..9b0c1d2  main -> main
```

#### 4. 40-Minute Solo Practice Challenge
1. Open **Chrome DevTools → Console** and click through every route—fix any React hydration warnings, 404s, or console errors until the console is 100% clean.
2. Resize the browser viewport to `390px` width and verify `<s-layout>` and tables remain usable without horizontal page breakage.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Console Audit:**
   - Open Chrome DevTools (`F12`) → **Console** tab.
   - Visit `/app`, `/app/inventory`, `/app/reports`, `/app/settings`, and `/app/activity`.
   - Fix any React `key` prop warnings or hydration mismatches (e.g., formatting `new Date(log.createdAt).toISOString().slice(0, 16).replace("T", " ")` if `toLocaleString()` differs between server UTC and browser local timezone).

2. **Mobile (`390px`) Table Overflow Fix:**
   Wrap every `<table>` in `app.inventory.tsx`, `app.reports.tsx`, and `app.activity.tsx` with a horizontal scroll container, for example in `app/routes/app.reports.tsx`:
   ```tsx
   <div style={{ overflowX: "auto", width: "100%" }}>
     <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
       <thead>
         <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb" }}>
           <th style={{ padding: "8px" }}>Product</th>
           <th style={{ padding: "8px" }}>SKU</th>
           <th style={{ padding: "8px" }}>Units Sold</th>
           <th style={{ padding: "8px" }}>Revenue</th>
         </tr>
       </thead>
       <tbody>
         {topSelling.map((item) => (
           <tr key={`${item.sku}-${item.title}`} style={{ borderBottom: "1px solid #f3f4f6" }}>
             <td style={{ padding: "8px" }}>{item.title}</td>
             <td style={{ padding: "8px" }}>{item.sku}</td>
             <td style={{ padding: "8px" }}>{item.unitsSold}</td>
             <td style={{ padding: "8px" }}>${item.revenue.toFixed(2)}</td>
           </tr>
         ))}
       </tbody>
     </table>
   </div>
   ```
   Toggle DevTools Device Toolbar (`Ctrl+Shift+M`), set width to `390px`, and confirm the page layout never stretches horizontally—only the table scrolls cleanly inside its card.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Skipping mobile/narrow-screen testing inside Shopify Admin.  
  **Fix:** Always test at `390px` width; wrap wide HTML tables in `<div style={{ overflowX: "auto" }}>`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Full Static Pipeline:** Run `npm run graphql-codegen && npx tsc --noEmit && npm run build` and verify all three exit with code `0`.
2. **DevTools Console & Hydration Check:** Open Chrome DevTools (`F12`) → **Console**, navigate through all 5 app routes (`/app`, `/app/inventory`, `/app/reports`, `/app/settings`, `/app/activity`), and confirm 0 red errors and 0 hydration warnings.
3. **DevTools Mobile Viewport Check:** Toggle Device Toolbar (`Ctrl+Shift+M`), set width to `390px`, and verify tables scroll horizontally inside their `<div style={{ overflowX: "auto" }}>` wrapper without breaking the outer page layout.
4. **Git Cleanliness Check:** Run `git status` to ensure no `.env` or temporary files are staged before committing Week 19.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants often approve apps from mobile devices or narrow split-screen windows; catching hydration mismatches, console errors, and `390px` table overflows during QA prevents embarrassing bug reports right after handoff.
- **3-Question Quick Quiz:**
  1. Why can `new Date(log.createdAt).toLocaleString()` cause a React hydration mismatch warning?
  2. How do we prevent wide data tables from breaking the page layout on a `390px` mobile screen?
  3. What is the difference between testing isolated clicks and running an End-to-End QA walkthrough?

<details>
<summary>Check Quiz Answers</summary>

1. The server may render in UTC while the browser renders in the user's local timezone, producing different formatted strings during hydration.
2. Wrap the `<table>` in `<div style={{ overflowX: "auto", width: "100%" }}>` so only the table scrolls horizontally inside its card.
3. End-to-End QA verifies full connected user journeys across systems (e.g., editing stock in the app → confirming Shopify Admin → confirming Dashboard KPIs → confirming Postgres `InventoryLog`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: All 9 app features pass E2E & `npm run check` passes | Dashboard, search/filters, rules, bulk updates, CSV, reports, settings, and activity all work. | Walk through all 9 features in `velora-fashion-dev` with DevTools Console open (0 errors). |
| Auth / Validation: TypeScript & build gate | `npm run check` (`tsc --noEmit` + lint/codegen) passes with 0 warnings/errors. | Run `npm run check` in PowerShell and confirm exit code `0`. |
| Edge / Error: Mobile (`390px`) viewport table overflow | Tables scroll horizontally or wrap cleanly without breaking the Shopify Admin frame. | Toggle Chrome DevTools Device Toolbar to `390px` width on `/app/inventory` and `/app/activity`. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 133: Complete Week 19 QA and mobile responsiveness check"
```

#### 6. End-of-Day Checklist
- [ ] All 9 app features tested end-to-end with zero console errors.
- [ ] Mobile (`390px`) table overflow checked.
- [ ] `npm run check` passes and Week 19 pushed to GitHub.
