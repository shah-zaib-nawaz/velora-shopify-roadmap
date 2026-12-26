# Week 21 — GraphQL Bulk Operations, Queues & Warehouse Sync Architecture (Days 141–147)

**Phase 10:** Advanced Integrations & Backend Engineering · **Level:** Shopify Integration Engineer  
**Service Unlocked:** API Integrations, Migration & Enterprise Workflows (\$500–\$3,000)

---

### Day 141 — GraphQL Bulk Operations (`bulkOperationRunQuery`), JSONL Streaming & `velora-wms` Setup

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand why standard paginated GraphQL queries hit rate limits on large catalogs, how `bulkOperationRunQuery` offloads work to Shopify's servers, and how JSONL streaming avoids out-of-memory crashes.
- **00:40–01:00 (20m) Official Docs:** Read Shopify Dev docs on `bulkOperationRunQuery`, `currentBulkOperation`, and JSONL `__parentId` flattening (via Shopify Dev MCP or `shopify.dev/docs/api/usage/bulk-operations/queries`).
- **01:00–02:40 (100m) Build:** Scaffold `velora-wms` (Node.js + TypeScript + Express + PostgreSQL), create `schema.sql`, implement `src/shopify/bulkExport.ts`, and build `streamJsonlFromUrl` with `__parentId` product-variant linking.
- **02:40–03:20 (40m) Solo Practice:** Extend the JSONL streamer to extract `inventoryItem { id tracked }` and print a catalog audit summary (products, variants, missing SKUs).
- **03:20–03:45 (25m) Debug & Test:** Run the bulk export against your VELORA dev store, verify `wms_products` and `wms_variants` row counts in `psql`, and test `currentBulkOperation` polling.
- **03:45–04:00 (15m) Document & Git Commit:** Initialize Git in `velora-wms/`, add `.gitignore` (excluding `.env` and `node_modules`), write initial setup notes in `README.md`, and commit `feat(day-141): bulk export and jsonl streamer`.

**Files & Tools Needed Today:**
- **Project Folder:** `velora-wms/` (`package.json`, `.env`, `schema.sql`, `src/db.ts`, `src/shopify/bulkExport.ts`, `src/index.ts`)
- **CLI Tools:** `node` (v20+), `npm`, `tsx`, `psql`, `createdb`, `curl`, `git`
- **Shopify Endpoints & Docs:** `https://<your-store>.myshopify.com/admin/api/2026-01/graphql.json` · Shopify Dev GraphiQL / Admin API (`bulkOperationRunQuery`, `currentBulkOperation`)
- **Local URLs:** `http://localhost:3000/sync/start-bulk`, `http://localhost:3000/sync/poll-bulk`

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine you need to move 50,000 books from one library to another. If you carry one book at a time, you will exhaust yourself and hit the library's "max trips per minute" rule (in Shopify, that is **API rate limiting**). Instead, you hand the librarian a single list and say: *"Put all 50,000 books in boxes on the loading dock and ring the bell when they are ready."*

That is a **Shopify GraphQL Bulk Operation**:
1. **`bulkOperationRunQuery`**: You send one GraphQL query to Shopify asking for thousands of products, variants, or orders. Shopify processes it asynchronously on their servers—without eating your normal API rate limit!
2. **JSONL (JSON Lines)**: When Shopify finishes, it gives you a temporary download URL for a `.jsonl` file. Unlike normal JSON (one giant `[ ... ]` array that crashes your RAM if it's 500 MB), JSONL puts **one independent JSON object per line**. You can read it line-by-line like reading a receipt, using almost zero memory (**streaming**).
3. **Flattened `__parentId` Structure**: Instead of nesting `variants` inside `product`, Shopify outputs the `Product` on one line, and each `ProductVariant` on its own subsequent line with `"__parentId": "gid://shopify/Product/123"`.

**Key Terms Glossary:**
- **Bulk Operation (`bulkOperationRunQuery`):** An asynchronous Shopify Admin GraphQL mutation that exports large datasets in the background.
- **JSONL (JSON Lines):** A text format where each line is a valid, standalone JSON object separated by `\n`.
- **Stream (`Readable` / `readline`):** Reading data chunk-by-chunk or line-by-line as it downloads, keeping memory usage flat (`O(1)`).
- **`__parentId`:** A special field injected by Shopify Bulk Operations on child records (like variants) pointing to their parent GID.
- **Upsert (`INSERT ... ON CONFLICT DO UPDATE`):** A SQL operation that inserts a new row if it doesn't exist, or updates it if the unique key already exists.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[bulkOperationRunQuery] --> [Shopify Builds JSONL File] --> [Stream Line-by-Line] --> [Upsert to wms_products/variants]
```
Bulk Operations are like ordering a 10,000-page catalog by mail instead of reading it over the phone: Shopify packs everything into a `.jsonl` file in the background, and your server reads it one line at a time (`O(1)` memory) so your RAM never overflows.

#### 2. Real Example / Code / Exact Clicks
1. **Triggering a Bulk Query in Shopify Admin GraphQL (`2026-01`):**
```graphql
mutation ExportVeloraCatalog {
  bulkOperationRunQuery(
    query: """
    {
      products {
        edges {
          node {
            id
            title
            handle
            status
            variants {
              edges {
                node {
                  id
                  title
                  sku
                  price
                  inventoryQuantity
                  inventoryItem {
                    id
                    tracked
                  }
                }
              }
            }
          }
        }
      }
    }
    """
  ) {
    bulkOperation {
      id
      status
    }
    userErrors {
      field
      message
    }
  }
}
```
2. **Checking Status & Result URL (`currentBulkOperation`):**
```graphql
query CheckBulkOp {
  currentBulkOperation {
    id
    status
    errorCode
    objectCount
    fileSize
    url
  }
}
```
3. **Complete Streaming & Postgres Upsert (`src/shopify/bulkExport.ts`):**
```ts
import readline from "node:readline";
import { Readable } from "node:stream";
import { pool } from "../db.js";

interface BulkRecord {
  id: string;
  __parentId?: string;
  title?: string;
  handle?: string;
  status?: string;
  sku?: string;
  price?: string;
  inventoryQuantity?: number;
  inventoryItem?: { id: string; tracked: boolean };
}

export async function streamJsonlFromUrl(
  url: string,
  onRecord: (record: BulkRecord) => Promise<void>
): Promise<number> {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Failed to fetch JSONL: ${response.status} ${response.statusText}`);
  }

  const nodeStream = Readable.fromWeb(response.body as any);
  const rl = readline.createInterface({ input: nodeStream, crlfDelay: Infinity });

  let count = 0;
  for await (const line of rl) {
    if (!line.trim()) continue;
    const parsed = JSON.parse(line) as BulkRecord;
    await onRecord(parsed);
    count++;
  }
  return count;
}

export async function importCatalogFromJsonl(url: string) {
  let productsCount = 0;
  let variantsCount = 0;

  await streamJsonlFromUrl(url, async (record) => {
    if (!record.__parentId && record.id.startsWith("gid://shopify/Product/")) {
      await pool.query(
        `INSERT INTO wms_products (shopify_product_id, title, handle, status, updated_at)
         VALUES ($1, $2, $3, $4, NOW())
         ON CONFLICT (shopify_product_id)
         DO UPDATE SET title = EXCLUDED.title, handle = EXCLUDED.handle, status = EXCLUDED.status, updated_at = NOW()`,
        [record.id, record.title ?? "Untitled", record.handle ?? "", record.status ?? "ACTIVE"]
      );
      productsCount++;
    } else if (record.__parentId?.startsWith("gid://shopify/Product/")) {
      await pool.query(
        `INSERT INTO wms_variants (
           shopify_variant_id, product_id, title, sku, price, stock_qty, shopify_inventory_item_id, updated_at
         )
         SELECT $1, p.id, $3, COALESCE($4, ''), COALESCE($5::numeric, 0), COALESCE($6, 0), $7, NOW()
         FROM wms_products p
         WHERE p.shopify_product_id = $2
         ON CONFLICT (shopify_variant_id)
         DO UPDATE SET
           title = EXCLUDED.title,
           sku = EXCLUDED.sku,
           price = EXCLUDED.price,
           stock_qty = EXCLUDED.stock_qty,
           shopify_inventory_item_id = EXCLUDED.shopify_inventory_item_id,
           updated_at = NOW()`,
        [
          record.id,
          record.__parentId,
          record.title ?? "Default",
          record.sku ?? "",
          record.price ?? "0.00",
          record.inventoryQuantity ?? 0,
          record.inventoryItem?.id ?? null,
        ]
      );
      variantsCount++;
    }
  });

  return { productsCount, variantsCount };
}
```

**Line-by-Line Plain-English Walkthrough:**
- `bulkOperationRunQuery(query: """ ... """)`: Tells Shopify to run the inner `{ products { ... } }` query in the background on Shopify's servers instead of returning pages immediately.
- `currentBulkOperation { id status ... url }`: Asks Shopify whether the background export is `RUNNING` or `COMPLETED`, and gives you the temporary `url` to download the `.jsonl` file once done.
- `Readable.fromWeb(response.body as any)`: Converts the browser-style download stream from `fetch(url)` into a Node.js stream so we don't load the entire file into RAM at once.
- `readline.createInterface({ input: nodeStream, crlfDelay: Infinity })`: Reads the `.jsonl` stream one line at a time, treating both Windows (`\r\n`) and Mac/Linux (`\n`) line endings properly.
- `for await (const line of rl)`: Loops asynchronously over each line as it arrives from the network.
- `if (!line.trim()) continue;`: Skips any blank trailing line so `JSON.parse` doesn't crash.
- `if (!record.__parentId && record.id.startsWith("gid://shopify/Product/"))`: Identifies a top-level Product line (it has no `__parentId`) and upserts it into `wms_products`.
- `INSERT INTO wms_products ... ON CONFLICT (shopify_product_id) DO UPDATE`: Inserts the product if new, or updates its `title`, `handle`, and `status` if it already exists—making re-runs safe.
- `else if (record.__parentId?.startsWith("gid://shopify/Product/"))`: Identifies a child Variant line, looks up its parent's internal `wms_products.id` via `WHERE p.shopify_product_id = $2`, and upserts the variant into `wms_variants`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Scaffold `velora-wms/` beside your main app:
   ```bash
   mkdir velora-wms && cd velora-wms
   npm init -y
   npm install express pg zod dotenv
   npm install -D typescript tsx @types/express @types/node @types/pg
   npx tsc --init
   ```
   Update `velora-wms/package.json` to set `"type": "module"` and add `"dev": "tsx watch src/index.ts"`.
2. Create `velora-wms/.env`:
   ```env
   DATABASE_URL=postgres://postgres:postgres@localhost:5432/velora_wms
   SHOPIFY_SHOP_DOMAIN=your-velora-store.myshopify.com
   SHOPIFY_ADMIN_TOKEN=shpat_xxxxxxxxxxxxxxxxxxxxxxxx
   SHOPIFY_API_SECRET=shpss_xxxxxxxxxxxxxxxxxxxxxxxx
   SHOPIFY_LOCATION_ID=gid://shopify/Location/123456789
   PORT=3000
   ```
3. Create `velora-wms/schema.sql`:
   ```sql
   CREATE TABLE IF NOT EXISTS wms_products (
     id SERIAL PRIMARY KEY,
     shopify_product_id TEXT UNIQUE NOT NULL,
     title TEXT NOT NULL,
     handle TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'ACTIVE',
     updated_at TIMESTAMPTZ DEFAULT NOW()
   );

   CREATE TABLE IF NOT EXISTS wms_variants (
     id SERIAL PRIMARY KEY,
     shopify_variant_id TEXT UNIQUE NOT NULL,
     product_id INT NOT NULL REFERENCES wms_products(id) ON DELETE CASCADE,
     title TEXT NOT NULL DEFAULT 'Default',
     sku TEXT NOT NULL DEFAULT '',
     price NUMERIC(10,2) NOT NULL DEFAULT 0,
     stock_qty INT NOT NULL DEFAULT 0,
     shopify_inventory_item_id TEXT,
     updated_at TIMESTAMPTZ DEFAULT NOW()
   );

   CREATE TABLE IF NOT EXISTS bulk_jobs (
     id SERIAL PRIMARY KEY,
     shopify_op_id TEXT UNIQUE NOT NULL,
     status TEXT NOT NULL,
     object_count INT DEFAULT 0,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```
   Apply it:
   ```bash
   createdb velora_wms
   psql "$DATABASE_URL" -f schema.sql
   ```
4. Create `velora-wms/src/db.ts`:
   ```ts
   import "dotenv/config";
   import { Pool } from "pg";

   export const pool = new Pool({
     connectionString: process.env.DATABASE_URL,
   });
   ```
5. Create `velora-wms/src/shopify/bulkExport.ts` using the code from Section 2, plus a `startCatalogBulkExport()` helper, and create `velora-wms/src/index.ts`:
   ```ts
   import "dotenv/config";
   import express from "express";
   import { pool } from "./db.js";
   import { importCatalogFromJsonl } from "./shopify/bulkExport.js";

   const app = express();
   app.use(express.json());

   async function adminGraphql(query: string) {
     const res = await fetch(`https://${process.env.SHOPIFY_SHOP_DOMAIN}/admin/api/2026-01/graphql.json`, {
       method: "POST",
       headers: {
         "Content-Type": "application/json",
         "X-Shopify-Access-Token": process.env.SHOPIFY_ADMIN_TOKEN!,
       },
       body: JSON.stringify({ query }),
     });
     return res.json();
   }

   app.post("/sync/start-bulk", async (_req, res, next) => {
     try {
       const data = await adminGraphql(`
         mutation {
           bulkOperationRunQuery(query: """
             { products { edges { node { id title handle status variants { edges { node { id title sku price inventoryQuantity inventoryItem { id tracked } } } } } } } }
           """) {
             bulkOperation { id status }
             userErrors { field message }
           }
         }
       `);
       const op = data.data?.bulkOperationRunQuery?.bulkOperation;
       if (op) {
         await pool.query(
           `INSERT INTO bulk_jobs (shopify_op_id, status) VALUES ($1, $2) ON CONFLICT (shopify_op_id) DO NOTHING`,
           [op.id, op.status]
         );
       }
       res.json(data);
     } catch (err) {
       next(err);
     }
   });

   app.get("/sync/poll-bulk", async (_req, res, next) => {
     try {
       const data = await adminGraphql(`{ currentBulkOperation { id status errorCode objectCount fileSize url } }`);
       const op = data.data?.currentBulkOperation;
       if (op?.status === "COMPLETED" && op.url) {
         const summary = await importCatalogFromJsonl(op.url);
         await pool.query(
           `UPDATE bulk_jobs SET status = $2, object_count = $3 WHERE shopify_op_id = $1`,
           [op.id, op.status, Number(op.objectCount ?? 0)]
         );
         return res.json({ status: op.status, ...summary });
       }
       res.json(op ?? { status: "NONE" });
     } catch (err) {
       next(err);
     }
   });

   app.listen(process.env.PORT || 3000, () => console.log("velora-wms listening on :3000"));
   ```
6. Start the server (`npm run dev`) and trigger + poll the export:
   ```bash
   curl -X POST http://localhost:3000/sync/start-bulk
   curl http://localhost:3000/sync/poll-bulk
   ```

**Expected Output / How to Verify It Worked:**
- `GET /sync/poll-bulk` returns: `{ "status": "COMPLETED", "productsCount": 30, "variantsCount": 90 }`.
- Running `psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM wms_products;"` returns `30` (matching your VELORA catalog).
- Running `psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM wms_variants WHERE shopify_inventory_item_id IS NOT NULL;"` matches your total variant count.

#### 3b. Exact Expected Terminal / Browser Output
```json
{
  "status": "COMPLETED",
  "productsCount": 30,
  "variantsCount": 90
}
```
```text
$ psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM wms_products;"
 count
-------
    30
(1 row)
```

#### 4. 40-Minute Solo Practice Challenge
Modify `importCatalogFromJsonl` to track `missingSkuVariants: string[]` (any variant where `!record.sku || record.sku.trim() === ""`) and return a structured audit report `{ productsCount, variantsCount, missingSkuCount, missingSkuIds }`. Save the audit report into a `notes` JSONB column on `bulk_jobs`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add the `notes` JSONB column to `bulk_jobs` in `psql`:
   ```sql
   ALTER TABLE bulk_jobs ADD COLUMN IF NOT EXISTS notes JSONB DEFAULT '{}'::jsonb;
   ```
2. Update `importCatalogFromJsonl` in `src/shopify/bulkExport.ts`:
   ```ts
   export async function importCatalogFromJsonl(url: string, shopifyOpId?: string) {
     let productsCount = 0;
     let variantsCount = 0;
     const missingSkuIds: string[] = [];

     await streamJsonlFromUrl(url, async (record) => {
       if (!record.__parentId && record.id.startsWith("gid://shopify/Product/")) {
         await pool.query(
           `INSERT INTO wms_products (shopify_product_id, title, handle, status, updated_at)
            VALUES ($1, $2, $3, $4, NOW())
            ON CONFLICT (shopify_product_id)
            DO UPDATE SET title = EXCLUDED.title, handle = EXCLUDED.handle, status = EXCLUDED.status, updated_at = NOW()`,
           [record.id, record.title ?? "Untitled", record.handle ?? "", record.status ?? "ACTIVE"]
         );
         productsCount++;
       } else if (record.__parentId?.startsWith("gid://shopify/Product/")) {
         const sku = (record.sku ?? "").trim();
         if (!sku) {
           missingSkuIds.push(record.id);
         }
         await pool.query(
           `INSERT INTO wms_variants (
              shopify_variant_id, product_id, title, sku, price, stock_qty, shopify_inventory_item_id, updated_at
            )
            SELECT $1, p.id, $3, $4, COALESCE($5::numeric, 0), COALESCE($6, 0), $7, NOW()
            FROM wms_products p
            WHERE p.shopify_product_id = $2
            ON CONFLICT (shopify_variant_id)
            DO UPDATE SET
              title = EXCLUDED.title,
              sku = EXCLUDED.sku,
              price = EXCLUDED.price,
              stock_qty = EXCLUDED.stock_qty,
              shopify_inventory_item_id = EXCLUDED.shopify_inventory_item_id,
              updated_at = NOW()`,
           [
             record.id,
             record.__parentId,
             record.title ?? "Default",
             sku,
             record.price ?? "0.00",
             record.inventoryQuantity ?? 0,
             record.inventoryItem?.id ?? null,
           ]
         );
         variantsCount++;
       }
     });

     const auditReport = {
       productsCount,
       variantsCount,
       missingSkuCount: missingSkuIds.length,
       missingSkuIds,
     };

     if (shopifyOpId) {
       await pool.query(
         `UPDATE bulk_jobs SET notes = $2 WHERE shopify_op_id = $1`,
         [shopifyOpId, JSON.stringify(auditReport)]
       );
     }

     return auditReport;
   }
   ```
3. In `src/index.ts`, pass `op.id` into `importCatalogFromJsonl(op.url, op.id)`, re-poll `/sync/poll-bulk`, and verify with:
   ```bash
   psql "$DATABASE_URL" -c "SELECT shopify_op_id, notes FROM bulk_jobs ORDER BY id DESC LIMIT 1;"
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Trying to run `JSON.parse(await response.text())` on a Shopify bulk file.  
  **Fix:** Bulk files are **JSONL** (multiple JSON objects separated by newlines), not a single JSON array. Always parse line by line.
- **Mistake:** Assuming variants are nested inside `product.variants` in the JSONL output.  
  **Fix:** Shopify flattens nested connections into separate lines linked by `__parentId`. Always check `record.__parentId` and link to `wms_products` via `shopify_product_id`.
- **Mistake:** Running two Bulk Queries at the same time on one shop.  
  **Fix:** Shopify only allows **one active bulk query** per app per shop at a time. Check `currentBulkOperation.status === 'RUNNING'` before starting another.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify PostgreSQL is running and tables exist:**
   ```bash
   psql "$DATABASE_URL" -c "\dt"
   ```
   You should see `wms_products`, `wms_variants`, and `bulk_jobs`. If you see `database "velora_wms" does not exist`, run `createdb velora_wms` then `psql "$DATABASE_URL" -f schema.sql`.
2. **Start the Express server and trigger the export:**
   ```bash
   npm run dev
   curl -s -X POST http://localhost:3000/sync/start-bulk
   ```
   Confirm `bulkOperation.status` is `"CREATED"` and `userErrors` is `[]`. If `userErrors` says another operation is running, wait 10 seconds and poll instead.
3. **Poll until `COMPLETED` and inspect DB counts:**
   ```bash
   curl -s http://localhost:3000/sync/poll-bulk
   psql "$DATABASE_URL" -c "SELECT COUNT(*) AS products FROM wms_products;"
   psql "$DATABASE_URL" -c "SELECT COUNT(*) AS variants FROM wms_variants;"
   ```
4. **If `variants` is `0` while `products > 0`:** Check that `SHOPIFY_ADMIN_TOKEN` has `read_products` and `read_inventory` scopes, and verify `record.__parentId` matches `wms_products.shopify_product_id`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Brands with 10,000+ SKUs cannot sync their catalog with standard paginated APIs without hitting rate limits or crashing servers. Freelancers and agencies charge $1,000–$3,000+ to build memory-safe bulk export pipelines that reliably onboard large catalogs into ERPs and warehouses.
- **3-Question Quick Quiz:**
  1. Why does `bulkOperationRunQuery` avoid exhausting your app's normal GraphQL rate-limit bucket?
  2. How does Shopify represent parent-child relationships (like a `Product` and its `ProductVariant`s) inside a flat `.jsonl` export file?
  3. Why should `streamJsonlFromUrl` read the `.jsonl` file line-by-line with `readline` instead of calling `await response.text()` and `JSON.parse()`?

<details>
<summary>Check Quiz Answers</summary>

1. `bulkOperationRunQuery` runs asynchronously on Shopify's servers in the background and writes the results to a temporary file URL, rather than consuming your real-time API call budget per page.
2. Each `Product` appears on its own line, and each child `ProductVariant` appears on a subsequent line with a `"__parentId"` field pointing to the parent product's Shopify GID.
3. A large catalog `.jsonl` file can be hundreds of megabytes; loading it all into memory at once can crash the Node.js process (OOM), whereas streaming with `readline` keeps memory usage flat (`O(1)`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `bulkOperationRunQuery` & line-by-line JSONL sync | Bulk operation completes without `userErrors`; `readline` streams JSONL and links `__parentId` in PostgreSQL. | Run the bulk sync job against `velora-fashion-dev` and verify products + variants in PostgreSQL. |
| Auth / Validation: `userErrors` or invalid Admin API token | Bulk operation runner checks `userErrors` and fails fast with structured error details. | Test with an invalid query/token and verify `userErrors` or `401` is logged cleanly. |
| Edge / Error: Large JSONL file or orphan variant without `__parentId` | Streaming parser keeps memory flat and skips/logs orphan lines without crashing the stream. | Verify `readline` processes line-by-line and handles missing parent references safely. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 141: Scaffold velora-wms and stream GraphQL Bulk Operations JSONL"
```

#### 6. End-of-Day Checklist
- [ ] `velora-wms` Node.js + TypeScript + PostgreSQL project scaffolded and running
- [ ] `bulkOperationRunQuery` executed on VELORA without `userErrors`
- [ ] JSONL file streamed line-by-line using `readline` without loading the full file into memory
- [ ] All VELORA products & variants saved in PostgreSQL with `__parentId` linking

---

### Day 142 — HMAC-SHA256 Webhook Verification & Idempotency (`X-Shopify-Webhook-Id`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Study webhook spoofing risks, HMAC-SHA256 cryptographic signing, timing attacks (`timingSafeEqual`), and at-least-once delivery idempotency.
- **00:40–01:00 (20m) Official Docs:** Read Shopify's Webhook Verification & Headers docs (`X-Shopify-Hmac-Sha256`, `X-Shopify-Webhook-Id`, `X-Shopify-Topic`).
- **01:00–02:40 (100m) Build:** Add `processed_webhooks` table, implement `verifyShopifyWebhook` (with raw `Buffer` body) and `ensureIdempotentWebhook` middleware, and mount `POST /webhooks/shopify`.
- **02:40–03:20 (40m) Solo Practice:** Write `scripts/send-test-webhook.ts` to test valid HMAC, duplicate webhook ID, and tampered body.
- **03:20–03:45 (25m) Debug & Test:** Run your test script against the running Express server and inspect `processed_webhooks` rows in `psql`.
- **03:45–04:00 (15m) Document & Git Commit:** Document webhook middleware order in `README.md` and commit `feat(day-142): hmac verification and idempotency`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/middleware/shopifyWebhook.ts`, `velora-wms/src/app.ts`, `velora-wms/src/index.ts`, `velora-wms/scripts/send-test-webhook.ts`
- **CLI Tools:** `tsx`, `psql`, `curl`, `node:crypto`
- **Shopify Admin:** Settings → Notifications → Webhooks (or Partner Dashboard App Webhooks)
- **Local URL:** `http://localhost:3000/webhooks/shopify`

#### 1. Plain-English Explanation & Key Terms Glossary
Suppose someone discovers your server URL (`https://wms.velora.dev/webhooks/shopify`) and sends a fake POST request pretending to be Shopify: *"Hey, someone just paid \$0.01 for a \$500 jacket, ship it now!"*

To stop fake requests, Shopify signs every webhook with a secret stamp called **HMAC-SHA256** (a mathematical signature created using the **exact raw bytes** of the request body + your Shopify API Secret). Your server computes the same signature and compares them using **timing-safe comparison** (`crypto.timingSafeEqual`).

Second problem: **Duplicate deliveries**. Shopify guarantees *"at-least-once"* delivery—meaning if your server takes 4.9 seconds to respond, Shopify might send the **exact same webhook twice**. If you don't handle this, your warehouse ships **2 jackets** for 1 order!
The fix is **Idempotency**: Every Shopify webhook carries a unique header `X-Shopify-Webhook-Id`. You insert that ID into a PostgreSQL table with a `PRIMARY KEY` (`UNIQUE`) constraint. If the same ID arrives again, Postgres throws code `23505` (`unique_violation`), and you immediately return `200 OK` without processing it a second time.

**Key Terms Glossary:**
- **HMAC-SHA256:** Hash-based Message Authentication Code using SHA-256; proves a payload came from Shopify and wasn't tampered with.
- **Raw Body (`Buffer`):** The exact unmodified bytes sent over HTTP. Parsing and re-stringifying JSON can alter spaces/keys and break HMAC verification.
- **`crypto.timingSafeEqual`:** Compares two buffers in constant time so attackers cannot guess the signature byte-by-byte via response timing.
- **Idempotency:** Ensuring that receiving the same event 1 time or 10 times produces the exact same result (no duplicate orders).
- **`X-Shopify-Webhook-Id`:** A unique UUID header attached by Shopify to every webhook delivery attempt.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Raw Bytes + HMAC Header] --> [timingSafeEqual()] --> [INSERT processed_webhooks ON CONFLICT DO NOTHING] --> [200 OK]
```
HMAC verification is like checking a wax seal on a royal letter before opening the envelope (`timingSafeEqual` on the raw bytes), and `X-Shopify-Webhook-Id` is the letter's tracking number—if the mail carrier accidentally delivers the same letter twice, your inbox ignores the duplicate.

#### 2. Real Example / Code / Exact Clicks
```ts
// src/middleware/shopifyWebhook.ts
import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import { pool } from "../db.js";

// IMPORTANT: Mount express.raw({ type: "application/json" }) BEFORE express.json() on /webhooks!
export function verifyShopifyWebhook(req: Request, res: Response, next: NextFunction) {
  const hmacHeader = req.get("X-Shopify-Hmac-Sha256");
  const secret = process.env.SHOPIFY_API_SECRET;

  if (!secret) {
    return res.status(500).json({ error: "SHOPIFY_API_SECRET is not configured" });
  }
  if (!hmacHeader || !Buffer.isBuffer(req.body)) {
    return res.status(401).json({ error: "Missing HMAC header or raw body buffer" });
  }

  const generatedHash = crypto
    .createHmac("sha256", secret)
    .update(req.body)
    .digest("base64");

  const a = Buffer.from(generatedHash, "utf8");
  const b = Buffer.from(hmacHeader, "utf8");

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Invalid HMAC signature" });
  }

  // Parse JSON only AFTER signature verification succeeds
  req.body = JSON.parse(req.body.toString("utf8"));
  next();
}

export async function ensureIdempotentWebhook(req: Request, res: Response, next: NextFunction) {
  const webhookId = req.get("X-Shopify-Webhook-Id");
  const topic = req.get("X-Shopify-Topic") ?? "unknown";

  if (!webhookId) {
    return res.status(400).json({ error: "Missing X-Shopify-Webhook-Id header" });
  }

  try {
    await pool.query(
      `INSERT INTO processed_webhooks (webhook_id, topic, received_at)
       VALUES ($1, $2, NOW())`,
      [webhookId, topic]
    );
    next();
  } catch (err: any) {
    if (err.code === "23505") {
      // Postgres unique_violation -> already processed!
      return res.status(200).json({ status: "duplicate_ignored", webhookId });
    }
    next(err);
  }
}
```

**Line-by-Line Plain-English Walkthrough:**
- `const hmacHeader = req.get("X-Shopify-Hmac-Sha256");`: Reads the cryptographic signature Shopify attached to the HTTP request headers.
- `if (!hmacHeader || !Buffer.isBuffer(req.body))`: Rejects the request with `401` if the signature is missing or if `express.json()` accidentally parsed the body into an object instead of keeping raw `Buffer` bytes.
- `crypto.createHmac("sha256", secret).update(req.body).digest("base64")`: Computes our own SHA-256 HMAC signature from the exact raw bytes + our `SHOPIFY_API_SECRET`, formatted as Base64.
- `if (a.length !== b.length || !crypto.timingSafeEqual(a, b))`: Checks that both signatures have the exact same byte length (required by `timingSafeEqual`) and compares them in constant time so attackers can't guess bytes by measuring response speed.
- `req.body = JSON.parse(req.body.toString("utf8"));`: Only *after* the signature is proven authentic do we convert the raw bytes into a normal JavaScript object for downstream handlers.
- `INSERT INTO processed_webhooks (webhook_id, topic, received_at) VALUES ($1, $2, NOW())`: Atomically records this `X-Shopify-Webhook-Id` in PostgreSQL.
- `if (err.code === "23505")`: PostgreSQL's error code for `unique_violation`—meaning this exact `webhook_id` was already inserted earlier, so we immediately return `200 OK` (`duplicate_ignored`) to stop Shopify from retrying.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `processed_webhooks` to `velora-wms/schema.sql` and run it:
   ```sql
   CREATE TABLE IF NOT EXISTS processed_webhooks (
     webhook_id TEXT PRIMARY KEY,
     topic TEXT NOT NULL,
     received_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Create `velora-wms/src/middleware/shopifyWebhook.ts` using the code from Section 2.
3. Separate Express app creation into `velora-wms/src/app.ts` and mount `/webhooks/shopify` with `express.raw({ type: "application/json" })` **before** `app.use(express.json())`:
   ```ts
   // src/app.ts
   import express from "express";
   import { verifyShopifyWebhook, ensureIdempotentWebhook } from "./middleware/shopifyWebhook.js";

   export const app = express();

   app.post(
     "/webhooks/shopify",
     express.raw({ type: "application/json" }),
     verifyShopifyWebhook,
     ensureIdempotentWebhook,
     (req, res) => {
       res.status(200).json({ status: "accepted", topic: req.get("X-Shopify-Topic") });
     }
   );

   app.use(express.json());
   ```
   And update `velora-wms/src/index.ts` to import `app` from `./app.js` and call `app.listen(...)`.
4. Start the server (`npm run dev`) and verify with `psql "$DATABASE_URL" -c "SELECT * FROM processed_webhooks;"` after running your test requests.

**Expected Output / How to Verify It Worked:**
- Request 1 (valid HMAC, new `webhookId`): `200 OK` `{ "status": "accepted", "topic": "orders/paid" }`, 1 row inserted in `processed_webhooks`.
- Request 2 (valid HMAC, **same** `webhookId`): `200 OK` `{ "status": "duplicate_ignored", "webhookId": "..." }`, still only 1 row in `processed_webhooks`.
- Request 3 (tampered body or wrong HMAC): `401 Unauthorized` `{ "error": "Invalid HMAC signature" }`.

#### 3b. Exact Expected Terminal / Browser Output
```json
// Request 1 (new X-Shopify-Webhook-Id) -> HTTP 200 OK
{ "status": "accepted", "topic": "orders/paid" }

// Request 2 (duplicate X-Shopify-Webhook-Id) -> HTTP 200 OK
{ "status": "duplicate_ignored", "webhookId": "b9f8c7a6-..." }

// Request 3 (tampered payload / bad HMAC) -> HTTP 401 Unauthorized
{ "error": "Invalid HMAC signature" }
```

#### 4. 40-Minute Solo Practice Challenge
Write `scripts/send-test-webhook.ts` using native `fetch` and `node:crypto` that signs a sample `orders/create` JSON payload, fires it **twice** with the same `X-Shopify-Webhook-Id`, then **once** with a modified payload using the old signature, and asserts all 3 HTTP status codes (`200`, `200`, `401`) programmatically.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-wms/scripts/send-test-webhook.ts`:
   ```ts
   import "dotenv/config";
   import crypto from "node:crypto";
   import assert from "node:assert/strict";

   const URL = "http://localhost:3000/webhooks/shopify";
   const SECRET = process.env.SHOPIFY_API_SECRET!;

   function sign(body: string) {
     return crypto.createHmac("sha256", SECRET).update(body, "utf8").digest("base64");
   }

   async function main() {
     const payload = JSON.stringify({ id: 10001, name: "#1001", total_price: "89.00" });
     const hmac = sign(payload);
     const webhookId = `test-wh-${Date.now()}`;

     const headers = {
       "Content-Type": "application/json",
       "X-Shopify-Topic": "orders/create",
       "X-Shopify-Webhook-Id": webhookId,
       "X-Shopify-Hmac-Sha256": hmac,
     };

     // 1. Valid request
     const res1 = await fetch(URL, { method: "POST", headers, body: payload });
     const body1 = await res1.json();
     assert.equal(res1.status, 200);
     assert.equal(body1.status, "accepted");
     console.log("PASS 1 (Valid):", res1.status, body1);

     // 2. Duplicate webhookId
     const res2 = await fetch(URL, { method: "POST", headers, body: payload });
     const body2 = await res2.json();
     assert.equal(res2.status, 200);
     assert.equal(body2.status, "duplicate_ignored");
     console.log("PASS 2 (Duplicate):", res2.status, body2);

     // 3. Tampered payload with old HMAC
     const tamperedPayload = JSON.stringify({ id: 10001, name: "#1001", total_price: "0.01" });
     const res3 = await fetch(URL, {
       method: "POST",
       headers: { ...headers, "X-Shopify-Webhook-Id": `test-wh-tamper-${Date.now()}` },
       body: tamperedPayload,
     });
     assert.equal(res3.status, 401);
     console.log("PASS 3 (Tampered):", res3.status, await res3.json());
   }

   main();
   ```
2. Run it while `npm run dev` is active:
   ```bash
   npx tsx scripts/send-test-webhook.ts
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `app.use(express.json())` globally before the webhook route.  
  **Fix:** `express.json()` consumes the raw stream. Mount `/webhooks` with `express.raw(...)` before `app.use(express.json())`.
- **Mistake:** Using `===` to compare HMAC strings.  
  **Fix:** Always use `crypto.timingSafeEqual` with equal-length Buffers.
- **Mistake:** Returning `409 Conflict` for duplicate webhooks.  
  **Fix:** Return `200 OK`! Returning 4xx/5xx tells Shopify delivery failed and triggers 48 hours of retries.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Apply the schema and verify `processed_webhooks` exists:**
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   psql "$DATABASE_URL" -c "\d processed_webhooks"
   ```
2. **Test a rejected unsigned request with `curl`:**
   ```bash
   curl -i -X POST http://localhost:3000/webhooks/shopify \
     -H "Content-Type: application/json" \
     -d '{"id":1}'
   ```
   Confirm you get `HTTP/1.1 401 Unauthorized`.
3. **Run the signed + duplicate + tampered test script:**
   ```bash
   npx tsx scripts/send-test-webhook.ts
   ```
   Verify all 3 lines print `PASS 1 (Valid): 200`, `PASS 2 (Duplicate): 200`, and `PASS 3 (Tampered): 401`.
4. **Inspect the database to confirm only 1 row was saved:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT webhook_id, topic, received_at FROM processed_webhooks ORDER BY received_at DESC LIMIT 5;"
   ```
   If you get `Missing HMAC header or raw body buffer` on valid requests, check `src/app.ts` to ensure `express.raw({ type: "application/json" })` is mounted *before* `app.use(express.json())`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Unverified webhooks leave a store open to spoofed orders and fake inventory updates, while missing idempotency causes duplicate charges or double-decremented stock during Shopify retries. Agencies expect every production webhook endpoint to enforce HMAC verification and deduplication from day one.
- **3-Question Quick Quiz:**
  1. Why must Express capture the raw `Buffer` body (`express.raw`) before computing the Shopify HMAC-SHA256 signature?
  2. What security vulnerability does `crypto.timingSafeEqual` prevent compared to using `===` when comparing HMAC digests?
  3. Why does Shopify recommend storing `X-Shopify-Webhook-Id` in a `processed_webhooks` table?

<details>
<summary>Check Quiz Answers</summary>

1. Re-serializing a parsed JSON object with `JSON.stringify` can change whitespace or key order, which alters the SHA-256 hash and causes valid Shopify webhooks to fail verification.
2. `timingSafeEqual` compares buffers in constant time so attackers cannot use response-time differences (timing attacks) to guess the signature byte by byte.
3. Shopify guarantees at-least-once webhook delivery and may send the same event multiple times; recording `X-Shopify-Webhook-Id` lets your server safely ignore duplicate deliveries.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Valid signed webhook processed once | Raw body HMAC-SHA256 passes `crypto.timingSafeEqual`; `webhook_id` inserted into `processed_webhooks`. | Send a valid signed webhook and verify `200 OK` and 1 row in `processed_webhooks`. |
| Auth / Validation: Tampered payload or invalid HMAC signature | Middleware rejects request with `401 Unauthorized` before touching the database. | Modify 1 byte of a signed payload and verify `401 Unauthorized`. |
| Edge / Error: Duplicate `X-Shopify-Webhook-Id` delivery | Primary key conflict on `webhook_id` is caught cleanly and returns `200 OK` without reprocessing. | Replay the exact same `X-Shopify-Webhook-Id` and verify `200 OK` with no duplicate side effects. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 142: Implement HMAC-SHA256 webhook verification and idempotency"
```

#### 6. End-of-Day Checklist
- [ ] `processed_webhooks` table created with `PRIMARY KEY` on `webhook_id`
- [ ] Raw body HMAC-SHA256 verification working with `crypto.timingSafeEqual`
- [ ] Duplicate `X-Shopify-Webhook-Id` requests safely ignored with `200 OK`
- [ ] Tampered payloads rejected with `401 Unauthorized`

---

### Day 143 — Background Job Queues, API Throttling & Exponential Backoff

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand Shopify's 5-second webhook timeout, PostgreSQL `FOR UPDATE SKIP LOCKED` job queues, Leaky Bucket GraphQL cost throttling, and exponential backoff + jitter.
- **00:40–01:00 (20m) Official Docs:** Read Shopify's GraphQL Admin API Rate Limits (`extensions.cost.throttleStatus`) documentation.
- **01:00–02:40 (100m) Build:** Create `sync_jobs` table, update `POST /webhooks/shopify` to enqueue jobs fast, build `src/queue/worker.ts` with backoff + dead-letter handling, and build `src/shopify/client.ts` with throttle inspection.
- **02:40–03:20 (40m) Solo Practice:** Add proactive throttle-guard sleeping inside `src/shopify/client.ts` whenever `currentlyAvailable < 200`.
- **03:20–03:45 (25m) Debug & Test:** Run API + worker in two terminals, send a webhook, and watch the job transition `pending` → `processing` → `completed`.
- **03:45–04:00 (15m) Document & Git Commit:** Add `"worker": "tsx watch src/queue/worker.ts"` to `package.json` and commit `feat(day-143): async job queue and throttle-aware shopify client`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/queue/worker.ts`, `velora-wms/src/queue/runWorker.ts`, `velora-wms/src/shopify/client.ts`, `velora-wms/src/app.ts`, `velora-wms/package.json`
- **CLI Tools:** Two terminal windows (`npm run dev` and `npm run worker`), `psql`, `tsx`
- **Shopify Docs:** GraphQL Admin API Rate Limits (`extensions.cost.throttleStatus`)

#### 1. Plain-English Explanation & Key Terms Glossary
Shopify expects your webhook endpoint to reply within **5 seconds**. If your server tries to call 3 external APIs, update Postgres, and send an email *before* replying `200 OK`, Shopify will time out and mark your webhook as failing.

The professional solution is a **Job Queue** (like a restaurant ticket rail):
1. The webhook handler acts like a **waiter**: it verifies the signature, checks idempotency, drops a ticket onto `sync_jobs`, and replies `200 OK` in ~15 milliseconds.
2. A **background worker** acts like the **kitchen**: it claims tickets one by one using `FOR UPDATE SKIP LOCKED`, calls Shopify/WMS APIs, and marks them `completed`.
3. **API Throttling & Exponential Backoff**: Shopify's GraphQL Admin API uses a **Leaky Bucket** of points (e.g., 1,000 points max, refilling at 50 points/sec). If you hit `429 Too Many Requests` or `THROTTLED`, you wait with **exponential backoff + jitter** (`2s → 4s → 8s + random ms`) so retries don't collide.

**Key Terms Glossary:**
- **`FOR UPDATE SKIP LOCKED`:** A PostgreSQL locking clause that lets multiple workers claim different pending jobs concurrently without ever grabbing the same row.
- **Leaky Bucket:** Shopify's GraphQL rate-limit algorithm where every query costs points and points refill at a steady `restoreRate` per second.
- **Exponential Backoff + Jitter:** Increasing retry delays exponentially (`2^attempts`) plus a small random offset to prevent "thundering herd" retries.
- **Dead-Letter Queue (DLQ):** A terminal state (`status = 'dead_letter'`) for jobs that failed `max_attempts` times, preserved for inspection and manual replay.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Webhook -> Enqueue sync_jobs (200 OK < 50ms)] --> [Worker: FOR UPDATE SKIP LOCKED] --> [Exponential Backoff / DLQ]
```
A job queue is like a busy restaurant kitchen ticket rail: the cashier (webhook endpoint) writes the order ticket on the rail and smiles (`200 OK` in `< 50ms`), while cooks (workers) pull one ticket at a time (`SKIP LOCKED`) and wait longer between retries if the oven is momentarily full (`429`).

#### 2. Real Example / Code / Exact Clicks
```ts
// src/queue/worker.ts
import { pool } from "../db.js";

export function backoffSeconds(attempts: number): number {
  const base = Math.min(60, Math.pow(2, attempts)); // 2s, 4s, 8s, 16s... max 60s
  const jitter = Math.random() * 1.5;
  return base + jitter;
}

export async function claimNextJob() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const { rows } = await client.query(`
      SELECT * FROM sync_jobs
      WHERE status = 'pending' AND run_at <= NOW()
      ORDER BY created_at ASC
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    `);

    if (rows.length === 0) {
      await client.query("COMMIT");
      return null;
    }

    const job = rows[0];
    await client.query(
      `UPDATE sync_jobs
       SET status = 'processing', attempts = attempts + 1, updated_at = NOW()
       WHERE id = $1`,
      [job.id]
    );
    await client.query("COMMIT");
    return job;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function markJobCompleted(jobId: number) {
  await pool.query(
    `UPDATE sync_jobs SET status = 'completed', last_error = NULL, updated_at = NOW() WHERE id = $1`,
    [jobId]
  );
}

export async function markJobFailed(
  job: { id: number; attempts: number; max_attempts: number },
  errorMsg: string
) {
  // Note: attempts was already incremented when claimed
  if (job.attempts >= job.max_attempts) {
    await pool.query(
      `UPDATE sync_jobs SET status = 'dead_letter', last_error = $2, updated_at = NOW() WHERE id = $1`,
      [job.id, errorMsg]
    );
    return;
  }
  const delaySec = backoffSeconds(job.attempts);
  await pool.query(
    `UPDATE sync_jobs
     SET status = 'pending',
         last_error = $2,
         run_at = NOW() + ($3 || ' seconds')::interval,
         updated_at = NOW()
     WHERE id = $1`,
    [job.id, errorMsg, delaySec.toFixed(2)]
  );
}
```
```ts
// src/shopify/client.ts
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function shopifyGraphql<T = any>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const shop = process.env.SHOPIFY_SHOP_DOMAIN!;
  const token = process.env.SHOPIFY_ADMIN_TOKEN!;

  const res = await fetch(`https://${shop}/admin/api/2026-01/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({ query, variables }),
  });

  if (res.status === 429) {
    const err = new Error("Shopify HTTP 429 Too Many Requests") as any;
    err.status = 429;
    throw err;
  }

  const json = await res.json();

  if (json.errors?.some((e: any) => e.extensions?.code === "THROTTLED")) {
    const err = new Error("Shopify GraphQL THROTTLED") as any;
    err.status = 429;
    throw err;
  }
  if (json.errors?.length) {
    throw new Error(`Shopify GraphQL Error: ${JSON.stringify(json.errors)}`);
  }

  const throttle = json.extensions?.cost?.throttleStatus;
  if (throttle && throttle.currentlyAvailable < 200) {
    const waitMs = Math.ceil(((200 - throttle.currentlyAvailable) / throttle.restoreRate) * 1000);
    console.log(`[Throttle Guard] Low points (${throttle.currentlyAvailable}). Sleeping ${waitMs}ms...`);
    await sleep(waitMs);
  }

  return json.data as T;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `const base = Math.min(60, Math.pow(2, attempts));`: Calculates exponential delay (`2s, 4s, 8s, 16s...`) capped at 60 seconds so retries don't wait hours.
- `const jitter = Math.random() * 1.5;`: Adds up to 1.5 seconds of random noise so 10 failed jobs don't all wake up at the exact same millisecond.
- `FOR UPDATE SKIP LOCKED LIMIT 1`: Tells PostgreSQL to lock the oldest `pending` job whose `run_at` time has arrived, and skip any row already locked by another worker.
- `SET status = 'processing', attempts = attempts + 1`: Marks the job as claimed and increments its attempt counter inside the same transaction before releasing the lock.
- `if (job.attempts >= job.max_attempts)`: If the job has failed 5 times, moves it to `'dead_letter'` instead of retrying forever.
- `run_at = NOW() + ($3 || ' seconds')::interval`: Schedules the failed job to become eligible again after `delaySec` seconds.
- `if (json.errors?.some((e: any) => e.extensions?.code === "THROTTLED"))`: Detects Shopify GraphQL rate-limit errors (which arrive inside an HTTP `200` JSON body!).
- `if (throttle && throttle.currentlyAvailable < 200)`: Proactive throttle guard—if our Leaky Bucket drops below 200 points, we calculate exact refill time using `restoreRate` and `await sleep(waitMs)` before sending the next request.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `sync_jobs` to `velora-wms/schema.sql` and apply it:
   ```sql
   CREATE TABLE IF NOT EXISTS sync_jobs (
     id SERIAL PRIMARY KEY,
     job_type TEXT NOT NULL,
     payload JSONB NOT NULL,
     status TEXT NOT NULL DEFAULT 'pending',
     attempts INT NOT NULL DEFAULT 0,
     max_attempts INT NOT NULL DEFAULT 5,
     last_error TEXT,
     run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
   );
   CREATE INDEX IF NOT EXISTS idx_sync_jobs_claim ON sync_jobs(status, run_at) WHERE status = 'pending';
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Update `POST /webhooks/shopify` in `src/app.ts` to enqueue a row into `sync_jobs`:
   ```ts
   import { pool } from "./db.js";
   // Inside POST /webhooks/shopify handler:
   async (req, res, next) => {
     try {
       const topic = req.get("X-Shopify-Topic") ?? "unknown";
       const { rows } = await pool.query(
         `INSERT INTO sync_jobs (job_type, payload) VALUES ($1, $2) RETURNING id`,
         [topic, JSON.stringify(req.body)]
       );
       res.status(200).json({ status: "accepted", jobId: rows[0].id, topic });
     } catch (err) {
       next(err);
     }
   }
   ```
3. Create `velora-wms/src/queue/runWorker.ts`:
   ```ts
   import "dotenv/config";
   import { claimNextJob, markJobCompleted, markJobFailed } from "./worker.js";

   async function processJob(job: any) {
     console.log(`[Worker] Processing job #${job.id} (${job.job_type})`);
     // Day 144 & 145 will route inventory_levels/update, orders/paid, etc. here
   }

   async function loop() {
     while (true) {
       const job = await claimNextJob();
       if (!job) {
         await new Promise((r) => setTimeout(r, 500));
         continue;
       }
       try {
         await processJob(job);
         await markJobCompleted(job.id);
         console.log(`[Worker] Claimed job #${job.id} (${job.job_type}) -> completed`);
       } catch (err: any) {
         await markJobFailed(job, err.message ?? "Unknown error");
         console.error(`[Worker] Job #${job.id} failed:`, err.message);
       }
     }
   }

   loop();
   ```
4. Add `"worker": "tsx watch src/queue/runWorker.ts"` to `package.json`, start Terminal 1 (`npm run dev`) and Terminal 2 (`npm run worker`), and run `npx tsx scripts/send-test-webhook.ts`.

**Expected Output / How to Verify It Worked:**
- Webhook response arrives in `< 50ms` with `200 OK`.
- Worker terminal logs: `[Worker] Claimed job #1 (orders/create) -> completed`.
- `psql "$DATABASE_URL" -c "SELECT id, job_type, status, attempts FROM sync_jobs;"` shows `status = 'completed'`, `attempts = 1`.

#### 3b. Exact Expected Terminal / Browser Output
```text
[Webhook] Enqueued job #1 (orders/create) in 12ms -> 200 OK
[Worker] Claimed job #1 (orders/create) -> completed
```
```text
 id |   job_type    |  status   | attempts
----+---------------+-----------+----------
  1 | orders/create | completed |        1
(1 row)
```

#### 4. 40-Minute Solo Practice Challenge
Add a **graceful shutdown handler** (`process.on("SIGINT", ...)` and `SIGTERM`) to `src/queue/runWorker.ts` so if you stop the worker mid-job, it finishes the current job before exiting instead of leaving it stuck in `'processing'` forever.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `velora-wms/src/queue/runWorker.ts` to track `isShuttingDown` and close the Postgres `pool` cleanly after the active job completes:
```ts
import "dotenv/config";
import { pool } from "../db.js";
import { claimNextJob, markJobCompleted, markJobFailed } from "./worker.js";

let isShuttingDown = false;

function handleShutdown(signal: string) {
  console.log(`[Worker] Received ${signal}. Finishing current job before exit...`);
  isShuttingDown = true;
}

process.on("SIGINT", () => handleShutdown("SIGINT"));
process.on("SIGTERM", () => handleShutdown("SIGTERM"));

async function processJob(job: any) {
  console.log(`[Worker] Processing job #${job.id} (${job.job_type})`);
}

async function loop() {
  while (!isShuttingDown) {
    const job = await claimNextJob();
    if (!job) {
      await new Promise((r) => setTimeout(r, 500));
      continue;
    }
    try {
      await processJob(job);
      await markJobCompleted(job.id);
      console.log(`[Worker] Claimed job #${job.id} (${job.job_type}) -> completed`);
    } catch (err: any) {
      await markJobFailed(job, err.message ?? "Unknown error");
      console.error(`[Worker] Job #${job.id} failed:`, err.message);
    }
  }

  await pool.end();
  console.log("[Worker] Pool closed cleanly. Exiting.");
  process.exit(0);
}

loop();
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Running `SELECT * FROM sync_jobs` without `FOR UPDATE SKIP LOCKED` when running 2+ workers.  
  **Fix:** Without `SKIP LOCKED`, two workers grab the exact same job and run it twice!
- **Mistake:** Retrying forever on permanent errors (like an invalid SKU).  
  **Fix:** Cap retries with `max_attempts` (5) and move permanent failures to `dead_letter`.
- **Mistake:** Ignoring `extensions.cost` in Shopify GraphQL responses.  
  **Fix:** GraphQL returns HTTP `200 OK` even when throttled (`errors: [{ extensions: { code: "THROTTLED" } }]`)! Always inspect `json.errors`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `sync_jobs` table and partial index exist:**
   ```bash
   psql "$DATABASE_URL" -c "\d sync_jobs"
   ```
2. **Start API and Worker in two separate terminals:**
   - Terminal 1: `npm run dev`
   - Terminal 2: `npm run worker`
3. **Send a test webhook and watch the queue transition:**
   ```bash
   npx tsx scripts/send-test-webhook.ts
   ```
   Terminal 2 should log `[Worker] Claimed job #1 (orders/create) -> completed` within ~500ms.
4. **Verify job state in PostgreSQL:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, job_type, status, attempts, last_error FROM sync_jobs ORDER BY id DESC LIMIT 5;"
   ```
   If a job stays stuck in `pending`, check that `run_at <= NOW()` and that your worker terminal is actually running (`npm run worker`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** If a webhook handler takes longer than 5 seconds to call external APIs, Shopify marks it failed, retries repeatedly, and eventually deletes the webhook subscription. Clients pay integration engineers to decouple ingestion from processing with durable queues, backoff, and rate-limit guards.
- **3-Question Quick Quiz:**
  1. What happens if your `POST /webhooks/shopify` endpoint takes more than 5 seconds to respond to Shopify?
  2. How does PostgreSQL's `FOR UPDATE SKIP LOCKED` allow multiple worker processes to pull from `sync_jobs` safely?
  3. Why should your GraphQL client inspect `extensions.cost.throttleStatus` and add jitter to exponential backoff retries?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify treats the delivery as a timeout failure, retries the webhook on a schedule, and may disable the subscription if failures persist.
2. Each worker locks the next available pending row while skipping rows already locked by other workers, preventing two workers from processing the same job simultaneously.
3. Inspecting `currentlyAvailable` lets the client pause proactively before hitting `429` throttling, and adding random jitter prevents all retrying workers from slamming Shopify at the exact same millisecond.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Webhook enqueues job (<50ms) and worker processes it | Endpoint inserts into `sync_jobs` and returns `200 OK` in `<50ms`; worker completes job. | Send a webhook, measure response time, and verify `sync_jobs` transitions `pending` -> `completed`. |
| Auth / Validation: `THROTTLED` / `throttleStatus` backoff | GraphQL client detects `THROTTLED` and worker reschedules with exponential backoff + jitter. | Trigger or mock a `THROTTLED` response and verify `attempts` increments and `run_at` backs off. |
| Edge / Error: Worker crash or concurrent workers claiming jobs | `FOR UPDATE SKIP LOCKED` prevents two workers from processing the same `sync_jobs` row. | Run two worker loops concurrently and verify each job is claimed once. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 143: Build sync_jobs queue, worker backoff, and throttle handling"
```

#### 6. End-of-Day Checklist
- [ ] `sync_jobs` queue table created with partial index on `pending` jobs
- [ ] Webhook endpoint enqueues jobs and responds in `< 50ms`
- [ ] Background worker processes jobs with exponential backoff + jitter
- [ ] Shopify GraphQL client checks `THROTTLED` errors and `throttleStatus`

---

### Day 144 — Product & Inventory Bi-Directional Sync, DB Indexing & Loop Prevention

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand bi-directional sync race conditions, infinite webhook loops, no-op guards, and PostgreSQL B-Tree index performance (`Seq Scan` vs `Index Scan`).
- **00:40–01:00 (20m) Official Docs:** Read Shopify's `inventorySetQuantities` GraphQL mutation and `inventory_levels/update` webhook docs.
- **01:00–02:40 (100m) Build:** Add B-Tree indexes to `wms_variants`, implement `products/update` & `inventory_levels/update` worker handlers, and build `POST /api/wms/inventory/adjust` with loop-safe `inventorySetQuantities`.
- **02:40–03:20 (40m) Solo Practice:** Run `EXPLAIN ANALYZE` before/after indexing and build `src/jobs/reconcile.ts` to detect drift.
- **03:20–03:45 (25m) Debug & Test:** Adjust stock in WMS → verify Shopify updates; adjust stock in Shopify → verify WMS updates without triggering a second push!
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-144): bidirectional inventory sync with loop guard and indexes`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/services/inventorySync.ts`, `velora-wms/src/queue/runWorker.ts`, `velora-wms/src/app.ts`, `velora-wms/src/jobs/reconcile.ts`
- **CLI Tools:** `psql`, `curl`, `tsx`
- **Shopify Admin:** Products → Inventory (to verify live stock changes)
- **Local URL:** `http://localhost:3000/api/wms/inventory/adjust`

#### 1. Plain-English Explanation & Key Terms Glossary
Think of **bi-directional sync** (Shopify ↔ WMS) like two people editing the same notebook, except they text each other whenever they make a change.
If Person A writes `"Stock = 9"` and texts Person B, and Person B writes `"Stock = 9"` and immediately texts `"Stock = 9"` *back* to Person A, they will text each other **forever** (an **infinite webhook loop**)!

How do engineers prevent this?
1. **No-Op / Change-Detection Guard**: Before updating Shopify or WMS, compare the incoming value with the current database value. If `wms_stock === shopify_stock`, **do nothing**!
2. **Database Indexing**: When webhooks arrive for `SKU-1042`, Postgres shouldn't scan all 50,000 rows (`Seq Scan`). Adding indexes on `sku`, `shopify_variant_id`, and `shopify_inventory_item_id` makes lookups take `< 1 ms`.

**Key Terms Glossary:**
- **Infinite Webhook Loop:** A feedback cycle where System A's update triggers a webhook to System B, whose update triggers a webhook back to System A indefinitely.
- **No-Op Guard:** A check (`if (current === incoming) return`) that skips redundant writes and stops loops.
- **`InventoryItem`:** Shopify's separate object that holds stock quantities per `Location` (separate from `ProductVariant` pricing/title).
- **`EXPLAIN ANALYZE`:** A PostgreSQL command that executes a query and prints the exact query plan and execution time in milliseconds.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[WMS Adjust (qty=25)] --> [Shopify inventorySetQuantities] --> [Webhook Echo (qty=25)] --> [No-Op Guard: Skipped]
```
Bi-directional sync without a no-op guard is like two polite people holding a door open for each other forever. Checking `if (currentQty === incomingQty) return { skipped: true }` breaks the echo the moment both systems already agree on `25`.

#### 2. Real Example / Code / Exact Clicks
```graphql
mutation SetInventory($input: InventorySetQuantitiesInput!) {
  inventorySetQuantities(input: $input) {
    inventoryAdjustmentGroup {
      reason
      changes {
        name
        delta
        quantityAfterChange
      }
    }
    userErrors {
      field
      message
    }
  }
}
```
```ts
// src/services/inventorySync.ts
import { pool } from "../db.js";
import { shopifyGraphql } from "../shopify/client.js";

const SET_INVENTORY_MUTATION = `
  mutation SetInventory($input: InventorySetQuantitiesInput!) {
    inventorySetQuantities(input: $input) {
      inventoryAdjustmentGroup { reason }
      userErrors { field message }
    }
  }
`;

export async function syncInventoryFromWmsToShopify(sku: string, newQty: number) {
  const { rows } = await pool.query(
    `SELECT shopify_inventory_item_id, stock_qty FROM wms_variants WHERE sku = $1`,
    [sku]
  );
  if (!rows[0]) throw new Error(`Unknown SKU: ${sku}`);
  if (!rows[0].shopify_inventory_item_id) throw new Error(`Missing inventoryItemId for SKU: ${sku}`);

  // Loop prevention: only push to Shopify if quantity actually changed
  if (rows[0].stock_qty === newQty) {
    return { skipped: true, reason: "already_in_sync" };
  }

  await pool.query(`UPDATE wms_variants SET stock_qty = $1, updated_at = NOW() WHERE sku = $2`, [
    newQty,
    sku,
  ]);

  const data = await shopifyGraphql(SET_INVENTORY_MUTATION, {
    input: {
      name: "available",
      reason: "correction",
      ignoreCompareQuantity: true,
      quantities: [
        {
          inventoryItemId: rows[0].shopify_inventory_item_id,
          locationId: process.env.SHOPIFY_LOCATION_ID!,
          quantity: newQty,
        },
      ],
    },
  });

  if (data.inventorySetQuantities.userErrors?.length) {
    throw new Error(JSON.stringify(data.inventorySetQuantities.userErrors));
  }
  return { skipped: false, syncedQty: newQty };
}

export async function handleShopifyInventoryWebhook(inventoryItemIdNumeric: number, available: number) {
  const gid = `gid://shopify/InventoryItem/${inventoryItemIdNumeric}`;
  const { rows } = await pool.query(
    `SELECT id, stock_qty FROM wms_variants WHERE shopify_inventory_item_id = $1`,
    [gid]
  );
  if (!rows[0] || rows[0].stock_qty === available) {
    return { skipped: true };
  }
  await pool.query(`UPDATE wms_variants SET stock_qty = $1, updated_at = NOW() WHERE id = $2`, [
    available,
    rows[0].id,
  ]);
  return { skipped: false, updatedTo: available };
}
```

**Line-by-Line Plain-English Walkthrough:**
- `if (rows[0].stock_qty === newQty) return { skipped: true, reason: "already_in_sync" };`: The **No-Op Loop Guard**. If the database already has the exact same stock count, we stop immediately instead of calling Shopify again.
- `await pool.query("UPDATE wms_variants SET stock_qty = $1 ...", [newQty, sku]);`: Saves the new stock quantity in PostgreSQL *before* calling Shopify so any immediate webhook coming back sees `stock_qty === available`.
- `ignoreCompareQuantity: true`: Tells Shopify's `inventorySetQuantities` mutation to set the absolute `available` quantity without requiring a prior compare-and-swap value.
- `inventoryItemId: rows[0].shopify_inventory_item_id`: Targets Shopify's `InventoryItem` GID (since Shopify stores stock on `InventoryItem`, not directly on `ProductVariant`).
- `const gid = \`gid://shopify/InventoryItem/${inventoryItemIdNumeric}\`;`: Converts the numeric ID from Shopify's REST-style webhook payload into a GraphQL GID so it matches our `wms_variants` column.
- `if (!rows[0] || rows[0].stock_qty === available) return { skipped: true };`: When Shopify sends `inventory_levels/update` back after our push, this line sees `25 === 25` and ignores it—breaking the infinite loop.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add indexes to `velora-wms/schema.sql` and run them:
   ```sql
   CREATE UNIQUE INDEX IF NOT EXISTS idx_wms_variants_shopify_id ON wms_variants(shopify_variant_id);
   CREATE INDEX IF NOT EXISTS idx_wms_variants_sku ON wms_variants(sku);
   CREATE INDEX IF NOT EXISTS idx_wms_variants_inv_item ON wms_variants(shopify_inventory_item_id);
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Create `velora-wms/src/services/inventorySync.ts` with the code from Section 2.
3. Wire `inventory_levels/update`, `products/update`, and `push_inventory_to_shopify` inside `processJob(job)` in `src/queue/runWorker.ts`:
   ```ts
   import { handleShopifyInventoryWebhook, syncInventoryFromWmsToShopify } from "../services/inventorySync.js";

   async function processJob(job: any) {
     if (job.job_type === "inventory_levels/update") {
       await handleShopifyInventoryWebhook(job.payload.inventory_item_id, job.payload.available);
     } else if (job.job_type === "push_inventory_to_shopify") {
       await syncInventoryFromWmsToShopify(job.payload.sku, job.payload.quantity);
     } else if (job.job_type === "products/update") {
       await pool.query(
         `UPDATE wms_products SET title = $2, handle = $3, updated_at = NOW()
          WHERE shopify_product_id = $1 AND (title IS DISTINCT FROM $2 OR handle IS DISTINCT FROM $3)`,
         [`gid://shopify/Product/${job.payload.id}`, job.payload.title, job.payload.handle]
       );
     }
   }
   ```
4. Add `POST /api/wms/inventory/adjust` in `src/app.ts` and test it with `curl`:
   ```ts
   app.post("/api/wms/inventory/adjust", async (req, res, next) => {
     try {
       const { sku, quantity } = req.body;
       const { rows } = await pool.query(
         `INSERT INTO sync_jobs (job_type, payload) VALUES ('push_inventory_to_shopify', $1) RETURNING id`,
         [JSON.stringify({ sku, quantity })]
       );
       res.status(202).json({ queued: true, jobId: rows[0].id });
     } catch (err) {
       next(err);
     }
   });
   ```
   ```bash
   curl -X POST http://localhost:3000/api/wms/inventory/adjust \
     -H "Content-Type: application/json" \
     -d '{"sku":"VEL-TEE-BLK-M","quantity":25}'
   ```

**Expected Output / How to Verify It Worked:**
- Calling `POST /api/wms/inventory/adjust` with `{ "sku": "VEL-TEE-BLK-M", "quantity": 25 }` updates Shopify Admin inventory to `25`.
- When Shopify fires `inventory_levels/update` back with `available: 25`, `handleShopifyInventoryWebhook` returns `{ skipped: true }`—zero infinite loop!

#### 3b. Exact Expected Terminal / Browser Output
```text
[WMS -> Shopify] Updated VEL-TEE-BLK-M to 25 (cost=10, available=990)
[Webhook] inventory_levels/update: available=25 matches DB=25 -> { skipped: true }
```
The echo webhook stops immediately in 1 step instead of looping.

#### 4. 40-Minute Solo Practice Challenge
Run `EXPLAIN ANALYZE SELECT * FROM wms_variants WHERE sku = 'VEL-TEE-BLK-M';` in `psql` before and after creating `idx_wms_variants_sku`. Verify the plan changes from `Seq Scan` to `Index Scan` (or `Bitmap Index Scan`), and build `src/jobs/reconcile.ts` to compare 5 SKUs against Shopify.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Verify index usage in `psql`:
   ```bash
   psql "$DATABASE_URL" -c "SET enable_seqscan = OFF; EXPLAIN ANALYZE SELECT * FROM wms_variants WHERE sku = 'VEL-TEE-BLK-M';"
   ```
   Look for `Index Scan using idx_wms_variants_sku on wms_variants` in the output.
2. Create `velora-wms/src/jobs/reconcile.ts`:
   ```ts
   import "dotenv/config";
   import { pool } from "../db.js";
   import { shopifyGraphql } from "../shopify/client.js";

   const QUERY_INVENTORY_ITEM = `
     query GetInventoryLevel($id: ID!) {
       inventoryItem(id: $id) {
         id
         inventoryLevels(first: 1) {
           edges {
             node {
               quantities(names: ["available"]) {
                 name
                 quantity
               }
             }
           }
         }
       }
     }
   `;

   async function main() {
     const { rows } = await pool.query(
       `SELECT sku, stock_qty, shopify_inventory_item_id
        FROM wms_variants
        WHERE sku <> '' AND shopify_inventory_item_id IS NOT NULL
        LIMIT 5`
     );

     for (const row of rows) {
       const data = await shopifyGraphql(QUERY_INVENTORY_ITEM, { id: row.shopify_inventory_item_id });
       const shopifyQty =
         data.inventoryItem?.inventoryLevels?.edges?.[0]?.node?.quantities?.[0]?.quantity ?? null;

       const drifted = shopifyQty !== row.stock_qty;
       console.log(
         `${row.sku} | WMS: ${row.stock_qty} | Shopify: ${shopifyQty} | ${drifted ? "DRIFT DETECTED" : "IN SYNC"}`
       );
     }
     await pool.end();
   }

   main();
   ```
3. Run `npx tsx src/jobs/reconcile.ts`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Calling `inventorySetQuantities` without checking if the quantity already matches.  
  **Fix:** Always compare current vs. incoming quantity first.
- **Mistake:** Passing `variantId` instead of `inventoryItemId` to `inventorySetQuantities`.  
  **Fix:** Shopify inventory lives on `InventoryItem` + `Location`, not directly on `ProductVariant`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Pick a real SKU from your `wms_variants` table:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT sku, stock_qty, shopify_inventory_item_id FROM wms_variants WHERE sku <> '' LIMIT 5;"
   ```
2. **Trigger a WMS → Shopify adjustment (replace `VEL-TEE-BLK-M` with your real SKU):**
   ```bash
   curl -s -X POST http://localhost:3000/api/wms/inventory/adjust \
     -H "Content-Type: application/json" \
     -d '{"sku":"VEL-TEE-BLK-M","quantity":25}'
   ```
   Check the worker terminal for `completed`, then refresh that product in Shopify Admin to confirm Available = `25`.
3. **Verify index usage and zero drift:**
   ```bash
   psql "$DATABASE_URL" -c "SET enable_seqscan = OFF; EXPLAIN ANALYZE SELECT * FROM wms_variants WHERE sku = 'VEL-TEE-BLK-M';"
   npx tsx src/jobs/reconcile.ts
   ```
   If `inventorySetQuantities` fails with `Location not found`, verify `SHOPIFY_LOCATION_ID` in `.env` matches your active store location GID.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Two-way inventory sync without loop prevention creates infinite ping-pong updates between Shopify and a warehouse, burning API quota and corrupting stock counts. Merchants hire specialists specifically to guarantee accurate stock levels without sync storms or slow database lookups.
- **3-Question Quick Quiz:**
  1. What causes an infinite webhook loop in a bi-directional Shopify ↔ WMS inventory sync, and how does a no-op guard stop it?
  2. Why is `inventorySetQuantities` preferred over blind relative adjustments when syncing authoritative warehouse counts?
  3. How do you verify in PostgreSQL that a B-Tree index on `wms_variants` is actually being used instead of a `Seq Scan`?

<details>
<summary>Check Quiz Answers</summary>

1. Pushing a stock change from WMS to Shopify triggers an `inventory_levels/update` webhook back to WMS; if WMS re-pushes unchanged values, the cycle repeats forever. Comparing incoming stock against current WMS stock (a no-op guard) stops the loop when values already match.
2. Setting the exact target quantity is idempotent—if a job runs twice, the final stock count remains accurate rather than double-adding or double-subtracting.
3. Run `EXPLAIN ANALYZE` on the query and confirm the query plan shows `Index Scan` (or `Bitmap Index Scan`) rather than `Seq Scan`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Shopify <-> WMS inventory sync | `products/update` and `inventory_levels/update` update WMS; WMS adjustments push `inventorySetQuantities`. | Adjust stock in WMS, verify Shopify updates, then adjust in Shopify and verify WMS updates. |
| Auth / Validation: DB indexes on `shopify_variant_id`, `sku`, `shopify_inventory_item_id` | Lookup queries use indexed columns for fast O(log n) sync without full table scans. | Run `EXPLAIN` or verify index definitions in PostgreSQL migrations. |
| Edge / Error: Echoed webhook causing infinite sync loop | No-op guard compares incoming quantity against current WMS quantity and skips redundant updates. | Observe `inventory_levels/update` webhook after WMS push and confirm no second push is enqueued. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 144: Implement bi-directional inventory sync and loop prevention"
```

#### 6. End-of-Day Checklist
- [ ] Indexes created on `shopify_variant_id`, `sku`, and `shopify_inventory_item_id`
- [ ] `products/update` and `inventory_levels/update` synced from Shopify → WMS
- [ ] `inventorySetQuantities` pushing WMS stock adjustments → Shopify
- [ ] No-op guard prevents infinite webhook loops

---

### Day 145 — Order Sync (Shopify → WMS) & Fulfillment Tracking (`fulfillmentCreate`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand Shopify's `Order` → `FulfillmentOrder` → `Fulfillment` data model and why `fulfillmentCreate` replaced legacy `fulfillmentCreateV2`.
- **00:40–01:00 (20m) Official Docs:** Read Shopify's `fulfillmentCreate` and `FulfillmentOrder` GraphQL docs.
- **01:00–02:40 (100m) Build:** Create `wms_orders` and `wms_order_items` tables, implement transactional `orders/paid` handler, and build `POST /api/wms/orders/:id/fulfill` + `push_fulfillment_to_shopify` worker.
- **02:40–03:20 (40m) Solo Practice:** Add support for **partial fulfillments** (`fulfillmentOrderLineItems: [{ id, quantity }]`).
- **03:20–03:45 (25m) Debug & Test:** Place a Bogus Gateway order on VELORA, confirm it lands in `wms_orders`, call `/fulfill`, and verify tracking appears in Shopify Admin.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-145): transactional order sync and fulfillmentCreate tracking`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/services/orderSync.ts`, `velora-wms/src/queue/runWorker.ts`, `velora-wms/src/app.ts`
- **CLI Tools:** `psql`, `curl`
- **Shopify Storefront & Admin:** Bogus Gateway checkout on your VELORA dev store · Shopify Admin → Orders
- **Local URL:** `http://localhost:3000/api/wms/orders/1/fulfill`

#### 1. Plain-English Explanation & Key Terms Glossary
When a customer buys a shirt on VELORA:
1. Shopify fires `orders/paid`.
2. Your WMS creates a **Warehouse Pick/Pack Order** (`wms_orders` + `wms_order_items`) inside a **database transaction** (`BEGIN ... COMMIT`) and decrements stock.
3. A warehouse worker packs the box, prints a shipping label (`1Z999AA10123456784`, carrier `UPS`), and clicks **"Ship Order"** in the WMS.
4. Your WMS queries Shopify for the order's **`FulfillmentOrder` ID**, then calls **`fulfillmentCreate`** with the tracking number.
5. Shopify automatically marks the order **Fulfilled** and emails the customer their tracking link!

**Key Terms Glossary:**
- **Database Transaction (`BEGIN` / `COMMIT` / `ROLLBACK`):** Guarantees all SQL statements succeed together or fail together—never leaving an order without line items.
- **`FulfillmentOrder`:** Shopify's modern representation of a group of items to be fulfilled from a specific location.
- **`fulfillmentCreate`:** The current Shopify GraphQL mutation to mark items fulfilled and attach carrier tracking info.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Order] --> [BEGIN Transaction: Order + Line Items + Stock] --> [Warehouse Ships] --> [fulfillmentCreate]
```
A database transaction (`BEGIN ... COMMIT`) is like an all-or-nothing grocery checkout: you either pay for the order *and* its line items together, or `ROLLBACK` the whole cart if anything fails—and once the box leaves the warehouse, `fulfillmentCreate` sends the tracking number back to Shopify.

#### 2. Real Example / Code / Exact Clicks
```graphql
query GetFulfillmentOrders($orderId: ID!) {
  order(id: $orderId) {
    id
    name
    fulfillmentOrders(first: 5) {
      edges {
        node {
          id
          status
        }
      }
    }
  }
}
```
```graphql
mutation CreateFulfillment($fulfillment: FulfillmentInput!) {
  fulfillmentCreate(fulfillment: $fulfillment) {
    fulfillment {
      id
      status
      trackingInfo {
        company
        number
        url
      }
    }
    userErrors {
      field
      message
    }
  }
}
```
```ts
// src/services/orderSync.ts
import { pool } from "../db.js";
import { shopifyGraphql } from "../shopify/client.js";

export async function ingestPaidOrder(payload: any) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const shopifyOrderId = `gid://shopify/Order/${payload.id}`;

    const { rows } = await client.query(
      `INSERT INTO wms_orders (shopify_order_id, order_number, customer_email, total_price, fulfillment_status)
       VALUES ($1, $2, $3, $4, 'unfulfilled')
       ON CONFLICT (shopify_order_id) DO NOTHING
       RETURNING id`,
      [shopifyOrderId, payload.name, payload.email ?? "", payload.total_price ?? "0.00"]
    );

    if (rows.length === 0) {
      await client.query("COMMIT");
      return { skipped: true };
    }

    const wmsOrderId = rows[0].id;
    for (const item of payload.line_items ?? []) {
      await client.query(
        `INSERT INTO wms_order_items (order_id, sku, title, quantity, price)
         VALUES ($1, $2, $3, $4, $5)`,
        [wmsOrderId, item.sku ?? "", item.title, item.quantity, item.price]
      );
      if (item.sku) {
        await client.query(
          `UPDATE wms_variants SET stock_qty = GREATEST(0, stock_qty - $1), updated_at = NOW() WHERE sku = $2`,
          [item.quantity, item.sku]
        );
      }
    }

    await client.query("COMMIT");
    return { wmsOrderId };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export async function pushFulfillmentToShopify(wmsOrderId: number, carrier: string, trackingNumber: string, trackingUrl?: string) {
  const { rows } = await pool.query(`SELECT shopify_order_id FROM wms_orders WHERE id = $1`, [wmsOrderId]);
  if (!rows[0]) throw new Error(`Order ${wmsOrderId} not found`);

  const orderData = await shopifyGraphql(
    `query GetFO($id: ID!) { order(id: $id) { fulfillmentOrders(first: 5) { edges { node { id status } } } } }`,
    { id: rows[0].shopify_order_id }
  );

  const openFo = orderData.order?.fulfillmentOrders?.edges?.find((e: any) => e.node.status === "OPEN")?.node;
  if (!openFo) throw new Error("No OPEN FulfillmentOrder found in Shopify");

  const result = await shopifyGraphql(
    `mutation CreateFulfillment($fulfillment: FulfillmentInput!) {
      fulfillmentCreate(fulfillment: $fulfillment) {
        fulfillment { id status }
        userErrors { field message }
      }
    }`,
    {
      fulfillment: {
        lineItemsByFulfillmentOrder: [{ fulfillmentOrderId: openFo.id }],
        notifyCustomer: true,
        trackingInfo: { company: carrier, number: trackingNumber, url: trackingUrl },
      },
    }
  );

  if (result.fulfillmentCreate.userErrors?.length) {
    throw new Error(JSON.stringify(result.fulfillmentCreate.userErrors));
  }

  await pool.query(
    `UPDATE wms_orders SET fulfillment_status = 'fulfilled', carrier = $2, tracking_number = $3 WHERE id = $1`,
    [wmsOrderId, carrier, trackingNumber]
  );
  return result.fulfillmentCreate.fulfillment;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `await client.query("BEGIN");`: Starts an all-or-nothing database transaction so the order header, line items, and stock deduction either all save or all roll back together.
- `ON CONFLICT (shopify_order_id) DO NOTHING RETURNING id`: Prevents duplicate order creation if the same order is somehow queued twice; `rows.length === 0` tells us it was already saved.
- `stock_qty = GREATEST(0, stock_qty - $1)`: Subtracts the purchased quantity from local WMS stock while clamping at `0` so stock never goes negative.
- `const openFo = orderData.order?.fulfillmentOrders?.edges?.find((e: any) => e.node.status === "OPEN")?.node;`: Finds the active `FulfillmentOrder` ID inside Shopify, because `fulfillmentCreate` requires a `FulfillmentOrder` ID rather than a raw `Order` ID.
- `lineItemsByFulfillmentOrder: [{ fulfillmentOrderId: openFo.id }]`: Tells Shopify to fulfill all remaining items on that `FulfillmentOrder`.
- `notifyCustomer: true`: Triggers Shopify's built-in shipping confirmation email with the carrier and tracking link.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `wms_orders` and `wms_order_items` to `velora-wms/schema.sql` and run it:
   ```sql
   CREATE TABLE IF NOT EXISTS wms_orders (
     id SERIAL PRIMARY KEY,
     shopify_order_id TEXT UNIQUE NOT NULL,
     order_number TEXT NOT NULL,
     customer_email TEXT NOT NULL DEFAULT '',
     total_price NUMERIC(10,2) NOT NULL DEFAULT 0,
     fulfillment_status TEXT NOT NULL DEFAULT 'unfulfilled',
     carrier TEXT,
     tracking_number TEXT,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );

   CREATE TABLE IF NOT EXISTS wms_order_items (
     id SERIAL PRIMARY KEY,
     order_id INT NOT NULL REFERENCES wms_orders(id) ON DELETE CASCADE,
     sku TEXT NOT NULL DEFAULT '',
     title TEXT NOT NULL,
     quantity INT NOT NULL,
     price NUMERIC(10,2) NOT NULL DEFAULT 0
   );
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Create `velora-wms/src/services/orderSync.ts` with the code from Section 2, and wire `orders/paid` + `push_fulfillment_to_shopify` inside `processJob` in `src/queue/runWorker.ts`:
   ```ts
   else if (job.job_type === "orders/paid") {
     await ingestPaidOrder(job.payload);
   } else if (job.job_type === "push_fulfillment_to_shopify") {
     const { wmsOrderId, carrier, trackingNumber, trackingUrl } = job.payload;
     await pushFulfillmentToShopify(wmsOrderId, carrier, trackingNumber, trackingUrl);
   }
   ```
3. Add `POST /api/wms/orders/:id/fulfill` in `src/app.ts`:
   ```ts
   app.post("/api/wms/orders/:id/fulfill", async (req, res, next) => {
     try {
       const wmsOrderId = Number(req.params.id);
       const { carrier, trackingNumber, trackingUrl } = req.body;
       const { rows } = await pool.query(
         `INSERT INTO sync_jobs (job_type, payload) VALUES ('push_fulfillment_to_shopify', $1) RETURNING id`,
         [JSON.stringify({ wmsOrderId, carrier, trackingNumber, trackingUrl })]
       );
       res.status(202).json({ queued: true, jobId: rows[0].id });
     } catch (err) {
       next(err);
     }
   });
   ```
4. Place a test order on VELORA (Bogus Gateway), verify it appears in `wms_orders`, then fulfill it:
   ```bash
   curl -X POST http://localhost:3000/api/wms/orders/1/fulfill \
     -H "Content-Type: application/json" \
     -d '{"carrier":"UPS","trackingNumber":"1Z999AA10123456784","trackingUrl":"https://www.ups.com/track?tracknum=1Z999AA10123456784"}'
   ```

**Expected Output / How to Verify It Worked:**
- `psql "$DATABASE_URL" -c "SELECT order_number, fulfillment_status, tracking_number FROM wms_orders;"` shows `#1001 | fulfilled | 1Z999AA10123456784`.
- Shopify Admin Order `#1001` displays **Fulfilled** with a clickable UPS tracking link.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ psql "$DATABASE_URL" -c "SELECT order_number, fulfillment_status, tracking_number FROM wms_orders;"
 order_number | fulfillment_status |   tracking_number
--------------+--------------------+----------------------
 #1001        | fulfilled          | 1Z999AA10123456784
(1 row)
```

#### 4. 40-Minute Solo Practice Challenge
Extend `pushFulfillmentToShopify` to support **partial fulfillments**: accept an optional `lineItems: [{ fulfillmentOrderLineItemId, quantity }]` array and mark `wms_orders.fulfillment_status = 'partially_fulfilled'` when not all items are shipped.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `pushFulfillmentToShopify` in `velora-wms/src/services/orderSync.ts`:
```ts
export interface PartialLineItem {
  fulfillmentOrderLineItemId: string;
  quantity: number;
}

export async function pushFulfillmentToShopify(
  wmsOrderId: number,
  carrier: string,
  trackingNumber: string,
  trackingUrl?: string,
  lineItems?: PartialLineItem[]
) {
  const { rows } = await pool.query(`SELECT shopify_order_id FROM wms_orders WHERE id = $1`, [wmsOrderId]);
  if (!rows[0]) throw new Error(`Order ${wmsOrderId} not found`);

  const orderData = await shopifyGraphql(
    `query GetFO($id: ID!) { order(id: $id) { fulfillmentOrders(first: 5) { edges { node { id status } } } } }`,
    { id: rows[0].shopify_order_id }
  );

  const openFo = orderData.order?.fulfillmentOrders?.edges?.find(
    (e: any) => e.node.status === "OPEN" || e.node.status === "IN_PROGRESS"
  )?.node;
  if (!openFo) throw new Error("No OPEN FulfillmentOrder found in Shopify");

  const entry: Record<string, unknown> = { fulfillmentOrderId: openFo.id };
  if (lineItems && lineItems.length > 0) {
    entry.fulfillmentOrderLineItems = lineItems.map((li) => ({
      id: li.fulfillmentOrderLineItemId,
      quantity: li.quantity,
    }));
  }

  const result = await shopifyGraphql(
    `mutation CreateFulfillment($fulfillment: FulfillmentInput!) {
      fulfillmentCreate(fulfillment: $fulfillment) {
        fulfillment { id status }
        userErrors { field message }
      }
    }`,
    {
      fulfillment: {
        lineItemsByFulfillmentOrder: [entry],
        notifyCustomer: true,
        trackingInfo: { company: carrier, number: trackingNumber, url: trackingUrl },
      },
    }
  );

  if (result.fulfillmentCreate.userErrors?.length) {
    throw new Error(JSON.stringify(result.fulfillmentCreate.userErrors));
  }

  const newStatus = lineItems && lineItems.length > 0 ? "partially_fulfilled" : "fulfilled";
  await pool.query(
    `UPDATE wms_orders SET fulfillment_status = $2, carrier = $3, tracking_number = $4 WHERE id = $1`,
    [wmsOrderId, newStatus, carrier, trackingNumber]
  );
  return result.fulfillmentCreate.fulfillment;
}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Trying to pass `orderId` directly to `fulfillmentCreate`.  
  **Fix:** Modern Shopify Fulfillment APIs require `fulfillmentOrderId` (from `order.fulfillmentOrders`).
- **Mistake:** Not wrapping order + line items + stock decrement in a DB transaction.  
  **Fix:** Always use `BEGIN` / `COMMIT` / `ROLLBACK`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `wms_orders` and `wms_order_items` tables exist:**
   ```bash
   psql "$DATABASE_URL" -c "\d wms_orders" -c "\d wms_order_items"
   ```
2. **Simulate or place a paid order and inspect the DB:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, order_number, total_price, fulfillment_status FROM wms_orders ORDER BY id DESC LIMIT 5;"
   psql "$DATABASE_URL" -c "SELECT order_id, sku, quantity FROM wms_order_items ORDER BY id DESC LIMIT 5;"
   ```
3. **Trigger fulfillment from WMS → Shopify (use a real `id` from `wms_orders`):**
   ```bash
   curl -s -X POST http://localhost:3000/api/wms/orders/1/fulfill \
     -H "Content-Type: application/json" \
     -d '{"carrier":"UPS","trackingNumber":"1Z999AA10123456784","trackingUrl":"https://www.ups.com/track?tracknum=1Z999AA10123456784"}'
   ```
4. **Verify status updated in both Postgres and Shopify Admin:**
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, order_number, fulfillment_status, tracking_number FROM wms_orders WHERE id = 1;"
   ```
   If you get `No OPEN FulfillmentOrder found`, check that the order isn't already fulfilled or cancelled in Shopify Admin, and verify your token has `write_fulfillments` scope.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Automated order routing and tracking-number sync eliminate hours of manual CSV uploads for 3PLs and fulfillment teams. Agencies build `orders/paid` → WMS → `fulfillmentCreate` pipelines as a core deliverable for scaling DTC brands.
- **3-Question Quick Quiz:**
  1. In Shopify's modern fulfillment model, what is the relationship between an `Order`, a `FulfillmentOrder`, and a `Fulfillment`?
  2. Why should inserting into `wms_orders` and `wms_order_items` happen inside a single PostgreSQL database transaction?
  3. How do you support partial fulfillments in `fulfillmentCreate`?

<details>
<summary>Check Quiz Answers</summary>

1. An `Order` contains one or more `FulfillmentOrder`s (grouped by assigned location/status), and a `Fulfillment` is created against specific `FulfillmentOrder` line items to attach tracking and mark items fulfilled.
2. A transaction guarantees atomicity: either both the order header and all its line items are saved together, or both roll back on error, preventing orphan or half-written orders.
3. Pass `fulfillmentOrderLineItems: [{ id, quantity }]` specifying only the line items and quantities actually shipped in that parcel.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `orders/paid` -> WMS order -> `fulfillmentCreate` | `orders/paid` creates `wms_orders` + `wms_order_items` transactionally; fulfill endpoint posts tracking to Shopify. | Trigger `orders/paid`, call `POST /api/wms/orders/:id/fulfill`, and check Shopify Order timeline. |
| Auth / Validation: Invalid fulfillment payload or already-fulfilled order | Endpoint validates carrier/tracking and handles Shopify `userErrors` without corrupting WMS status. | Call `/fulfill` on an already-fulfilled order and verify clean `400`/`422` error response. |
| Edge / Error: Partial failure during `orders/paid` DB insert | PostgreSQL transaction rolls back both `wms_orders` and `wms_order_items` together. | Simulate a constraint error on `wms_order_items` and verify no orphan `wms_orders` row exists. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 145: Implement order sync and fulfillmentCreate tracking"
```

#### 6. End-of-Day Checklist
- [ ] `orders/paid` webhook creates `wms_orders` and `wms_order_items` transactionally
- [ ] `POST /api/wms/orders/:id/fulfill` triggers `fulfillmentCreate` in Shopify
- [ ] Tracking number & carrier appear in Shopify Admin Order timeline

---

### Day 146 — Supplier Management CRUD & Strict Zod Validation

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Why TypeScript interfaces vanish at runtime and how Zod validates API inputs and webhook payloads before they touch PostgreSQL.
- **00:40–01:00 (20m) Official Docs:** Read Zod v3/v4 docs (`z.object`, `safeParse`, `flatten().fieldErrors`).
- **01:00–02:40 (100m) Build:** Add `wms_suppliers` table, create `src/validators/schemas.ts`, build Supplier CRUD routes, and add a global Express error handler.
- **02:40–03:20 (40m) Solo Practice:** Build `POST /api/wms/purchase-orders` and `POST /api/wms/purchase-orders/:id/receive` to restock `wms_variants` and sync to Shopify.
- **03:20–03:45 (25m) Debug & Test:** Send invalid payloads (negative lead time, invalid email) and confirm `400 Bad Request` with clean field-level errors.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-146): supplier crud and strict zod validation`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/schema.sql`, `velora-wms/src/validators/schemas.ts`, `velora-wms/src/routes/suppliers.ts`, `velora-wms/src/app.ts`
- **CLI Tools:** `psql`, `curl`, `npm` (`zod`)
- **Local URLs:** `http://localhost:3000/api/wms/suppliers`, `http://localhost:3000/api/wms/purchase-orders`

#### 1. Plain-English Explanation & Key Terms Glossary
A warehouse doesn't just ship orders—it also buys stock from **Suppliers** (e.g., *Apex Textiles*, *Velora Leather Co.*). And when external systems or humans send data to your WMS API, they *will* eventually send broken data: a negative price (`-50`), an empty SKU (`""`), or a string `"abc"` where a number belongs.

**Zod** is a TypeScript schema validator. Think of it as a bouncer at the door of your API: it checks every incoming request body and webhook payload *before* your database ever touches it, and rejects bad data with clear, structured error messages.

**Key Terms Glossary:**
- **Runtime Validation:** Checking actual incoming JSON values while the server is running (since TypeScript types are erased after compilation).
- **`safeParse()`:** Zod's non-throwing validation method that returns `{ success: true, data }` or `{ success: false, error }`.
- **Global Error Handler:** An Express middleware `(err, req, res, next)` that catches errors from all routes and formats consistent JSON responses.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[POST /api/wms/suppliers] --> [Zod safeParse()] --(Invalid)--> [400 JSON Details]
                                                --(Valid)----> [PostgreSQL Insert -> 201 Created]
```
TypeScript types disappear when your code runs, like scaffolding removed after a building is built. Zod (`safeParse()`) is the security guard at the front door who checks every incoming JSON field at runtime and politely hands back a `400` list of mistakes if someone sends `"leadTimeDays": -3`.

#### 2. Real Example / Code / Exact Clicks
```ts
// src/validators/schemas.ts
import { z } from "zod";

export const CreateSupplierSchema = z.object({
  name: z.string().trim().min(2, "Supplier name must be at least 2 characters"),
  contactEmail: z.string().email("Invalid email address"),
  leadTimeDays: z.number().int().min(1).max(180),
  isActive: z.boolean().default(true),
});

export const FulfillOrderSchema = z.object({
  carrier: z.enum(["UPS", "FedEx", "DHL", "USPS"]),
  trackingNumber: z.string().trim().min(6, "Tracking number too short"),
  trackingUrl: z.string().url().optional(),
});

export const AdjustInventorySchema = z.object({
  sku: z.string().trim().min(1, "SKU is required"),
  quantity: z.number().int().min(0, "Quantity cannot be negative"),
});

export function validateBody<T>(schema: z.ZodSchema<T>, body: unknown): T {
  const result = schema.safeParse(body);
  if (!result.success) {
    const err = new Error("Validation failed") as any;
    err.status = 400;
    err.details = result.error.flatten().fieldErrors;
    throw err;
  }
  return result.data;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `z.string().trim().min(2, ...)`: Automatically strips leading/trailing spaces and rejects strings shorter than 2 characters with a custom message.
- `z.number().int().min(1).max(180)`: Ensures `leadTimeDays` is a whole integer between 1 and 180 (blocking decimals, strings, and negative numbers).
- `z.boolean().default(true)`: Makes `isActive` optional in JSON requests and automatically fills in `true` if omitted.
- `z.enum(["UPS", "FedEx", "DHL", "USPS"])`: Restricts `carrier` strictly to those 4 allowed shipping companies.
- `schema.safeParse(body)`: Validates `body` without throwing an unhandled crash; returns `{ success: true, data }` or `{ success: false, error }`.
- `result.error.flatten().fieldErrors`: Converts Zod's nested error tree into a clean `{ fieldName: ["error message"] }` dictionary for API clients.
- `err.status = 400; throw err;`: Attaches HTTP status `400` and hands the error to Express's global error middleware.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `wms_suppliers` to `velora-wms/schema.sql` and apply it:
   ```sql
   CREATE TABLE IF NOT EXISTS wms_suppliers (
     id SERIAL PRIMARY KEY,
     name TEXT NOT NULL,
     contact_email TEXT NOT NULL,
     lead_time_days INT NOT NULL,
     is_active BOOLEAN DEFAULT true,
     created_at TIMESTAMPTZ DEFAULT NOW()
   );
   ```
   ```bash
   psql "$DATABASE_URL" -f schema.sql
   ```
2. Create `velora-wms/src/validators/schemas.ts` using Section 2, and create `velora-wms/src/routes/suppliers.ts`:
   ```ts
   import { Router } from "express";
   import { pool } from "../db.js";
   import { CreateSupplierSchema, validateBody } from "../validators/schemas.js";

   export const suppliersRouter = Router();

   suppliersRouter.get("/", async (_req, res, next) => {
     try {
       const { rows } = await pool.query(`SELECT * FROM wms_suppliers ORDER BY id DESC`);
       res.json({ suppliers: rows });
     } catch (err) {
       next(err);
     }
   });

   suppliersRouter.post("/", async (req, res, next) => {
     try {
       const data = validateBody(CreateSupplierSchema, req.body);
       const { rows } = await pool.query(
         `INSERT INTO wms_suppliers (name, contact_email, lead_time_days, is_active)
          VALUES ($1, $2, $3, $4) RETURNING *`,
         [data.name, data.contactEmail, data.leadTimeDays, data.isActive]
       );
       res.status(201).json({ supplier: rows[0] });
     } catch (err) {
       next(err);
     }
   });

   suppliersRouter.patch("/:id", async (req, res, next) => {
     try {
       const data = validateBody(CreateSupplierSchema.partial(), req.body);
       const { rows } = await pool.query(
         `UPDATE wms_suppliers
          SET name = COALESCE($2, name),
              contact_email = COALESCE($3, contact_email),
              lead_time_days = COALESCE($4, lead_time_days),
              is_active = COALESCE($5, is_active)
          WHERE id = $1 RETURNING *`,
         [Number(req.params.id), data.name ?? null, data.contactEmail ?? null, data.leadTimeDays ?? null, data.isActive ?? null]
       );
       if (!rows[0]) return res.status(404).json({ error: "Supplier not found" });
       res.json({ supplier: rows[0] });
     } catch (err) {
       next(err);
     }
   });

   suppliersRouter.delete("/:id", async (req, res, next) => {
     try {
       const { rowCount } = await pool.query(`DELETE FROM wms_suppliers WHERE id = $1`, [Number(req.params.id)]);
       if (!rowCount) return res.status(404).json({ error: "Supplier not found" });
       res.json({ deleted: true });
     } catch (err) {
       next(err);
     }
   });
   ```
3. Mount `app.use("/api/wms/suppliers", suppliersRouter)` and add the global Express error handler at the bottom of `src/app.ts`:
   ```ts
   app.use((err: any, _req: any, res: any, _next: any) => {
     const status = err.status || 500;
     res.status(status).json({
       error: err.message || "Internal Server Error",
       ...(err.details ? { details: err.details } : {}),
     });
   });
   ```
4. Test invalid and valid requests:
   ```bash
   curl -X POST http://localhost:3000/api/wms/suppliers -H "Content-Type: application/json" -d '{"name":"A","contactEmail":"bad","leadTimeDays":-3}'
   curl -X POST http://localhost:3000/api/wms/suppliers -H "Content-Type: application/json" -d '{"name":"Apex Textiles","contactEmail":"ops@apextextiles.com","leadTimeDays":7}'
   ```

**Expected Output / How to Verify It Worked:**
- `POST /api/wms/suppliers` with `{ "name": "A", "contactEmail": "bad", "leadTimeDays": -3 }` returns `400 Bad Request` with `details` listing every invalid field.
- Valid payload returns `201 Created` with the new supplier row.

#### 3b. Exact Expected Terminal / Browser Output
```json
// Invalid payload -> HTTP 400 Bad Request
{
  "error": "Validation failed",
  "details": [
    { "path": "name", "message": "String must contain at least 2 character(s)" },
    { "path": "contactEmail", "message": "Invalid email" },
    { "path": "leadTimeDays", "message": "Number must be greater than or equal to 0" }
  ]
}
```

#### 4. 40-Minute Solo Practice Challenge
Add `POST /api/wms/purchase-orders` and `POST /api/wms/purchase-orders/:id/receive` validated by Zod: when a PO is received, increment `wms_variants.stock_qty` inside a transaction and enqueue `push_inventory_to_shopify` jobs for each received SKU.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add `wms_purchase_orders` and `wms_po_items` tables to `schema.sql` and apply:
   ```sql
   CREATE TABLE IF NOT EXISTS wms_purchase_orders (
     id SERIAL PRIMARY KEY,
     supplier_id INT NOT NULL REFERENCES wms_suppliers(id),
     status TEXT NOT NULL DEFAULT 'ordered',
     created_at TIMESTAMPTZ DEFAULT NOW(),
     received_at TIMESTAMPTZ
   );
   CREATE TABLE IF NOT EXISTS wms_po_items (
     id SERIAL PRIMARY KEY,
     po_id INT NOT NULL REFERENCES wms_purchase_orders(id) ON DELETE CASCADE,
     sku TEXT NOT NULL,
     quantity INT NOT NULL
   );
   ```
2. Add `CreatePurchaseOrderSchema` to `src/validators/schemas.ts`:
   ```ts
   export const CreatePurchaseOrderSchema = z.object({
     supplierId: z.number().int().positive(),
     items: z.array(z.object({
       sku: z.string().trim().min(1),
       quantity: z.number().int().positive(),
     })).min(1),
   });
   ```
3. Add routes in `src/routes/purchaseOrders.ts`:
   ```ts
   import { Router } from "express";
   import { pool } from "../db.js";
   import { CreatePurchaseOrderSchema, validateBody } from "../validators/schemas.js";

   export const poRouter = Router();

   poRouter.post("/", async (req, res, next) => {
     const client = await pool.connect();
     try {
       const data = validateBody(CreatePurchaseOrderSchema, req.body);
       await client.query("BEGIN");
       const { rows } = await client.query(
         `INSERT INTO wms_purchase_orders (supplier_id, status) VALUES ($1, 'ordered') RETURNING *`,
         [data.supplierId]
       );
       const poId = rows[0].id;
       for (const item of data.items) {
         await client.query(`INSERT INTO wms_po_items (po_id, sku, quantity) VALUES ($1, $2, $3)`, [
           poId,
           item.sku,
           item.quantity,
         ]);
       }
       await client.query("COMMIT");
       res.status(201).json({ po: rows[0] });
     } catch (err) {
       await client.query("ROLLBACK");
       next(err);
     } finally {
       client.release();
     }
   });

   poRouter.post("/:id/receive", async (req, res, next) => {
     const client = await pool.connect();
     try {
       const poId = Number(req.params.id);
       await client.query("BEGIN");
       const { rows: poRows } = await client.query(
         `UPDATE wms_purchase_orders SET status = 'received', received_at = NOW()
          WHERE id = $1 AND status = 'ordered' RETURNING *`,
         [poId]
       );
       if (!poRows[0]) {
         await client.query("ROLLBACK");
         return res.status(404).json({ error: "Open purchase order not found" });
       }
       const { rows: items } = await client.query(`SELECT sku, quantity FROM wms_po_items WHERE po_id = $1`, [poId]);
       for (const item of items) {
         const { rows: updated } = await client.query(
           `UPDATE wms_variants SET stock_qty = stock_qty + $1, updated_at = NOW() WHERE sku = $2 RETURNING stock_qty`,
           [item.quantity, item.sku]
         );
         if (updated[0]) {
           await client.query(
             `INSERT INTO sync_jobs (job_type, payload) VALUES ('push_inventory_to_shopify', $1)`,
             [JSON.stringify({ sku: item.sku, quantity: updated[0].stock_qty })]
           );
         }
       }
       await client.query("COMMIT");
       res.json({ received: true, poId, itemsRestocked: items.length });
     } catch (err) {
       await client.query("ROLLBACK");
       next(err);
     } finally {
       client.release();
     }
   });
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using TypeScript `interface` alone and assuming runtime requests match it.  
  **Fix:** Only Zod validates actual runtime JSON.
- **Mistake:** Using `schema.parse()` without catching `ZodError`, crashing the whole Node process.  
  **Fix:** Use `schema.safeParse()` or route errors to your Express error middleware.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `wms_suppliers` table exists:**
   ```bash
   psql "$DATABASE_URL" -c "\d wms_suppliers"
   ```
2. **Test Zod rejection (`400 Bad Request`):**
   ```bash
   curl -i -X POST http://localhost:3000/api/wms/suppliers \
     -H "Content-Type: application/json" \
     -d '{"name":"A","contactEmail":"not-an-email","leadTimeDays":-3}'
   ```
   Confirm HTTP `400` and JSON `details` for `name`, `contactEmail`, and `leadTimeDays`.
3. **Test full CRUD lifecycle (`POST` → `GET` → `PATCH` → `DELETE`):**
   ```bash
   curl -s -X POST http://localhost:3000/api/wms/suppliers -H "Content-Type: application/json" -d '{"name":"Apex Textiles","contactEmail":"ops@apextextiles.com","leadTimeDays":7}'
   curl -s http://localhost:3000/api/wms/suppliers
   curl -s -X PATCH http://localhost:3000/api/wms/suppliers/1 -H "Content-Type: application/json" -d '{"leadTimeDays":10}'
   curl -s -X DELETE http://localhost:3000/api/wms/suppliers/1
   ```
   If `PATCH` returns `500`, check that `CreateSupplierSchema.partial()` is used so partial updates don't require every field.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Bad supplier data or malformed purchase-order payloads can silently corrupt inventory costs and stock levels in production. Using runtime Zod validation and structured `400` error responses makes your custom APIs feel like reliable, enterprise-grade software.
- **3-Question Quick Quiz:**
  1. Why aren't TypeScript `interface` definitions enough to protect Express routes from invalid JSON payloads?
  2. What HTTP status code and payload structure should a global Express error handler return when Zod validation fails?
  3. What two updates happen when `POST /api/wms/purchase-orders/:id/receive` executes?

<details>
<summary>Check Quiz Answers</summary>

1. TypeScript types are stripped out at compile time and do not exist at runtime; external HTTP callers can still send missing fields, wrong types, or negative numbers.
2. Return `400 Bad Request` with clean, field-level validation messages derived from `ZodError` so callers know exactly which field failed.
3. It increments `wms_variants` stock in PostgreSQL for the received items and enqueues/pushes the updated inventory levels to Shopify.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Create, read, update, delete `wms_suppliers` | All CRUD endpoints validate payloads with Zod and persist supplier records in PostgreSQL. | Exercise `POST`, `GET`, `PATCH`, and `DELETE` on `/api/wms/suppliers`. |
| Auth / Validation: Malformed request body or webhook payload | Global error handler catches `ZodError` and returns structured `400` field errors. | Send `POST /api/wms/suppliers` with missing required fields or invalid email and verify `400`. |
| Edge / Error: Non-existent supplier ID or duplicate unique constraint | Endpoints return clean `404` / `409` JSON responses instead of unhandled `500` stack traces. | Request `GET /api/wms/suppliers/999999` and verify clean `404` JSON error. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 146: Build supplier CRUD with strict Zod validation"
```

#### 6. End-of-Day Checklist
- [ ] `wms_suppliers` CRUD endpoints implemented
- [ ] Zod schemas validate all API routes and webhook payloads
- [ ] Global error handler formats `400` validation errors cleanly

---

### Day 147 — Failure Simulation: Rate Limits, Network Drops & Idempotency Verification

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand chaos testing, race conditions (`Promise.all`), and why integration engineers test failure paths before launch.
- **00:40–01:00 (20m) Official Docs:** Review Node `Promise.all` and PostgreSQL dead-letter query patterns.
- **01:00–02:40 (100m) Build:** Add guarded `SIMULATE_SHOPIFY_429` fault injection to `src/shopify/client.ts`, run 429 retry simulations, fire a 5-request concurrent duplicate webhook storm, and force a `dead_letter` transition.
- **02:40–03:20 (40m) Solo Practice:** Automate all 3 chaos tests inside `scripts/chaos-test.ts` with `PASS`/`FAIL` assertions.
- **03:20–03:45 (25m) Debug & Test:** Run `npx tsx scripts/chaos-test.ts`, inspect `sync_jobs` and `wms_orders`, then disable `SIMULATE_SHOPIFY_429`.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `test(day-147): chaos test suite for 429 retries, concurrency, and dlq`.

**Files & Tools Needed Today:**
- **Project Files:** `velora-wms/.env`, `velora-wms/src/shopify/client.ts`, `velora-wms/scripts/chaos-test.ts`
- **CLI Tools:** `tsx`, `curl`, `psql`
- **Local URLs:** `http://localhost:3000/webhooks/shopify`, `http://localhost:3000/api/wms/inventory/adjust`

#### 1. Plain-English Explanation & Key Terms Glossary
Anyone can write code that works when the internet is fast and APIs never fail. Real Integration Engineers test **what happens when things break**:
- What if Shopify returns `429 Too Many Requests`?
- What if the database or network drops mid-job?
- What if Shopify sends the same `orders/paid` webhook 5 times in the exact same millisecond?

Today you intentionally break your own system in a controlled test to prove your queue, backoff, and idempotency hold up under pressure.

**Key Terms Glossary:**
- **Fault Injection:** Temporarily simulating errors (like HTTP 429 or timeouts) in non-production environments to verify recovery logic.
- **Race Condition:** When two concurrent requests arrive at the exact same millisecond and try to create the same record simultaneously.
- **`Promise.all` Storm:** Firing multiple HTTP requests in parallel to test concurrency safety against your database constraints.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[5 Parallel Webhooks] --> [DB Unique Constraint] --> [1 accepted + 4 duplicate_ignored]
[Bad SKU Job x5]      --> [Exponential Backoff]  --> [status = 'dead_letter']
```
Failure simulation is like a fire drill for your backend: you intentionally flood the server with 5 identical webhooks at the exact same millisecond and feed it a fake `UNKNOWN-SKU-999` job to prove your database locks and Dead-Letter Queue hold firm under pressure.

#### 2. Real Example / Code / Exact Clicks
```ts
// Inside src/shopify/client.ts (guarded by NODE_ENV !== "production")
if (
  process.env.NODE_ENV !== "production" &&
  process.env.SIMULATE_SHOPIFY_429 === "true" &&
  Math.random() < 0.7
) {
  const err = new Error("Simulated 429 Too Many Requests from Shopify") as any;
  err.status = 429;
  throw err;
}
```
```ts
// Concurrent duplicate webhook storm snippet (standalone verification)
import crypto from "node:crypto";

const payload = JSON.stringify({
  id: 999001,
  name: "#STORM-999",
  email: "storm@velora.dev",
  total_price: "99.00",
  line_items: [],
});
const hmac = crypto
  .createHmac("sha256", process.env.SHOPIFY_API_SECRET!)
  .update(payload, "utf8")
  .digest("base64");

const responses = await Promise.all(
  Array.from({ length: 5 }).map(() =>
    fetch("http://localhost:3000/webhooks/shopify", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Topic": "orders/paid",
        "X-Shopify-Webhook-Id": "wh-storm-999",
        "X-Shopify-Hmac-Sha256": hmac,
      },
      body: payload,
    })
  )
);
```

**Line-by-Line Plain-English Walkthrough:**
- `process.env.NODE_ENV !== "production"`: Safety lock ensuring fault injection can never accidentally run in a live production store.
- `process.env.SIMULATE_SHOPIFY_429 === "true" && Math.random() < 0.7`: Randomly fails 70% of Shopify API calls with a fake `429` error so you can watch your worker's backoff retry logic recover on the remaining 30%.
- `Array.from({ length: 5 }).map(() => fetch(...))`: Creates 5 identical HTTP POST promises at the exact same instant.
- `Promise.all(...)`: Fires all 5 requests simultaneously to test whether your PostgreSQL `PRIMARY KEY` constraint on `processed_webhooks` safely blocks concurrent race conditions.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add the guarded `SIMULATE_SHOPIFY_429` block at the top of `shopifyGraphql()` in `src/shopify/client.ts` and set `SIMULATE_SHOPIFY_429=true` in `.env`.
2. Restart `npm run worker`, then trigger an inventory adjustment:
   ```bash
   curl -X POST http://localhost:3000/api/wms/inventory/adjust -H "Content-Type: application/json" -d '{"sku":"VEL-TEE-BLK-M","quantity":26}'
   ```
   Watch the worker logs reschedule the job with increasing `run_at` delays (`+2s`, `+4s`) until it succeeds.
3. Enqueue a job with an unknown SKU to force a `dead_letter` transition:
   ```bash
   curl -X POST http://localhost:3000/api/wms/inventory/adjust -H "Content-Type: application/json" -d '{"sku":"UNKNOWN-SKU-999","quantity":10}'
   ```
4. Set `SIMULATE_SHOPIFY_429=false` in `.env` when finished, and verify in `psql`:
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, status, attempts, last_error FROM sync_jobs WHERE status = 'dead_letter';"
   ```

**Expected Output / How to Verify It Worked:**
- Out of 5 concurrent webhooks, `1` returns `accepted` and `4` return `duplicate_ignored`.
- `SELECT COUNT(*) FROM wms_orders WHERE shopify_order_id = ...` returns `1`.
- `SELECT id, status, attempts, last_error FROM sync_jobs WHERE status = 'dead_letter';` shows `attempts = 5` and `last_error = 'Unknown SKU: UNKNOWN-SKU-999'`.

#### 3b. Exact Expected Terminal / Browser Output
```text
[Storm Test] 5 concurrent webhooks -> 1 accepted, 4 duplicate_ignored
[Worker] Job #9 failed (attempt 5/5) -> moved to dead_letter
```
```text
 id |   status    | attempts |         last_error
----+-------------+----------+----------------------------
  9 | dead_letter |        5 | Unknown SKU: UNKNOWN-SKU-999
(1 row)
```

#### 4. 40-Minute Solo Practice Challenge
Write `scripts/chaos-test.ts` that automates all 3 tests (429 simulation check, 5x concurrent webhook storm, and dead-letter verification) and prints `PASS` / `FAIL` for each assertion.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `velora-wms/scripts/chaos-test.ts`:
```ts
import "dotenv/config";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { pool } from "../src/db.js";
import { backoffSeconds } from "../src/queue/worker.js";

const BASE = "http://localhost:3000";
const SECRET = process.env.SHOPIFY_API_SECRET!;

async function testBackoffMath() {
  const d1 = backoffSeconds(1);
  const d3 = backoffSeconds(3);
  assert.ok(d1 >= 2 && d1 <= 3.5);
  assert.ok(d3 >= 8 && d3 <= 9.5);
  console.log("PASS: Exponential backoff + jitter delays verified", { d1, d3 });
}

async function testConcurrentWebhookStorm() {
  const orderId = Date.now();
  const payload = JSON.stringify({
    id: orderId,
    name: `#STORM-${orderId}`,
    email: "storm@velora.dev",
    total_price: "99.00",
    line_items: [],
  });
  const hmac = crypto.createHmac("sha256", SECRET).update(payload, "utf8").digest("base64");
  const webhookId = `wh-storm-${orderId}`;

  const results = await Promise.all(
    Array.from({ length: 5 }).map(() =>
      fetch(`${BASE}/webhooks/shopify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Shopify-Topic": "orders/paid",
          "X-Shopify-Webhook-Id": webhookId,
          "X-Shopify-Hmac-Sha256": hmac,
        },
        body: payload,
      }).then((r) => r.json())
    )
  );

  const accepted = results.filter((r) => r.status === "accepted").length;
  const duplicates = results.filter((r) => r.status === "duplicate_ignored").length;
  assert.equal(accepted, 1);
  assert.equal(duplicates, 4);
  console.log("PASS: 5x concurrent webhook storm -> 1 accepted, 4 duplicate_ignored");
}

async function testDeadLetterPresence() {
  const { rows } = await pool.query(
    `SELECT id, attempts, last_error FROM sync_jobs WHERE status = 'dead_letter' ORDER BY id DESC LIMIT 1`
  );
  assert.ok(rows.length >= 1, "Expected at least 1 dead_letter job in sync_jobs");
  assert.equal(rows[0].attempts, 5);
  console.log("PASS: Dead-letter job verified:", rows[0]);
}

async function main() {
  await testBackoffMath();
  await testConcurrentWebhookStorm();
  await testDeadLetterPresence();
  await pool.end();
}

main();
```
Run it:
```bash
npx tsx scripts/chaos-test.ts
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving `SIMULATE_SHOPIFY_429=true` in `.env` after testing.  
  **Fix:** Guard fault injection behind `NODE_ENV !== "production"` and disable it right after verification.
- **Mistake:** Testing duplicate webhooks sequentially instead of concurrently.  
  **Fix:** Use `Promise.all` to fire 5 requests simultaneously—that tests real race conditions against your Postgres `PRIMARY KEY`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test 429 fault-injection recovery:**
   Set `SIMULATE_SHOPIFY_429=true` in `.env`, restart `npm run worker`, and run:
   ```bash
   curl -s -X POST http://localhost:3000/api/wms/inventory/adjust \
     -H "Content-Type: application/json" \
     -d '{"sku":"VEL-TEE-BLK-M","quantity":26}'
   ```
   Watch the worker logs retry with increasing delays until it completes, then set `SIMULATE_SHOPIFY_429=false`.
2. **Force a Dead-Letter job and verify:**
   ```bash
   curl -s -X POST http://localhost:3000/api/wms/inventory/adjust \
     -H "Content-Type: application/json" \
     -d '{"sku":"UNKNOWN-SKU-999","quantity":10}'
   ```
   Wait ~35 seconds for all 5 attempts to exhaust, then run:
   ```bash
   psql "$DATABASE_URL" -c "SELECT id, status, attempts, last_error FROM sync_jobs WHERE status = 'dead_letter' ORDER BY id DESC LIMIT 3;"
   ```
3. **Run the automated chaos suite:**
   ```bash
   npx tsx scripts/chaos-test.ts
   ```
   Confirm all 3 `PASS` lines print. If `testDeadLetterPresence` fails, make sure step 2's unknown-SKU job finished all 5 retries first.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Enterprise clients don't just ask "does it work?"—they ask "what happens when Shopify returns 429 or sends five duplicate webhooks at once?" Proving resilience with automated chaos tests separates senior integration engineers from hobbyists.
- **3-Question Quick Quiz:**
  1. Why is `SIMULATE_SHOPIFY_429` guarded behind an environment flag instead of being left active in production?
  2. What race condition does firing 5 concurrent duplicate webhooks with `Promise.all` expose if idempotency isn't enforced at the database level?
  3. When should a failing job in `sync_jobs` transition to `dead_letter`?

<details>
<summary>Check Quiz Answers</summary>

1. Fault injection intentionally forces failures to test retry logic in staging/local environments; leaving it enabled in production would break real store syncs.
2. Two simultaneous requests can both check "does this webhook exist?" before either inserts, causing duplicate processing unless a `PRIMARY KEY` or `UNIQUE` constraint blocks the second insert.
3. After exhausting its maximum configured retry attempts, so it stops consuming worker capacity and awaits manual inspection or replay.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Simulated `429` recovers via exponential backoff | Worker retries simulated `429` failures with backoff and completes job once fault flag is cleared. | Enable fault injection, run job, observe retries, disable flag, and confirm recovery. |
| Auth / Validation: 5 concurrent duplicate webhooks | Concurrent requests with the same `X-Shopify-Webhook-Id` produce exactly 1 `wms_orders` row. | Fire 5 parallel `orders/paid` requests with identical webhook ID and verify count `= 1` in DB. |
| Edge / Error: Exhausted retries move job to `dead_letter` | After max attempts, `sync_jobs` row moves to `dead_letter` with `last_error` saved; fault flag disabled after test. | Let a failing job exhaust max retries, inspect `dead_letter` + `last_error`, and reset fault flag. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 147: Run failure simulation for rate limits, drops, and idempotency"
```

#### 6. End-of-Day Checklist
- [ ] Simulated `429` errors retried with exponential backoff and recovered
- [ ] 5 concurrent duplicate webhooks produced exactly 1 `wms_orders` row
- [ ] Exhausted jobs moved to `dead_letter` status with `last_error` saved
- [ ] Fault injection flag disabled after verification
