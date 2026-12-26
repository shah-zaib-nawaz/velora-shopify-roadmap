# Week 22 — Failed Sync Recovery, Admin Dashboard & Store Migrations (Days 148–154)

**Phase 10:** Advanced Integrations & Backend Engineering · **Level:** Shopify Integration Engineer  
**Service Unlocked:** API Integrations, Migration & Enterprise Workflows (\$500–\$3,000)

---

### Day 148 — Dead-Letter Recovery, Replay Dashboard & Activity Logs

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand operational observability, why dead-letter queues need a human-in-the-loop replay UI, and how audit/activity logs support enterprise clients.
- **00:40–01:00 (20m) Official Docs:** Review PostgreSQL `RETURNING *` and `JSONB` audit logging patterns.
- **01:00–02:40 (100m) Build:** Add `activity_logs` table, build `/api/wms/jobs`, `/replay`, `/replay-all-dead-letter`, and `/activity-logs` endpoints, plus a clean `GET /admin` WMS Dashboard.
- **02:40–03:20 (40m) Solo Practice:** Build `GET /api/wms/activity-logs/export` to stream `activity_logs` as a downloadable `velora-wms-audit.csv`.
- **03:20–03:45 (25m) Debug & Test:** Replay the `dead_letter` job from Day 147 via the dashboard and verify `attempts` resets to `0` and `activity_logs` records the replay.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-148): dlq replay endpoints, activity logs, and admin dashboard`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/routes/adminApi.ts`, `velora-wms/src/app.ts`
- **CLI Tools:** `psql`, `curl`, Chrome/Edge browser
- **Local URLs:** `http://localhost:3000/admin`, `http://localhost:3000/api/wms/jobs?status=dead_letter`, `http://localhost:3000/api/wms/activity-logs`

#### 1. Plain-English Explanation & Key Terms Glossary
When a background job fails 5 times in a row (for example, Shopify was down or a product had a missing location ID), it lands in the **Dead-Letter Queue (DLQ)**. You should never silently delete failed jobs! Instead, operations teams need a **Recovery Dashboard** where they can:
1. See *what* failed and *why* (`last_error`).
2. Fix the root cause (e.g., add the missing SKU).
3. Click **"Replay Job"** to reset `status = 'pending'`, `attempts = 0`, and `run_at = NOW()`.
4. View an **Activity Log** (who replayed what, when orders synced, when inventory changed).

**Key Terms Glossary:**
- **Job Replay:** Moving a `dead_letter` or `failed` job back to `pending` with `attempts = 0` so the worker retries it.
- **Activity Log (Audit Trail):** An append-only table recording `actor`, `action`, `entity_type`, `entity_id`, and `details` for debugging and compliance.
- **KPI Cards:** High-level operational counters (Orders Synced, Pending Jobs, Dead-Letter Jobs) displayed at the top of an admin dashboard.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Failed Job (5x)] --> [Dead-Letter Queue] --> [Admin Clicks Replay] --> [Reset attempts=0] --> [Worker Retries] --> [activity_logs]
```
Think of the Dead-Letter Queue like a "Hold for Review" bin at a post office when a package has a smudged address. Instead of throwing the package in the trash, a manager fixes the address, stamps a fresh label on it, puts it back on the conveyor belt (`attempts = 0`), and writes down in the logbook (`activity_logs`) who fixed it and when.

#### 2. Real Example / Code / Exact Clicks
```ts
// velora-wms/src/routes/adminApi.ts
import { Router } from "express";
import { pool } from "../db.js";

export const adminRouter = Router();

adminRouter.get("/jobs", async (req, res, next) => {
  try {
    const status = String(req.query.status ?? "dead_letter");
    const { rows } = await pool.query(
      `SELECT id, job_type, status, attempts, max_attempts, last_error, run_at, updated_at
       FROM sync_jobs
       WHERE status = $1
       ORDER BY updated_at DESC
       LIMIT 100`,
      [status]
    );
    res.json({ jobs: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/jobs/:id/replay", async (req, res, next) => {
  try {
    const jobId = Number(req.params.id);
    if (!Number.isInteger(jobId) || jobId <= 0) {
      return res.status(400).json({ error: "Invalid job ID" });
    }

    const { rows } = await pool.query(
      `UPDATE sync_jobs
       SET status = 'pending', attempts = 0, run_at = NOW(), last_error = NULL, updated_at = NOW()
       WHERE id = $1 AND status IN ('dead_letter', 'failed')
       RETURNING *`,
      [jobId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Replayable job not found" });
    }

    await pool.query(
      `INSERT INTO activity_logs (actor, action, entity_type, entity_id, details)
       VALUES ('admin', 'job_replayed', 'sync_job', $1, $2)`,
      [String(jobId), JSON.stringify({ jobType: rows[0].job_type })]
    );

    res.json({ replayed: true, job: rows[0] });
  } catch (err) {
    next(err);
  }
});

adminRouter.post("/jobs/replay-all-dead-letter", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `UPDATE sync_jobs
       SET status = 'pending', attempts = 0, run_at = NOW(), last_error = NULL, updated_at = NOW()
       WHERE status = 'dead_letter'
       RETURNING id`
    );
    await pool.query(
      `INSERT INTO activity_logs (actor, action, entity_type, entity_id, details)
       VALUES ('admin', 'bulk_dlq_replay', 'sync_job', 'batch', $1)`,
      [JSON.stringify({ count: rows.length })]
    );
    res.json({ replayedCount: rows.length });
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/activity-logs", async (req, res, next) => {
  try {
    const rawLimit = Number(req.query.limit ?? 50);
    const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(1, rawLimit)) : 50;
    const { rows } = await pool.query(
      `SELECT id, actor, action, entity_type, entity_id, details, created_at
       FROM activity_logs
       ORDER BY created_at DESC
       LIMIT $1`,
      [limit]
    );
    res.json({ logs: rows });
  } catch (err) {
    next(err);
  }
});

adminRouter.get("/stats", async (_req, res, next) => {
  try {
    const [orders, pending, dlq] = await Promise.all([
      pool.query(`SELECT COUNT(*)::int AS c FROM wms_orders`),
      pool.query(`SELECT COUNT(*)::int AS c FROM sync_jobs WHERE status = 'pending'`),
      pool.query(`SELECT COUNT(*)::int AS c FROM sync_jobs WHERE status = 'dead_letter'`),
    ]);
    res.json({
      ordersSynced: orders.rows[0].c,
      pendingJobs: pending.rows[0].c,
      deadLetterJobs: dlq.rows[0].c,
    });
  } catch (err) {
    next(err);
  }
});
```

**Line-by-Line Plain-English Walkthrough:**
- `import { Router } from "express";` & `export const adminRouter = Router();`: Creates an isolated Express router for all `/api/wms/*` operational endpoints so `src/app.ts` stays clean.
- `const status = String(req.query.status ?? "dead_letter");`: Reads the `?status=...` query parameter from the URL, defaulting to `"dead_letter"` if none is provided.
- `WHERE status = $1 ORDER BY updated_at DESC LIMIT 100`: Fetches the 100 most recently updated jobs for that status using parameterized SQL (`$1`) to prevent SQL injection.
- `if (!Number.isInteger(jobId) || jobId <= 0)`: Validates the URL `:id` parameter before querying PostgreSQL so malformed IDs like `/jobs/abc/replay` return a clean `400 Bad Request` instead of a database cast error.
- `SET status = 'pending', attempts = 0, run_at = NOW(), last_error = NULL`: Resets the failed job back to a fresh `pending` state with `0` attempts so the worker will pick it up immediately instead of failing it again.
- `WHERE id = $1 AND status IN ('dead_letter', 'failed') RETURNING *`: Only replays jobs that are actually failed/dead-lettered, and returns the updated row in the same SQL call.
- `INSERT INTO activity_logs (actor, action, entity_type, entity_id, details)`: Writes a permanent audit record showing that an admin manually replayed that job.
- `WHERE status = 'dead_letter' RETURNING id`: In `/replay-all-dead-letter`, resets every dead-letter job in one batch and uses `rows.length` to report how many jobs were re-queued.
- `Math.min(200, Math.max(1, rawLimit))`: Clamps the `limit` query parameter between `1` and `200` so a client cannot accidentally request millions of audit rows at once.
- `Promise.all([...])` in `/stats`: Runs all three `COUNT(*)::int` KPI queries in parallel on the database pool so the dashboard loads in one round-trip window instead of three sequential waits.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `activity_logs` to `velora-wms/schema.sql` and run it:
   ```sql
   CREATE TABLE IF NOT EXISTS activity_logs (
     id SERIAL PRIMARY KEY,
     actor TEXT NOT NULL,
     action TEXT NOT NULL,
     entity_type TEXT NOT NULL,
     entity_id TEXT NOT NULL,
     details JSONB DEFAULT '{}',
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Create `velora-wms/src/routes/adminApi.ts` with the complete router code from Section 2.
3. Import and mount `adminRouter` plus `GET /admin` in `velora-wms/src/app.ts` (keep your existing webhook and health routes intact):
   ```ts
   import express from "express";
   import { adminRouter } from "./routes/adminApi.js";

   // ... existing app setup & webhook routes ...
   app.use("/api/wms", adminRouter);

   app.get("/admin", (_req, res) => {
     res.type("html").send(`<!doctype html>
   <html lang="en">
   <head>
     <meta charset="utf-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1" />
     <title>VELORA WMS Admin</title>
     <script src="https://cdn.tailwindcss.com"></script>
   </head>
   <body class="bg-slate-50 p-6 font-sans text-slate-900">
     <div class="max-w-5xl mx-auto">
       <div class="flex items-center justify-between mb-6">
         <h1 class="text-2xl font-bold">VELORA WMS Operations Dashboard</h1>
         <div class="flex gap-2">
           <button onclick="replayAll()" class="px-3 py-1.5 bg-amber-600 text-white rounded text-sm font-medium">Replay All DLQ</button>
           <button onclick="load()" class="px-3 py-1.5 bg-slate-200 rounded text-sm font-medium">Refresh</button>
         </div>
       </div>
       <div id="kpis" class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6"></div>
       <h2 class="text-lg font-semibold mb-2">Dead-Letter Queue</h2>
       <div id="dlq" class="bg-white rounded shadow p-4 mb-6"></div>
       <h2 class="text-lg font-semibold mb-2">Activity Logs</h2>
       <div id="logs" class="bg-white rounded shadow p-4"></div>
     </div>
     <script>
       async function load() {
         const [s, j, l] = await Promise.all([
           fetch('/api/wms/stats').then(r => r.json()),
           fetch('/api/wms/jobs?status=dead_letter').then(r => r.json()),
           fetch('/api/wms/activity-logs?limit=20').then(r => r.json())
         ]);
         document.getElementById('kpis').innerHTML =
           '<div class="bg-white p-4 rounded shadow"><div class="text-xs text-slate-500">Orders Synced</div><div class="text-2xl font-bold">' + s.ordersSynced + '</div></div>' +
           '<div class="bg-white p-4 rounded shadow"><div class="text-xs text-slate-500">Pending Jobs</div><div class="text-2xl font-bold">' + s.pendingJobs + '</div></div>' +
           '<div class="bg-white p-4 rounded shadow"><div class="text-xs text-slate-500">Dead-Letter Jobs</div><div class="text-2xl font-bold text-red-600">' + s.deadLetterJobs + '</div></div>';
         document.getElementById('dlq').innerHTML = j.jobs.length ? j.jobs.map(job =>
           '<div class="flex justify-between items-center border-b py-2 last:border-b-0"><div><b>#' + job.id + ' ' + job.job_type + '</b><div class="text-xs text-red-600">' + (job.last_error || '') + '</div></div>' +
           '<button onclick="replay(' + job.id + ')" class="px-3 py-1 bg-black text-white rounded text-sm">Replay</button></div>'
         ).join('') : '<p class="text-sm text-slate-500">No dead-letter jobs.</p>';
         document.getElementById('logs').innerHTML = l.logs.length ? l.logs.map(x =>
           '<div class="text-sm border-b py-1 last:border-b-0"><b>' + x.action + '</b> (' + x.entity_type + ' #' + x.entity_id + ') — ' + new Date(x.created_at).toLocaleString() + '</div>'
         ).join('') : '<p class="text-sm text-slate-500">No activity logs yet.</p>';
       }
       async function replay(id) {
         await fetch('/api/wms/jobs/' + id + '/replay', { method: 'POST' });
         load();
       }
       async function replayAll() {
         await fetch('/api/wms/jobs/replay-all-dead-letter', { method: 'POST' });
         load();
       }
       load();
     </script>
   </body>
   </html>`);
   });
   ```
4. Start the server (`npm run dev`), open `http://localhost:3000/admin` in your browser, and click **Replay** on your Day 147 `dead_letter` job.

**Expected Output / How to Verify It Worked:**
- Opening `http://localhost:3000/admin` shows KPI counters, the Dead-Letter table, and the Activity Logs feed.
- Clicking **Replay** returns `{ "replayed": true }`, moves the job back to `pending` with `attempts = 0`, and adds a `job_replayed` row to `activity_logs`.

#### 3b. Exact Expected Terminal / Browser Output
```json
// POST http://localhost:3000/api/wms/jobs/1/replay
{
  "replayed": true,
  "job": {
    "id": 1,
    "job_type": "orders/paid",
    "status": "pending",
    "attempts": 0,
    "max_attempts": 5,
    "last_error": null
  }
}
```
```text
# psql "$DATABASE_URL" -c "SELECT actor, action, entity_type, entity_id FROM activity_logs ORDER BY id DESC LIMIT 1;"
 actor |    action    | entity_type | entity_id
-------+--------------+-------------+-----------
 admin | job_replayed | sync_job    | 1
```

#### 4. 40-Minute Solo Practice Challenge
Add `GET /api/wms/activity-logs/export` that sets `Content-Type: text/csv` and `Content-Disposition: attachment; filename="velora-wms-audit.csv"` and streams the latest 500 `activity_logs` rows as properly escaped CSV.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this route to `velora-wms/src/routes/adminApi.ts`:
```ts
function csvCell(value: unknown): string {
  const str = typeof value === "string" ? value : JSON.stringify(value ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

adminRouter.get("/activity-logs/export", async (_req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, actor, action, entity_type, entity_id, details, created_at
       FROM activity_logs
       ORDER BY created_at DESC
       LIMIT 500`
    );

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="velora-wms-audit.csv"');

    res.write("id,actor,action,entity_type,entity_id,details,created_at\n");
    for (const row of rows) {
      const line = [
        row.id,
        csvCell(row.actor),
        csvCell(row.action),
        csvCell(row.entity_type),
        csvCell(row.entity_id),
        csvCell(row.details),
        csvCell(new Date(row.created_at).toISOString()),
      ].join(",");
      res.write(line + "\n");
    }
    res.end();
  } catch (err) {
    next(err);
  }
});
```
Test it with:
```bash
curl -i http://localhost:3000/api/wms/activity-logs/export
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Replaying a job without resetting `attempts = 0`.  
  **Fix:** If `attempts` is already `5`, the worker will immediately mark it `dead_letter` again on the next failure! Always reset `attempts = 0` and `run_at = NOW()`.
- **Mistake:** Logging sensitive customer PII (passwords, full credit cards) in `activity_logs`.  
  **Fix:** Log IDs, SKUs, statuses, and error messages only.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `activity_logs` table exists:**
   ```bash
   psql "$DATABASE_URL" -c "\d activity_logs"
   ```
2. **Inspect dead-letter jobs via API and browser:**
   ```bash
   curl -s "http://localhost:3000/api/wms/jobs?status=dead_letter"
   ```
   Open `http://localhost:3000/admin` in your browser and confirm the KPI cards and Dead-Letter Queue list render.
3. **Replay a job and verify `attempts` reset + audit log:**
   Click **Replay** in `/admin` (or run `curl -s -X POST http://localhost:3000/api/wms/jobs/1/replay`), then check:
   ```bash
   psql "$DATABASE_URL" -c "SELECT actor, action, entity_id, created_at FROM activity_logs ORDER BY id DESC LIMIT 5;"
   ```
   If `/admin` shows blank cards, open Browser DevTools → Console/Network to verify `/api/wms/stats` returns `200 OK` and `adminRouter` is mounted at `/api/wms`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** When an API integration fails at 2 AM, merchants and ops managers need a clear dashboard to see what broke, who changed what, and a one-click button to replay failed jobs. Building observability and audit logs reduces support tickets and justifies higher retainer fees.
- **3-Question Quick Quiz:**
  1. What is the purpose of a dead-letter replay endpoint (`POST /api/wms/jobs/:id/replay`) in a production WMS?
  2. Why should replaying a `dead_letter` job reset `attempts` to `0` and write an entry to `activity_logs`?
  3. Why is streaming `activity_logs` as a CSV useful for enterprise Shopify clients?

<details>
<summary>Check Quiz Answers</summary>

1. It lets operators re-queue failed jobs after the underlying issue (like an expired token or downstream outage) is fixed, without losing orders or inventory updates.
2. Resetting `attempts` gives the job a fresh retry budget, and `activity_logs` preserves an audit trail of who triggered the recovery and when.
3. Finance, compliance, and operations teams frequently need downloadable CSV audit trails for troubleshooting and external reporting.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: replay `dead_letter` job | Resets `attempts = 0`, `run_at = NOW()`, re-queues job, and writes `activity_logs` audit row | `curl -X POST http://localhost:3000/api/wms/jobs/1/replay` and check `activity_logs` |
| Security / PII check: audit logs & CSV export | `activity_logs` and `/api/wms/activity-logs/export` exclude passwords, tokens, and full PII | Inspect `/api/wms/activity-logs/export` headers & rows for IDs/SKUs only |
| Edge / error case: replay non-existent or already-queued job | Returns `404` or `409` JSON without crashing worker or duplicating queue items | `curl -i -X POST http://localhost:3000/api/wms/jobs/999999/replay` |

```bash
git status
git add .
git commit -m "Day 148: add dead-letter replay endpoint, activity logs, and WMS recovery UI"
```

#### 6. End-of-Day Checklist
- [ ] `activity_logs` table recording syncs, errors, and manual replays
- [ ] `POST /api/wms/jobs/:id/replay` resets and re-queues dead-letter jobs
- [ ] WMS Admin Dashboard displays KPIs, failed jobs, Replay button, and Activity Logs

---

### Day 149 — WooCommerce-to-Shopify Product Migration Script

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how WooCommerce exports simple vs. variable products and how Shopify's modern `productSet` GraphQL mutation creates products, options, and variants atomically.
- **00:40–01:00 (20m) Official Docs:** Read Shopify's `productSet` GraphQL mutation documentation (`ProductSetInput`, `productOptions`, `variants`).
- **01:00–02:40 (100m) Build:** Create `data/woo-sample-products.json` (5 products) and `scripts/migrate-woo-products.ts` with Zod validation, `--dry-run` flag, and live `productSet` import.
- **02:40–03:20 (40m) Solo Practice:** Strip legacy WordPress/Elementor/WPBakery shortcodes (`[vc_row]...`) and Gutenberg comments (`<!-- wp:paragraph -->`) from `descriptionHtml`.
- **03:20–03:45 (25m) Debug & Test:** Run `--dry-run` first, then import 2 sample products into VELORA tagged `migrated-woo` and verify them in Shopify Admin.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-149): woocommerce to shopify productSet migration script`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/data/woo-sample-products.json`, `velora-wms/scripts/migrate-woo-products.ts`
- **CLI Tools:** `tsx`, `npx`
- **Shopify Admin:** Products (filter by tag `migrated-woo`)
- **Shopify Docs:** `productSet` GraphQL mutation (`ProductSetInput`)

#### 1. Plain-English Explanation & Key Terms Glossary
Many \$1,000–\$3,000 freelance projects are **Platform Migrations**—moving a store from WooCommerce (WordPress) to Shopify. WooCommerce stores products with WordPress-specific fields (`slug`, `regular_price`, `categories`, `attributes`), whereas Shopify expects `handle`, `productOptions`, and `variants` via the **`productSet`** GraphQL mutation. Writing a validated transformation script eliminates manual copy-paste errors and lets you run a safe `--dry-run` before touching the live store.

**Key Terms Glossary:**
- **`productSet` Mutation:** Shopify's modern GraphQL mutation that creates or updates a product, its options, and all its variants in a single atomic call.
- **Dry Run (`--dry-run`):** Running a migration script to validate and print transformed data without writing anything to Shopify.
- **Handle Normalization:** Converting messy URL slugs into clean lowercase-hyphenated Shopify handles (`^[a-z0-9-]+$`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[WooCommerce JSON] --> [Zod Validation] --> [Normalize Handle] --> [--dry-run Preview] --> [Shopify productSet] --> [Product + Variants]
```
Imagine moving your clothes from an old closet with messy cardboard boxes into a new boutique with neat wooden hangers. Before hanging anything up, you check every shirt for stains (`Zod`), rewrite messy labels in neat marker (`normalizeHandle`), do a quick practice layout on the bed (`--dry-run`), and then hang each outfit with all its sizes together in one trip (`productSet`).

#### 2. Real Example / Code / Exact Clicks
```ts
// velora-wms/scripts/migrate-woo-products.ts
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { shopifyGraphql } from "../src/shopify/client.js";

const WooProductSchema = z.object({
  id: z.number(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string(),
  regular_price: z.string(),
  sku: z.string().min(1),
  categories: z.array(z.object({ name: z.string() })),
  attributes: z.array(z.object({ name: z.string(), options: z.array(z.string()).min(1) })),
});

function normalizeHandle(slug: string): string {
  return slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function toShopifyProductSetInput(wooRaw: unknown) {
  const woo = WooProductSchema.parse(wooRaw);
  return {
    title: woo.name,
    handle: normalizeHandle(woo.slug),
    descriptionHtml: woo.description,
    productType: woo.categories[0]?.name ?? "Apparel",
    tags: ["migrated-woo"],
    status: "ACTIVE",
    productOptions: woo.attributes.map((attr) => ({
      name: attr.name,
      values: attr.options.map((v) => ({ name: v })),
    })),
    variants: [
      {
        sku: woo.sku,
        price: woo.regular_price || "0.00",
        optionValues: woo.attributes.map((attr) => ({
          optionName: attr.name,
          name: attr.options[0],
        })),
      },
    ],
  };
}

const PRODUCT_SET_MUTATION = `
  mutation MigrateProduct($input: ProductSetInput!, $synchronous: Boolean!) {
    productSet(input: $input, synchronous: $synchronous) {
      product { id title handle }
      userErrors { field message }
    }
  }
`;

async function main() {
  const isDryRun = process.argv.includes("--dry-run");
  const filePath = path.resolve("data/woo-sample-products.json");
  const rawList = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown[];

  const seenHandles = new Set<string>();
  for (const raw of rawList.slice(0, 2)) {
    const input = toShopifyProductSetInput(raw);
    if (seenHandles.has(input.handle)) {
      console.warn(`Skipping duplicate handle: ${input.handle}`);
      continue;
    }
    seenHandles.add(input.handle);

    if (isDryRun) {
      console.log("[DRY RUN]", JSON.stringify(input, null, 2));
      continue;
    }
    const res = await shopifyGraphql(PRODUCT_SET_MUTATION, { input, synchronous: true });
    if (res.productSet.userErrors?.length) {
      console.error("Failed:", input.handle, res.productSet.userErrors);
    } else {
      console.log("Migrated:", res.productSet.product);
    }
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
```

**Line-by-Line Plain-English Walkthrough:**
- `import "dotenv/config";`: Loads `SHOPIFY_SHOP_DOMAIN` and `SHOPIFY_ADMIN_TOKEN` from `.env` automatically when you run the script with `npx tsx`.
- `const WooProductSchema = z.object({ ... })`: Defines the exact shape every WooCommerce JSON product must have before we try to transform it; if a required field like `sku` is missing, Zod throws a clear validation error immediately.
- `slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")`: Converts messy WordPress slugs (spaces, underscores, `!`) into clean Shopify handles like `velora-merino-knit-polo` with no leading or trailing hyphens.
- `productOptions: woo.attributes.map(...)`: Declares option names (like `Size`) and allowed values (like `M`)—required by Shopify's `productSet` before variants can reference them.
- `variants: [{ sku: woo.sku, price: woo.regular_price || "0.00", optionValues: ... }]`: Maps each WooCommerce SKU and price to its matching Shopify option value.
- `const seenHandles = new Set<string>();`: Tracks handles already processed in this run so duplicate slugs in the source export never cause duplicate-handle errors.
- `const isDryRun = process.argv.includes("--dry-run");`: Checks if you passed `--dry-run` in the terminal; if true, prints the transformed JSON without calling Shopify.
- `shopifyGraphql(PRODUCT_SET_MUTATION, { input, synchronous: true })`: Sends the transformed product to Shopify and waits for immediate confirmation (`synchronous: true`).
- `main().catch(...)`: Ensures unhandled errors log cleanly and exit with status code `1` so CI/scripts know the migration failed.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-wms/data/woo-sample-products.json` with all 5 sample WooCommerce products:
   ```json
   [
     {
       "id": 101,
       "name": "Velora Merino Knit Polo",
       "slug": "Velora Merino Knit Polo!",
       "description": "<!-- wp:paragraph --><p>Breathable 100% merino wool knit polo.</p><!-- /wp:paragraph -->",
       "regular_price": "78.00",
       "sku": "WOO-POLO-BLK-M",
       "categories": [{ "name": "Shirts" }],
       "attributes": [{ "name": "Size", "options": ["M"] }]
     },
     {
       "id": 102,
       "name": "Velora Heavyweight Overshirt",
       "slug": "velora_heavyweight_overshirt",
       "description": "[vc_row][vc_column]<p>Structured 12oz organic cotton twill overshirt.</p>[/vc_column][/vc_row]",
       "regular_price": "115.00",
       "sku": "WOO-OVER-OLV-L",
       "categories": [{ "name": "Outerwear" }],
       "attributes": [{ "name": "Size", "options": ["L"] }]
     },
     {
       "id": 103,
       "name": "Velora Pleated Wool Trousers",
       "slug": "velora-pleated-wool-trousers",
       "description": "<!-- wp:paragraph --><p>Tailored relaxed-fit Italian wool trousers.</p><!-- /wp:paragraph -->",
       "regular_price": "145.00",
       "sku": "WOO-TRSR-CHR-32",
       "categories": [{ "name": "Trousers" }],
       "attributes": [{ "name": "Size", "options": ["32"] }]
     },
     {
       "id": 104,
       "name": "Velora Suede Minimalist Sneaker",
       "slug": "Velora Suede Sneaker 2026",
       "description": "[vc_row]<p>Handcrafted calfskin suede court sneaker with Vibram sole.</p>[/vc_row]",
       "regular_price": "195.00",
       "sku": "WOO-SHOE-SND-42",
       "categories": [{ "name": "Footwear" }],
       "attributes": [{ "name": "Size", "options": ["42"] }]
     },
     {
       "id": 105,
       "name": "Velora Cashmere Beanie",
       "slug": "velora--cashmere--beanie",
       "description": "<p>Ribbed 100% Grade-A Mongolian cashmere knit beanie.</p>",
       "regular_price": "55.00",
       "sku": "WOO-ACCS-OAT-OS",
       "categories": [{ "name": "Accessories" }],
       "attributes": [{ "name": "Size", "options": ["One Size"] }]
     }
   ]
   ```
2. Create `velora-wms/scripts/migrate-woo-products.ts` using the complete code from Section 2.
3. Run the dry-run validation first:
   ```bash
   npx tsx scripts/migrate-woo-products.ts --dry-run
   ```
4. Run the live migration for the first 2 products:
   ```bash
   npx tsx scripts/migrate-woo-products.ts
   ```

**Expected Output / How to Verify It Worked:**
- `--dry-run` prints clean `ProductSetInput` objects with normalized handles (`velora-merino-knit-polo`) and zero Zod errors.
- Live run prints `Migrated: { id: 'gid://shopify/Product/...', title: 'Velora Merino Knit Polo', handle: 'velora-merino-knit-polo' }`, and both products appear in VELORA Admin under the `migrated-woo` tag.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx tsx scripts/migrate-woo-products.ts --dry-run
[DRY RUN] {
  "title": "Velora Merino Knit Polo",
  "handle": "velora-merino-knit-polo",
  "descriptionHtml": "<!-- wp:paragraph --><p>Breathable 100% merino wool knit polo.</p><!-- /wp:paragraph -->",
  "productType": "Shirts",
  "tags": ["migrated-woo"],
  "status": "ACTIVE",
  "productOptions": [{ "name": "Size", "values": [{ "name": "M" }] }],
  "variants": [{ "sku": "WOO-POLO-BLK-M", "price": "78.00", "optionValues": [{ "optionName": "Size", "name": "M" }] }]
}

$ npx tsx scripts/migrate-woo-products.ts
Migrated: { id: 'gid://shopify/Product/8941203456123', title: 'Velora Merino Knit Polo', handle: 'velora-merino-knit-polo' }
Migrated: { id: 'gid://shopify/Product/8941203488891', title: 'Velora Heavyweight Overshirt', handle: 'velora-heavyweight-overshirt' }
```

#### 4. 40-Minute Solo Practice Challenge
Add a `cleanWordPressHtml(html: string)` helper that strips WordPress shortcodes (`\[/?vc_[^\]]*\]`) and Gutenberg block comments (`<!--\s*/?wp:[^>]*-->`) before passing `descriptionHtml` to Shopify.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add `cleanWordPressHtml` to `velora-wms/scripts/migrate-woo-products.ts` and call it inside `toShopifyProductSetInput`:
```ts
export function cleanWordPressHtml(html: string): string {
  return html
    .replace(/<!--\s*\/?wp:[^>]*-->/gi, "")
    .replace(/\[\/?(?:vc_|et_pb_|elementor-)[^\]]*\]/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
```
Inside `toShopifyProductSetInput`:
```ts
descriptionHtml: cleanWordPressHtml(woo.description),
```
Verify with:
```bash
npx tsx scripts/migrate-woo-products.ts --dry-run
```
Confirm `descriptionHtml` outputs `"<p>Breathable 100% merino wool knit polo.</p>"` and `"<p>Structured 12oz organic cotton twill overshirt.</p>"` with zero `[vc_row]` or `<!-- wp:paragraph -->` artifacts.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Importing products with duplicate `handle` values.  
  **Fix:** Normalize handles and track a `Set<string>` of seen handles before calling `productSet`.
- **Mistake:** Forgetting `productOptions` when creating variants in `productSet`.  
  **Fix:** Shopify's `productSet` requires `productOptions` to declare every option name/value used in `variants[].optionValues`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run dry-run validation first (zero Shopify writes):**
   ```bash
   npx tsx scripts/migrate-woo-products.ts --dry-run
   ```
   Confirm valid JSON prints with normalized `handle` values (`velora-merino-knit-polo`, `velora-heavyweight-overshirt`) and zero Zod errors.
2. **Run live migration for the first 2 products:**
   ```bash
   npx tsx scripts/migrate-woo-products.ts
   ```
   Confirm `Migrated: { id: 'gid://shopify/Product/...', ... }` prints for both.
3. **Verify in Shopify Admin:**
   Open Shopify Admin → **Products**, filter by tag `migrated-woo`, and confirm title, SKU, price, and description match. If `productSet` returns `write_products` permission error, update your Admin API token scopes.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Store migrations from WooCommerce to Shopify are one of the highest-demand freelance services ($1,500–$10,000+ per project). Automated `productSet` scripts with `--dry-run` safety and HTML cleanup save weeks of manual data entry and prevent broken product pages.
- **3-Question Quick Quiz:**
  1. Why is Shopify's `productSet` GraphQL mutation ideal for migrating variable products from WooCommerce?
  2. What is the purpose of running a migration script with a `--dry-run` flag before importing live data?
  3. Why must legacy WordPress shortcodes (`[vc_row]...`) and Gutenberg comments (`<!-- wp:paragraph -->`) be stripped from `descriptionHtml`?

<details>
<summary>Check Quiz Answers</summary>

1. `productSet` creates or updates the product, its options (e.g., Size, Color), and its variants atomically in a single GraphQL call.
2. `--dry-run` validates and transforms all source records with Zod locally so you can catch missing SKUs or malformed fields before mutating the live Shopify catalog.
3. Shopify does not render WordPress shortcodes, so leaving them in causes raw bracketed markup to appear on the storefront.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: WooCommerce JSON to `productSet` | Transforms simple & variable products via Zod and creates/updates them atomically in VELORA | Run migration script against sample JSON and verify products in Shopify Admin |
| Migration check: `--dry-run` mode | Validates all records with Zod and prints diff/summary with zero Shopify API mutations | Run `npx tsx scripts/migrate-products.ts --dry-run` and confirm 0 writes |
| Edge / error case: malformed price or missing SKU | Zod validation catches invalid item, logs structured error, and continues remaining batch | Pass a product with negative/non-numeric price and verify graceful skip + log |

```bash
git status
git add .
git commit -m "Day 149: build WooCommerce-to-Shopify productSet migration script with dry-run"
```

#### 6. End-of-Day Checklist
- [ ] Sample WooCommerce JSON dataset created
- [ ] Migration script transforms & validates products with Zod
- [ ] `--dry-run` mode verified + live `productSet` test succeeded in VELORA

---

### Day 150 — Customer Migration & Bulk 301 URL Redirects (`urlRedirectCreate`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand why 301 Permanent Redirects protect Google SEO rankings during migrations and why hashed customer passwords cannot be migrated.
- **00:40–01:00 (20m) Official Docs:** Read Shopify's `urlRedirectCreate` and `customerCreate` GraphQL docs.
- **01:00–02:40 (100m) Build:** Create `data/woo-redirects.csv` (10 URLs), write `scripts/create-redirects.ts` using `urlRedirectCreate`, and write `scripts/migrate-woo-customers.ts` using `customerCreate`.
- **02:40–03:20 (40m) Solo Practice:** Make `create-redirects.ts` idempotent by querying `urlRedirects(first: 1, query: ...)` before creating.
- **03:20–03:45 (25m) Debug & Test:** Visit `https://your-velora-store.myshopify.com/product/...` in Incognito and verify the 301 redirect lands on `/products/...`.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-150): bulk 301 url redirects and customer migration`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/data/woo-redirects.csv`, `velora-wms/scripts/create-redirects.ts`, `velora-wms/scripts/migrate-woo-customers.ts`
- **CLI Tools:** `tsx`, `curl`
- **Shopify Admin:** Online Store → Navigation → URL Redirects · Customers (tag `migrated-woo`)
- **Browser:** Chrome/Edge Incognito window + DevTools Network tab

#### 1. Plain-English Explanation & Key Terms Glossary
When a store moves from WooCommerce to Shopify, two things break if you aren't careful:
1. **SEO Rankings**: On WooCommerce, a product lived at `/product/obsidian-tee/`. On Shopify, it lives at `/products/obsidian-tee`. If Google or a customer clicks the old link and gets a `404 Not Found`, Google drops the store's ranking! A **301 Permanent Redirect** tells browsers & Google: *"This page moved permanently to `/products/obsidian-tee`."*
2. **Customer Passwords**: You **cannot** migrate hashed passwords from WooCommerce to Shopify (different encryption). Instead, you migrate customer names, emails, and addresses via `customerCreate`, and send an **"Activate Your Account"** invite email at launch.

**Key Terms Glossary:**
- **301 Permanent Redirect:** An HTTP status code (`301`) that transfers SEO link equity from an old URL path to a new URL path.
- **`urlRedirectCreate`:** Shopify Admin GraphQL mutation that registers a relative path redirect (`path` → `target`).
- **`customerCreate`:** Shopify Admin GraphQL mutation for importing customer profiles and addresses.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Old Woo URL /product/tee] --> [urlRedirectCreate] --> [HTTP 301 Permanent] --> [New Shopify /products/tee]
```
When a favorite pizza shop moves two blocks down the street, they tape a big sign on the old front door saying: *"We moved permanently! Walk to 45 Main St!"* A **301 Redirect** is that sign for Google and browsers—so nobody hits a locked door (`404 Not Found`), and all your regular customers still find you.

#### 2. Real Example / Code / Exact Clicks
```ts
// velora-wms/scripts/create-redirects.ts
import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { shopifyGraphql } from "../src/shopify/client.js";

const CREATE_REDIRECT = `
  mutation CreateRedirect($urlRedirect: UrlRedirectInput!) {
    urlRedirectCreate(urlRedirect: $urlRedirect) {
      urlRedirect { id path target }
      userErrors { field message }
    }
  }
`;

async function main() {
  const csvPath = path.resolve("data/woo-redirects.csv");
  const lines = fs.readFileSync(csvPath, "utf8").trim().split(/\r?\n/).slice(1);

  for (const line of lines) {
    const [oldPath, target] = line.split(",").map((s) => s.trim());
    if (!oldPath || !target) continue;

    const res = await shopifyGraphql(CREATE_REDIRECT, {
      urlRedirect: { path: oldPath, target },
    });

    if (res.urlRedirectCreate.userErrors?.length) {
      console.warn(`Skipped ${oldPath}:`, res.urlRedirectCreate.userErrors[0].message);
    } else {
      console.log(`Redirect created: ${oldPath} -> ${target}`);
    }
  }
}

main().catch((err) => {
  console.error("Redirect creation failed:", err);
  process.exit(1);
});
```

**Line-by-Line Plain-English Walkthrough:**
- `import "dotenv/config";`: Loads `SHOPIFY_SHOP_DOMAIN` and `SHOPIFY_ADMIN_TOKEN` from `.env` before calling Shopify's Admin API.
- `fs.readFileSync(csvPath, "utf8").trim().split(/\r?\n/).slice(1)`: Reads the CSV file, handles both Windows (`\r\n`) and Unix (`\n`) line endings, and `.slice(1)` skips the `path,target` header row.
- `const [oldPath, target] = line.split(",").map((s) => s.trim());`: Splits each CSV line at the comma and trims whitespace to get the old URL path and new Shopify target path.
- `if (!oldPath || !target) continue;`: Safely skips any malformed or empty row.
- `shopifyGraphql(CREATE_REDIRECT, { urlRedirect: { path: oldPath, target } })`: Calls Shopify's `urlRedirectCreate` mutation to register a permanent `301` redirect in your store.
- `if (res.urlRedirectCreate.userErrors?.length)`: Logs a friendly warning (for example, if the redirect already exists) instead of crashing the rest of the CSV batch.
- `main().catch(...)`: Catches network or auth errors cleanly and exits with code `1`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-wms/data/woo-redirects.csv`:
   ```csv
   path,target
   /product/obsidian-tee,/products/obsidian-tee
   /product/essential-crewneck,/products/essential-crewneck
   /product/merino-knit-polo,/products/velora-merino-knit-polo
   /product-category/shirts,/collections/shirts
   /product-category/outerwear,/collections/outerwear
   /product-category/trousers,/collections/trousers
   /product-category/footwear,/collections/footwear
   /about-us,/pages/about
   /shipping-returns,/policies/refund-policy
   /contact-us,/pages/contact
   ```
2. Create `velora-wms/scripts/create-redirects.ts` from Section 2 and run:
   ```bash
   npx tsx scripts/create-redirects.ts
   ```
3. Create `velora-wms/scripts/migrate-woo-customers.ts` and run it:
   ```ts
   import "dotenv/config";
   import { shopifyGraphql } from "../src/shopify/client.js";

   const CUSTOMER_CREATE = `
     mutation CreateCustomer($input: CustomerInput!) {
       customerCreate(input: $input) {
         customer { id email firstName lastName }
         userErrors { field message }
       }
     }
   `;

   const sampleCustomers = [
     {
       firstName: "Aarav",
       lastName: "Malik",
       email: "aarav.migrated@example.com",
       tags: ["migrated-woo"],
       addresses: [{ address1: "742 Evergreen Terrace", city: "Austin", province: "TX", zip: "78701", country: "US" }],
     },
     {
       firstName: "Zainab",
       lastName: "Khan",
       email: "zainab.migrated@example.com",
       tags: ["migrated-woo"],
       addresses: [{ address1: "120 Market St", city: "San Francisco", province: "CA", zip: "94105", country: "US" }],
     },
   ];

   async function main() {
     for (const input of sampleCustomers) {
       const res = await shopifyGraphql(CUSTOMER_CREATE, { input });
       console.log(res.customerCreate.userErrors?.length ? res.customerCreate.userErrors : res.customerCreate.customer);
     }
   }
   main();
   ```
   ```bash
   npx tsx scripts/migrate-woo-customers.ts
   ```
4. Open `https://<your-velora-store>.myshopify.com/product/obsidian-tee` in an Incognito browser tab.

**Expected Output / How to Verify It Worked:**
- Script logs `Redirect created: /product/... -> /products/...` for all 10 rows.
- Visiting `/product/obsidian-tee` in Chrome redirects immediately to `/products/obsidian-tee` (HTTP `301` visible in DevTools Network tab).

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx tsx scripts/create-redirects.ts
Redirect created: /product/obsidian-tee -> /products/obsidian-tee
Redirect created: /product/essential-crewneck -> /products/essential-crewneck
...

$ curl -I https://velora-dev.myshopify.com/product/obsidian-tee
HTTP/2 301
location: https://velora-dev.myshopify.com/products/obsidian-tee
```

#### 4. 40-Minute Solo Practice Challenge
Make `create-redirects.ts` idempotent: query `urlRedirects(first: 1, query: "path:${path}")` first and skip creation if `edges.length > 0`, logging `Already exists: ${path}`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `velora-wms/scripts/create-redirects.ts`:
```ts
import "dotenv/config";
import fs from "node:fs";
import { shopifyGraphql } from "../src/shopify/client.js";

const FIND_REDIRECT = `
  query FindRedirect($query: String!) {
    urlRedirects(first: 1, query: $query) {
      edges {
        node { id path target }
      }
    }
  }
`;

const CREATE_REDIRECT = `
  mutation CreateRedirect($urlRedirect: UrlRedirectInput!) {
    urlRedirectCreate(urlRedirect: $urlRedirect) {
      urlRedirect { id path target }
      userErrors { field message }
    }
  }
`;

async function main() {
  const lines = fs.readFileSync("data/woo-redirects.csv", "utf8").trim().split("\n").slice(1);
  for (const line of lines) {
    const [path, target] = line.split(",").map((s) => s.trim());
    if (!path || !target) continue;

    const existing = await shopifyGraphql(FIND_REDIRECT, { query: `path:${path}` });
    if (existing.urlRedirects?.edges?.length > 0) {
      console.log(`Already exists: ${path} -> ${existing.urlRedirects.edges[0].node.target}`);
      continue;
    }

    const res = await shopifyGraphql(CREATE_REDIRECT, { urlRedirect: { path, target } });
    if (res.urlRedirectCreate.userErrors?.length) {
      console.warn(`Skipped ${path}:`, res.urlRedirectCreate.userErrors[0].message);
    } else {
      console.log(`Redirect created: ${path} -> ${target}`);
    }
  }
}

main();
```
Run `npx tsx scripts/create-redirects.ts` twice and confirm the second run logs `Already exists:` for every row.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving the domain name inside `path` (e.g., `https://oldsite.com/product/tee`).  
  **Fix:** `path` must be a **relative path** starting with `/` (e.g., `/product/tee`).
- **Mistake:** Ignoring trailing slashes (`/product/tee/` vs `/product/tee`).  
  **Fix:** Test both in your browser DevTools Network tab to confirm 301 behavior.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run the redirect creation and customer migration scripts:**
   ```bash
   npx tsx scripts/create-redirects.ts
   npx tsx scripts/migrate-woo-customers.ts
   ```
2. **Verify the `301` redirect status via `curl`:**
   ```bash
   curl -I https://<your-velora-store>.myshopify.com/product/obsidian-tee
   ```
   Look for `HTTP/2 301` (or `302` if storefront password is enabled—disable storefront password or test in an authenticated browser session) and `location: .../products/obsidian-tee`.
3. **Verify in Shopify Admin:**
   Check **Content → Menus → URL Redirects** (or **Online Store → Navigation → View URL redirects**) and **Customers** (search `migrated-woo`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** A migration that breaks old Google-indexed URLs can wipe out 50%+ of a client's organic traffic overnight. Delivering automated `urlRedirectCreate` 301 redirects alongside customer migration protects the client's SEO revenue from day one.
- **3-Question Quick Quiz:**
  1. Why can't hashed customer passwords be migrated directly from WooCommerce to Shopify?
  2. How do 301 redirects (`urlRedirectCreate`) protect a store's SEO during a platform migration?
  3. How can you make `scripts/create-redirects.ts` idempotent if it needs to be re-run?

<details>
<summary>Check Quiz Answers</summary>

1. WooCommerce and Shopify use incompatible, one-way password hashing systems and Shopify does not expose an API to import raw password hashes; customers must activate or reset their passwords.
2. 301 Permanent Redirects tell search engines and browsers that an old URL (like `/product/shirt`) has permanently moved to the new Shopify path (`/products/shirt`), preserving search rankings and preventing 404s.
3. Query `urlRedirects(first: 1, query: ...)` for the source path first and skip creation if the redirect already exists.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: bulk 301 redirects & customer import | `urlRedirectCreate` maps `/product/...` to `/products/...` and `customerCreate` imports customers | Visit `/product/<slug>` on storefront and verify `301` redirect to `/products/<slug>` |
| Migration check: idempotent duplicate handling | Re-running customer or redirect migration skips existing records without throwing fatal errors | Run script twice on same CSV/JSON and verify 0 duplicate failures |
| Edge / error case: invalid email or redirect loop | Shopify `userErrors` captured per row, logged cleanly, and skipped without aborting batch | Include a malformed email and self-referencing path in test input |

```bash
git status
git add .
git commit -m "Day 150: add customer migration and bulk 301 urlRedirectCreate script"
```

#### 6. End-of-Day Checklist
- [ ] Bulk 301 URL redirects created in VELORA via `urlRedirectCreate`
- [ ] Visiting old `/product/...` URLs redirects cleanly to `/products/...`
- [ ] Test customer migration script verified with `customerCreate`

---

### Day 151 — CRM & Accounting Integration Workers (`orders/paid` & `refunds/create`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand the Outbox Pattern for reliable CRM (HubSpot/Klaviyo) and Accounting (Xero/QuickBooks) integrations.
- **00:40–01:00 (20m) Official Docs:** Review Shopify `orders/paid` and `refunds/create` webhook payload structures.
- **01:00–02:40 (100m) Build:** Add `external_sync_outbox` table, create `src/workers/crmAccountingWorker.ts`, enqueue CRM + Accounting jobs on `orders/paid`, handle `refunds/create`, and add an Outbox tab to `/admin`.
- **02:40–03:20 (40m) Solo Practice:** Add Zod-validated `subtotal`, `taxAmount`, and `shippingAmount` breakdown to `invoicePayload`.
- **03:20–03:45 (25m) Debug & Test:** Send test `orders/paid` and `refunds/create` webhooks and inspect `external_sync_outbox` in `/admin`.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-151): crm and accounting outbox workers`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/workers/crmAccountingWorker.ts`, `velora-wms/src/queue/runWorker.ts`, `velora-wms/src/routes/adminApi.ts`
- **CLI Tools:** `psql`, `curl`, `tsx`
- **Local URLs:** `http://localhost:3000/api/wms/outbox`, `http://localhost:3000/webhooks/shopify`

#### 1. Plain-English Explanation & Key Terms Glossary
Enterprise stores connect Shopify to two more critical systems:
- **CRM (HubSpot / Klaviyo):** Tracks customer lifetime value (LTV), VIP tags (`Spent >= $200`), and post-purchase email flows.
- **Accounting (Xero / QuickBooks):** Records an official **Invoice** (`ACCREC`) when an order is paid (`orders/paid`), and a **Credit Note** (`ACCRECCREDIT`) when an order is refunded (`refunds/create`).

Using the **Outbox Pattern**, your worker writes the exact formatted payload into `external_sync_outbox` so it can be inspected, audited, and delivered reliably.

**Key Terms Glossary:**
- **Outbox Pattern:** Storing outbound integration events in a local database table before/during dispatch so nothing is ever lost if a third-party CRM/accounting API is down.
- **Credit Note (`ACCRECCREDIT`):** An accounting document that reverses revenue when a refund is issued.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[orders/paid]    --> [Worker] --> [external_sync_outbox] --> [CRM VIP Tag + Accounting ACCREC Invoice]
[refunds/create] --> [Worker] --> [external_sync_outbox] --> [Accounting ACCRECCREDIT Credit Note]
```
Think of `external_sync_outbox` like an "Outbox" tray on a manager's desk. Whenever an order is paid or refunded, the worker writes two neat slips—one for the marketing team (`CRM`) and one for the bookkeeper (`ACCOUNTING`)—and drops them in the tray so nothing is forgotten even if the mail carrier is on a coffee break.

#### 2. Real Example / Code / Exact Clicks
```ts
// src/workers/crmAccountingWorker.ts
import { pool } from "../db.js";

export async function syncToCrm(order: { email: string; totalPrice: number; orderNumber: string }) {
  const tier = order.totalPrice >= 200 ? "VIP" : "Standard";
  const crmPayload = {
    email: order.email,
    properties: {
      last_order_number: order.orderNumber,
      last_order_amount: order.totalPrice,
      customer_tier: tier,
    },
  };
  await pool.query(
    `INSERT INTO external_sync_outbox (target_system, event_type, payload, synced_at)
     VALUES ('CRM', 'contact_upsert', $1, NOW())`,
    [JSON.stringify(crmPayload)]
  );
}

export async function syncToAccounting(
  eventType: "invoice_create" | "credit_note_create",
  orderNumber: string,
  amount: number
) {
  const invoicePayload = {
    documentType: eventType === "invoice_create" ? "ACCREC" : "ACCRECCREDIT",
    reference: orderNumber,
    total: Math.abs(amount),
    currency: "USD",
  };
  await pool.query(
    `INSERT INTO external_sync_outbox (target_system, event_type, payload, synced_at)
     VALUES ('ACCOUNTING', $1, $2, NOW())`,
    [eventType, JSON.stringify(invoicePayload)]
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- `const tier = order.totalPrice >= 200 ? "VIP" : "Standard";`: Segments high-value customers (`$200+`) automatically as `"VIP"` before sending to the CRM.
- `INSERT INTO external_sync_outbox (target_system, event_type, payload, synced_at) VALUES ('CRM', 'contact_upsert', $1, NOW())`: Saves the formatted HubSpot/Klaviyo contact payload into our local outbox table so it's never lost if the CRM API is temporarily offline.
- `documentType: eventType === "invoice_create" ? "ACCREC" : "ACCRECCREDIT"`: Uses standard accounting codes—`ACCREC` (Accounts Receivable Invoice) for paid orders and `ACCRECCREDIT` (Credit Note) for refunds.
- `total: Math.abs(amount)`: Ensures the accounting amount is always a positive number (since credit notes already represent a reversal).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `external_sync_outbox` to `velora-wms/schema.sql` and apply it:
   ```sql
   CREATE TABLE IF NOT EXISTS external_sync_outbox (
     id SERIAL PRIMARY KEY,
     target_system TEXT NOT NULL,
     event_type TEXT NOT NULL,
     payload JSONB NOT NULL,
     synced_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Create `velora-wms/src/workers/crmAccountingWorker.ts` from Section 2.
3. Update `processJob(job)` in `velora-wms/src/queue/runWorker.ts` to call `syncToCrm` and `syncToAccounting` on `orders/paid`, and handle `refunds/create`:
   ```ts
   // velora-wms/src/queue/runWorker.ts
   import "dotenv/config";
   import { pool } from "../db.js";
   import { ingestPaidOrder } from "../workers/orderWorker.js";
   import { syncToCrm, syncToAccounting } from "../workers/crmAccountingWorker.js";

   interface SyncJob {
     id: number;
     job_type: string;
     payload: any;
     attempts: number;
     max_attempts: number;
   }

   export async function processJob(job: SyncJob) {
     if (job.job_type === "orders/paid") {
       await ingestPaidOrder(job.payload);
       const orderNumber = String(job.payload.name ?? `#${job.payload.id}`);
       const totalPrice = Number(job.payload.total_price ?? 0);

       await syncToCrm({
         email: String(job.payload.email ?? ""),
         totalPrice,
         orderNumber,
       });
       await syncToAccounting("invoice_create", orderNumber, totalPrice);
     } else if (job.job_type === "refunds/create") {
       const transactions = Array.isArray(job.payload.transactions) ? job.payload.transactions : [];
       const refundTotal = transactions.reduce(
         (sum: number, tx: { amount?: string | number }) => sum + Number(tx.amount ?? 0),
         0
       );
       await syncToAccounting("credit_note_create", `REFUND-${job.payload.order_id}`, refundTotal);
     } else {
       console.log(`Skipping unhandled job_type: ${job.job_type}`);
     }
   }

   async function runOnce() {
     const { rows } = await pool.query<SyncJob>(
       `UPDATE sync_jobs
        SET status = 'processing', updated_at = NOW()
        WHERE id = (
          SELECT id FROM sync_jobs
          WHERE status = 'pending' AND run_at <= NOW()
          ORDER BY id ASC
          LIMIT 1
          FOR UPDATE SKIP LOCKED
        )
        RETURNING *`
     );
     const job = rows[0];
     if (!job) return false;

     try {
       await processJob(job);
       await pool.query(`UPDATE sync_jobs SET status = 'completed', updated_at = NOW() WHERE id = $1`, [job.id]);
     } catch (err) {
       const nextAttempts = job.attempts + 1;
       const nextStatus = nextAttempts >= job.max_attempts ? "dead_letter" : "pending";
       const delaySec = Math.pow(2, nextAttempts) * 5;
       await pool.query(
         `UPDATE sync_jobs
          SET status = $1, attempts = $2, last_error = $3, run_at = NOW() + ($4 || ' seconds')::interval, updated_at = NOW()
          WHERE id = $5`,
         [nextStatus, nextAttempts, err instanceof Error ? err.message : String(err), delaySec, job.id]
       );
     }
     return true;
   }

   async function startWorker() {
     console.log("VELORA WMS worker started...");
     while (true) {
       const didWork = await runOnce();
       if (!didWork) {
         await new Promise((r) => setTimeout(r, 1000));
       }
     }
   }

   if (process.argv[1]?.includes("runWorker")) {
     startWorker().catch((err) => {
       console.error("Worker crashed:", err);
       process.exit(1);
     });
   }
   ```
4. Add `GET /api/wms/outbox` in `src/routes/adminApi.ts`:
   ```ts
   adminRouter.get("/outbox", async (_req, res, next) => {
     try {
       const { rows } = await pool.query(`SELECT * FROM external_sync_outbox ORDER BY synced_at DESC LIMIT 50`);
       res.json({ outbox: rows });
     } catch (err) {
       next(err);
     }
   });
   ```

**Expected Output / How to Verify It Worked:**
- An `orders/paid` webhook for `$240.00` creates 2 rows in `external_sync_outbox`: `CRM/contact_upsert` (`customer_tier: "VIP"`) and `ACCOUNTING/invoice_create` (`total: 240`).
- A `refunds/create` webhook creates `ACCOUNTING/credit_note_create` (`documentType: "ACCRECCREDIT"`).

#### 3b. Exact Expected Terminal / Browser Output
```json
// GET http://localhost:3000/api/wms/outbox
{
  "outbox": [
    {
      "id": 2,
      "target_system": "ACCOUNTING",
      "event_type": "invoice_create",
      "payload": {
        "documentType": "ACCREC",
        "reference": "#1042",
        "total": 240,
        "currency": "USD"
      }
    },
    {
      "id": 1,
      "target_system": "CRM",
      "event_type": "contact_upsert",
      "payload": {
        "email": "vip@velora.dev",
        "properties": {
          "last_order_number": "#1042",
          "last_order_amount": 240,
          "customer_tier": "VIP"
        }
      }
    }
  ]
}
```

#### 4. 40-Minute Solo Practice Challenge
Parse `subtotal_price`, `total_tax`, and `total_shipping_price_set.shop_money.amount` from `orders/paid` with Zod and include `{ subtotal, taxAmount, shippingAmount, total }` inside `invoicePayload`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Define a Zod schema and breakdown helper in `velora-wms/src/workers/crmAccountingWorker.ts`:
   ```ts
   import { z } from "zod";

   const OrderMoneySchema = z.object({
     name: z.string().default("#UNKNOWN"),
     subtotal_price: z.coerce.number().default(0),
     total_tax: z.coerce.number().default(0),
     total_price: z.coerce.number().default(0),
     total_shipping_price_set: z
       .object({
         shop_money: z.object({ amount: z.coerce.number().default(0) }).optional(),
       })
       .optional(),
   });

   export async function syncOrderInvoiceWithBreakdown(rawOrderPayload: unknown) {
     const parsed = OrderMoneySchema.parse(rawOrderPayload);
     const shippingAmount = parsed.total_shipping_price_set?.shop_money?.amount ?? 0;

     const invoicePayload = {
       documentType: "ACCREC",
       reference: parsed.name,
       subtotal: parsed.subtotal_price,
       taxAmount: parsed.total_tax,
       shippingAmount,
       total: parsed.total_price,
       currency: "USD",
     };

     await pool.query(
       `INSERT INTO external_sync_outbox (target_system, event_type, payload, synced_at)
        VALUES ('ACCOUNTING', 'invoice_create', $1, NOW())`,
       [JSON.stringify(invoicePayload)]
     );
     return invoicePayload;
   }
   ```
2. Call `await syncOrderInvoiceWithBreakdown(job.payload)` inside your `orders/paid` handler in `src/queue/runWorker.ts`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Creating an accounting invoice on `orders/create` instead of `orders/paid`.  
  **Fix:** Unpaid/abandoned orders should not become accounting invoices! Use `orders/paid`.
- **Mistake:** Not handling partial refunds in `refunds/create`.  
  **Fix:** Sum `transactions[].amount` from the refund payload rather than assuming the full order total was refunded.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Apply schema and verify `external_sync_outbox` exists:**
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   psql "$DATABASE_URL" -c "\d external_sync_outbox"
   ```
2. **Start API + Worker (`npm run dev` & `npm run worker`) and send a signed `orders/paid` webhook:**
   ```bash
   npx tsx scripts/send-test-webhook.ts
   ```
3. **Inspect the outbox via API and `psql`:**
   ```bash
   curl -s http://localhost:3000/api/wms/outbox
   psql "$DATABASE_URL" -c "SELECT id, target_system, event_type, payload FROM external_sync_outbox ORDER BY id DESC LIMIT 5;"
   ```
   If `outbox` is empty, check that `scripts/send-test-webhook.ts` sent `X-Shopify-Topic: orders/paid` (not `orders/create`) and that `runWorker.ts` is running.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Growing Shopify brands rely on syncing orders and refunds to accounting tools (Xero/QuickBooks) and CRMs (HubSpot/Klaviyo) without losing financial records when a third-party API goes down. The Outbox Pattern is the industry-standard way to guarantee reliable downstream syncs.
- **3-Question Quick Quiz:**
  1. What problem does the Transactional Outbox Pattern (`external_sync_outbox`) solve when syncing orders to external CRMs or accounting apps?
  2. Why must `refunds/create` enqueue an `accounting_credit_note` (or refund adjustment) in addition to `orders/paid` creating invoices?
  3. Why should `invoicePayload` break out `subtotal`, `taxAmount`, and `shippingAmount` separately instead of sending only a single total?

<details>
<summary>Check Quiz Answers</summary>

1. It persists the outbound integration event in the same database transaction as the order, ensuring the event is never lost even if the external CRM/accounting API is temporarily unreachable.
2. Without syncing refunds, accounting ledgers overstate revenue and tax liabilities compared to actual Shopify payouts.
3. Accounting systems map product revenue, sales tax payable, and shipping income to different general-ledger accounts.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `orders/paid` & `refunds/create` | Enqueues CRM contact upsert, Accounting invoice, and credit note in `external_sync_outbox` | Trigger test `orders/paid` and `refunds/create` webhooks and inspect `/admin` |
| Security check: webhook HMAC & idempotency | Invalid HMAC returns `401`; duplicate `X-Shopify-Webhook-Id` does not double-create invoices | Send unsigned POST and duplicate webhook ID; verify `401` and single outbox row |
| Edge / error case: downstream CRM/Accounting 503 | Outbox worker records error, schedules exponential backoff retry, and preserves payload | Simulate 503 from mock CRM endpoint and check retry schedule in DB |

```bash
git status
git add .
git commit -m "Day 151: implement CRM and Accounting outbox workers for paid orders and refunds"
```

#### 6. End-of-Day Checklist
- [ ] `orders/paid` triggers CRM contact upsert + Accounting invoice creation
- [ ] `refunds/create` webhook triggers Accounting credit note creation
- [ ] Payloads visible in `external_sync_outbox` and WMS Dashboard

---

### Day 152 — Integration Testing with Vitest (Round-Trip Sync Pipeline)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand unit vs. integration testing, test database isolation, and HTTP testing with Supertest + Vitest.
- **00:40–01:00 (20m) Official Docs:** Read Vitest (`describe`, `it`, `expect`, `vi.spyOn`) and Supertest docs.
- **01:00–02:40 (100m) Build:** Install `vitest` & `supertest`, separate `src/app.ts` from `src/index.ts`, and write 4 integration tests covering HMAC, idempotency, loop prevention, and fulfillment mocking.
- **02:40–03:20 (40m) Solo Practice:** Add a 5th integration test for `POST /api/wms/jobs/:id/replay` verifying `attempts = 0` and `activity_logs` insertion.
- **03:20–03:45 (25m) Debug & Test:** Run `npx vitest run` against an isolated test DB and fix any failing assertions.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `test(day-152): vitest integration test suite`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/src/app.ts`, `velora-wms/src/index.ts`, `velora-wms/tests/integration/webhook-order.test.ts`
- **CLI Tools:** `createdb`, `psql`, `npx vitest run`
- **Test Database:** `velora_wms_test` (`postgres://postgres:postgres@localhost:5432/velora_wms_test`)

#### 1. Plain-English Explanation & Key Terms Glossary
Unit tests check one small function (like `backoffSeconds(2)`). **Integration tests** check the whole pipeline working together: *HTTP webhook → HMAC verification → Idempotency → Queue → Database → Mocked Shopify GraphQL response*.
Using **Vitest + Supertest**, you run these checks in 2 seconds before every deployment so you never ship a broken sync worker.

**Key Terms Glossary:**
- **Integration Test:** A test that verifies multiple layers (HTTP, middleware, SQL database) working together.
- **Supertest:** A library that lets you send HTTP requests directly to an Express `app` in memory without binding a port.
- **Test Isolation (`DATABASE_URL_TEST`):** Using a dedicated test database so `TRUNCATE` between tests never touches real data.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Vitest + Supertest] --> [POST /webhooks/shopify] --> [HMAC Check] --> [velora_wms_test DB] --> [Pass/Fail Report]
```
An integration test is like a fire drill in an empty practice building (`velora_wms_test`). You pull the alarm, watch the sprinklers, doors, and radios work together in 2 seconds, and reset the building before every drill—without ever soaking the real store.

#### 2. Real Example / Code / Exact Clicks
```ts
// velora-wms/tests/integration/webhook-order.test.ts
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import crypto from "node:crypto";
import request from "supertest";
import { app } from "../../src/app.js";
import { pool } from "../../src/db.js";
import { handleShopifyInventoryWebhook } from "../../src/workers/inventoryWorker.js";
import { ingestPaidOrder } from "../../src/workers/orderWorker.js";

function signPayload(body: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(body).digest("base64");
}

describe("Shopify Webhook -> WMS Integration", () => {
  beforeEach(async () => {
    await pool.query(
      "TRUNCATE processed_webhooks, sync_jobs, wms_orders, wms_order_items, wms_variants, wms_products, activity_logs RESTART IDENTITY CASCADE"
    );
  });

  afterAll(async () => {
    await pool.end();
  });

  it("rejects invalid HMAC with 401", async () => {
    const res = await request(app)
      .post("/webhooks/shopify")
      .set("Content-Type", "application/json")
      .set("X-Shopify-Webhook-Id", "wh-bad-1")
      .set("X-Shopify-Hmac-Sha256", "invalid-signature")
      .send(JSON.stringify({ id: 1 }));
    expect(res.status).toBe(401);
  });

  it("accepts valid HMAC once and ignores duplicate X-Shopify-Webhook-Id", async () => {
    const payload = JSON.stringify({
      id: 9001,
      name: "#1001",
      total_price: "89.00",
      email: "test@velora.dev",
    });
    const hmac = signPayload(payload, process.env.SHOPIFY_API_SECRET!);
    const webhookId = "wh-test-001";

    const res1 = await request(app)
      .post("/webhooks/shopify")
      .set("Content-Type", "application/json")
      .set("X-Shopify-Topic", "orders/paid")
      .set("X-Shopify-Webhook-Id", webhookId)
      .set("X-Shopify-Hmac-Sha256", hmac)
      .send(payload);

    expect(res1.status).toBe(200);

    const res2 = await request(app)
      .post("/webhooks/shopify")
      .set("Content-Type", "application/json")
      .set("X-Shopify-Topic", "orders/paid")
      .set("X-Shopify-Webhook-Id", webhookId)
      .set("X-Shopify-Hmac-Sha256", hmac)
      .send(payload);

    expect(res2.status).toBe(200);
    expect(res2.body.status).toBe("duplicate_ignored");

    const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM sync_jobs");
    expect(rows[0].count).toBe(1);
  });

  it("ignores inventory webhook when quantity already matches WMS (loop guard)", async () => {
    await pool.query(
      `INSERT INTO wms_products (shopify_product_id, title, handle)
       VALUES ('gid://shopify/Product/1', 'Obsidian Tee', 'obsidian-tee')`
    );
    await pool.query(
      `INSERT INTO wms_variants (shopify_variant_id, shopify_product_id, inventory_item_id, sku, available_qty)
       VALUES ('gid://shopify/ProductVariant/10', 'gid://shopify/Product/1', 'gid://shopify/InventoryItem/555', 'VEL-TEE-BLK-M', 12)`
    );

    const result = await handleShopifyInventoryWebhook({
      inventory_item_id: 555,
      available: 12,
    });

    expect(result.ignored).toBe(true);
    expect(result.reason).toBe("already_in_sync");
  });

  it("ingests a paid order and its line items in a single transaction", async () => {
    await ingestPaidOrder({
      id: 9002,
      name: "#1002",
      email: "buyer@velora.dev",
      total_price: "120.00",
      line_items: [
        { sku: "VEL-TEE-BLK-M", title: "Obsidian Tee", quantity: 2, price: "60.00" },
      ],
    });

    const { rows: orders } = await pool.query("SELECT order_number, total_price FROM wms_orders");
    const { rows: items } = await pool.query("SELECT sku, quantity FROM wms_order_items");

    expect(orders.length).toBe(1);
    expect(orders[0].order_number).toBe("#1002");
    expect(items.length).toBe(1);
    expect(items[0].sku).toBe("VEL-TEE-BLK-M");
    expect(items[0].quantity).toBe(2);
  });
});
```

**Line-by-Line Plain-English Walkthrough:**
- `function signPayload(body: string, secret: string)`: Helper that generates a real `X-Shopify-Hmac-Sha256` Base64 signature so our tests exercise the actual crypto verification middleware.
- `beforeEach(async () => { await pool.query("TRUNCATE ... RESTART IDENTITY CASCADE"); })`: Clears all test tables and resets auto-incrementing IDs before every single test so tests never interfere with each other.
- `afterAll(async () => { await pool.end(); })`: Closes the PostgreSQL connection pool cleanly after all tests finish so Vitest exits immediately instead of hanging.
- `await request(app).post("/webhooks/shopify")...`: Uses Supertest to fire an HTTP request directly into our Express `app` in memory without starting a TCP server.
- `expect(res.status).toBe(401)`: Asserts that a bad HMAC signature is rejected immediately.
- `expect(res2.body.status).toBe("duplicate_ignored")`: Asserts that sending the same `X-Shopify-Webhook-Id` a second time returns `200` and skips enqueueing.
- `handleShopifyInventoryWebhook({ inventory_item_id: 555, available: 12 })`: Seeds a variant with `available_qty = 12` and proves that an incoming Shopify webhook with `available: 12` is ignored (`already_in_sync`) so WMS and Shopify never enter an infinite webhook loop.
- `ingestPaidOrder(...)`: Verifies that the order header (`wms_orders`) and line items (`wms_order_items`) are both written atomically.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Install Vitest & Supertest and create an isolated test database:
   ```bash
   npm install -D vitest supertest @types/supertest
   createdb velora_wms_test
   psql postgres://postgres:postgres@localhost:5432/velora_wms_test -f schema.sql
   ```
2. Verify `velora-wms/src/app.ts` exports `app` without calling `app.listen()`, and `velora-wms/src/index.ts` imports `app` and calls `app.listen(PORT)`:
   ```ts
   // velora-wms/src/index.ts
   import "dotenv/config";
   import { app } from "./app.js";

   const port = Number(process.env.PORT ?? 3000);
   app.listen(port, () => {
     console.log(`VELORA WMS API listening on http://localhost:${port}`);
   });
   ```
3. Create `velora-wms/tests/integration/webhook-order.test.ts` with the complete 4-test suite from Section 2.
4. Run the suite against `velora_wms_test`:
   ```bash
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run
   ```

**Expected Output / How to Verify It Worked:**
- Terminal prints: `Test Files 1 passed (1)`, `Tests 4 passed (4)` in under 3 seconds.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run

 ✓ tests/integration/webhook-order.test.ts (4 tests) 312ms
   ✓ Shopify Webhook -> WMS Integration > rejects invalid HMAC with 401
   ✓ Shopify Webhook -> WMS Integration > accepts valid HMAC once and ignores duplicate X-Shopify-Webhook-Id
   ✓ Shopify Webhook -> WMS Integration > ignores inventory webhook when quantity already matches WMS (loop guard)
   ✓ Shopify Webhook -> WMS Integration > ingests a paid order and its line items in a single transaction

 Test Files  1 passed (1)
      Tests  4 passed (4)
```

#### 4. 40-Minute Solo Practice Challenge
Add a 5th test for `POST /api/wms/jobs/:id/replay`: seed a `dead_letter` job with `attempts = 5`, call `/replay`, and assert `status === 'pending'`, `attempts === 0`, and 1 matching row in `activity_logs`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this test inside `describe("Shopify Webhook -> WMS Integration", ...)` in `velora-wms/tests/integration/webhook-order.test.ts` (and include `activity_logs` in the `beforeEach` `TRUNCATE`):
```ts
  it("replays a dead_letter job, resets attempts to 0, and records activity_logs", async () => {
    const { rows: seeded } = await pool.query(
      `INSERT INTO sync_jobs (job_type, payload, status, attempts, last_error)
       VALUES ('orders/paid', '{"id": 777}', 'dead_letter', 5, 'Simulated failure')
       RETURNING id`
    );
    const jobId = seeded[0].id;

    const res = await request(app).post(`/api/wms/jobs/${jobId}/replay`);
    expect(res.status).toBe(200);
    expect(res.body.replayed).toBe(true);
    expect(res.body.job.status).toBe("pending");
    expect(res.body.job.attempts).toBe(0);

    const { rows: logs } = await pool.query(
      `SELECT action, entity_id FROM activity_logs WHERE entity_id = $1`,
      [String(jobId)]
    );
    expect(logs.length).toBe(1);
    expect(logs[0].action).toBe("job_replayed");
  });
```
Run `DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run` and verify `Tests 5 passed (5)`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Running integration tests against your live development/production database.  
  **Fix:** Use a separate `DATABASE_URL_TEST` database so `TRUNCATE` never wipes real data.
- **Mistake:** Calling `app.listen()` inside `app.ts`.  
  **Fix:** Keep `app` creation in `app.ts` and `app.listen()` in `index.ts`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Create and initialize the isolated test database:**
   ```bash
   createdb velora_wms_test
   psql postgres://postgres:postgres@localhost:5432/velora_wms_test -f schema.sql
   ```
2. **Run Vitest against `velora_wms_test`:**
   ```bash
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run
   ```
   *(On Windows PowerShell: `$env:DATABASE_URL="postgres://postgres:postgres@localhost:5432/velora_wms_test"; npx vitest run`)*
3. **Verify all tests pass without hanging:**
   Confirm `Test Files 1 passed (1)` and `Tests 4 passed (4)` (or `5 passed` after the Solo Practice). If Vitest hangs at exit, add `afterAll(async () => { await pool.end(); });` to close the Postgres connection pool.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Agencies and senior engineering teams require automated tests before approving production deployments. Being able to run Vitest + Supertest against an isolated test database proves your HMAC verification, idempotency, and loop guards actually work after every code change.
- **3-Question Quick Quiz:**
  1. Why should `src/app.ts` (Express app definition) be separated from `src/index.ts` (calling `app.listen()`)?
  2. Why must integration tests run against an isolated test database rather than your development or production database?
  3. What should a Supertest integration test verify when calling `POST /api/wms/jobs/:id/replay`?

<details>
<summary>Check Quiz Answers</summary>

1. Importing `app` in Supertest lets Vitest make in-process HTTP requests without binding to a live TCP port or triggering port-in-use conflicts.
2. Tests truncate, seed, and mutate rows on every run; using a separate test database prevents wiping real dev/prod data and keeps tests deterministic.
3. It should assert that the job status resets for retry with `attempts = 0` and that a corresponding audit row is inserted into `activity_logs`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: full Vitest round-trip suite | All 4+ integration tests (webhook -> queue -> worker -> fulfillment) pass cleanly | Run `npx vitest run` against isolated test database |
| Isolation / safety check: test DB separation | Tests run against dedicated test schema/DB and never touch production or dev data | Verify `DATABASE_URL` in `.env.test` points to isolated test DB before running |
| Edge / error case: forced worker failure & retry | Test asserts job transitions to `retry` / `dead_letter` and recovers on replay | Run failure-injection test case in Vitest and inspect assertions |

```bash
git status
git add .
git commit -m "Day 152: add Vitest and Supertest round-trip WMS integration tests"
```

#### 6. End-of-Day Checklist
- [ ] `vitest` and `supertest` configured with isolated test DB
- [ ] All 4+ round-trip integration tests passing (`npx vitest run`)

---

### Day 153 — Enterprise Packaging: Mermaid Architecture Diagram & Sync Recovery Playbook

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how enterprise agencies evaluate backend repositories (architecture diagrams, `.env.example`, runbooks).
- **00:40–01:00 (20m) Official Docs:** Review Mermaid `flowchart LR` syntax.
- **01:00–02:40 (100m) Build:** Write a comprehensive `velora-wms/README.md` with Mermaid architecture diagram, setup steps, `.env.example`, and Sync Recovery Playbook.
- **02:40–03:20 (40m) Solo Practice:** Add a 3-scenario Runbook Incident Table (Shopify API Down, Webhook Secret Rotated, Inventory Drift Detected) with exact SQL/CLI commands.
- **03:20–03:45 (25m) Debug & Test:** Audit `git status` and `.gitignore` to ensure zero secrets are tracked, then push to GitHub.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `docs(day-153): enterprise readme, mermaid diagram, and recovery playbook`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/README.md`, `velora-wms/.env.example`, `velora-wms/.gitignore`
- **CLI Tools:** `git`
- **Browser:** GitHub repository page (to verify Mermaid diagram renders)

#### 1. Plain-English Explanation & Key Terms Glossary
When you pitch a \$2,000+ integration project to a Shopify agency or enterprise client, code alone isn't enough—they want to know you can **document and operate** what you built. A crisp `README.md` with a **Mermaid architecture diagram** and a **Sync Recovery Playbook** immediately separates a senior Integration Engineer from a hobbyist.

**Key Terms Glossary:**
- **Mermaid Diagram:** Text-based diagram syntax that GitHub renders natively as a clean flowchart inside `README.md`.
- **Runbook / Recovery Playbook:** Step-by-step operational instructions for resolving production incidents without guessing.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[README.md + Mermaid Diagram] + [.env.example] + [Recovery Playbook] --> [Client / Engineer Can Run & Fix Alone]
```
If you build a custom go-kart for someone and hand them only the keys, they'll call you in a panic the first time a tire goes flat. A `README.md` with a map (`Mermaid`), a parts list (`.env.example`), and a flat-tire checklist (`Recovery Playbook`) turns your code into a professional product anyone can operate.

#### 2. Real Example / Code / Exact Clicks
```markdown
## System Architecture

```mermaid
flowchart LR
  S[Shopify VELORA Store] -->|HMAC Webhook| W[Express Ingestion API]
  W -->|Idempotency Check| DB[(PostgreSQL)]
  W -->|Enqueue| Q[sync_jobs Queue]
  Q --> WK[Background Worker]
  WK -->|GraphQL + Throttle Guard| S
  WK -->|Outbox| CRM[CRM / Accounting]
  WK -->|Max Retries| DLQ[Dead-Letter Queue]
  DLQ -->|Manual Replay| UI[WMS Admin Dashboard]
```
```

**Line-by-Line Plain-English Walkthrough:**
- `flowchart LR`: Tells Mermaid to draw the architecture diagram from **L**eft to **R**ight.
- `S[Shopify VELORA Store] -->|HMAC Webhook| W[Express Ingestion API]`: Defines node `S` (rectangle) sending an arrow labeled `HMAC Webhook` to node `W`.
- `DB[(PostgreSQL)]`: Uses `[()]` cylinder syntax—the standard visual symbol for a database.
- `Q[sync_jobs Queue] --> WK[Background Worker]`: Shows the decoupled queue feeding jobs into the async worker.
- `WK -->|Max Retries| DLQ[Dead-Letter Queue]`: Shows failed jobs landing in the DLQ after exhausting retries, then looping back via `UI[WMS Admin Dashboard]`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-wms/.env.example`:
   ```env
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms
   SHOPIFY_SHOP_DOMAIN=your-store.myshopify.com
   SHOPIFY_ADMIN_TOKEN=shpat_replace_me
   SHOPIFY_API_SECRET=shpss_replace_me
   SHOPIFY_LOCATION_ID=gid://shopify/Location/replace_me
   PORT=3000
   SIMULATE_SHOPIFY_429=false
   ```
2. Create `velora-wms/README.md` with the complete documentation, Mermaid diagram, setup steps, and recovery playbook:
   ```markdown
   # VELORA WMS — Shopify Enterprise Integration & Sync Engine

   Production-grade Warehouse Management System (WMS) & Order Sync middleware built for Shopify (`2026-01` Admin GraphQL API).

   ## Tech Stack
   - **Runtime & API:** Node.js 20+, TypeScript, Express
   - **Database & Queue:** PostgreSQL (`sync_jobs`, `processed_webhooks`, `external_sync_outbox`, `activity_logs`)
   - **Validation & Testing:** Zod, Vitest, Supertest

   ## System Architecture

   ```mermaid
   flowchart LR
     S[Shopify VELORA Store] -->|HMAC Webhook| W[Express Ingestion API]
     W -->|Idempotency Check| DB[(PostgreSQL)]
     W -->|Enqueue| Q[sync_jobs Queue]
     Q --> WK[Background Worker]
     WK -->|GraphQL + Throttle Guard| S
     WK -->|Outbox| CRM[CRM / Accounting]
     WK -->|Max Retries| DLQ[Dead-Letter Queue]
     DLQ -->|Manual Replay| UI[WMS Admin Dashboard]
   ```

   ## Local Setup
   1. Copy environment variables:
      ```bash
      cp .env.example .env
      ```
   2. Install dependencies & initialize PostgreSQL:
      ```bash
      npm install
      createdb velora_wms
      psql "$DATABASE_URL" -f schema.sql
      ```
   3. Start API & Background Worker:
      ```bash
      npm run dev
      npm run worker
      ```
   4. Run automated integration tests:
      ```bash
      DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run
      ```

   ## Sync Recovery Playbook
   1. Open `http://localhost:3000/admin` to inspect KPIs and Dead-Letter Queue (`dead_letter`) jobs.
   2. Read `last_error` for each failed job and resolve the root cause (e.g., missing SKU or expired token).
   3. Click **Replay** (or call `POST /api/wms/jobs/:id/replay`) to reset `attempts = 0` and re-queue the job.
   4. Export audit trails anytime via `GET /api/wms/activity-logs/export`.
   ```
3. Verify `.env` is ignored and push to GitHub:
   ```bash
   git status
   git add .env.example README.md
   git commit -m "docs(day-153): enterprise readme, mermaid diagram, and recovery playbook"
   git push origin main
   ```

**Expected Output / How to Verify It Worked:**
- Viewing `velora-wms` on GitHub renders the Mermaid flowchart cleanly with zero syntax errors, and `.env` is not present in the repository.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ git status --ignored
On branch main
Your branch is up to date with 'origin/main'.

Ignored files:
  (use "git add -f ..." to include in what will be committed)
        .env
        node_modules/

nothing to commit working tree clean
```
In GitHub's `README.md` preview, the `mermaid` block renders as a horizontal flowchart connecting `Shopify VELORA Store` → `Express Ingestion API` → `PostgreSQL` → `Background Worker` → `Dead-Letter Queue` → `WMS Admin Dashboard`.

#### 4. 40-Minute Solo Practice Challenge
Add a **Runbook Incident Table** to `README.md` covering 3 scenarios (*1. Shopify API Down*, *2. Webhook Secret Rotated*, *3. Inventory Drift Detected*) with exact SQL queries or CLI commands to resolve each.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Append this section to `velora-wms/README.md`:
```markdown
## Sync Recovery Runbook

| Incident | Symptom | Exact Resolution Command |
|---|---|---|
| **1. Shopify API Down / 5xx** | Jobs accumulate in `dead_letter` after 5 retries | Once Shopify status recovers, replay all DLQ jobs:<br>`curl -X POST http://localhost:3000/api/wms/jobs/replay-all-dead-letter` |
| **2. Webhook Secret Rotated** | Incoming webhooks fail with `401 Invalid HMAC signature` | Update `SHOPIFY_API_SECRET` in `.env` / hosting secrets, restart API server, then verify with:<br>`npx tsx scripts/send-test-webhook.ts` |
| **3. Inventory Drift Detected** | WMS stock differs from Shopify Admin count | Run reconciliation audit:<br>`npx tsx src/jobs/reconcile.ts`<br>Push authoritative WMS count to Shopify:<br>`curl -X POST http://localhost:3000/api/wms/inventory/adjust -H "Content-Type: application/json" -d '{"sku":"VEL-TEE-BLK-M","quantity":25}'` |
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Committing `.env` or real Shopify Admin API tokens to GitHub.  
  **Fix:** Always run `git status` and verify `.env` is gitignored before `git push`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `.env` is ignored and no secrets are staged:**
   ```bash
   git status --ignored
   ```
   Confirm `.env` appears under `Ignored files` and NOT under `Changes to be committed` or `Untracked files`.
2. **Verify `.env.example` has placeholder values only:**
   Ensure every token starts with `replace_me` (e.g., `shpat_replace_me`).
3. **Push to GitHub and inspect the rendered README:**
   ```bash
   git push origin main
   ```
   Open your GitHub repo in Chrome and confirm the Mermaid `flowchart LR` renders as a visual diagram (not raw text).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Clients and agency CTOs judge backend deliverables by how easily another engineer can set up, understand, and recover the system. A clean `README.md`, Mermaid architecture diagram, `.env.example`, and incident runbook turn a codebase into a handoff-ready enterprise product.
- **3-Question Quick Quiz:**
  1. Why should a repository include `.env.example` with placeholder keys instead of committing `.env`?
  2. What are the three key elements of an effective Sync Recovery Runbook table?
  3. Why is a Mermaid architecture diagram valuable inside `velora-wms/README.md`?

<details>
<summary>Check Quiz Answers</summary>

1. Committing `.env` leaks live API tokens and database credentials to Git history, whereas `.env.example` documents every required variable safely.
2. The incident symptom/scenario (e.g., rotated webhook secret or API outage), the root cause/check, and the exact CLI/SQL commands to recover.
3. GitHub renders Mermaid diagrams natively in Markdown, giving technical reviewers an instant visual map of webhooks, queues, workers, and Postgres tables.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: enterprise docs & `.env.example` | `velora-wms/README.md` renders Mermaid architecture diagram and Sync Recovery Playbook | Preview `velora-wms/README.md` in Markdown viewer and verify `.env.example` keys |
| Security check: `.env` & secrets gitignored | No real API keys, Shopify tokens, or DB passwords appear in tracked files | Run `git status` and `git grep -n "shpat_"` (must return empty) |
| Edge / error case: missing required env var on boot | App fails fast with clear Zod env validation error listing the missing key | Start server with `SHOPIFY_API_SECRET` unset and verify clear startup error |

```bash
git status
git add .
git commit -m "Day 153: package velora-wms with Mermaid architecture, recovery playbook, and .env.example"
```

#### 6. End-of-Day Checklist
- [ ] `velora-wms/README.md` includes Mermaid architecture diagram & Recovery Playbook
- [ ] `.env.example` added and `.env` confirmed gitignored

---

### Day 154 — Week 22 Review & Full Live End-to-End Round-Trip QA

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Plan a structured end-to-end QA pass across API, worker, tunnel, and live Shopify Admin.
- **00:40–01:00 (20m) Official Docs:** Review `shopify app dev` / tunnel webhook forwarding setup.
- **01:00–02:40 (100m) Build:** Run `npx vitest run`, start API + worker + tunnel, place a live Bogus Gateway order on VELORA, fulfill it from WMS `/admin`, and verify Shopify Admin tracking.
- **02:40–03:20 (40m) Solo Practice:** Issue a partial refund in Shopify Admin and verify `refunds/create` creates `accounting_credit_note` in `external_sync_outbox`.
- **03:20–03:45 (25m) Debug & Test:** Confirm `0` dead-letter jobs remain and capture clean 1080p screenshots for Portfolio Case Study 6.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `chore(day-154): week 22 round-trip qa sign-off`.

**Files & Tools Needed Today:**
- **Project Folder:** `velora-wms/`
- **CLI Tools:** `npx vitest run`, `npm run dev`, `npm run worker`, `cloudflared` (or ngrok), `psql`, `curl`
- **Shopify Admin:** Settings → Notifications → Webhooks · Orders (Bogus Gateway)
- **Local URLs:** `http://localhost:3000/admin`

#### 1. Plain-English Explanation & Key Terms Glossary
Today is your final exam for Phase 10. You will run the entire lifecycle live—not mocked—from a customer clicking **"Pay now"** on VELORA all the way to the WMS fulfilling the box and Shopify emailing tracking back.

**Key Terms Glossary:**
- **End-to-End (E2E) QA:** Testing the full live workflow across real external services (Shopify + Tunnel + Express + Worker + PostgreSQL).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[VELORA Checkout] --> [Shopify Webhook] --> [Tunnel] --> [WMS API + Worker] --> [Fulfill API] --> [Shopify Tracking]
```
Today is the dress rehearsal with the real lights, microphones, and audience. Instead of pretending with test data, a real click on VELORA travels through the tunnel into your server, gets packed in Postgres, and sends a real UPS tracking number back to Shopify Admin.

#### 2. Real Example / Code / Exact Clicks
1. Run `npx vitest run` → verify 100% pass.
2. Start `npm run dev` + `npm run worker` + tunnel (`cloudflared tunnel --url http://localhost:3000`).
3. Place a live test order on VELORA storefront.
4. Confirm `orders/paid` → `wms_orders` row + `external_sync_outbox` (`CRM` & `ACCOUNTING`).
5. Fulfill via `POST /api/wms/orders/:id/fulfill` (or `/admin` UI) with `UPS` + `1Z999AA10123456784`.
6. Confirm Shopify Admin shows **Fulfilled** with tracking.

**Line-by-Line Plain-English Walkthrough:**
- `npx vitest run`: Runs all automated integration tests first to catch any code regressions before starting live servers.
- `cloudflared tunnel --url http://localhost:3000`: Creates a temporary public HTTPS URL that forwards live Shopify webhooks to your local Express server on port `3000`.
- `orders/paid` → `wms_orders` + `external_sync_outbox`: Proves a single live checkout triggers both warehouse order creation and CRM/Accounting outbox records.
- `POST /api/wms/orders/:id/fulfill`: Simulates a warehouse packer shipping the box and pushes the tracking number back to Shopify via `fulfillmentCreate`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run the automated test suite first:
   ```bash
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run
   ```
2. Start the live stack in 3 terminals:
   - Terminal 1: `npm run dev`
   - Terminal 2: `npm run worker`
   - Terminal 3: `cloudflared tunnel --url http://localhost:3000`
3. In Shopify Admin → Settings → Notifications → Webhooks, point `orders/paid`, `refunds/create`, and `inventory_levels/update` to `https://<your-tunnel>.trycloudflare.com/webhooks/shopify`.
4. Place a Bogus Gateway test order on VELORA, then check Postgres and fulfill it:
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, order_number, fulfillment_status FROM wms_orders ORDER BY id DESC LIMIT 1;"
   curl -X POST http://localhost:3000/api/wms/orders/1/fulfill -H "Content-Type: application/json" -d '{"carrier":"UPS","trackingNumber":"1Z999AA10123456784"}'
   ```
5. Capture 1080p screenshots of `/admin`, `external_sync_outbox`, and Shopify Admin's **Fulfilled** order timeline for Case Study 6.

**Expected Output / How to Verify It Worked:**
- `npx vitest run` passes 100%.
- `curl http://localhost:3000/api/wms/jobs?status=dead_letter` returns `{ "jobs": [] }`.
- Shopify Admin order shows **Fulfilled** with UPS tracking.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ psql "$DATABASE_URL" -c "SELECT id, order_number, fulfillment_status, carrier, tracking_number FROM wms_orders ORDER BY id DESC LIMIT 1;"
 id | order_number | fulfillment_status | carrier |  tracking_number
----+--------------+--------------------+---------+--------------------
  1 | #1005        | fulfilled          | UPS     | 1Z999AA10123456784

$ curl -s "http://localhost:3000/api/wms/jobs?status=dead_letter"
{"jobs":[]}
```

#### 4. 40-Minute Solo Practice Challenge
Trigger a **refund** on that test order in Shopify Admin and verify `refunds/create` hits your WMS, creates an `accounting_credit_note` in `external_sync_outbox`, and logs in `activity_logs`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In Shopify Admin → Orders → open your test order → click **Refund**, enter `$20.00` (or 1 item), and click **Refund**.
2. Watch Terminal 2 (`npm run worker`) process `refunds/create`.
3. Verify the outbox row in `psql`:
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, target_system, event_type, payload FROM external_sync_outbox WHERE event_type = 'credit_note_create' ORDER BY id DESC LIMIT 1;"
   ```
   Expected output: `target_system = 'ACCOUNTING'`, `event_type = 'credit_note_create'`, `payload = {"currency":"USD","documentType":"ACCRECCREDIT","reference":"REFUND-...","total":20}`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Testing with a stale ngrok/Cloudflare tunnel URL in Shopify Partner Dashboard.  
  **Fix:** Update the webhook destination URL whenever your tunnel restarts.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run the full Vitest suite:**
   ```bash
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms_test npx vitest run
   ```
2. **Verify zero dead-letter jobs remain after live QA:**
   ```bash
   curl -s "http://localhost:3000/api/wms/jobs?status=dead_letter"
   ```
   Confirm `{ "jobs": [] }`.
3. **Verify live order, fulfillment, and outbox rows in PostgreSQL:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, order_number, fulfillment_status, carrier, tracking_number FROM wms_orders ORDER BY id DESC LIMIT 3;"
   psql "$DATABASE_URL" -c "SELECT target_system, event_type, synced_at FROM external_sync_outbox ORDER BY id DESC LIMIT 5;"
   ```
   If live webhooks don't arrive at your local server, check `cloudflared` terminal output for incoming `POST /webhooks/shopify` logs and confirm the webhook URL in Shopify Admin matches the active tunnel URL.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Before charging a client or launching a store integration, you must prove the entire pipeline works end-to-end with real Shopify Admin events, not just mocked unit tests. A documented live QA pass gives you proof-of-work screenshots for your portfolio and client sign-off.
- **3-Question Quick Quiz:**
  1. What does placing a live Bogus Gateway order and fulfilling it from `/admin` validate that unit tests alone cannot?
  2. When you issue a partial refund in Shopify Admin during QA, what should appear in `external_sync_outbox`?
  3. Why should `sync_jobs` show `0` `dead_letter` jobs at the end of a full QA pass?

<details>
<summary>Check Quiz Answers</summary>

1. It proves live Shopify webhook signatures, ngrok/tunnel routing, queue workers, and outbound `fulfillmentCreate` GraphQL mutations all work together against real Shopify APIs.
2. The `refunds/create` webhook should trigger an `accounting_credit_note` entry in `external_sync_outbox`.
3. Any remaining `dead_letter` jobs indicate an unhandled payload edge case, permission gap, or failing worker that must be resolved before launch.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: live E2E order-to-fulfillment QA | VELORA order -> WMS -> tracking assigned -> Shopify marked fulfilled + CRM/Accounting outbox | Place test order in VELORA and trace status through `/admin` to Shopify Admin |
| Regression check: full automated test suite | `npx vitest run` passes 100% after all Week 22 edits | Run `npx vitest run` and confirm 0 failed or skipped tests |
| Edge / error case: out-of-order or cancelled order webhook | Cancelled/refunded order does not trigger fulfillment creation and logs clear state | Cancel a test order before fulfillment and verify WMS skips fulfillment |

```bash
git status
git add .
git commit -m "Day 154: complete Week 22 live end-to-end round-trip QA"
```

#### 6. End-of-Day Checklist
- [ ] `npx vitest run` passes 100%
- [ ] Live round-trip verified: VELORA Order → WMS → Fulfillment + Tracking → Shopify Marked Fulfilled
- [ ] CRM & Accounting outbox verified on `orders/paid` and `refunds/create`
- [ ] Screenshots saved for Portfolio Case Study 6
