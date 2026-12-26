# Week 18: Embedded Auth, Polaris Web Components & GraphQL `2026-10` (Phase 09 · Days 120–126)

> **Week 18 Goal:** Master embedded Shopify authentication (**Session Tokens / JWT**), build native-feeling UIs with **App Bridge** + **Polaris Web Components** (`<s-page>`), and read/write live store data using **Shopify GraphQL Admin API `2026-10`** with cursor pagination, cost-bucket rate limiting, `userErrors` handling, and **TypeScript GraphQL Codegen**.

---

## Week 18 Overview

| Day | Topic | What You Build for VELORA |
| :--- | :--- | :--- |
| **Day 120** | Embedded OAuth & Session Tokens (JWT) | Verified cookieless embedded auth in Chrome Incognito |
| **Day 121** | App Bridge & Polaris Web Components | Native Admin layout (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-button>`, `<s-stack>`) + Toasts & Modals |
| **Day 122** | GraphQL Admin API `2026-10` & Cursor Pagination | Live VELORA products/variants table with Next/Previous pagination + Location ID |
| **Day 123** | Rate Limits (`extensions.cost`) & Versioning | `shopify-graphql.server.ts` wrapper with cost logging & `THROTTLED` retry |
| **Day 124** | GraphQL Mutations (`inventorySetQuantities`) | Inline stock editor updating real VELORA inventory + `userErrors` UI + `InventoryLog` |
| **Day 125** | TypeScript GraphQL Codegen | Strict compile-time types on every `#graphql` query and mutation |
| **Day 126** | Week 18 QA | Zero `any` types on GraphQL responses; `codegen` + `tsc --noEmit` + `build` pass |

---

### Day 120 — Embedded OAuth & Session Tokens (JWT)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/routes/app.tsx`, `app/shopify.server.ts`, `shopify app dev` terminal, and Chrome DevTools (**Network** tab to inspect `Authorization: Bearer` JWTs).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why third-party cookies fail inside Shopify Admin's `<iframe>` and how App Bridge Session Tokens (JWT) + PostgreSQL offline `Session` tokens work together.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Session Tokens Docs](https://shopify.dev/docs/apps/build/authentication-authorization/session-tokens) and [App Bridge Overview](https://shopify.dev/docs/api/app-bridge-library).
- **1:00–2:40 (100m) — Build:** Verify `AppProvider embedded` in `app/routes/app.tsx`, test the full navigation flow in Chrome Incognito with third-party cookies blocked, and inspect `Authorization: Bearer` headers in DevTools Network tab.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (inspect `Session` row in `npx prisma studio` and document offline `accessToken` vs. 1-minute JWT in `README.md`).
- **3:20–3:45 (25m) — Debug & Test:** Test opening the tunnel `/app` URL directly in a standalone browser tab to observe Shopify's automatic bounce-back into Admin.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `README.md` auth notes (`git commit -m "docs(day-120): document embedded session token auth flow"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Why can't an embedded Shopify app just use normal login cookies like a regular website?
Because your app runs **inside an `<iframe>`** on `admin.shopify.com`. Modern browsers (Chrome, Safari, Brave) block **third-party cookies** inside iframes by default to stop cross-site tracking. If your app relied on cookies, it would break immediately in Safari or Chrome Incognito!

Shopify solves this with **Session Tokens (JWT)**:
1. When the merchant opens your app inside Shopify Admin, **App Bridge** (loaded in your `<head>`) asks Shopify Admin for a fresh, short-lived **Session Token** (valid for 1 minute, cryptographically signed with your `SHOPIFY_API_SECRET`).
2. Every time your app navigates or submits a form, App Bridge automatically attaches `Authorization: Bearer <session_token>` to the request.
3. On your server, `authenticate.admin(request)` verifies that JWT signature, looks up your store's permanent offline `accessToken` in PostgreSQL (`Session` table), and lets the request through—**zero third-party cookies required!**

**Key Terms Glossary:**
- **Third-Party Cookie:** A cookie set by a domain (`your-app.com`) different from the top-level browser URL (`admin.shopify.com`). Blocked by modern browsers.
- **Session Token (JWT):** A short-lived (60-second), signed JSON Web Token proving a logged-in merchant is currently using your app inside Shopify Admin.
- **Offline Access Token (`shpat_...`):** A long-lived token stored securely in your PostgreSQL `Session` table, used by your server to call Shopify's Admin GraphQL API (even in background webhooks).
- **`AppProvider embedded`:** The React wrapper in `app/routes/app.tsx` that initializes App Bridge and Polaris Web Components for embedded routes.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Admin Iframe] --(JWT Bearer Token)--> [authenticate.admin()] --(Looks up Offline Token)--> [PostgreSQL Session]
```
Third-party cookies are like paper VIP wristbands that modern browsers rip up inside an `<iframe>`. Instead, App Bridge hands your app a fresh 60-second digital pass (`JWT`) on every click, and your server trades that pass for the store's permanent `shpat_...` key locked safely in PostgreSQL.

#### 2. Real Example / Code / Exact Clicks
**`app/routes/app.tsx` Embedded Shell:**
```tsx
import type { LoaderFunctionArgs } from "react-router";
import { Outlet, useLoaderData } from "react-router";
import { AppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  await authenticate.admin(request);
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};

export default function App() {
  const { apiKey } = useLoaderData<typeof loader>();

  return (
    <AppProvider embedded apiKey={apiKey}>
      <s-app-nav>
        <s-link href="/app" rel="home">Home</s-link>
        <s-link href="/app/inventory">Inventory</s-link>
        <s-link href="/app/settings">Settings</s-link>
      </s-app-nav>
      <Outlet />
    </AppProvider>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`await authenticate.admin(request);`:** Verifies the short-lived App Bridge Session Token (JWT) sent on every embedded request, ensuring only logged-in merchants from Shopify Admin can view `/app/*`.
- **`return { apiKey: process.env.SHOPIFY_API_KEY || "" };`:** Passes only the *public* API key to the browser (never `SHOPIFY_API_SECRET`) so `<AppProvider>` can initialize App Bridge inside the iframe.
- **`<AppProvider embedded apiKey={apiKey}>`:** Wraps all child routes in Shopify's App Bridge context so navigation, toasts, and modals work inside Shopify Admin.
- **`<s-app-nav>` and `<s-link href="/app/inventory">`:** Declares the sidebar navigation links shown inside Shopify Admin's left menu.
- **`<Outlet />`:** React Router's placeholder where the active child page (`/app`, `/app/inventory`, `/app/settings`) renders.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `app/routes/app.tsx` and confirm `<AppProvider embedded apiKey={apiKey}>` wraps `<Outlet />`.
2. Open **Chrome Incognito** (where third-party cookies are blocked by default), log into `velora-fashion-dev` Shopify Admin, and open **VELORA Smart Inventory**.
3. Open Chrome DevTools → **Network** tab (filter by `Fetch/XHR`).
4. Click **Inventory** and **Settings** in the app's left nav, and inspect the request headers on `/app/inventory`.

**Expected Output / How to Verify It Worked:**
- Navigation across **Home**, **Inventory**, and **Settings** works seamlessly in Incognito with zero login loops.
- DevTools Network tab shows `Authorization: Bearer eyJhbGciOi...` on the `/app/inventory` request.

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] GET /app/inventory?_data=routes%2Fapp.inventory 200 (19ms)
Request Header: Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```
In the Incognito browser window, switching between **Home**, **Inventory**, and **Settings** stays inside `velora-fashion-dev.myshopify.com/admin/apps/...` with zero OAuth redirect loops.

#### 4. 40-Minute Solo Practice Challenge
Inspect your PostgreSQL `Session` table using `npx prisma studio`:
1. Open the `Session` table and examine the row for `velora-fashion-dev.myshopify.com`.
2. Note the `scope`, `isOnline` (`false`), and `accessToken` columns.
3. Add a 3-bullet "How Authentication Works" section to `README.md` explaining why `Session` stores the offline `accessToken` in Postgres while the browser only sends a 1-minute JWT.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Inspect Postgres `Session` Table:**
   ```bash
   npx prisma studio
   ```
   Click **Session** in the left sidebar. You will see a row where:
   - `id`: `offline_velora-fashion-dev.myshopify.com`
   - `shop`: `velora-fashion-dev.myshopify.com`
   - `isOnline`: `false`
   - `scope`: `read_products,read_inventory,write_inventory,read_orders`
   - `accessToken`: `shpat_...`

2. **Add to `velora-smart-inventory/README.md`:**
   ```markdown
   ## How Authentication Works
   - **Cookieless Embedded Auth:** App Bridge attaches a short-lived (60-second) signed Session Token (JWT) in the `Authorization: Bearer` header on every request, avoiding third-party cookie blocks inside the Shopify Admin iframe.
   - **Server Verification:** `authenticate.admin(request)` verifies the JWT signature against `SHOPIFY_API_SECRET` and extracts `session.shop`.
   - **Offline Access Token:** The permanent `shpat_...` offline `accessToken` is stored in PostgreSQL (`Session` table) and never sent to the browser, allowing both loaders/actions and background webhooks to call Shopify's GraphQL Admin API.
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Using a plain `<a href="/app/inventory">` or raw `fetch("/api/...")` without App Bridge.  
  **Fix:** Always use React Router `<Link>` / `<s-link>` (or App Bridge-patched `fetch`) so App Bridge automatically attaches the Session Token header.
- **Mistake 2:** Opening `https://<tunnel-url>/app` directly in a standalone browser tab instead of inside Shopify Admin.  
  **Fix:** Embedded apps must run inside the Shopify Admin iframe; opening `/app` standalone triggers a redirect back into `admin.shopify.com`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Inspect Session Token JWT in DevTools:** Open `/app` inside Shopify Admin, open DevTools (`F12`) → **Network**, click any `/app/inventory` navigation request, and verify the `Authorization: Bearer eyJ...` header is present.
2. **Test Sidebar Navigation:** Click **Home**, **Inventory**, and **Settings** in Shopify Admin's left sidebar and confirm the URL changes smoothly without a full-page reload or login loop.
3. **Verify Cookie-Free Embedded Auth:** Open your dev store in an Incognito window with third-party cookies blocked; confirm the app still loads via Session Tokens.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants use Safari, Chrome Incognito, and strict privacy browsers where third-party cookies are blocked by default; cookieless Session Token (JWT) auth is mandatory for passing Shopify App Review and preventing endless login loops in client stores.
- **3-Question Quick Quiz:**
  1. Why do cookie-based sessions break inside Shopify Admin's embedded `<iframe>`?
  2. How long does an App Bridge Session Token (JWT) live, and which header carries it to your server?
  3. Why is the permanent `shpat_...` offline `accessToken` stored in PostgreSQL instead of sent to the browser?

<details>
<summary>Check Quiz Answers</summary>

1. Modern browsers block third-party cookies set by an app domain inside an iframe hosted on `admin.shopify.com`.
2. It is short-lived (60 seconds) and automatically attached in the `Authorization: Bearer <token>` header by App Bridge.
3. Keeping `accessToken` on the server prevents secret leakage to the browser and lets background webhooks/jobs call Shopify's Admin API when no merchant is logged in.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Embedded navigation in Incognito | All `/app/*` routes authenticate via App Bridge JWTs even with third-party cookies blocked. | Open `velora-fashion-dev` Admin in Chrome Incognito (3P cookies blocked) and navigate across routes. |
| Auth / Validation: `Authorization: Bearer` JWT & Prisma `Session` | Requests carry a valid `Bearer` token and `Session` row is stored in PostgreSQL. | Inspect `Authorization: Bearer` in DevTools Network tab and verify the `Session` row in `npx prisma studio`. |
| Edge / Error: Expired or tampered session token | `authenticate.admin(request)` rejects invalid JWTs and triggers re-authentication. | Replay a request without the `Authorization` header or with a truncated token and verify `401`/redirect. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 120: Verify embedded OAuth and JWT session tokens"
```

#### 6. End-of-Day Checklist
- [ ] Confirmed `AppProvider embedded` is configured in `app/routes/app.tsx`.
- [ ] Tested navigation across all routes in Chrome Incognito with third-party cookies blocked.
- [ ] Verified `Authorization: Bearer` header in DevTools and `Session` row in Prisma Studio.

---

### Day 121 — App Bridge & Polaris Web Components (2026 Standard)

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/routes/app._index.tsx`, `@shopify/app-bridge-react`, Polaris Web Components (`<s-page>`, `<s-modal>`, `<s-layout>`), and `shopify app dev`.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why Shopify replaced heavy `@shopify/polaris` React bundles with zero-bundle **Polaris Web Components** (`<s-page>`, `<s-card>`, `<s-stack>`) and how `useAppBridge()` controls Admin Toasts and Modals.
- **0:40–1:00 (20m) — Official Docs:** Skim [Polaris Web Components Reference](https://shopify.dev/docs/api/app-home/polaris-web-components) and [App Bridge Toast & Modal APIs](https://shopify.dev/docs/api/app-bridge-library/apis/toast).
- **1:00–2:40 (100m) — Build:** Upgrade `app/routes/app._index.tsx` with `<s-page>`, `<s-layout>`, `<s-card>`, `<s-stack>`, `<s-button>`, `<s-badge>`, `<s-modal>`, and `shopify.toast.show()`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (redesign `app/routes/app.settings.tsx` with Polaris Web Components + `useEffect` toast on save).
- **3:20–3:45 (25m) — Debug & Test:** Run `npx tsc --noEmit` to ensure `<s-*>` JSX types resolve cleanly and test Toasts & Modals inside `velora-fashion-dev`.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 121 UI upgrades (`git commit -m "feat(day-121): build home and settings with polaris web components"`).

#### 1. Plain-English Explanation & Key Terms Glossary
In the past, Shopify apps had to install a giant React component library (`@shopify/polaris`) that slowed down builds and bloated JavaScript bundles. In **2026**, Shopify's standard is **Polaris Web Components** (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-stack>`, `<s-button>`, `<s-text>`, `<s-badge>`, `<s-modal>`):
- They are lightweight custom HTML elements loaded directly by Shopify's App Home CDN—**almost zero JavaScript bundle cost**.
- They automatically match Shopify Admin's exact 2026 visual style, spacing, and typography.

Meanwhile, **App Bridge** (`useAppBridge()`) lets your app trigger native UI *outside* your iframe:
- `shopify.toast.show("Settings saved!")` pops up the native black toast bar at the bottom of Shopify Admin.
- `shopify.modal.show("help-modal")` opens a native Admin modal overlay.

**Key Terms Glossary:**
- **Polaris Web Components (`<s-*>`)**: Shopify's 2026 framework-agnostic custom HTML elements for building Admin UIs (`<s-page>`, `<s-card>`, `<s-stack>`, `<s-button>`).
- **`slot="primary-action"`**: A Web Component slot attribute that places a `<s-button>` in the top-right primary action area of `<s-page>`.
- **`useAppBridge()`:** React hook from `@shopify/app-bridge-react` giving access to `shopify.toast.show(...)` and `shopify.modal.show(...)`.
- **`@shopify/polaris-types`:** TypeScript type definitions that teach TypeScript about `<s-page>`, `<s-card>`, etc., in JSX.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[<s-page> + <s-section>] --> [Native Admin Layout]
[<s-button> Click]       --> [useAppBridge()] --> [shopify.toast.show() / <s-modal>]
```
Polaris Web Components (`<s-*>`) are like official LEGO bricks made by Shopify: snap `<s-page>`, `<s-section>`, and `<s-badge>` together and your app automatically matches Shopify Admin's spacing, fonts, and colors—while `useAppBridge()` is the intercom that pops up native toasts and modals.

#### 2. Real Example / Code / Exact Clicks
**`app/routes/app._index.tsx` using Polaris Web Components + App Bridge Toast & Modal:**
```tsx
import { useAppBridge } from "@shopify/app-bridge-react";

export default function IndexPage() {
  const shopify = useAppBridge();

  return (
    <s-page heading="VELORA Smart Inventory">
      <s-button
        slot="primary-action"
        variant="primary"
        onClick={() => shopify.toast.show("Dashboard synced!")}
      >
        Sync Now
      </s-button>

      <s-button
        slot="secondary-actions"
        onClick={() => shopify.modal.show("help-modal")}
      >
        How Alerts Work
      </s-button>

      <s-modal id="help-modal" heading="How VELORA Alerts Work">
        <s-paragraph>
          Set a default low-stock threshold in Settings, or override individual SKUs on the Inventory page.
        </s-paragraph>
      </s-modal>

      <s-layout>
        <s-layout-section>
          <s-card heading="Store Health Overview">
            <s-stack direction="block" gap="base">
              <s-text>
                Monitor stock levels, low-stock alerts, and recent inventory changes for VELORA.
              </s-text>
              <s-stack direction="inline" gap="small">
                <s-button href="/app/inventory" variant="primary">
                  Open Inventory
                </s-button>
                <s-button href="/app/settings">Alert Settings</s-button>
              </s-stack>
            </s-stack>
          </s-card>
        </s-layout-section>

        <s-layout-section variant="aside">
          <s-card heading="Quick Status">
            <s-stack direction="block" gap="small">
              <s-badge tone="success">Connected to PostgreSQL</s-badge>
              <s-text tone="subdued">API Version: 2026-10</s-text>
            </s-stack>
          </s-card>
        </s-layout-section>
      </s-layout>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`const shopify = useAppBridge();`:** Hook that gives you imperative App Bridge controls like `shopify.toast.show(...)` and `shopify.modal.show(...)`.
- **`<s-button slot="primary-action" variant="primary">`:** Places the main **Sync Now** button in the top-right header bar of the Shopify Admin page using the `primary-action` slot.
- **`<s-modal id="help-modal" ...>` + `shopify.modal.show("help-modal")`:** Connects the secondary button to a native Shopify Admin modal dialog by matching its `id`.
- **`<s-layout>` and `<s-layout-section variant="aside">`:** Creates Shopify's classic 2-column layout (main content on the left, narrow `Quick Status` sidebar on the right).
- **`<s-badge tone="success">`:** Displays a green status pill (`Connected to PostgreSQL`) using Polaris Web Components.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Update `app/routes/app._index.tsx` using the code above.
2. Open **VELORA Smart Inventory** inside `velora-fashion-dev` Shopify Admin.
3. Click **Sync Now** (top right) and **How Alerts Work**.

**Expected Output / How to Verify It Worked:**
- The page renders with native Shopify Admin spacing, two-column layout (`main` + `aside`), and a green `Connected to PostgreSQL` badge.
- Clicking **Sync Now** displays the native Shopify bottom toast `"Dashboard synced!"`.
- Clicking **How Alerts Work** opens the native `<s-modal>` dialog.

#### 3b. Exact Expected Terminal / Browser Output
```text
> npx tsc --noEmit
(0 errors)
```
In the browser inside Shopify Admin:
- Two-column layout renders (`main` section + `aside` sidebar with a green `Connected to PostgreSQL` badge).
- Clicking **Sync Now** pops a dark bottom toast: `Dashboard synced!`.
- Clicking **How Alerts Work** opens a native Shopify Admin modal dialog.

#### 4. 40-Minute Solo Practice Challenge
Redesign `app/routes/app.settings.tsx` using Polaris Web Components:
1. Wrap the form in `<s-page heading="VELORA Alert Settings">` → `<s-layout>` → `<s-layout-section>` → `<s-card>`.
2. Use `<s-stack direction="block" gap="base">` for clean vertical spacing between `defaultThreshold`, `alertEmail`, and the **Save Settings** `<s-button type="submit" variant="primary">`.
3. Import `useAppBridge` and add a `useEffect` that calls `shopify.toast.show("Settings saved")` whenever `actionData?.ok` is true.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `app/routes/app.settings.tsx` (keeping `headers`, `loader`, `action`, and `ErrorBoundary` from Day 118):
```tsx
import { useEffect } from "react";
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { Form, data, isRouteErrorResponse, useActionData, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { useAppBridge } from "@shopify/app-bridge-react";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";
import { logError } from "../utils/logger.server";

export const headers = (headersArgs: Parameters<typeof boundary.headers>[0]) => {
  return boundary.headers(headersArgs);
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const settings = await prisma.appSettings.findUnique({
    where: { shop: session.shop },
  });

  return {
    defaultThreshold: settings?.defaultThreshold ?? 5,
    alertEmail: settings?.alertEmail ?? "",
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();

  const defaultThreshold = Math.max(0, Number(formData.get("defaultThreshold") ?? 5));
  const rawEmail = String(formData.get("alertEmail") ?? "").trim();

  if (rawEmail && !rawEmail.includes("@")) {
    return data({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  try {
    await prisma.appSettings.upsert({
      where: { shop: session.shop },
      update: { defaultThreshold, alertEmail: rawEmail || null },
      create: { shop: session.shop, defaultThreshold, alertEmail: rawEmail || null },
    });
    return { ok: true, message: "Settings saved" };
  } catch (err) {
    logError("settings.upsert", err, { shop: session.shop });
    return data({ ok: false, error: "Database error while saving settings." }, { status: 500 });
  }
};

export default function SettingsPage() {
  const { defaultThreshold, alertEmail } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const shopify = useAppBridge();

  useEffect(() => {
    if (actionData && "ok" in actionData && actionData.ok) {
      shopify.toast.show("Settings saved");
    }
  }, [actionData, shopify]);

  return (
    <s-page heading="VELORA Alert Settings">
      <s-layout>
        <s-layout-section>
          <s-card heading="Threshold & Notification Defaults">
            <s-stack direction="block" gap="base">
              {actionData && "error" in actionData && (
                <s-banner tone="critical">{actionData.error}</s-banner>
              )}
              <Form method="post">
                <s-stack direction="block" gap="base">
                  <s-stack direction="block" gap="small">
                    <label htmlFor="defaultThreshold">Default Low-Stock Threshold</label>
                    <input
                      id="defaultThreshold"
                      type="number"
                      name="defaultThreshold"
                      min={0}
                      defaultValue={defaultThreshold}
                      style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #ccc", maxWidth: "200px" }}
                    />
                  </s-stack>

                  <s-stack direction="block" gap="small">
                    <label htmlFor="alertEmail">Alert Email</label>
                    <input
                      id="alertEmail"
                      type="email"
                      name="alertEmail"
                      defaultValue={alertEmail}
                      placeholder="ops@velora.com"
                      style={{ padding: "8px 10px", borderRadius: "6px", border: "1px solid #ccc", maxWidth: "360px" }}
                    />
                  </s-stack>

                  <div>
                    <s-button type="submit" variant="primary">
                      Save Settings
                    </s-button>
                  </div>
                </s-stack>
              </Form>
            </s-stack>
          </s-card>
        </s-layout-section>
      </s-layout>
    </s-page>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "An unexpected error occurred.";

  return (
    <s-page heading="Settings Error">
      <s-banner tone="critical">{message}</s-banner>
    </s-page>
  );
}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Mixing legacy `@shopify/polaris` React imports (`<Card>`, `<BlockStack>`) with Polaris Web Components (`<s-card>`, `<s-stack>`).  
  **Fix:** Stick consistently to Polaris Web Components (`<s-*>`) across all 2026 routes.
- **Mistake 2:** TypeScript complaining `Property 's-page' does not exist on type 'JSX.IntrinsicElements'`.  
  **Fix:** Verify `@shopify/polaris-types` is included in `tsconfig.json` `types` or `app/globals.d.ts`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test Toast & Modal Interactions:** On `/app`, click **Sync Now** and verify the bottom toast (`"Dashboard synced!"`) appears. Click **How Alerts Work** and confirm the modal opens and closes cleanly.
2. **Test Responsive Layout:** Resize your browser window down to ~768px (mobile/tablet width) and verify `<s-layout-section variant="aside">` stacks cleanly below the main card without horizontal overflow.
3. **Check Console for Unknown Custom Elements:** In DevTools → **Console**, confirm there are zero warnings about unregistered `<s-*>` Polaris Web Components.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Apps that look like native Shopify Admin—using Polaris Web Components (`<s-page>`, `<s-card>`, `<s-badge>`) and App Bridge toasts/modals—feel trustworthy to merchants and meet Shopify's Built for Shopify UI standards without shipping bloated React component bundles.
- **3-Question Quick Quiz:**
  1. What is the main performance advantage of Polaris Web Components (`<s-*>`) over the legacy `@shopify/polaris` React package?
  2. How do you place a `<s-button>` in the top-right primary action area of `<s-page>`?
  3. Which hook gives your React component access to `shopify.toast.show(...)` and `shopify.modal.show(...)`?

<details>
<summary>Check Quiz Answers</summary>

1. Polaris Web Components are loaded from Shopify's App Home CDN as lightweight custom HTML elements, adding almost zero JavaScript bundle weight.
2. Add the `slot="primary-action"` attribute to the `<s-button>` inside `<s-page>`.
3. `useAppBridge()` from `@shopify/app-bridge-react`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `/app` and `/app/settings` render Polaris Web Components | `<s-page>`, `<s-layout>`, `<s-card>`, `<s-button>`, and `<s-stack>` render cleanly; `shopify.toast.show()` fires. | Open `/app` and `/app/settings`, trigger a save toast and `shopify.modal.show()`, and verify UI. |
| Auth / Validation: TypeScript JSX types for Web Components | `npx tsc --noEmit` validates custom element props with 0 errors. | Run `npx tsc --noEmit` after editing Polaris Web Component attributes. |
| Edge / Error: Modal closed or cancelled without confirming | Modal dismisses cleanly without firing unintended mutations or duplicate toasts. | Open `shopify.modal.show()`, click cancel/close, and verify no `action` request is sent. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 121: Build UI with App Bridge and Polaris Web Components"
```

#### 6. End-of-Day Checklist
- [ ] `/app` and `/app/settings` built with Polaris Web Components (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-button>`, `<s-stack>`).
- [ ] App Bridge `shopify.toast.show()` and `shopify.modal.show()` tested and working.
- [ ] `npx tsc --noEmit` passes with 0 errors.

---

### Day 122 — GraphQL Admin API (`2026-10`) Queries & Cursor Pagination

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/routes/app.inventory.tsx`, Shopify GraphiQL App (or `shopify app dev`), and `velora-fashion-dev.myshopify.com/admin/products`.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why Shopify deprecated REST for GraphQL `2026-10` and how Relay-style **Cursor Pagination** (`first/after` vs. `last/before`) works.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify GraphQL Pagination Docs](https://shopify.dev/docs/api/usage/pagination-graphql) and [`productVariants` Query (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/queries/productVariants).
- **1:00–2:40 (100m) — Build:** Add `GetInventoryVariants` GraphQL query (`first: 10`) to `app/routes/app.inventory.tsx`, render the variants table inside `<s-card>`, and wire Next/Previous cursor buttons.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (fetch `locations(first: 5)` in the `loader` and display the active VELORA warehouse/location name at the top of `/app/inventory`).
- **3:20–3:45 (25m) — Debug & Test:** Click **Next** and **Previous** across pages in `velora-fashion-dev` and verify URL params (`?after=...`, `?before=...`) and single-variant `"Default Title"` formatting.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-122): query live variants with graphql 2026-10 cursor pagination"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Think of **REST API** like ordering a set combo meal: even if you only want fries, you get the burger, drink, and napkins. **GraphQL** is ordering à la carte: you ask for *only* `title`, `sku`, `price`, and `inventoryQuantity`—so responses are tiny, fast, and bandwidth-friendly.

And when a store has 5,000 products, you never load all 5,000 at once! You load a small slice (e.g. 10 or 25) using **Cursor Pagination**:
- Every item has an opaque bookmark called a **cursor** (`startCursor` / `endCursor`).
- To go forward (Next Page), you pass `first: 10, after: endCursor`.
- To go backward (Previous Page), you pass `last: 10, before: startCursor`.

**Key Terms Glossary:**
- **GraphQL `2026-10`:** Shopify's October 2026 Admin API version.
- **`edges { node { ... } }`:** GraphQL's standard list wrapper where `node` holds the actual record (e.g., a `ProductVariant`).
- **`pageInfo`:** An object returned by paginated queries containing `hasNextPage`, `hasPreviousPage`, `startCursor`, and `endCursor`.
- **`inventoryItem.id`:** The internal Shopify ID (`gid://shopify/InventoryItem/...`) required when updating stock quantities on Day 124.
- **`locations`:** Shopify warehouses/retail stores where inventory is stocked (`gid://shopify/Location/...`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[admin.graphql(query, { first: 10, after: cursor })] --> [edges { node }] + [pageInfo.endCursor] --> [Next Page]
```
GraphQL is like ordering a custom burrito instead of a fixed combo meal—you ask *only* for `title`, `sku`, and `inventoryQuantity`. Cursor pagination is like using a bookmark (`endCursor`): instead of saying "skip 20 items," you hand Shopify the exact bookmark of the last item you saw and ask for the next 10.

#### 2. Real Example / Code / Exact Clicks
**Complete `app/routes/app.inventory.tsx` (GraphQL `2026-10` Query + Cursor Pagination):**
```tsx
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useRouteError, isRouteErrorResponse } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};

const GET_INVENTORY_QUERY = `#graphql
  query GetInventoryVariants($first: Int, $after: String, $last: Int, $before: String) {
    locations(first: 5) {
      edges {
        node {
          id
          name
          isActive
        }
      }
    }
    productVariants(first: $first, after: $after, last: $last, before: $before) {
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
            status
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
`;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const url = new URL(request.url);
  const after = url.searchParams.get("after");
  const before = url.searchParams.get("before");

  const variables = before
    ? { last: 10, before }
    : { first: 10, after: after || null };

  const response = await admin.graphql(GET_INVENTORY_QUERY, { variables });
  const payload = await response.json();

  const locationEdges = payload.data.locations.edges as Array<{
    node: { id: string; name: string; isActive: boolean };
  }>;
  const primaryLocation =
    locationEdges.find((e) => e.node.isActive)?.node ??
    locationEdges[0]?.node ??
    null;

  return {
    variants: payload.data.productVariants.edges.map(
      (e: {
        node: {
          id: string;
          title: string;
          sku: string | null;
          price: string;
          inventoryQuantity: number | null;
          product: { id: string; title: string; status: string };
          inventoryItem: { id: string };
        };
      }) => e.node
    ),
    pageInfo: payload.data.productVariants.pageInfo as {
      hasNextPage: boolean;
      hasPreviousPage: boolean;
      startCursor: string | null;
      endCursor: string | null;
    },
    primaryLocation,
  };
};

export default function InventoryPage() {
  const { variants, pageInfo, primaryLocation } =
    useLoaderData<typeof loader>();

  return (
    <s-page heading="VELORA Inventory">
      {primaryLocation && (
        <s-badge slot="secondary-actions" tone="info">
          Location: {primaryLocation.name}
        </s-badge>
      )}

      <s-card heading="Live Store Variants">
        <s-stack direction="block" gap="base">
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
              {variants.map((node) => {
                const displayName = `${node.product.title}${
                  node.title !== "Default Title" ? ` — ${node.title}` : ""
                }`;
                return (
                  <tr key={node.id} style={{ borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "8px" }}>{displayName}</td>
                    <td style={{ padding: "8px" }}>{node.sku || "—"}</td>
                    <td style={{ padding: "8px" }}>${node.price}</td>
                    <td style={{ padding: "8px" }}>{node.inventoryQuantity ?? 0}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <s-stack direction="inline" gap="small">
            <s-button
              disabled={!pageInfo.hasPreviousPage}
              href={`/app/inventory?before=${encodeURIComponent(pageInfo.startCursor ?? "")}`}
            >
              Previous
            </s-button>
            <s-button
              disabled={!pageInfo.hasNextPage}
              href={`/app/inventory?after=${encodeURIComponent(pageInfo.endCursor ?? "")}`}
            >
              Next
            </s-button>
          </s-stack>
        </s-stack>
      </s-card>
    </s-page>
  );
}

export function ErrorBoundary() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Unable to load inventory.";

  return (
    <s-page heading="Inventory Error">
      <s-banner tone="critical">{message}</s-banner>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`#graphql`:** Special comment tag that tells VS Code and Shopify's GraphQL Codegen tool to parse and type-check this query.
- **`locations(first: 5)`:** Fetches up to 5 store locations (each has an `id` like `gid://shopify/Location/...` needed when updating stock on Day 124).
- **`productVariants(first: $first, after: $after, last: $last, before: $before)`:** Supports both forward pagination (`first` + `after`) and backward pagination (`last` + `before`) in a single query.
- **`pageInfo { hasNextPage, hasPreviousPage, startCursor, endCursor }`:** Tells your UI whether to enable **Next** / **Previous** buttons and gives the exact cursor string to pass in the URL.
- **`before ? { last: 10, before } : { first: 10, after: after || null }`:** Chooses backward vs. forward variables in the React Router `loader` based on URL search params (`?after=...` or `?before=...`).
- **`node.title !== "Default Title"`:** Shopify names single-variant products `"Default Title"`—this check hides that ugly label so single-variant products display cleanly.
- **`encodeURIComponent(pageInfo.endCursor ?? "")`:** Safely URL-encodes the base64 cursor string so characters like `=` or `+` don't break query parameter parsing.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `app/routes/app.inventory.tsx`, replace the placeholder `loader` with the `GetInventoryVariants` query and pagination logic above (using `first: 10` so you can paginate even with 12–15 VELORA variants).
2. Return `variants: payload.data.productVariants.edges.map((e) => e.node)` and `pageInfo: payload.data.productVariants.pageInfo` from `loader`.
3. Render each variant in a clean HTML table inside `<s-card>`:
   - **Product / Variant:** `${node.product.title}${node.title !== "Default Title" ? ` — ${node.title}` : ""}`
   - **SKU:** `node.sku || "—"`
   - **Price:** `$${node.price}`
   - **Stock:** `node.inventoryQuantity ?? 0`
4. Add **Previous** and **Next** `<s-button>` links at the bottom of the card:
   - Previous: `disabled={!pageInfo.hasPreviousPage}` `href={`/app/inventory?before=${encodeURIComponent(pageInfo.startCursor ?? "")}`}`
   - Next: `disabled={!pageInfo.hasNextPage}` `href={`/app/inventory?after=${encodeURIComponent(pageInfo.endCursor ?? "")}`}`

**Expected Output / How to Verify It Worked:**
- `/app/inventory` displays live VELORA products, SKUs, prices, and real stock counts.
- Clicking **Next** loads the next 10 variants; clicking **Previous** returns to Page 1.

#### 3b. Exact Expected Terminal / Browser Output
```json
{
  "data": {
    "productVariants": {
      "edges": [
        {
          "node": {
            "id": "gid://shopify/ProductVariant/49102837412",
            "sku": "VLR-TRN-M",
            "inventoryQuantity": 14
          }
        }
      ],
      "pageInfo": { "hasNextPage": true, "endCursor": "eyJsYXN0X2lkIjo0OTEwMjgzNzQxMn0=" }
    }
  }
}
```

#### 4. 40-Minute Solo Practice Challenge
Display the active VELORA `primaryLocation.name` inside an `<s-badge tone="info">` at the top of `/app/inventory` (e.g. `Location: Shop location`), and store `primaryLocation.id` in the `loader` return object so it's ready for Day 124's stock mutation.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Extract `primaryLocation` in `app/routes/app.inventory.tsx` `loader`:**
   ```ts
   const locationEdges = payload.data.locations.edges;
   const primaryLocation =
     locationEdges.find((e: { node: { isActive: boolean } }) => e.node.isActive)?.node ??
     locationEdges[0]?.node ??
     null;

   return {
     variants: payload.data.productVariants.edges.map((e: { node: unknown }) => e.node),
     pageInfo: payload.data.productVariants.pageInfo,
     primaryLocation,
   };
   ```

2. **Render the Location Badge in `InventoryPage`:**
   `primaryLocation` is already included in Section 2's complete `app/routes/app.inventory.tsx`—note how `<s-badge slot="secondary-actions" tone="info">` places `Location: {primaryLocation.name}` in the page header right above the `<s-card>` variants table!

3. **Verify:**
   Refresh `/app/inventory` in `velora-fashion-dev` and confirm `Location: Shop location` (or your store's primary warehouse name) appears in the top header.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Passing *both* `first` and `last` in the same GraphQL query.  
  **Fix:** Shopify GraphQL forbids `first` + `last` together. Always pass `{ first, after }` OR `{ last, before }`.
- **Mistake 2:** Displaying `node.title` alone—for single-variant products it prints `"Default Title"`.  
  **Fix:** Format as `${node.product.title}${node.title !== "Default Title" ? ` — ${node.title}` : ""}`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Pagination Cursors:** Temporarily change page size from `10` to `2` in `app/routes/app.inventory.tsx` if your dev store has fewer than 11 variants. Click **Next** and **Previous** and verify the URL updates with `?after=...` and `?before=...` and different variants load.
2. **Inspect Raw GraphQL Data:** Log `payload.data.locations.edges.length` in your loader terminal and confirm at least 1 active location is returned.
3. **Check `npx tsc --noEmit`:** Run `npx tsc --noEmit` to verify there are no TypeScript errors on `pageInfo` or `variables`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Client catalogs often have thousands of variants; loading everything at once times out or hits Shopify's GraphQL cost limit. Cursor pagination (`first/after` and `last/before`) keeps inventory dashboards fast and scalable at any catalog size.
- **3-Question Quick Quiz:**
  1. Which `pageInfo` fields tell you whether the **Next** and **Previous** buttons should be enabled?
  2. Why does Shopify GraphQL forbid passing both `first` and `last` in the same query call?
  3. How do you avoid displaying `"Default Title"` for single-variant products in your table?

<details>
<summary>Check Quiz Answers</summary>

1. `hasNextPage` (with `endCursor` for Next) and `hasPreviousPage` (with `startCursor` for Previous).
2. Cursor pagination must move in one direction per request: either forward (`first` + `after`) or backward (`last` + `before`).
3. Conditionally append the variant title only when `node.title !== "Default Title"`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `/app/inventory` lists VELORA products, SKUs, and stock | GraphQL `2026-10` returns paginated variants and `primaryLocation` (`id`, `name`). | Load `/app/inventory` and click Next/Previous to verify URL cursor params update results. |
| Auth / Validation: Missing `read_inventory` or `read_locations` scope | GraphQL returns an `ACCESS_DENIED` error surfaced cleanly instead of crashing. | Verify `shopify.app.toml` includes required scopes and check error handling if `primaryLocation` is absent. |
| Edge / Error: Empty catalog or invalid/stale cursor param | UI handles `edges: []` or invalid `?cursor=` gracefully without `undefined` dereferences. | Pass a bogus `?cursor=invalid` query param to `/app/inventory` and verify graceful fallback. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 122: Implement GraphQL 2026-10 inventory queries and cursor pagination"
```

#### 6. End-of-Day Checklist
- [ ] `/app/inventory` displays real VELORA products, variants, SKUs, and stock quantities from GraphQL `2026-10`.
- [ ] Next/Previous cursor pagination works cleanly via URL search params.
- [ ] Active `primaryLocation` (`id` and `name`) fetched and displayed.

---

### Day 123 — API Rate Limits (`extensions.cost`) & Quarterly Versioning

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/services/shopify-graphql.server.ts`, `app/routes/app.inventory.tsx`, and `shopify app dev` server terminal.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand Shopify's Leaky Bucket rate limiter (1,000-point bucket, 50 pts/sec refill), `extensions.cost`, and why GraphQL returns HTTP `200 OK` even when `THROTTLED`.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify GraphQL Rate Limits Docs](https://shopify.dev/docs/api/usage/rate-limits) and [API Versioning Schedule](https://shopify.dev/docs/api/usage/versioning).
- **1:00–2:40 (100m) — Build:** Create `app/services/shopify-graphql.server.ts` with dev cost logging, `THROTTLED` exponential backoff retry, and `payload.errors` throwing; wire it into `app/routes/app.inventory.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (measure `requestedQueryCost` with `first: 50` vs. `first: 10` and trim unused fields to optimize query cost).
- **3:20–3:45 (25m) — Debug & Test:** Refresh `/app/inventory` and inspect `[GraphQL Cost]` terminal output; verify `npm run check` passes.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `shopify-graphql.server.ts` (`git commit -m "feat(day-123): add shopifyGraphql wrapper with cost logging and throttle retry"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Shopify protects its servers from runaway scripts using a **Leaky Bucket** rate limiter for GraphQL:
- Every store gives your app a **1,000-point bucket** (higher on Shopify Plus).
- Every GraphQL query has a **cost** based on how many items and nested lists you ask for (e.g. `first: 10` might cost 12 points; `first: 100` with nested metafields might cost 350 points).
- The bucket refills at **50 points per second**.
- If you burn through all 1,000 points at once, Shopify returns a **`THROTTLED`** error!

Every Shopify GraphQL response includes `extensions.cost` showing `actualQueryCost` and `throttleStatus.currentlyAvailable`. By wrapping `admin.graphql` in `shopifyGraphql(...)`, you automatically **log query costs in dev**, **check `payload.errors`**, and **wait & retry** if throttled.

Also, Shopify releases a new API version every quarter (`2026-01`, `2026-04`, `2026-07`, `2026-10`) and supports each version for **12 months**.

**Key Terms Glossary:**
- **Leaky Bucket:** Shopify's rate-limiting algorithm where queries drain points from a 1,000-point pool that refills at 50 points/second.
- **`extensions.cost`:** Metadata on every GraphQL response showing `requestedQueryCost`, `actualQueryCost`, and `throttleStatus.currentlyAvailable`.
- **`THROTTLED`:** GraphQL error code returned when your bucket hits 0.
- **Quarterly Versioning (`2026-10`):** Shopify's predictable release cycle (Jan, Apr, Jul, Oct) with 12-month support per version.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[GraphQL Query (14 pts)] --> [1,000-pt Bucket (986 left)] --(Refills +50 pts/sec)--> [extensions.cost Log]
```
Shopify's rate limit works like a water bucket that holds 1,000 drops and refills 50 drops every second. Simple queries scoop out 10–15 drops, while huge nested queries scoop out hundreds—checking `extensions.cost` lets you see how full your bucket is before it ever runs dry.

#### 2. Real Example / Code / Exact Clicks
**`app/services/shopify-graphql.server.ts`:**
```ts
type AdminGraphQLClient = {
  graphql: (
    query: string,
    options?: { variables?: Record<string, unknown> }
  ) => Promise<Response>;
};

export async function shopifyGraphql<TData = unknown>(
  admin: AdminGraphQLClient,
  query: string,
  variables?: Record<string, unknown>,
  maxRetries = 3
): Promise<TData> {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const response = await admin.graphql(query, { variables });
    const payload = await response.json();

    const cost = payload.extensions?.cost;
    if (process.env.NODE_ENV !== "production" && cost) {
      console.log(
        `[GraphQL Cost] actual=${cost.actualQueryCost} requested=${cost.requestedQueryCost} available=${cost.throttleStatus?.currentlyAvailable}`
      );
    }

    const isThrottled = payload.errors?.some(
      (err: { extensions?: { code?: string } }) =>
        err.extensions?.code === "THROTTLED"
    );

    if (isThrottled && attempt < maxRetries) {
      const waitMs = 1000 * attempt;
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      continue;
    }

    if (payload.errors?.length) {
      throw new Error(
        payload.errors.map((e: { message: string }) => e.message).join("; ")
      );
    }

    return payload.data as TData;
  }

  throw new Error("Shopify GraphQL request failed after max retries.");
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`export async function shopifyGraphql<TData = unknown>(...)`:** A reusable server-only wrapper around `admin.graphql` that adds cost logging, automatic `THROTTLED` retries, and clean error throwing.
- **`const cost = payload.extensions?.cost;`:** Reads Shopify's query cost telemetry (`actualQueryCost`, `requestedQueryCost`, `currentlyAvailable` bucket points) returned on every GraphQL response.
- **`err.extensions?.code === "THROTTLED"`:** Detects when Shopify's rate-limit bucket is temporarily empty so the loop can wait (`1000 * attempt` ms) and retry up to `maxRetries` times.
- **`if (payload.errors?.length) throw new Error(...)`:** Converts top-level GraphQL syntax/permission errors into a real JavaScript `Error` caught by your route's `ErrorBoundary`.
- **`return payload.data as TData;`:** Returns only the strongly typed `data` object to the caller.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `app/services/shopify-graphql.server.ts` with the wrapper above.
2. Update `app/routes/app.inventory.tsx` to call `shopifyGraphql(...)` instead of raw `admin.graphql(...)`.
3. Refresh `/app/inventory` in `velora-fashion-dev` and watch your terminal.

**Expected Output / How to Verify It Worked:**
- Terminal prints: `[GraphQL Cost] actual=14 requested=14 available=986` (exact numbers depend on your query size).
- Page renders identically with zero errors.

#### 3b. Exact Expected Terminal / Browser Output
```text
[GraphQL Cost] actual=14 requested=14 available=986
[react-router] GET /app/inventory 200 (112ms)
```
The terminal logs the exact query cost and remaining bucket points on every `/app/inventory` load while the browser UI renders normally.

#### 4. 40-Minute Solo Practice Challenge
Optimize your `GetInventoryVariants` query cost:
1. Temporarily set `first: 50` and note `requestedQueryCost` in the terminal.
2. Change back to `first: 10` (or `20`) and remove any unused nested fields (e.g., `product.status` if not displayed).
3. Record the before/after cost numbers in a comment or in your `README.md`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Measure `first: 50`:**
   In `app/routes/app.inventory.tsx` `loader`, temporarily change `{ first: 10, after: after || null }` to `{ first: 50, after: after || null }`, save, and reload `/app/inventory`.
   Terminal logs something like:
   `[GraphQL Cost] actual=25 requested=107 available=975`

2. **Optimize back to `first: 10` and remove unused `status`:**
   In `GET_INVENTORY_QUERY`, remove `status` under `product { id title }` and restore `{ first: 10, after: after || null }`.
   Reload `/app/inventory`—terminal now logs:
   `[GraphQL Cost] actual=17 requested=27 available=983`

3. **Document in `README.md`:**
   Note under a `## Performance` section: *"Paginating `productVariants` at `first: 10` instead of `first: 50` reduced `requestedQueryCost` from ~107 to ~27 points per page load."*

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Ignoring `payload.errors` because HTTP status is `200 OK`.  
  **Fix:** GraphQL returns HTTP `200` even when a query has syntax errors or `THROTTLED` errors—always check `payload.errors` inside `shopifyGraphql`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Cost Telemetry Logs:** Load `/app/inventory` while watching your `shopify app dev` terminal and confirm you see `[GraphQL Cost] actual=... requested=... available=...` printed.
2. **Test Error Propagation:** Temporarily misspell a field in a test query (e.g., `skuTypo`) and reload `/app/inventory`. Confirm `shopifyGraphql` throws a clear error message caught by `ErrorBoundary` instead of returning `undefined`.
3. **Run Type Check:** Run `npx tsc --noEmit` to ensure `<TData>` generic calls compile cleanly.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Bulk syncs and busy stores can easily hit Shopify's GraphQL rate limit; a central `shopifyGraphql` wrapper that monitors `extensions.cost`, surfaces `payload.errors`, and backs off on `THROTTLED` responses keeps production apps reliable under load.
- **3-Question Quick Quiz:**
  1. Why can't you rely solely on `response.ok` (HTTP status `200`) to know if a Shopify GraphQL call succeeded?
  2. In Shopify's Leaky Bucket model, how many points does a standard store bucket hold and how fast does it refill?
  3. How long does Shopify support each quarterly API version (such as `2026-10`)?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify GraphQL returns HTTP `200 OK` even when `payload.errors` contains syntax errors, permission errors, or `THROTTLED` errors.
2. 1,000 points for standard stores, refilling at 50 points per second.
3. 12 months from its release date.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `shopify-graphql.server.ts` logs `extensions.cost` | Every GraphQL call logs `requestedQueryCost`, `actualQueryCost`, and `currentlyAvailable` in dev. | Load `/app/inventory` and inspect cost telemetry in the `shopify app dev` terminal. |
| Auth / Validation: `THROTTLED` GraphQL response handling | Wrapper detects `extensions.cost.throttleStatus` / `THROTTLED` error and retries with backoff. | Simulate or unit-test a `THROTTLED` error payload in `shopify-graphql.server.ts` and verify retry. |
| Edge / Error: Exceeding max retry attempts on persistent throttle | Wrapper throws a controlled error after max retries so `ErrorBoundary` handles it cleanly. | Test max-retry exhaustion in the wrapper and confirm it does not loop infinitely. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 123: Add GraphQL rate-limit tracking and retry wrapper"
```

#### 6. End-of-Day Checklist
- [ ] `app/services/shopify-graphql.server.ts` created and used in `/app/inventory`.
- [ ] Query cost (`extensions.cost`) logged in dev and `THROTTLED` retry logic in place.

---

### Day 124 — GraphQL Mutations (`inventorySetQuantities`) & `userErrors`

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/routes/app.inventory.tsx`, `app/services/shopify-graphql.server.ts`, `prisma/schema.prisma`, and Prisma Studio (`npx prisma studio`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand `inventoryItemId` vs. `variantId`, why `ignoreCompareQuantity: true` is needed in `2026-10`, and why every mutation must surface `userErrors`.
- **0:40–1:00 (20m) — Official Docs:** Skim [`inventorySetQuantities` Mutation (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/inventorySetQuantities).
- **1:00–2:40 (100m) — Build:** Add `SET_INVENTORY_MUTATION`, wire the `action` in `app/routes/app.inventory.tsx` (including `prisma.inventoryLog.create`), and add inline `<Form>` / `useFetcher` quantity editors per row.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (convert each row's inline form to `useFetcher()` so only the edited row shows a saving state).
- **3:20–3:45 (25m) — Debug & Test:** Update a VELORA variant's stock, verify it updated in **Shopify Admin → Products**, check `InventoryLog` in Prisma Studio, and test a `-5` invalid quantity to verify the error banner.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-124): add inline inventorySetQuantities mutation and audit log"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Reading data is a **Query**. Changing data on Shopify is a **Mutation**.

To set a product variant's stock quantity in Shopify's `2026-10` API, you use the `inventorySetQuantities` mutation. It requires 3 IDs/values:
1. `inventoryItemId` (`gid://shopify/InventoryItem/...` — **not** the `variantId`!)
2. `locationId` (`gid://shopify/Location/...`)
3. `quantity` (the new non-negative integer)

**Crucial Rule:** Every Shopify mutation returns a `userErrors { field message }` array. Even if your GraphQL syntax is 100% valid, Shopify can reject the business change (e.g., *"Quantity cannot be negative"* or *"Inventory item is not stocked at this location"*). Always check `userErrors.length > 0` and display the message in an `<s-banner tone="critical">`!

**Key Terms Glossary:**
- **Mutation:** A GraphQL operation that creates, updates, or deletes data on Shopify.
- **`userErrors`:** Domain-level validation errors returned inside a GraphQL mutation payload (e.g., negative stock, invalid location).
- **`ignoreCompareQuantity: true`:** Tells Shopify `2026-10` to overwrite the stock count directly without requiring an optimistic-lock `compareQuantity` match.
- **`useFetcher()`:** A React Router hook that submits an `action` in the background without triggering a full-page navigation, ideal for per-row inline edits.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[useFetcher Row Submit] --> [inventorySetQuantities] --> [Check userErrors[]] --> [Log to Prisma] --> [Toast]
```
Updating stock with `useFetcher()` is like editing one cell in a spreadsheet—you don't reload the whole workbook. Your server sends `inventorySetQuantities` to Shopify, checks `userErrors` (Shopify's polite "you can't set stock to -5" note), and then writes a receipt into `InventoryLog`.

#### 2. Real Example / Code / Exact Clicks
**GraphQL `2026-10` Mutation:**
```graphql
#graphql
mutation SetInventoryQuantities($input: InventorySetQuantitiesInput!) {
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

**React Router `action` in `app/routes/app.inventory.tsx`:**
```ts
export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const formData = await request.formData();

  const inventoryItemId = String(formData.get("inventoryItemId") ?? "");
  const locationId = String(formData.get("locationId") ?? "");
  const variantId = String(formData.get("variantId") ?? "");
  const productTitle = String(formData.get("productTitle") ?? "");
  const sku = String(formData.get("sku") ?? "");
  const previousQty = Number(formData.get("previousQty") ?? 0);
  const newQty = Number(formData.get("newQty"));

  if (Number.isNaN(newQty) || newQty < 0 || !Number.isInteger(newQty)) {
    return { ok: false, error: "Quantity must be a whole number 0 or greater." };
  }

  const data = await shopifyGraphql<{
    inventorySetQuantities: {
      userErrors: Array<{ field: string[] | null; message: string }>;
    };
  }>(admin, SET_INVENTORY_MUTATION, {
    input: {
      name: "available",
      reason: "correction",
      ignoreCompareQuantity: true,
      quantities: [{ inventoryItemId, locationId, quantity: newQty }],
    },
  });

  if (data.inventorySetQuantities.userErrors.length > 0) {
    return {
      ok: false,
      error: data.inventorySetQuantities.userErrors.map((e) => e.message).join(", "),
    };
  }

  await prisma.inventoryLog.create({
    data: {
      shop: session.shop,
      variantId,
      sku,
      productTitle,
      previousQty,
      newQty,
      reason: "inline_edit",
    },
  });

  return { ok: true, message: `Updated ${productTitle} to ${newQty}` };
};
```

**Line-by-Line Plain-English Walkthrough:**
- **`mutation SetInventoryQuantities($input: InventorySetQuantitiesInput!)`:** Calls Shopify's `2026-10` mutation to set an exact `available` stock count for a specific `inventoryItemId` + `locationId`.
- **`userErrors { field, message }`:** Shopify returns business-rule errors (like invalid location or negative stock) inside `userErrors` with HTTP `200`, so we must check `userErrors.length > 0` explicitly.
- **`if (Number.isNaN(newQty) || newQty < 0 || !Number.isInteger(newQty))`:** Validates merchant input on the server before calling Shopify or writing to PostgreSQL.
- **`ignoreCompareQuantity: true`:** Tells Shopify `2026-10` to set the exact quantity directly without requiring an optimistic-locking compare value.
- **`await prisma.inventoryLog.create({ ... })`:** Runs *only after* Shopify succeeds, saving a permanent audit row (`previousQty` → `newQty`) in PostgreSQL.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add `SET_INVENTORY_MUTATION` and the `action` above to `app/routes/app.inventory.tsx`.
2. Next to each variant row in `/app/inventory`, render a compact form with hidden inputs (`inventoryItemId`, `locationId`, `variantId`, `productTitle`, `sku`, `previousQty`), a number `<input name="newQty" defaultValue={node.inventoryQuantity ?? 0} min={0} />`, and a **Save** `<s-button type="submit">`.
3. Show `shopify.toast.show(result.message)` on `ok: true`, or `<s-banner tone="critical">{result.error}</s-banner>` on `ok: false`.
4. Edit a VELORA variant's quantity to `12` and click **Save**.

**Expected Output / How to Verify It Worked:**
- Toast pops up: `"Updated VELORA Trench Coat to 12"`.
- Opening **Shopify Admin → Products** for that item shows `12 available` at your location.
- `npx prisma studio` → `InventoryLog` has a new row with `reason: "inline_edit"`, `previousQty`, and `newQty: 12`.

#### 3b. Exact Expected Terminal / Browser Output
```json
{
  "data": {
    "inventorySetQuantities": {
      "inventoryAdjustmentGroup": { "reason": "correction" },
      "userErrors": []
    }
  }
}
```
In Shopify Admin, a bottom toast pops up reading `"Updated VELORA Trench Coat to 12"`, and **Products** reflects `12 available`.

#### 4. 40-Minute Solo Practice Challenge
Extract a `<VariantRow>` subcomponent in `app/routes/app.inventory.tsx` that uses `const fetcher = useFetcher<typeof action>()`:
1. Each row submits via `<fetcher.Form method="post">`.
2. While `fetcher.state !== "idle"`, disable that row's **Save** button and show `"Saving..."` *only* on that row.
3. Trigger `shopify.toast.show(fetcher.data.message)` in a `useEffect` when `fetcher.data?.ok` becomes true.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this `<VariantRow>` component inside `app/routes/app.inventory.tsx` and render `<VariantRow key={node.id} node={node} locationId={primaryLocation.id} />` in your `<tbody>`:
```tsx
import { useEffect } from "react";
import { useFetcher } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";

type VariantRowProps = {
  node: {
    id: string;
    title: string;
    sku: string | null;
    price: string;
    inventoryQuantity: number | null;
    product: { id: string; title: string };
    inventoryItem: { id: string };
  };
  locationId: string;
};

function VariantRow({ node, locationId }: VariantRowProps) {
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const isSaving = fetcher.state !== "idle";
  const displayName = `${node.product.title}${node.title !== "Default Title" ? ` — ${node.title}` : ""}`;

  useEffect(() => {
    if (fetcher.data?.ok && fetcher.data.message) {
      shopify.toast.show(fetcher.data.message);
    }
  }, [fetcher.data, shopify]);

  return (
    <tr style={{ borderBottom: "1px solid #f3f4f6" }}>
      <td style={{ padding: "8px" }}>{displayName}</td>
      <td style={{ padding: "8px" }}>{node.sku || "—"}</td>
      <td style={{ padding: "8px" }}>${node.price}</td>
      <td style={{ padding: "8px" }}>
        <fetcher.Form method="post">
          <input type="hidden" name="inventoryItemId" value={node.inventoryItem.id} />
          <input type="hidden" name="locationId" value={locationId} />
          <input type="hidden" name="variantId" value={node.id} />
          <input type="hidden" name="productTitle" value={displayName} />
          <input type="hidden" name="sku" value={node.sku ?? ""} />
          <input type="hidden" name="previousQty" value={node.inventoryQuantity ?? 0} />

          <s-stack direction="inline" gap="small">
            <input
              type="number"
              name="newQty"
              min={0}
              defaultValue={node.inventoryQuantity ?? 0}
              style={{ width: "72px", padding: "4px 8px", borderRadius: "6px", border: "1px solid #ccc" }}
            />
            <s-button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </s-button>
          </s-stack>
        </fetcher.Form>
        {fetcher.data && !fetcher.data.ok && (
          <s-text tone="critical">{fetcher.data.error}</s-text>
        )}
      </td>
    </tr>
  );
}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Passing `variantId` (`gid://shopify/ProductVariant/...`) instead of `inventoryItemId` (`gid://shopify/InventoryItem/...`) to `inventorySetQuantities`.  
  **Fix:** `inventorySetQuantities` always requires `inventoryItem.id`.
- **Mistake 2:** Omitting `ignoreCompareQuantity: true` in `2026-10`, which triggers a `userError` unless `compareQuantity` is provided.  
  **Fix:** Include `ignoreCompareQuantity: true` in the `input` object.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test Happy-Path Stock Edit:** On `/app/inventory`, change a variant's quantity (e.g., `10` → `15`) and save. Refresh Shopify Admin → **Products** to confirm the variant now shows `15`.
2. **Verify Audit Log in Prisma Studio:** Run `npx prisma studio`, open `InventoryLog`, and verify a new row exists with `previousQty: 10`, `newQty: 15`, and `reason: "inline_edit"`.
3. **Test Invalid Input Guard:** Submit `-3` or `abc` in the quantity input and confirm the server returns `{ ok: false, error: "Quantity must be a whole number 0 or greater." }` without calling Shopify.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Store managers hate clicking into 30 separate product pages just to adjust stock; an inline `useFetcher` editor backed by `inventorySetQuantities` and an audit log lets them update inventory in seconds while tracking every change in PostgreSQL.
- **3-Question Quick Quiz:**
  1. Which Shopify ID does `inventorySetQuantities` require—`variantId` or `inventoryItemId`?
  2. Why do we check `data.inventorySetQuantities.userErrors.length > 0` *before* calling `prisma.inventoryLog.create(...)`?
  3. What UX benefit does `useFetcher()` provide over a standard `<Form method="post">` on each table row?

<details>
<summary>Check Quiz Answers</summary>

1. `inventoryItemId` (`gid://shopify/InventoryItem/...`), along with `locationId` (`gid://shopify/Location/...`).
2. So we never write a fake audit log entry to PostgreSQL if Shopify rejected the inventory update.
3. `useFetcher()` submits the row's update in the background and isolates `fetcher.state !== "idle"` (`Saving...`) to just that single row without reloading the whole page.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Inline stock edit updates Shopify & logs to Prisma | `inventorySetQuantities` updates `velora-fashion-dev` stock and writes an `InventoryLog` row. | Edit a variant quantity on `/app/inventory`, reload, and verify both Shopify Admin and `npx prisma studio`. |
| Auth / Validation: Negative or non-integer quantity input | Server validation rejects invalid quantities before calling Shopify and displays an error banner. | Submit `-5` or `abc` in the inline stock editor and verify validation error renders. |
| Edge / Error: GraphQL `userErrors` returned by `inventorySetQuantities` | `userErrors` array is parsed and shown cleanly to the merchant; no bogus `InventoryLog` is written. | Submit an invalid `inventoryItemId` or `locationId` in test and confirm `userErrors` surface in UI. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 124: Implement inventorySetQuantities mutation and audit logging"
```

#### 6. End-of-Day Checklist
- [ ] Inline stock editor on `/app/inventory` updates real VELORA inventory via `inventorySetQuantities`.
- [ ] `userErrors` and invalid inputs are caught and displayed cleanly in the UI.
- [ ] Every update writes an audit row to `InventoryLog` in PostgreSQL.

---

### Day 125 — TypeScript GraphQL Codegen

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/types/admin.generated.ts` (generated), `app/routes/app.inventory.tsx`, `.graphqlrc.ts` (template config), and PowerShell (`npm run graphql-codegen`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand how GraphQL Codegen scans `#graphql` tags against Shopify's `2026-10` schema to eliminate manual type guesswork and `any` types.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify GraphQL Codegen Guide](https://shopify.dev/docs/api/shopify-app-react-router/v1/guide-graphql-codegen) and inspect `.graphqlrc.ts`.
- **1:00–2:40 (100m) — Build:** Verify `.graphqlrc.ts` points to `2026-10`, run `npm run graphql-codegen`, and replace hand-written generic types in `app/routes/app.inventory.tsx` with generated `GetInventoryVariantsQuery` and `SetInventoryQuantitiesMutation`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (extract queries into `app/graphql/inventory.ts` and update `package.json` `"check"` script).
- **3:20–3:45 (25m) — Debug & Test:** Run `npm run graphql-codegen && npx tsc --noEmit` and confirm 0 errors.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit generated types & typed `app.inventory.tsx` (`git commit -m "feat(day-125): add graphql codegen types for 2026-10 queries"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Right now, we manually typed `shopifyGraphql<{ inventorySetQuantities: ... }>` by hand. If you misspell `inventoryQuantity` as `inventoryQty`, TypeScript won't warn you—and the app will silently show `undefined` at runtime!

**GraphQL Codegen** reads every `#graphql` query in your `app/` folder, compares it against Shopify's official `2026-10` schema, and **automatically generates exact TypeScript types** (`app/types/admin.generated.d.ts` / `.ts`) for every query, mutation, and variable.

**Key Terms Glossary:**
- **GraphQL Codegen:** A build-time tool that generates TypeScript interfaces directly from your `#graphql` strings and Shopify's API schema.
- **`#graphql` Tag Comment:** A special comment at the start of a template literal string that tells Codegen (and VS Code syntax highlighters) *"this string is a GraphQL query."*
- **`admin.generated`:** The auto-generated TypeScript file containing types like `GetInventoryVariantsQuery` and `SetInventoryQuantitiesMutation`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[#graphql Query String] --> [npm run graphql-codegen] --> [app/types/admin.generated.d.ts] --> [IDE Autocomplete]
```
GraphQL Codegen is like spellcheck that reads Shopify's official dictionary (`2026-10` schema). The moment you type `node.skuu` instead of `node.sku`, your editor underlines it in red before you even save or run the app.

#### 2. Real Example / Code / Exact Clicks
**Run GraphQL Codegen (built into the Shopify React Router template):**
```bash
npm run graphql-codegen
```

**Import & Use Generated Types:**
```ts
import type {
  GetInventoryVariantsQuery,
  SetInventoryQuantitiesMutation,
} from "../types/admin.generated";

const data = await shopifyGraphql<GetInventoryVariantsQuery>(
  admin,
  GET_INVENTORY_QUERY,
  variables
);

const mutationData = await shopifyGraphql<SetInventoryQuantitiesMutation>(
  admin,
  SET_INVENTORY_MUTATION,
  { input }
);
```

**Line-by-Line Plain-English Walkthrough:**
- **`npm run graphql-codegen`:** Scans every `#graphql` string in your `app/` folder against Shopify's `2026-10` schema and generates exact TypeScript types in `app/types/admin.generated.ts`.
- **`import type { GetInventoryVariantsQuery, SetInventoryQuantitiesMutation } from "../types/admin.generated";`:** Imports those auto-generated types (erased at runtime, zero bundle cost).
- **`shopifyGraphql<GetInventoryVariantsQuery>(...)`:** Tells TypeScript the exact shape of `data`, so typos like `node.skuu` or missing `null` checks are caught in your editor before running the app.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `.graphqlrc.ts` in `velora-smart-inventory` and confirm it targets `2026-10` (`ApiVersion.October26`).
2. Run `npm run graphql-codegen` in your terminal.
3. Update `app/routes/app.inventory.tsx` to import `GetInventoryVariantsQuery` and `SetInventoryQuantitiesMutation` from `../types/admin.generated` instead of hand-written inline interfaces.
4. Temporarily misspell `node.sku` as `node.skuu` to watch TypeScript underline it immediately, then fix it back.

**Expected Output / How to Verify It Worked:**
- `npm run graphql-codegen` completes with `✔ Generate outputs`.
- `npx tsc --noEmit` passes with 0 errors and full IDE autocomplete on `data.productVariants.edges`.

#### 3b. Exact Expected Terminal / Browser Output
```text
> npm run graphql-codegen

✔ Parse Configuration
✔ Generate outputs
  ✔ app/types/admin.generated.d.ts
```
Running `npx tsc --noEmit` immediately afterward exits cleanly with `0` errors.

#### 4. 40-Minute Solo Practice Challenge
1. Move `GET_INVENTORY_QUERY` and `SET_INVENTORY_MUTATION` into a clean shared module `app/graphql/inventory.ts` (keeping the `#graphql` comment at the top of each string).
2. Re-run `npm run graphql-codegen` and confirm the generated types still match cleanly.
3. Update `package.json` `"check"` script to `"npm run graphql-codegen && tsc --noEmit && npm run build"`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Create `app/graphql/inventory.ts`:**
   ```ts
   export const GET_INVENTORY_QUERY = `#graphql
     query GetInventoryVariants($first: Int, $after: String, $last: Int, $before: String) {
       locations(first: 5) {
         edges {
           node {
             id
             name
             isActive
           }
         }
       }
       productVariants(first: $first, after: $after, last: $last, before: $before) {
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
   `;

   export const SET_INVENTORY_MUTATION = `#graphql
     mutation SetInventoryQuantities($input: InventorySetQuantitiesInput!) {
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
   `;
   ```

2. **Import in `app/routes/app.inventory.tsx`:**
   ```ts
   import { GET_INVENTORY_QUERY, SET_INVENTORY_MUTATION } from "../graphql/inventory";
   ```

3. **Update `package.json` `"check"` script:**
   ```json
   "check": "npm run graphql-codegen && tsc --noEmit && npm run build"
   ```
   Run `npm run check` and confirm all three steps pass with exit code `0`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Forgetting the `#graphql` comment on line 1 of the template literal.  
  **Fix:** Codegen only parses strings beginning with `#graphql`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Codegen & Type Check:** Run `npm run graphql-codegen; npx tsc --noEmit` in `velora-smart-inventory/` and confirm both exit with code `0`.
2. **Verify Type Safety Intentionally:** Temporarily reference `edge.node.nonExistentField` in `app/routes/app.inventory.tsx` and run `npx tsc --noEmit` to confirm TypeScript catches it, then revert the line.
3. **Inspect Generated File:** Open `app/types/admin.generated.ts` and search for `GetInventoryVariantsQuery` to confirm your `2026-10` fields are present.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Hand-typing GraphQL response interfaces is error-prone and breaks silently whenever Shopify updates a field; GraphQL Codegen guarantees compile-time accuracy against the exact `2026-10` schema so bugs are caught in your editor before hitting production.
- **3-Question Quick Quiz:**
  1. What comment tag must appear at the start of a GraphQL template literal so Codegen parses it?
  2. Which file does `npm run graphql-codegen` generate or update?
  3. What happens at runtime if you use `import type { GetInventoryVariantsQuery } ...`?

<details>
<summary>Check Quiz Answers</summary>

1. `#graphql`
2. `app/types/admin.generated.ts` (or `.d.ts` depending on template config).
3. Nothing is emitted into the runtime JavaScript bundle; `import type` is stripped completely during compilation.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `npm run graphql-codegen` generates `admin.generated.ts` | Codegen succeeds against `2026-10` and `app/routes/app.inventory.tsx` uses generated types. | Run `npm run graphql-codegen` and `npx tsc --noEmit` and confirm 0 errors. |
| Auth / Validation: Zero `any` types on GraphQL responses | All query/mutation variables and response nodes are strictly typed via generated interfaces. | Search `app/routes/app.inventory.tsx` for `: any` or `as any` and confirm none exist. |
| Edge / Error: Query syntax or field typo in `.graphql` / `#graphql` | `npm run graphql-codegen` fails at build time with schema validation details. | Verify `.graphqlrc.ts` points to `2026-10` so invalid fields fail codegen immediately. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 125: Set up TypeScript GraphQL Codegen for 2026-10"
```

#### 6. End-of-Day Checklist
- [ ] `npm run graphql-codegen` runs cleanly with 0 errors against `2026-10`.
- [ ] `app/routes/app.inventory.tsx` uses generated types with zero `any`.

---

### Day 126 — Week 18 Review & Verification

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `velora-smart-inventory/` repo, `npx prisma studio`, Chrome DevTools, and PowerShell (`npm run graphql-codegen`, `npx tsc --noEmit`, `npm run build`).
- **0:00–0:40 (40m) — Learn:** Review all Week 18 concepts (Session Tokens, Polaris Web Components, GraphQL `2026-10`, Cost Bucket, `inventorySetQuantities`, Codegen).
- **0:40–1:00 (20m) — Official Docs:** Search `app/` for any remaining `: any` or `@ts-ignore` comments.
- **1:00–2:40 (100m) — Build:** Clean up any remaining `any` types, run `npm run graphql-codegen`, `npx tsc --noEmit`, and `npm run build`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (end-to-end pagination → stock update to `3` → verify in Prisma Studio & Shopify Admin).
- **3:20–3:45 (25m) — Debug & Test:** Verify zero console errors and zero leaked `accessToken` logs.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit and push Week 18 to GitHub.

#### 1. Plain-English Explanation & Key Terms Glossary
Before building all 9 features of **VELORA Smart Inventory Manager** in Week 19, we lock in a clean, type-safe Week 18 checkpoint where authentication, Polaris Web Components, GraphQL pagination, mutations, and Codegen are all verified together.

**Key Terms Glossary:**
- **Type Safety:** Guaranteeing at compile time (`tsc --noEmit`) that every GraphQL field, Prisma model, and form value matches its expected shape.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[graphql-codegen] --> [tsc --noEmit] --> [npm run build] --> [Live Store QA] --> [git push origin main]
```
Week 18 Review is your pre-flight checklist: you confirm the generated GraphQL types, TypeScript compiler, production build, and live inline stock edits all agree before building the full 9-feature dashboard in Week 19.

#### 2. Real Example / Code / Exact Clicks
```bash
npm run graphql-codegen
npx tsc --noEmit
npm run build
```

**Line-by-Line Plain-English Walkthrough:**
- **`npm run graphql-codegen`:** Regenerates `app/types/admin.generated.ts` so all GraphQL queries and mutations match `2026-10`.
- **`npx tsc --noEmit`:** Verifies every loader, action, helper, and generated GraphQL type across the entire app compiles with zero errors.
- **`npm run build`:** Produces the final production client and server bundles for Week 18.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run all three commands above and confirm zero errors.
2. Search `app/` for `: any` and replace any remaining `any` types on GraphQL responses with generated types.
3. Commit and push Week 18 to GitHub:
   ```bash
   git add .
   git commit -m "feat(week-18): embedded auth, polaris web components, graphql 2026-10 & codegen"
   git push
   ```

**Expected Output / How to Verify It Worked:**
- `codegen`, `tsc --noEmit`, and `build` all exit with `0`.
- GitHub `main` branch is up to date.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npm run graphql-codegen && npx tsc --noEmit && npm run build
✔ Generate outputs
✓ built in 2.05s

$ git push origin main
To https://github.com/<your-username>/velora-smart-inventory.git
   a1b2c3d..e4f5g6h  main -> main
```

#### 4. 40-Minute Solo Practice Challenge
Run an end-to-end verification in `velora-fashion-dev`:
1. Open `/app/inventory`, click **Next** to go to Page 2.
2. Update a variant's stock to `3` and click **Save**.
3. Confirm the toast appears, open `npx prisma studio` to verify the `InventoryLog` row, and open Shopify Admin → Products to confirm the stock is `3`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Audit for `: any` or `accessToken` logs in PowerShell:**
   ```powershell
   Select-String -Path ".\app\**\*.ts*" -Pattern ": any|@ts-ignore|accessToken"
   ```
   Confirm zero `: any` / `@ts-ignore` matches and zero `console.log(...accessToken)` statements.

2. **End-to-End Flow:**
   - Start `shopify app dev` and open **VELORA Smart Inventory** → **Inventory**.
   - Click **Next** to load Page 2 (`?after=...`).
   - Change the first variant's quantity input to `3` and click **Save**.
   - Confirm the native App Bridge toast `"Updated <Product> to 3"` appears at the bottom of Shopify Admin.
   - Open `npx prisma studio` → **InventoryLog** → confirm the newest row has `newQty: 3` and `reason: "inline_edit"`.
   - Open `velora-fashion-dev` **Products** → click that product → confirm Available quantity is `3`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Leaving debug `console.log(session.accessToken)` statements in code.  
  **Fix:** Remove any token logs before committing to GitHub.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Full Verification Suite:** Execute `npm run graphql-codegen; npx tsc --noEmit; npm run build` and confirm all 3 succeed with zero errors.
2. **End-to-End Embedded Smoke Test:** With `shopify app dev` running, open `/app` (test toast/modal) and `/app/inventory` (paginate Next/Prev, edit a stock quantity, verify `InventoryLog` in `npx prisma studio`).
3. **Check Clean Git Status:** Run `git status` and commit your Week 18 milestone.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Running a full pre-feature QA gate (`codegen` + `tsc --noEmit` + `build` + secret/log audit) ensures the foundation is rock-solid before layering on webhooks, extensions, and billing in the next sprint.
- **3-Question Quick Quiz:**
  1. What three CLI commands make up the Week 18 verification pipeline?
  2. Why should you scan `app/` for `console.log` statements referencing `accessToken` before pushing to GitHub?
  3. After updating a variant's stock on `/app/inventory`, which two places confirm the full-stack loop succeeded?

<details>
<summary>Check Quiz Answers</summary>

1. `npm run graphql-codegen`, `npx tsc --noEmit`, and `npm run build`.
2. Logging `session.accessToken` exposes merchant `shpat_...` credentials in terminal/cloud logs.
3. The `InventoryLog` table in PostgreSQL (`npx prisma studio`) and the live product's Available quantity in Shopify Admin → **Products**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Pagination + mutation + Postgres audit log E2E | Paginating, updating stock, and inspecting `InventoryLog` in Prisma Studio all work seamlessly. | Paginate to page 2 on `/app/inventory`, update a SKU, and verify the row in `npx prisma studio`. |
| Auth / Validation: Full typecheck, codegen, and build gate | `npm run graphql-codegen`, `npx tsc --noEmit`, and `npm run build` all pass cleanly. | Run all three commands in PowerShell and confirm exit code `0`. |
| Edge / Error: `THROTTLED` or `userErrors` during bulk/rapid edits | App recovers or surfaces actionable feedback without leaving partial/corrupt UI state. | Test rapid consecutive stock edits and verify toast/error feedback stays accurate. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 126: Complete Week 18 review and end-to-end verification"
```

#### 6. End-of-Day Checklist
- [ ] Zero `any` types on GraphQL responses.
- [ ] `npm run graphql-codegen`, `npx tsc --noEmit`, and `npm run build` all pass.
- [ ] End-to-end pagination + mutation + Postgres log verified and pushed to GitHub.
