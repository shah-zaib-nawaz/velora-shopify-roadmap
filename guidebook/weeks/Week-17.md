# Week 17: Application Foundations (Phase 09 · Days 113–119)

> **Phase 09 Goal:** Build and deploy your first full-stack embedded Shopify app: **VELORA Smart Inventory Manager**, using the **2026 official stack**: **React Router v7+** (`@shopify/shopify-app-react-router`), **TypeScript**, **Polaris Web Components** (`<s-page>`), **App Bridge**, **Prisma + PostgreSQL**, **GraphQL Admin API `2026-10`**, **Theme App Extensions**, and **Shopify Functions (Wasm)**.  
> **Service Unlocked:** Custom Shopify Application Development ($500–$3,000+)  
> **Official Docs:** [Shopify Apps](https://shopify.dev/docs/apps) · [`@shopify/shopify-app-react-router`](https://shopify.dev/docs/api/shopify-app-react-router)

---

## Week 17 Overview

| Day | Topic | What You Build for VELORA |
| :--- | :--- | :--- |
| **Day 113** | Scaffolding with React Router v7+ Template | `velora-smart-inventory` running inside `velora-fashion-dev` |
| **Day 114** | Loaders, Actions & `authenticate.admin` | New `/app/inventory` & `/app/settings` routes + Admin navigation links |
| **Day 115** | PostgreSQL & Prisma Database Setup | Postgres DB + `Session`, `LowStockRule`, `InventoryLog`, `AppSettings` models |
| **Day 116** | `shopify.app.toml` Scopes & Env Variables | Least-privilege scopes (`read_products`, `read_inventory`, `write_inventory`, `read_orders`) |
| **Day 117** | Production Build & TypeScript Check | Clean `npm run build` and `npx tsc --noEmit` (0 errors) + `npm run check` |
| **Day 118** | ErrorBoundary & Structured Server Logging | Graceful route recovery UI + `logError` structured JSON server logging |
| **Day 119** | Week 17 QA & Git Foundation | Clean boot, verified DB, `README.md`, pushed to GitHub (`velora-smart-inventory`) |

---

### Day 113 — Scaffolding with React Router v7+ Template

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** Node.js 20+, Shopify CLI (`shopify version`), Shopify Partners Dashboard (`https://partners.shopify.com`), dev store `velora-fashion-dev.myshopify.com`, and local folder `velora-smart-inventory/` (`app/routes/app.tsx`, `app/shopify.server.ts`, `shopify.app.toml`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why Shopify transitioned from Remix to React Router v7+ (`@shopify/shopify-app-react-router`), how embedded apps run inside a Shopify Admin `<iframe>`, and what `shopify app dev` does under the hood.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify App Scaffolding Docs](https://shopify.dev/docs/apps/build/scaffold-app) and inspect `@shopify/shopify-app-react-router` overview.
- **1:00–2:40 (100m) — Build:** Run `npm init @shopify/app@latest`, select React Router + TypeScript, start `shopify app dev`, install `VELORA Smart Inventory` on `velora-fashion-dev`, and inspect the generated directory structure.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (inspect `package.json` versions, edit `app/routes/app._index.tsx` heading, and observe live HMR inside Shopify Admin).
- **3:20–3:45 (25m) — Debug & Test:** Stop and restart `shopify app dev`, press `p` to reopen the embedded app, and verify zero terminal or browser console errors.
- **3:45–4:00 (15m) — Document & Git Commit:** Initialize local Git repo (don't push yet until `.gitignore` is verified) and note your Partner App name & store domain.

#### 1. Plain-English Explanation & Key Terms Glossary
Until recently, Shopify apps used the *Remix* framework. In 2026, Remix merged into **React Router v7+**, and Shopify's official app package is `@shopify/shopify-app-react-router`.

Think of an embedded Shopify app as a **mini web application living inside a picture frame (an `<iframe>`) inside Shopify Admin**. When a merchant clicks **VELORA Smart Inventory** in the left sidebar of Shopify Admin, Shopify loads your React Router server inside that frame so it looks and feels like a built-in Shopify feature.

Why React Router v7+ is ideal for beginners and pros alike:
- **One project, front + back:** Your React UI components and your server-side code (talking to Shopify GraphQL and PostgreSQL) live in the same route file, cleanly separated by `loader` / `action` (server) and `export default` (browser).
- **TypeScript built-in:** Catches typos, missing fields, and wrong types before you even open the browser.
- **Shopify CLI (`shopify app dev`):** Automatically spins up a temporary HTTPS tunnel to your laptop, registers your app in the Shopify Partners Dashboard, injects `SHOPIFY_API_KEY` / `SHOPIFY_API_SECRET`, and hot-reloads as you code.

**Key Terms Glossary:**
- **Embedded App:** A Shopify app that renders inside Shopify Admin's `<iframe>` using App Bridge rather than opening in a separate standalone website tab.
- **`@shopify/shopify-app-react-router`:** Shopify's official 2026 SDK for React Router v7+ that handles OAuth, session storage, webhook HMAC verification, and Admin GraphQL authentication.
- **`shopify app dev`:** The CLI command that starts your local app server, creates an HTTPS tunnel, syncs `shopify.app.toml` to your dev app, and watches for file changes.
- **HMR (Hot Module Replacement):** Instantly updating your React UI inside Shopify Admin when you save a `.tsx` file without losing page state.
- **Development Store (`velora-fashion-dev`):** A free sandbox Shopify store in your Partner account where you can install apps and place test orders safely.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[shopify app dev] --> [HTTPS Tunnel + Partners Sync] --> [Shopify Admin <iframe>] --> [React Router v7 App]
```
Think of Shopify Admin like a big shopping mall, and your embedded app is a pop-up kiosk inside it. Instead of sending merchants to a separate website across town, `shopify app dev` opens a secure tunnel from your laptop right into the mall's kiosk frame so your app looks and feels like a built-in Shopify screen.

#### 2. Real Example / Code / Exact Clicks
**Scaffold Command:**
```bash
npm init @shopify/app@latest
```
When prompted by the interactive wizard, choose:
1. **Project name:** `velora-smart-inventory`
2. **Template:** `Start with React Router (recommended)`
3. **Language:** `TypeScript`

**Start Local Development:**
```bash
cd velora-smart-inventory
shopify app dev
```
*(When prompted: choose your Shopify Partner organization → Create a new app named `VELORA Smart Inventory` → Select `velora-fashion-dev`.)*

**Key Files Created in `velora-smart-inventory/`:**
```text
velora-smart-inventory/
├── app/
│   ├── routes/
│   │   ├── app.tsx              # Layout shell + AppProvider + <s-app-nav> for all /app/* routes
│   │   ├── app._index.tsx       # Home page (/app)
│   │   └── auth.$.tsx           # Handles OAuth & token exchange automatically
│   ├── shopify.server.ts        # Shopify app config & authenticate helpers
│   └── db.server.ts             # Prisma database client
├── prisma/
│   └── schema.prisma            # Database tables (starts as SQLite; we upgrade to Postgres on Day 115)
├── shopify.app.toml             # App config, scopes, webhooks, URLs
└── package.json
```

**Line-by-Line Plain-English Walkthrough:**
- **`npm init @shopify/app@latest`:** Downloads Shopify's official 2026 app generator and creates a React Router v7 + TypeScript project pre-wired with Polaris Web Components and App Bridge.
- **`shopify app dev`:** Starts your local server, creates a temporary HTTPS tunnel so Shopify Admin can load your app inside an iframe, and watches for file changes.
- **`app/routes/app.tsx`:** The parent layout wrapper for every `/app/*` page—it renders `<AppProvider>` and `<s-app-nav>` so navigation links appear in Shopify Admin's left sidebar.
- **`app/shopify.server.ts`:** Configures your API key, secret, scopes, and Prisma session storage on the server only (`.server.ts` files are never sent to the browser).
- **`shopify.app.toml`:** The declarative manifest that tells Shopify your app's name, scopes, webhook API version, and redirect URLs.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your terminal in your projects folder (outside your theme folder) and verify Node.js is `20.10+` or `22+`:
   ```bash
   node -v
   ```
2. Run `npm init @shopify/app@latest`, choose **Start with React Router (recommended)** and **TypeScript**, and name the folder `velora-smart-inventory`.
3. Move into the new folder and start the dev server:
   ```bash
   cd velora-smart-inventory
   shopify app dev
   ```
4. Press `p` in the terminal (or click the preview URL printed by the CLI) to open the **Install App** screen in `velora-fashion-dev`.
5. Click **Install**.

**Expected Output / How to Verify It Worked:**
- Terminal shows `Ready` with a live tunnel URL and zero crash logs.
- Inside `velora-fashion-dev` Shopify Admin, **VELORA Smart Inventory** appears in the left sidebar under **Apps** and renders the starter home page inside the Admin frame.

#### 3b. Exact Expected Terminal / Browser Output
```text
╭─ info ───────────────────────────────────────────────────────────────────────╮
│  Preview URL: https://velora-fashion-dev.myshopify.com/admin/apps/velora...  │
╰──────────────────────────────────────────────────────────────────────────────╯
[shopify-app] Ready on http://localhost:5173 (tunnel: https://xxxx.trycloudflare.com)
```
In the browser inside Shopify Admin (`velora-fashion-dev`), you see the **VELORA Smart Inventory** sidebar entry and the starter app page rendered cleanly inside the Admin iframe with zero console errors.

#### 4. 40-Minute Solo Practice Challenge
Explore the starter project like a detective:
1. Open `package.json` and note the exact installed versions of `react-router`, `@shopify/shopify-app-react-router`, and `prisma`.
2. Open `app/routes/app._index.tsx` and change the main `<s-page heading="...">` to `"VELORA Smart Inventory Manager"`.
3. Save the file and watch it update inside Shopify Admin without manually refreshing the browser tab.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Inspect `package.json` Versions:**
   Run in your `velora-smart-inventory` terminal (or open `package.json` in your editor):
   ```powershell
   Select-String -Path .\package.json -Pattern '"react-router"|"@shopify/shopify-app-react-router"|"prisma"'
   ```
   You will see React Router `^7.x`, `@shopify/shopify-app-react-router`, and `prisma`.

2. **Update `app/routes/app._index.tsx`:**
   Replace the `<s-page>` heading inside `app/routes/app._index.tsx` with this complete route file:
   ```tsx
   import type { LoaderFunctionArgs } from "react-router";
   import { useLoaderData } from "react-router";
   import { authenticate } from "../shopify.server";

   export const loader = async ({ request }: LoaderFunctionArgs) => {
     const { session } = await authenticate.admin(request);
     return { shop: session.shop };
   };

   export default function Index() {
     const { shop } = useLoaderData<typeof loader>();

     return (
       <s-page heading="VELORA Smart Inventory Manager">
         <s-section heading="App Status">
           <s-stack direction="block" gap="base">
             <s-text>Connected to store: {shop}</s-text>
             <s-banner tone="info">
               React Router v7+ embedded app shell is running inside Shopify Admin.
             </s-banner>
           </s-stack>
         </s-section>
       </s-page>
     );
   }
   ```

3. **Save & Observe HMR:**
   Press `Ctrl+S` in your editor while `shopify app dev` is running. Within ~1 second, the top heading inside `velora-fashion-dev` Shopify Admin updates to **VELORA Smart Inventory Manager** without a full browser reload.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Running `npm run dev` instead of `shopify app dev`.  
  **Fix:** Always use `shopify app dev` for Shopify apps—it manages the HTTPS tunnel, `SHOPIFY_API_KEY` env vars, and app URL sync automatically.
- **Mistake 2:** Old Node.js version causing `npm init @shopify/app@latest` or Vite to fail.  
  **Fix:** Upgrade to Node.js `20.10+` or `22 LTS` (`node -v`).
- **Mistake 3:** Creating the app *inside* your Shopify theme repository folder.  
  **Fix:** Keep `velora-smart-inventory` in its own sibling folder so Git histories stay separate.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify CLI & Node Versions:** Run `node -v` (must be 20+) and `shopify version` in PowerShell before scaffolding.
2. **Confirm Embedded App Loads:** While `shopify app dev` is running, press `p` in the terminal to open the preview URL in `velora-fashion-dev.myshopify.com/admin`. Verify the home page renders inside the Shopify Admin iframe without a blank white screen.
3. **Check Browser Console:** Open Chrome DevTools (`F12` → **Console**) and confirm there are zero `Refused to display in a frame` or App Bridge initialization errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants strongly prefer custom tools that live natively inside Shopify Admin rather than forcing staff to log into a separate external dashboard. Knowing how to scaffold an embedded React Router v7+ app is the starting line for every $500–$3,000+ custom Shopify app engagement.
- **3-Question Quick Quiz:**
  1. Why should you run `shopify app dev` instead of `npm run dev` when developing a Shopify app locally?
  2. What is the role of `app/routes/app.tsx` in the generated project?
  3. Why should `velora-smart-inventory` live in its own sibling folder rather than inside your Shopify theme repository?

<details>
<summary>Check Quiz Answers</summary>

1. `shopify app dev` automatically starts an HTTPS tunnel, injects `SHOPIFY_API_KEY`/`SHOPIFY_API_SECRET`, and syncs `shopify.app.toml` URLs with your Shopify Partner app.
2. It is the parent layout shell for all `/app/*` routes, rendering `<AppProvider>` and `<s-app-nav>` so navigation links appear in Shopify Admin.
3. Mixing an app repo and a theme repo tangles Git histories and deployment pipelines; keeping them separate keeps builds and CI clean.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: `shopify app dev` launches embedded app | App loads inside `velora-fashion-dev` Shopify Admin iframe and HMR updates the heading on save. | Press `p` in `shopify app dev`, edit `app/routes/app._index.tsx`, save, and verify live update without full reload. |
| Auth / Validation: Missing or outdated Node.js / CLI session | `shopify app dev` or `npm init @shopify/app@latest` fails fast with a clear version or Partner auth prompt. | Run `node -v` (confirm `20.10+`) and `shopify version`, then test `shopify app dev` after `shopify auth logout` or checking Partner org. |
| Edge / Error: Running `npm run dev` instead of `shopify app dev` | App fails to resolve `SHOPIFY_API_KEY` or HTTPS tunnel and cannot embed in Shopify Admin. | Compare `npm run dev` vs `shopify app dev`; verify Chrome DevTools Console shows zero `Refused to display in a frame` errors. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 113: Scaffold React Router v7+ Shopify app"
```

#### 6. End-of-Day Checklist
- [ ] `velora-smart-inventory` scaffolded with React Router v7+ and TypeScript.
- [ ] `shopify app dev` runs cleanly and the app is installed on `velora-fashion-dev`.
- [ ] Starter heading customized and verified via live HMR inside Shopify Admin.

---

### Day 114 — Loaders, Actions & `authenticate.admin`

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `velora-smart-inventory/app/routes/app.inventory.tsx`, `app/routes/app.tsx`, `app/shopify.server.ts`, and `shopify app dev` running in your terminal.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand the React Router `loader` → `Component` → `action` lifecycle and why `authenticate.admin(request)` must be the first line of every `/app/*` server handler.
- **0:40–1:00 (20m) — Official Docs:** Skim [React Router Data Loading & Actions](https://reactrouter.com/start/framework/data-loading) and [`authenticate.admin` Docs](https://shopify.dev/docs/api/shopify-app-react-router/v1/authenticate/admin).
- **1:00–2:40 (100m) — Build:** Inspect `app/shopify.server.ts`, create `app/routes/app.inventory.tsx` with `loader` + `action`, and add `<s-link href="/app/inventory">` to `app/routes/app.tsx`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (create `app/routes/app.settings.tsx`, link it in `app.tsx`, and display `useActionData()` feedback on `/app/inventory`).
- **3:20–3:45 (25m) — Debug & Test:** Click between Home, Inventory, and Settings in Shopify Admin and submit the Test Action form; verify server logs and UI state.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 114 routes locally (`git commit -m "feat(day-114): add inventory and settings routes with authenticate.admin"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Every page in React Router has three parts inside one `.tsx` file:
1. **`loader` (The Waiter):** Runs **only on the server** before the page renders (`GET` requests). It authenticates the merchant, fetches data from Shopify or PostgreSQL, and hands it to the component.
2. **`action` (The Form Handler):** Runs **only on the server** when a user submits a `<Form method="post">` or fetcher (`POST`/`PUT`/`DELETE`). It validates input, saves changes, and returns a result.
3. **`export default function ...` (The Dining Table):** Runs in the browser (and SSR) and renders the UI using `useLoaderData<typeof loader>()` and `useActionData<typeof action>()`.

Inside **both** `loader` and `action`, your very first line is:
```ts
const { admin, session } = await authenticate.admin(request);
```
Think of `authenticate.admin(request)` as a **bouncer at the door**: it verifies the Session Token (JWT) from Shopify Admin, identifies *which store* is calling (`session.shop`), and hands you `admin.graphql`—a pre-authenticated client for that exact store.

**Key Terms Glossary:**
- **`loader`:** Server-side function executed on `GET` navigation to supply data to a route.
- **`action`:** Server-side function executed on form submission (`POST`) to mutate data.
- **`authenticate.admin(request)`:** Shopify helper that validates the embedded session token and returns `{ admin, session, billing, redirect }`.
- **`session.shop`:** The merchant's store domain (e.g., `velora-fashion-dev.myshopify.com`), used to scope every database query to that specific store.
- **`<s-app-nav>` / `<s-link>`:** Polaris Web Components that render native left-hand navigation items inside Shopify Admin's app menu.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[GET /app/inventory] --> [authenticate.admin()] --> [loader() data] --> [React UI]
[POST <Form>]       --> [authenticate.admin()] --> [action() save]  --> [Re-run loader()]
```
Imagine a restaurant: `authenticate.admin(request)` is the host checking your reservation at the door, `loader` is the waiter bringing the menu (`GET` data) to your table, and `action` is the waiter taking your written order slip (`POST` form) back to the kitchen.

#### 2. Real Example / Code / Exact Clicks
**`app/routes/app.inventory.tsx`:**
```tsx
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { useLoaderData, useActionData, Form } from "react-router";
import { authenticate } from "../shopify.server";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);

  return {
    shop: session.shop,
    loadedAt: new Date().toISOString(),
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const note = String(formData.get("note") ?? "").trim();

  return {
    ok: true,
    savedNote: note || `Action verified for ${session.shop}`,
  };
};

export default function InventoryPage() {
  const { shop, loadedAt } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <s-page heading="VELORA Inventory">
      <s-section heading={`Store: ${shop}`}>
        <s-stack direction="block" gap="base">
          <s-text>Page loaded at: {loadedAt}</s-text>
          {actionData?.ok && (
            <s-banner tone="success">{actionData.savedNote}</s-banner>
          )}
          <Form method="post">
            <s-stack direction="inline" gap="small">
              <input
                type="text"
                name="note"
                placeholder="Optional test note..."
                style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc" }}
              />
              <s-button type="submit" variant="primary">
                Test Action
              </s-button>
            </s-stack>
          </Form>
        </s-stack>
      </s-section>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`export const loader = async ({ request }: LoaderFunctionArgs)`:** Runs on the server *before* the page renders (every `GET` request), fetching data for the component.
- **`const { session } = await authenticate.admin(request);`:** Verifies the Shopify App Bridge JWT token on the incoming request and gives you `session.shop` (e.g., `velora-fashion-dev.myshopify.com`).
- **`export const action = async ({ request }: ActionFunctionArgs)`:** Runs on the server when a `<Form method="post">` submits, reading `await request.formData()`, trimming the `"note"` field, and returning `{ ok: true, savedNote }` back to the page.
- **`useLoaderData<typeof loader>()` & `useActionData<typeof action>()`:** Type-safe React Router hooks that pass the server's returned JSON (`shop`, `loadedAt`, and `actionData`) directly into your JSX component.
- **`{actionData?.ok && (<s-banner tone="success">...</s-banner>)}`:** Conditionally renders a green success banner only after the form action succeeds.
- **`<Form method="post">`:** React Router's progressive form component—submits to this route's `action` via `fetch` without reloading the Shopify Admin iframe.
- **`<s-page>`, `<s-section>`, `<s-stack>`, `<s-banner>`, `<s-button>`:** Polaris Web Components (`<s-*>`) that automatically style your UI to match Shopify Admin.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `app/shopify.server.ts` and read it top-to-bottom—note `apiVersion: ApiVersion.October26` (or `2026-10`) and how `authenticate` is exported.
2. Create `app/routes/app.inventory.tsx` using the exact code from Section 2.
3. Update `app/routes/app.tsx` so `<s-app-nav>` includes the link to `/app/inventory`:
   ```tsx
   import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
   import { Outlet, useLoaderData, useRouteError } from "react-router";
   import { boundary } from "@shopify/shopify-app-react-router/server";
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
         </s-app-nav>
         <Outlet />
       </AppProvider>
     );
   }

   export function ErrorBoundary() {
     return boundary.error(useRouteError());
   }

   export const headers: HeadersFunction = (headersArgs) => {
     return boundary.headers(headersArgs);
   };
   ```
4. In Shopify Admin (`velora-fashion-dev`), click **Inventory** in the app's left navigation.

**Expected Output / How to Verify It Worked:**
- `/app/inventory` renders `Store: velora-fashion-dev.myshopify.com` and an ISO timestamp.
- Typing `"Hello VELORA"` and clicking **Test Action** shows a green `<s-banner tone="success">` displaying `Hello VELORA` without leaving Shopify Admin.

#### 3b. Exact Expected Terminal / Browser Output
```text
[react-router] GET /app/inventory 200 (18ms)
[react-router] POST /app/inventory 200 (24ms)
```
In the browser inside Shopify Admin, the page displays:
- `Store: velora-fashion-dev.myshopify.com`
- `Page loaded at: 2026-10-15T14:22:09.412Z`
- After submitting `"Hello VELORA"`, a green `<s-banner tone="success">` appears reading `Hello VELORA`.

#### 4. 40-Minute Solo Practice Challenge
1. Create `app/routes/app.settings.tsx` with a `loader` calling `authenticate.admin(request)` and returning `{ shop: session.shop }`, rendered inside `<s-page heading="VELORA Settings">`.
2. Add `<s-link href="/app/settings">Settings</s-link>` to `app/routes/app.tsx`.
3. Verify clicking **Home**, **Inventory**, and **Settings** switches routes smoothly inside Shopify Admin.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Create `app/routes/app.settings.tsx`:**
   ```tsx
   import type { LoaderFunctionArgs } from "react-router";
   import { useLoaderData } from "react-router";
   import { authenticate } from "../shopify.server";

   export const loader = async ({ request }: LoaderFunctionArgs) => {
     const { session } = await authenticate.admin(request);
     return { shop: session.shop };
   };

   export default function SettingsPage() {
     const { shop } = useLoaderData<typeof loader>();

     return (
       <s-page heading="VELORA Settings">
         <s-section heading="Store Configuration">
           <s-text>Connected store: {shop}</s-text>
         </s-section>
       </s-page>
     );
   }
   ```

2. **Add Navigation Link in `app/routes/app.tsx`:**
   Inside `<s-app-nav>`:
   ```tsx
   <s-app-nav>
     <s-link href="/app" rel="home">Home</s-link>
     <s-link href="/app/inventory">Inventory</s-link>
     <s-link href="/app/settings">Settings</s-link>
   </s-app-nav>
   ```

3. **Verify:**
   In `velora-fashion-dev` Shopify Admin, click **Home**, **Inventory**, and **Settings** in the app navigation. Each route loads instantaneously inside the iframe with zero console errors.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Importing `prisma` or `process.env.SHOPIFY_API_SECRET` inside the React component body instead of `loader`/`action`.  
  **Fix:** Server-only code must stay inside `loader`, `action`, or `*.server.ts` files—otherwise Vite throws a client-bundle error.
- **Mistake 2:** Forgetting `await authenticate.admin(request)` inside `action`.  
  **Fix:** Every `loader` AND every `action` in `/app/*` must call `authenticate.admin(request)` so unauthenticated `POST` requests are rejected.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test Direct Unauthenticated Access:** Open `http://localhost:<PORT>/app/inventory` directly in a new incognito tab (outside Shopify Admin). Confirm `authenticate.admin(request)` redirects to `/auth/login` instead of leaking store data.
2. **Test the Form Action & Network Tab:** Inside Shopify Admin, open DevTools → **Network**, type a note in `/app/inventory`, and click **Test Action**. Confirm a `POST` request returns HTTP `200` and the green `<s-banner>` renders `savedNote`.
3. **Run Type Check:** Run `npx tsc --noEmit` in `velora-smart-inventory/` to verify `typeof loader` and `typeof action` types compile cleanly.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Keeping data fetching (`loader`) and mutations (`action`) behind `authenticate.admin(request)` guarantees that only verified merchants in Shopify Admin can read or modify store inventory—preventing security vulnerabilities that fail Shopify App Review or expose client data.
- **3-Question Quick Quiz:**
  1. What is the difference between a `loader` and an `action` in a React Router v7+ route file?
  2. Why must `await authenticate.admin(request)` be called inside *both* `loader` and `action`?
  3. What happens if you import `prisma` or `process.env.SHOPIFY_API_SECRET` directly inside the React component body instead of inside `loader`/`action`?

<details>
<summary>Check Quiz Answers</summary>

1. `loader` runs on the server for `GET` requests to fetch data before rendering; `action` runs on the server for `POST`/mutation requests (like `<Form method="post">`).
2. So that both page loads and form submissions verify the Shopify App Bridge JWT and reject unauthenticated requests.
3. Vite attempts to bundle it for the browser and throws a client-bundle error (or risks leaking server secrets).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Navigate `/app/inventory` and `/app/settings` | Loaders run `authenticate.admin(request)` first and render routes inside `<s-app-nav>` without leaving Admin. | Click both nav links in `app/routes/app.tsx` inside Shopify Admin and confirm server loader logs fire. |
| Auth / Validation: Unauthenticated direct request to `/app/inventory` | `authenticate.admin(request)` intercepts and redirects to Shopify OAuth/login rather than leaking data. | Open `/app/inventory` in a non-embedded tab without an Admin session and verify redirect to auth. |
| Edge / Error: Form `action` submitted with missing/invalid field | Action returns structured validation data without crashing the route component. | Submit an empty or malformed form payload to `/app/inventory` or `/app/settings` and verify error feedback renders. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 114: Implement loaders, actions, and authenticate.admin"
```

#### 6. End-of-Day Checklist
- [ ] Inspected `app/shopify.server.ts` and understand `authenticate.admin`.
- [ ] Created `app/routes/app.inventory.tsx` and `app/routes/app.settings.tsx`.
- [ ] Navigation links in `app/routes/app.tsx` switch pages cleanly inside Shopify Admin.

---

### Day 115 — PostgreSQL & Prisma Database Setup

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `prisma/schema.prisma`, `.env` (`DATABASE_URL`), Docker or Railway/Neon PostgreSQL, and Prisma CLI (`npx prisma migrate dev`, `npx prisma studio`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand why Shopify doesn't store app-specific rules/audit logs, why SQLite fails in production cloud containers, and how multi-tenant `shop` isolation works.
- **0:40–1:00 (20m) — Official Docs:** Skim [Prisma Schema Reference](https://www.prisma.io/docs/orm/prisma-schema/overview) and `prisma migrate dev` workflow.
- **1:00–2:40 (100m) — Build:** Spin up PostgreSQL (local Docker `postgres:16` or Neon free tier), set `DATABASE_URL` in `.env`, update `prisma/schema.prisma` (`Session`, `LowStockRule`, `InventoryLog`, `AppSettings`), delete old SQLite migrations, and run `npx prisma migrate dev --name init`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (wire `prisma.appSettings.findUnique` + `upsert` into `app/routes/app.settings.tsx`).
- **3:20–3:45 (25m) — Debug & Test:** Open `npx prisma studio`, verify `AppSettings` row exists for `velora-fashion-dev.myshopify.com`, and refresh `/app/settings` to prove persistence.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `prisma/schema.prisma` and `prisma/migrations/` (`git commit -m "feat(day-115): migrate prisma schema to postgresql"`).

#### 1. Plain-English Explanation & Key Terms Glossary
Shopify stores your products, orders, and customers—**but Shopify has no place for your app's custom rules**, like *"Alert me when SKU `VLR-TRN-M` drops below 5 units"* or *"Show me who changed stock yesterday at 3 PM."*

For that, your app needs its own database: **PostgreSQL**. Instead of writing raw SQL strings by hand, we use **Prisma**—an ORM (Object-Relational Mapper) that lets you define tables in `prisma/schema.prisma` and query them with full TypeScript autocomplete:
```ts
const rules = await prisma.lowStockRule.findMany({ where: { shop: session.shop } });
```
Why PostgreSQL instead of the starter template's SQLite file? SQLite is a local file on disk—**it wipes or locks in production** on cloud hosts (Railway/Render) whenever your container restarts or scales. Switching to PostgreSQL on Day 115 prevents painful rewrites later!

**Key Terms Glossary:**
- **PostgreSQL:** An industry-standard, production-ready relational database.
- **Prisma ORM:** A TypeScript database toolkit that generates type-safe queries (`prisma.lowStockRule.upsert(...)`) and manages schema migrations.
- **Migration (`prisma migrate dev`):** A versioned SQL script generated from `schema.prisma` that safely creates or alters database tables.
- **Multi-Tenant Isolation (`@@index([shop])`):** Ensuring every table stores `shop` and every query filters by `where: { shop: session.shop }` so Store A can *never* see Store B's data.
- **Compound Unique Key (`@@unique([shop, variantId])`):** Prevents duplicate rules for the same variant in the same store and enables clean `upsert` calls.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[prisma/schema.prisma] --> [npx prisma migrate dev] --> [PostgreSQL Tables] --> [prisma.lowStockRule.*]
```
Shopify is like a cash register—it tracks products and orders, but it doesn't have a sticky-note drawer for your custom rules. PostgreSQL is your app's own locked filing cabinet, and Prisma is the assistant who labels every folder with `shop` so Store A's sticky notes never mix with Store B's.

#### 2. Real Example / Code / Exact Clicks
**`prisma/schema.prisma` (2026 PostgreSQL Setup):**
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// Keep Shopify's existing Session model!
model Session {
  id            String    @id
  shop          String
  state         String
  isOnline      Boolean   @default(false)
  scope         String?
  expires       DateTime?
  accessToken   String
  userId        BigInt?
  firstName     String?
  lastName      String?
  email         String?
  accountOwner  Boolean   @default(false)
  locale        String?
  collaborator  Boolean?  @default(false)
  emailVerified Boolean?  @default(false)
}

model LowStockRule {
  id          String   @id @default(cuid())
  shop        String
  variantId   String
  sku         String?
  threshold   Int      @default(5)
  enabled     Boolean  @default(true)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  @@unique([shop, variantId])
  @@index([shop])
}

model InventoryLog {
  id            String   @id @default(cuid())
  shop          String
  variantId     String
  sku           String?
  productTitle  String
  previousQty   Int
  newQty        Int
  reason        String   @default("manual_update")
  actor         String   @default("merchant")
  createdAt     DateTime @default(now())

  @@index([shop, createdAt])
}

model AppSettings {
  id               String   @id @default(cuid())
  shop             String   @unique
  defaultThreshold Int      @default(5)
  alertEmail       String?
  alertsEnabled    Boolean  @default(true)
  updatedAt        DateTime @updatedAt
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`datasource db { provider = "postgresql"; url = env("DATABASE_URL") }`:** Switches Prisma from local SQLite to production-ready PostgreSQL using the connection string in `.env`.
- **`model Session`:** Required by `@shopify/shopify-app-session-storage-prisma` to store each merchant's OAuth `accessToken` and store domain (`shop`).
- **`model LowStockRule` with `@@unique([shop, variantId])`:** Stores custom per-variant alert thresholds and guarantees one store can never create two conflicting rules for the same variant.
- **`model InventoryLog` with `@@index([shop, createdAt])`:** An audit trail of every stock change (`previousQty` → `newQty`), indexed by `shop` and `createdAt` so the Activity page loads fast.
- **`model AppSettings` with `shop String @unique`:** Stores exactly one settings row per Shopify store (`defaultThreshold`, `alertEmail`, `alertsEnabled`).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Provision a PostgreSQL Database:**
   - **Local Docker:**
     ```bash
     docker run --name velora-pg -e POSTGRES_PASSWORD=velora -e POSTGRES_DB=velora_app -p 5432:5432 -d postgres:16
     ```
     Connection string: `DATABASE_URL="postgresql://postgres:velora@localhost:5432/velora_app"`
   - **Or Cloud Free Tier:** Create a free database on **Neon** (`neon.tech`) or **Railway** and copy the `postgresql://...` URI.
2. **Add `DATABASE_URL` to `.env`** in the root of `velora-smart-inventory` (verify `.env` is listed in `.gitignore`).
3. **Update `prisma/schema.prisma`:**
   - Change `provider = "sqlite"` to `provider = "postgresql"`.
   - Add `LowStockRule`, `InventoryLog`, and `AppSettings` below `Session`.
4. **Reset old SQLite migrations (if any exist) and run:**
   ```bash
   Remove-Item -Recurse -Force .\prisma\migrations -ErrorAction SilentlyContinue
   npx prisma migrate dev --name init
   ```
5. **Inspect your database visually:**
   ```bash
   npx prisma studio
   ```

**Expected Output / How to Verify It Worked:**
- `npx prisma migrate dev --name init` prints `Your database is now in sync with your schema` and generates `Prisma Client`.
- `npx prisma studio` opens `http://localhost:5555` showing all 4 tables (`Session`, `LowStockRule`, `InventoryLog`, `AppSettings`).

#### 3b. Exact Expected Terminal / Browser Output
```text
Applying migration `20261015143000_init`

The following migration(s) have been created and applied from new schema changes:

prisma\migrations/
  └─ 20261015143000_init/
    └─ migration.sql

Your database is now in sync with your schema.
✔ Generated Prisma Client (v6.x) to ./node_modules/@prisma/client
```

#### 4. 40-Minute Solo Practice Challenge
Connect Prisma to `app/routes/app.settings.tsx`:
1. In `loader`, query `prisma.appSettings.findUnique({ where: { shop: session.shop } })`.
2. In `action`, call `prisma.appSettings.upsert({ where: { shop: session.shop }, update: { ... }, create: { shop: session.shop, ... } })` to save `defaultThreshold` and `alertEmail`.
3. Submit the form in Shopify Admin, refresh the page, and verify the saved values load back from PostgreSQL.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `app/routes/app.settings.tsx` with:
```tsx
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { Form, useActionData, useLoaderData } from "react-router";
import { authenticate } from "../shopify.server";
import prisma from "../db.server";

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
  const alertEmail = String(formData.get("alertEmail") ?? "").trim() || null;

  await prisma.appSettings.upsert({
    where: { shop: session.shop },
    update: { defaultThreshold, alertEmail },
    create: { shop: session.shop, defaultThreshold, alertEmail },
  });

  return { ok: true, message: "Settings saved to PostgreSQL!" };
};

export default function SettingsPage() {
  const { defaultThreshold, alertEmail } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <s-page heading="VELORA Settings">
      <s-section heading="Alert Defaults">
        <s-stack direction="block" gap="base">
          {actionData?.ok && (
            <s-banner tone="success">{actionData.message}</s-banner>
          )}
          <Form method="post">
            <s-stack direction="block" gap="small">
              <label>
                Default Low-Stock Threshold:{" "}
                <input
                  type="number"
                  name="defaultThreshold"
                  min={0}
                  defaultValue={defaultThreshold}
                />
              </label>
              <label>
                Alert Email:{" "}
                <input
                  type="email"
                  name="alertEmail"
                  defaultValue={alertEmail}
                  placeholder="ops@velora.com"
                />
              </label>
              <s-button type="submit" variant="primary">
                Save Settings
              </s-button>
            </s-stack>
          </Form>
        </s-stack>
      </s-section>
    </s-page>
  );
}
```
Submit the form with `defaultThreshold = 8` and `alertEmail = ops@velora.com`, refresh the page, and confirm `8` and `ops@velora.com` reload directly from PostgreSQL.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Switching from SQLite to PostgreSQL without deleting the old `prisma/migrations` folder (which contains SQLite-only SQL).  
  **Fix:** Delete the old `prisma/migrations` folder before running `npx prisma migrate dev --name init` on Postgres.
- **Mistake 2:** Forgetting `where: { shop: session.shop }` in a Prisma query.  
  **Fix:** Every query in a multi-tenant Shopify app must filter by `shop: session.shop`.
- **Mistake 3:** Restarting `shopify app dev` and seeing `Session` table empty.  
  **Fix:** Reinstall/reopen the app once after switching databases so Shopify writes the `Session` row into your new Postgres DB.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Validate Schema & Apply Migration:** Run `npx prisma validate` followed by `npx prisma migrate dev --name init_postgres`. Confirm zero schema errors and a new folder in `prisma/migrations/`.
2. **Inspect Tables in Prisma Studio:** Run `npx prisma studio` (`http://localhost:5555`). Verify `Session`, `LowStockRule`, `InventoryLog`, and `AppSettings` all appear in the left sidebar.
3. **Test Live Session Persistence:** Re-open your app in `velora-fashion-dev` Admin, refresh Prisma Studio's `Session` table, and confirm a row for `velora-fashion-dev.myshopify.com` exists.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Real-world Shopify apps almost always need custom data that Shopify itself doesn't store—such as alert thresholds, audit logs, and merchant preferences. Migrating from SQLite to PostgreSQL early ensures the app survives cloud deployments on Railway or Render without wiping merchant data.
- **3-Question Quick Quiz:**
  1. Why does the template's default SQLite database fail in production cloud deployments?
  2. What does `@@unique([shop, variantId])` on `LowStockRule` prevent?
  3. Why must every Prisma query in your loaders and actions filter by `shop: session.shop`?

<details>
<summary>Check Quiz Answers</summary>

1. SQLite stores data in a local file on disk, which gets wiped or locked whenever a cloud container restarts or scales.
2. It prevents a single store from creating duplicate rules for the same variant and allows clean `upsert` operations.
3. To enforce multi-tenant isolation so Store A can never read or overwrite Store B's rules or logs.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Save and reload `AppSettings` on `/app/settings` | Prisma upserts `AppSettings` in PostgreSQL and persists values across full page reloads. | Update settings in `/app/settings`, reload the browser, and verify the row in `npx prisma studio`. |
| Auth / Validation: Invalid `DATABASE_URL` or unmigrated schema | Prisma client throws a clear connection/table error instead of silently dropping writes. | Run `npx prisma migrate dev --name init` and verify `Session`, `LowStockRule`, `InventoryLog`, and `AppSettings` tables exist. |
| Edge / Error: Missing `AppSettings` row on first shop visit | Loader returns safe default settings when no row exists yet for `session.shop`. | Truncate `AppSettings` in Prisma Studio, reload `/app/settings`, and confirm defaults render without `null` errors. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 115: Configure PostgreSQL and Prisma schema"
```

#### 6. End-of-Day Checklist
- [ ] PostgreSQL database running and `DATABASE_URL` configured in `.env`.
- [ ] `prisma/schema.prisma` updated with `Session`, `LowStockRule`, `InventoryLog`, and `AppSettings`.
- [ ] `npx prisma migrate dev --name init` succeeded with zero errors.
- [ ] `/app/settings` reads and persists `AppSettings` in PostgreSQL.

---

### Day 116 — Access Scopes, `shopify.app.toml` & Environment Variables

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `shopify.app.toml`, `.env`, `.gitignore`, and Shopify Partners Dashboard (`https://partners.shopify.com`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand least-privilege Access Scopes, why over-scoped apps fail Shopify App Review, and how `shopify.app.toml` acts as the single source of truth.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify App Configuration (`shopify.app.toml`) Docs](https://shopify.dev/docs/apps/build/cli-for-apps/app-configuration) and [Access Scopes Reference](https://shopify.dev/docs/api/usage/access-scopes).
- **1:00–2:40 (100m) — Build:** Update `shopify.app.toml` with VELORA's 4 least-privilege scopes and `api_version = "2026-10"`, create `.env.example`, and accept updated permissions on `velora-fashion-dev`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (log `session.scope` in `app._index.tsx` loader and verify all 4 scopes are active).
- **3:20–3:45 (25m) — Debug & Test:** Verify `.gitignore` excludes `.env`, run `git status`, and confirm `shopify app dev` syncs scopes without errors.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `shopify.app.toml` and `.env.example` (`git commit -m "chore(day-116): configure least-privilege scopes and env example"`).

#### 1. Plain-English Explanation & Key Terms Glossary
When you install an app on your phone, it asks: *"Allow access to Camera? Contacts?"* Shopify apps work the exact same way using **Access Scopes**.

If your app only needs to read products and update inventory, **never** ask for `write_orders` or `read_customers`—merchants distrust apps that ask for unnecessary permissions, and Shopify App Review rejects over-scoped apps.

All of your app's official configuration lives in **`shopify.app.toml`**:
- `scopes`: Which permissions your app requests.
- `application_url`: Where your app is hosted.
- `webhooks`: Which store events Shopify should send you and which API version (`2026-10`) to use.

**Key Terms Glossary:**
- **Access Scopes:** Granular permissions (e.g., `read_products`, `write_inventory`) granted by the merchant during OAuth installation.
- **Least Privilege:** Asking *only* for the minimum scopes your app actually uses.
- **`shopify.app.toml`:** The declarative TOML configuration file synced by Shopify CLI to your Partners Dashboard.
- **`.env` vs. `.env.example`:** `.env` holds your real local secrets (never committed to Git); `.env.example` is a safe template showing required variable names with blank values.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[shopify.app.toml scopes] --> [shopify app dev sync] --> [Merchant "Update Permissions" Screen] --> [Session.scope in DB]
```
Think of `shopify.app.toml` like a visitor badge request at an office building: if you only need to visit the stockroom (`read_products`, `read_inventory`, `write_inventory`, `read_orders`), you don't ask for the vault key (`write_orders` or `read_customers`).

#### 2. Real Example / Code / Exact Clicks
**`shopify.app.toml` (Core Sections):**
```toml
client_id = "your_client_id_here"
name = "VELORA Smart Inventory"
application_url = "https://example.com"
embedded = true

[build]
automatically_update_urls_on_dev = true

[webhooks]
api_version = "2026-10"

[access_scopes]
scopes = "read_products,read_inventory,write_inventory,read_orders"

[auth]
redirect_urls = [
  "https://example.com/auth/callback",
  "https://example.com/auth/shopify/callback",
  "https://example.com/api/auth/callback"
]
```

**Minimum Scopes Needed for VELORA Smart Inventory Manager:**
| Scope | Why VELORA Needs It |
| :--- | :--- |
| `read_products` | Fetch product titles, SKUs, and variant IDs |
| `read_inventory` | Read current stock quantities and locations |
| `write_inventory` | Update stock quantities via `inventorySetQuantities` |
| `read_orders` | Power the Sales Reports page (`/app/reports`) |

**Line-by-Line Plain-English Walkthrough:**
- **`client_id = "..."`:** Your app's public identifier from the Shopify Partners Dashboard (safe to commit, unlike `SHOPIFY_API_SECRET`).
- **`embedded = true`:** Tells Shopify to render your app inside the Shopify Admin iframe using App Bridge.
- **`[build] automatically_update_urls_on_dev = true`:** Lets `shopify app dev` temporarily update your app's tunnel URLs during local development.
- **`[webhooks] api_version = "2026-10"`:** Pins all declarative webhooks to the `2026-10` Shopify API release.
- **`[access_scopes] scopes = "read_products,read_inventory,write_inventory,read_orders"`:** Requests only the 4 permissions VELORA actually uses (principle of least privilege).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `shopify.app.toml` and set `scopes = "read_products,read_inventory,write_inventory,read_orders"`.
2. Verify `[webhooks]` has `api_version = "2026-10"`.
3. Create `.env.example` in the project root:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/velora_app"
   SHOPIFY_API_KEY=""
   SHOPIFY_API_SECRET=""
   SCOPES="read_products,read_inventory,write_inventory,read_orders"
   ```
4. Restart `shopify app dev` and open the app in `velora-fashion-dev`.

**Expected Output / How to Verify It Worked:**
- Shopify Admin prompts you with an **Update app permissions** screen listing Products, Inventory, and Orders.
- Clicking **Update** refreshes the app and stores the updated `scope` string in your PostgreSQL `Session` table.

#### 3b. Exact Expected Terminal / Browser Output
```text
[shopify-cli] Updated app configuration in Partners Dashboard (api_version: 2026-10)
Active scopes: read_products,read_inventory,write_inventory,read_orders
```
In `velora-fashion-dev` Shopify Admin, an **Update app permissions** banner prompts you to approve the 4 requested permissions; after clicking **Update**, the app reloads with the new scopes active.

#### 4. 40-Minute Solo Practice Challenge
Verify your app's active scopes programmatically:
1. In `app/routes/app._index.tsx` `loader`, log `console.log("Active scopes:", session.scope)` on the server.
2. Reload `/app` inside Shopify Admin and confirm all 4 scopes (`read_products`, `read_inventory`, `write_inventory`, `read_orders`) appear in your terminal output.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Edit `app/routes/app._index.tsx`:**
   Update `app/routes/app._index.tsx` so the `loader` logs `session.scope` and passes it to the component:
   ```tsx
   import type { LoaderFunctionArgs } from "react-router";
   import { useLoaderData } from "react-router";
   import { authenticate } from "../shopify.server";

   export const loader = async ({ request }: LoaderFunctionArgs) => {
     const { session } = await authenticate.admin(request);
     console.log("Active scopes:", session.scope);
     return { shop: session.shop, scope: session.scope ?? "" };
   };

   export default function Index() {
     const { shop, scope } = useLoaderData<typeof loader>();

     return (
       <s-page heading="VELORA Smart Inventory Manager">
         <s-section heading="Store & Permissions">
           <s-stack direction="block" gap="small">
             <s-text>Store: {shop}</s-text>
             <s-text>Granted scopes: {scope}</s-text>
           </s-stack>
         </s-section>
       </s-page>
     );
   }
   ```

2. **Verify in Terminal:**
   Open **VELORA Smart Inventory** in `velora-fashion-dev` (or refresh the page). In your `shopify app dev` terminal, you will see:
   ```text
   Active scopes: read_products,read_inventory,write_inventory,read_orders
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Editing `SCOPES` in `.env` while leaving old scopes in `shopify.app.toml`.  
  **Fix:** With `shopify app dev`, `shopify.app.toml` is the source of truth and overrides `.env` when syncing to Partners Dashboard.
- **Mistake 2:** Committing `.env` to Git.  
  **Fix:** Check `.gitignore` includes `.env` and `.env.*` (with `!.env.example` if desired).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `.gitignore` Protects Secrets:** Run `git status` and `git check-ignore -v .env` in PowerShell. Confirm `.env` is ignored so `SHOPIFY_API_SECRET` and `DATABASE_URL` are never committed.
2. **Test Scope Approval Flow:** After editing `scopes` in `shopify.app.toml`, restart `shopify app dev`, open the app in `velora-fashion-dev`, and confirm Shopify prompts you to approve the updated permissions.
3. **Verify Granted Scopes in Prisma Studio:** Run `npx prisma studio`, open the `Session` row for `velora-fashion-dev.myshopify.com`, and check that the `scope` column lists all 4 scopes.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants audit app permissions before clicking Install, and Shopify App Review rejects apps that request unnecessary scopes like `write_orders` or `read_customers`. Configuring least-privilege scopes in `shopify.app.toml` builds merchant trust and speeds up app approval.
- **3-Question Quick Quiz:**
  1. What does the principle of **least privilege** mean when choosing Access Scopes?
  2. During `shopify app dev`, which file is the source of truth for scopes—`.env` or `shopify.app.toml`?
  3. Why is `.env.example` committed to Git while `.env` is ignored?

<details>
<summary>Check Quiz Answers</summary>

1. Requesting only the minimum permissions your app actually uses (`read_products`, `read_inventory`, `write_inventory`, `read_orders`).
2. `shopify.app.toml` is the source of truth and overrides `.env` when syncing with the Shopify Partners Dashboard.
3. `.env.example` documents required variable names with blank values for teammates/clients, while `.env` holds real secrets that must never be committed.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Least-privilege scopes & `2026-10` API version | `shopify.app.toml` declares required scopes and `api_version = "2026-10"`; `session.scope` matches. | Accept updated permissions on `velora-fashion-dev` and log `session.scope` in a loader. |
| Auth / Validation: `.env` secret hygiene | `.env` is gitignored and `.env.example` documents required keys without real credentials. | Run `git status` and `git check-ignore .env` to confirm `.env` is never staged. |
| Edge / Error: Scope mismatch between `shopify.app.toml` and stored `Session` | Shopify prompts re-authorization when scopes expand; GraphQL calls fail cleanly if a scope is missing. | Temporarily request an ungranted field or inspect `session.scope` after editing `shopify.app.toml`. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 116: Configure access scopes, shopify.app.toml, and env vars"
```

#### 6. End-of-Day Checklist
- [ ] `shopify.app.toml` has exact least-privilege scopes for VELORA and `api_version = "2026-10"`.
- [ ] `.env.example` created; `.env` is ignored by Git.
- [ ] Updated permissions accepted on `velora-fashion-dev` and verified in `session.scope`.

---

### Day 117 — Production Build & Deployment Architecture

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `package.json`, `tsconfig.json`, `build/` output folder, and PowerShell terminal (`npx tsc --noEmit`, `npm run build`).
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand the difference between `shopify app dev` (dev tunnel + Vite HMR) and production (`npm run build` → `npm run start` inside a Docker container).
- **0:40–1:00 (20m) — Official Docs:** Inspect your project's `Dockerfile` and `package.json` scripts.
- **1:00–2:40 (100m) — Build:** Run `npx tsc --noEmit` and `npm run build`, fix any type or import errors, and inspect the generated `build/client` and `build/server` output.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (add `"check": "tsc --noEmit && npm run build"` and `"postinstall": "prisma generate"` to `package.json`, then test `npm run check`).
- **3:20–3:45 (25m) — Debug & Test:** Verify `build/` is in `.gitignore` so compiled artifacts aren't committed to Git.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `package.json` script updates (`git commit -m "chore(day-117): add check script and verify production build"`).

#### 1. Plain-English Explanation & Key Terms Glossary
During development, `shopify app dev` runs a local dev server on your laptop and uses a temporary tunnel. In production, your app runs on a cloud server (like **Railway** or **Render**) using two steps:
1. **Build (`npm run build`):** Compiles TypeScript and React into optimized, minified JavaScript bundles (`build/server` for Node.js and `build/client` for the browser).
2. **Start (`npm run start`):** Launches the compiled production server listening on `PORT`.

Running `npx tsc --noEmit` and `npm run build` locally *every week* prevents nasty surprises on deployment day—you catch broken imports and TypeScript errors right now instead of at 11 PM before launch.

**Key Terms Glossary:**
- **`tsc --noEmit`:** Runs the TypeScript compiler in type-checking mode only (doesn't output JS files) to verify zero type errors across the entire project.
- **`npm run build`:** Bundles both server and client code into `build/` for production.
- **`Dockerfile`:** A recipe that tells cloud hosts (Railway/Render) how to install Node dependencies, generate Prisma Client, build the app, and start it cleanly.
- **`prisma generate`:** Generates the TypeScript `PrismaClient` code tailored to your `prisma/schema.prisma` tables.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[TypeScript .tsx] --> [npx tsc --noEmit (Type Check)] --> [npm run build (Bundle)] --> [build/server + build/client]
```
Running `tsc --noEmit` and `npm run build` is like doing a dress rehearsal before opening night: you check that every prop, costume, and light cue works before putting the show in front of real customers on a cloud server.

#### 2. Real Example / Code / Exact Clicks
**Run TypeScript & Production Build Checks:**
```bash
npx tsc --noEmit
npm run build
```

**Production Architecture Diagram:**
```text
Merchant Browser (Shopify Admin Iframe)
   │  (App Bridge + Session Token JWT)
   ▼
Cloud Server (Railway / Render — Node.js + React Router v7)
   ├──► PostgreSQL (Managed DB: Session, LowStockRule, InventoryLog, AppSettings)
   └──► Shopify Admin GraphQL API (2026-10)
```

**Line-by-Line Plain-English Walkthrough:**
- **`npx tsc --noEmit`:** Runs the TypeScript compiler in check-only mode across every `.ts` and `.tsx` file without writing `.js` output—catching broken imports and type mismatches early.
- **`npm run build`:** Compiles both the React browser bundle (`build/client/`) and the React Router Node.js server bundle (`build/server/`) that production hosts like Railway or Render execute.
- **Architecture Diagram:** Shows how the Merchant Browser inside Shopify's iframe talks to your Node.js/React Router server (authenticated via App Bridge JWT), which in turn queries PostgreSQL and Shopify's `2026-10` GraphQL API.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run `npx tsc --noEmit` in `velora-smart-inventory`. Fix any TypeScript errors until it exits with `0` errors.
2. Run `npm run build` and confirm both client and server bundles build cleanly into `build/`.
3. Open `Dockerfile` in the project root and trace how it runs `npm ci`, `prisma generate`, `npm run build`, and `npm run start`.

**Expected Output / How to Verify It Worked:**
- `npx tsc --noEmit` exits silently with exit code `0`.
- `npm run build` prints `✓ built in ...s` for both client and server bundles with zero errors.

#### 3b. Exact Expected Terminal / Browser Output
```text
> tsc --noEmit

> react-router build
vite v6.x.x building for production...
✓ 142 modules transformed.
build/client/assets/entry.client-xxxx.js   198.42 kB │ gzip: 64.18 kB
✓ built in 2.14s
vite v6.x.x building SSR bundle for production...
build/server/index.js   48.10 kB
✓ built in 0.89s
```

#### 4. 40-Minute Solo Practice Challenge
1. Open `package.json` and add:
   - `"check": "tsc --noEmit && npm run build"`
   - `"postinstall": "prisma generate"` (if not already present)
2. Run `npm run check` in your terminal and verify both TypeScript and Vite production builds pass in one command.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Update `package.json` `"scripts"` section:**
   ```json
   {
     "scripts": {
       "build": "react-router build",
       "dev": "shopify app dev",
       "start": "react-router-serve ./build/server/index.js",
       "postinstall": "prisma generate",
       "check": "tsc --noEmit && npm run build"
     }
   }
   ```
   *(Keep any existing scripts like `graphql-codegen` or `setup` untouched—just add `"check"` and `"postinstall"`.)*

2. **Run and Verify:**
   ```bash
   npm run check
   ```
   Expected output: `tsc --noEmit` finishes with zero errors, followed immediately by `react-router build` printing `✓ built in ...s`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** `PrismaClient` not generated after `npm install` on a fresh machine or cloud server.  
  **Fix:** Ensure `"postinstall": "prisma generate"` is in `package.json` (or `npx prisma generate` runs before `npm run build`).
- **Mistake 2:** Ignoring TypeScript warnings until Week 20.  
  **Fix:** Run `npm run check` before every Git commit and fix errors the same day they appear.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Full Type & Build Pipeline:** Execute `npx tsc --noEmit; if ($?) { npm run build }` in PowerShell. Both commands must exit with code `0` and zero warnings about missing `.server.ts` boundaries.
2. **Inspect Generated Build Artifacts:** Run `Get-ChildItem . uild` to confirm both `client` and `server` folders were generated.
3. **Verify No Server Imports Leaked to Client:** Search `build/client` for `DATABASE_URL` or `prisma` (`Select-String -Path . uild\client ssets\*.js -Pattern "DATABASE_URL"`). Zero matches confirms server secrets stay on the server.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Waiting until launch day to test a production build often reveals broken imports, missing `prisma generate` steps, or TypeScript errors that stall deployment. Running `npm run check` regularly keeps the codebase deploy-ready at all times.
- **3-Question Quick Quiz:**
  1. What does `npx tsc --noEmit` check without producing output files?
  2. Why do we add `"postinstall": "prisma generate"` to `package.json`?
  3. What are the two folders produced inside `build/` by `npm run build`?

<details>
<summary>Check Quiz Answers</summary>

1. It runs TypeScript type-checking across all `.ts` and `.tsx` files to catch type mismatches and broken imports without writing `.js` files.
2. So that fresh installs on cloud hosts (Railway/Render) automatically generate `PrismaClient` matching `prisma/schema.prisma` before building.
3. `build/client` (browser React bundle) and `build/server` (Node.js React Router server bundle).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Clean `npm run check` and `npm run build` | `npx tsc --noEmit` reports 0 errors and `npm run build` emits `build/` server + client bundles. | Run `npm run check` and `npm run build` in PowerShell and verify exit code `0`. |
| Auth / Validation: Server-only code accidentally imported in client bundle | Vite/TypeScript catches `.server.ts` imports in client components at build time. | Confirm `app/shopify.server.ts` and Prisma imports stay strictly inside `.server.ts` or route `loader`/`action`. |
| Edge / Error: Strict TypeScript type error in a route | `npx tsc --noEmit` blocks the build with exact file and line diagnostics. | Introduce a temporary type mismatch, run `npx tsc --noEmit`, verify failure, then revert. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 117: Verify production TypeScript and Vite build"
```

#### 6. End-of-Day Checklist
- [ ] `npx tsc --noEmit` passes with 0 errors.
- [ ] `npm run build` succeeds cleanly.
- [ ] `npm run check` script added to `package.json` and verified.

---

### Day 118 — Error Boundaries & Structured Server Logging

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `app/utils/logger.server.ts`, `app/routes/app.inventory.tsx`, and `shopify app dev` terminal logs.
- **0:00–0:40 (40m) — Learn:** Read Section 1. Understand how React Router `ErrorBoundary` catches route crashes, why `boundary.headers` is required for Shopify embedded CSP headers, and why structured JSON logging beats `console.log("error", e)`.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify React Router `boundary` Docs](https://shopify.dev/docs/api/shopify-app-react-router/v1/boundary) and [React Router ErrorBoundary Docs](https://reactrouter.com/how-to/error-boundary).
- **1:00–2:40 (100m) — Build:** Create `app/utils/logger.server.ts`, add `ErrorBoundary` + `headers` (`boundary.headers`) to `app/routes/app.inventory.tsx`, and test with a simulated error.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (add `ErrorBoundary` + `try/catch` email validation returning HTTP `400` in `app/routes/app.settings.tsx`).
- **3:20–3:45 (25m) — Debug & Test:** Remove any simulated `throw`, test invalid email submission on `/app/settings`, and check terminal JSON logs.
- **3:45–4:00 (15m) — Document & Git Commit:** Run `npm run check` and commit (`git commit -m "feat(day-118): add ErrorBoundary, boundary.headers, and structured logger"`).

#### 1. Plain-English Explanation & Key Terms Glossary
If one Shopify API call fails or a database query throws an unexpected error, you **never** want the merchant to see a blank white iframe or a raw `500 Internal Server Error` stack trace.

React Router has a built-in safety net called **`ErrorBoundary`**:
- If `loader`, `action`, or the component throws an error, React Router catches it and renders your `ErrorBoundary` component instead—showing a friendly `<s-banner tone="critical">` inside Shopify Admin!
- Meanwhile, on the server, you log the *real* technical error as structured JSON with context (`shop`, `route`, `message`, `timestamp`) so *you* can search Railway/Render logs without leaking secrets to the merchant.

**Key Terms Glossary:**
- **`ErrorBoundary`:** A React Router route export that catches runtime errors in `loader`, `action`, or rendering and displays a safe fallback UI.
- **`boundary.headers`:** A helper from `@shopify/shopify-app-react-router/server` that preserves Shopify's required iframe security (`Content-Security-Policy`) headers even when a route throws an error.
- **Structured Logging:** Writing logs as single-line JSON objects (`JSON.stringify({ level, context, message, timestamp })`) so cloud log viewers can filter by `level` or `shop`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Error in loader/action] --> [logError() JSON to Server] --> [boundary.headers()] --> [ErrorBoundary <s-banner>]
```
An `ErrorBoundary` is like an airplane's oxygen mask: if something goes wrong mid-flight, the passenger (merchant) sees a calm, clear notice instead of panic, while the black box (`logError` JSON) records the exact technical details for the engineer.

#### 2. Real Example / Code / Exact Clicks
**`app/utils/logger.server.ts`:**
```ts
export function logError(
  context: string,
  error: unknown,
  meta?: Record<string, unknown>
) {
  console.error(
    JSON.stringify({
      level: "error",
      context,
      message: error instanceof Error ? error.message : String(error),
      ...meta,
      timestamp: new Date().toISOString(),
    })
  );
}
```

**Complete `app/routes/app.inventory.tsx` (with `ErrorBoundary` & `boundary.headers`):**
```tsx
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import {
  Form,
  isRouteErrorResponse,
  useActionData,
  useLoaderData,
  useRouteError,
} from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { logError } from "../utils/logger.server";

// Required so Shopify Admin iframe CSP headers survive error responses
export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);

  try {
    return {
      shop: session.shop,
      loadedAt: new Date().toISOString(),
    };
  } catch (err) {
    logError("inventory.loader", err, { shop: session.shop });
    throw err;
  }
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const formData = await request.formData();
  const note = String(formData.get("note") ?? "").trim();

  return {
    ok: true,
    savedNote: note || `Action verified for ${session.shop}`,
  };
};

export default function InventoryPage() {
  const { shop, loadedAt } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <s-page heading="VELORA Inventory">
      <s-section heading={`Store: ${shop}`}>
        <s-stack direction="block" gap="base">
          <s-text>Page loaded at: {loadedAt}</s-text>
          {actionData?.ok && (
            <s-banner tone="success">{actionData.savedNote}</s-banner>
          )}
          <Form method="post">
            <s-stack direction="inline" gap="small">
              <input
                type="text"
                name="note"
                placeholder="Optional test note..."
                style={{
                  padding: "6px 10px",
                  borderRadius: "6px",
                  border: "1px solid #ccc",
                }}
              />
              <s-button type="submit" variant="primary">
                Test Action
              </s-button>
            </s-stack>
          </Form>
        </s-stack>
      </s-section>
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
    <s-page heading="Something went wrong">
      <s-banner tone="critical" heading="Unable to load inventory">
        <s-text>{message}</s-text>
      </s-banner>
    </s-page>
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`logError(context, error, meta)`:** Prints a single-line JSON object to `console.error` containing `level`, `context`, `message`, `timestamp`, and optional metadata—making cloud logs easy to search and filter.
- **`error instanceof Error ? error.message : String(error)`:** Safely extracts `.message` if `error` is a standard JS `Error`, or converts thrown strings/objects without crashing the logger.
- **`export const headers: HeadersFunction = (headersArgs) => boundary.headers(headersArgs);`:** Required by Shopify's React Router adapter so Content-Security-Policy (`frame-ancestors`) headers remain intact even when a route throws an error.
- **`try { ... } catch (err) { logError("inventory.loader", err, { shop: session.shop }); throw err; }`:** Logs the structured error on the server with the store domain, then rethrows so `ErrorBoundary` renders the fallback UI.
- **`export function ErrorBoundary()`:** Catches thrown errors in `loader`/`action` or JSX and uses `useRouteError()` + `isRouteErrorResponse()` to format either an HTTP status (`404`/`500`) or an `Error.message` inside a friendly `<s-banner tone="critical">`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `app/utils/logger.server.ts` using the code above.
2. Add `ErrorBoundary` and `headers` (using `boundary.headers`) to `app/routes/app.inventory.tsx`.
3. Temporarily add `throw new Error("Simulated Shopify API timeout");` inside `app.inventory.tsx`'s `loader`, visit `/app/inventory` in Shopify Admin, and observe the recovery UI.
4. Remove the simulated `throw` afterward.

**Expected Output / How to Verify It Worked:**
- Instead of a blank white frame, `/app/inventory` renders a clean Polaris `<s-banner tone="critical">` reading `Simulated Shopify API timeout` inside Shopify Admin.
- After removing the simulated `throw`, `/app/inventory` loads normally again.

#### 3b. Exact Expected Terminal / Browser Output
```json
{"level":"error","context":"inventory.loader","message":"Simulated Shopify API timeout","shop":"velora-fashion-dev.myshopify.com","timestamp":"2026-10-15T15:04:11.892Z"}
```
In the browser inside Shopify Admin, instead of a blank white frame, a red Polaris `<s-banner tone="critical">` renders with heading **Unable to load inventory** and message `Simulated Shopify API timeout`.

#### 4. 40-Minute Solo Practice Challenge
1. Add `ErrorBoundary` and `headers = (args) => boundary.headers(args)` to `app/routes/app.settings.tsx`.
2. Wrap your Prisma `upsert` in `app.settings.tsx`'s `action` with `try/catch` + `logError("settings.upsert", err, { shop: session.shop })`.
3. Validate `alertEmail` before saving: if non-empty and missing `@`, return `data({ ok: false, error: "Please enter a valid email address." }, { status: 400 })` (using `data` from `react-router`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `app/routes/app.settings.tsx`:
```tsx
import type { LoaderFunctionArgs, ActionFunctionArgs } from "react-router";
import { Form, data, isRouteErrorResponse, useActionData, useLoaderData, useRouteError } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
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
    return data(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  try {
    await prisma.appSettings.upsert({
      where: { shop: session.shop },
      update: { defaultThreshold, alertEmail: rawEmail || null },
      create: { shop: session.shop, defaultThreshold, alertEmail: rawEmail || null },
    });
    return { ok: true, message: "Settings saved to PostgreSQL!" };
  } catch (err) {
    logError("settings.upsert", err, { shop: session.shop });
    return data(
      { ok: false, error: "Database error while saving settings." },
      { status: 500 }
    );
  }
};

export default function SettingsPage() {
  const { defaultThreshold, alertEmail } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <s-page heading="VELORA Settings">
      <s-section heading="Alert Defaults">
        <s-stack direction="block" gap="base">
          {actionData && "error" in actionData && (
            <s-banner tone="critical">{actionData.error}</s-banner>
          )}
          {actionData && "message" in actionData && (
            <s-banner tone="success">{actionData.message}</s-banner>
          )}
          <Form method="post">
            <s-stack direction="block" gap="small">
              <label>
                Default Low-Stock Threshold:{" "}
                <input
                  type="number"
                  name="defaultThreshold"
                  min={0}
                  defaultValue={defaultThreshold}
                />
              </label>
              <label>
                Alert Email:{" "}
                <input
                  type="text"
                  name="alertEmail"
                  defaultValue={alertEmail}
                  placeholder="ops@velora.com"
                />
              </label>
              <s-button type="submit" variant="primary">
                Save Settings
              </s-button>
            </s-stack>
          </Form>
        </s-stack>
      </s-section>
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
      <s-banner tone="critical" heading="Unable to load settings">
        <s-text>{message}</s-text>
      </s-banner>
    </s-page>
  );
}
```
Test by typing `not-an-email` in the Alert Email field and clicking **Save Settings**—a red `<s-banner tone="critical">` shows `"Please enter a valid email address."` without crashing the page.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Forgetting `boundary.headers` on routes with an `ErrorBoundary`, causing Shopify Admin iframe CSP headers to break on error responses.  
  **Fix:** Always export `headers = (args) => boundary.headers(args);` alongside `ErrorBoundary`.
- **Mistake 2:** Swallowing errors silently (`catch (e) {}`).  
  **Fix:** Always log with `logError(...)` and either return a user-friendly `400`/`500` error object or rethrow for `ErrorBoundary`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Trigger a Controlled Loader Error:** Temporarily add `throw new Error("Test DB timeout");` at the top of `loader` in `app/routes/app.inventory.tsx` (after `logError(...)`).
2. **Verify ErrorBoundary UI:** Reload `/app/inventory` inside Shopify Admin and confirm the critical `<s-banner>` renders cleanly inside the Admin iframe (no broken iframe or raw stack trace).
3. **Verify Structured JSON Logs:** Check your `shopify app dev` terminal and confirm a valid single-line JSON log with `"level":"error"` and `"timestamp"` was printed. Remove the test `throw` afterward.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** A blank white screen or raw stack trace inside Shopify Admin destroys merchant confidence. Pairing `ErrorBoundary` + `boundary.headers` with structured JSON server logs keeps the UI graceful while giving you searchable production diagnostics.
- **3-Question Quick Quiz:**
  1. Why must you export `headers = (args) => boundary.headers(args)` alongside `ErrorBoundary`?
  2. What is the advantage of logging `JSON.stringify({ level, context, message, timestamp })` instead of `console.log("error", err)`?
  3. Why should validation failures like an invalid email return `data({ ok: false, error: ... }, { status: 400 })` instead of crashing the route?

<details>
<summary>Check Quiz Answers</summary>

1. It preserves Shopify's required `Content-Security-Policy` (`frame-ancestors`) headers on error responses so the embedded iframe still renders inside Shopify Admin.
2. Single-line JSON logs can be parsed, filtered, and searched by `level`, `context`, or `shop` in Railway/Render log viewers.
3. Returning HTTP `400` with an inline error message lets the merchant fix their typo immediately without losing the rest of the page.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Structured logs emitted via `logger.server.ts` | Route loaders/actions log JSON-structured events with shop and route context in `shopify app dev`. | Trigger `/app/inventory` and `/app/settings` and inspect structured log lines in the terminal. |
| Auth / Validation: Invalid email submitted on `/app/settings` | Action returns HTTP `400` with a clear validation message without crashing the page. | Submit `not-an-email` to `/app/settings` and confirm `400` status in DevTools Network tab. |
| Edge / Error: Uncaught error inside loader or action | `ErrorBoundary` + `boundary.headers` renders a safe fallback inside Shopify Admin. | Throw a test error in `/app/inventory` loader, verify `ErrorBoundary` catches it cleanly, then remove the throw. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 118: Add ErrorBoundary and structured server logging"
```

#### 6. End-of-Day Checklist
- [ ] `app/utils/logger.server.ts` created.
- [ ] `ErrorBoundary` + `boundary.headers` tested on `/app/inventory` and `/app/settings`.
- [ ] Invalid email validation returns HTTP `400` cleanly without crashing.

---

### Day 119 — Week 17 QA & Git Foundation

#### 0. 4-Hour Daily Schedule
**Files & Tools Needed Today:** `velora-smart-inventory/` repo root, `prisma/schema.prisma`, `.env.example`, `README.md`, and PowerShell (`npx prisma validate`, `npx tsc --noEmit`, `npm run build`, `git status`).
- **0:00–0:40 (40m) — Learn:** Review all Week 17 concepts (React Router v7+, `authenticate.admin`, PostgreSQL + Prisma, least-privilege scopes, `ErrorBoundary`).
- **0:40–1:00 (20m) — Official Docs:** Check `git status` and `.gitignore` to ensure zero secrets or build artifacts are tracked.
- **1:00–2:40 (100m) — Build:** Run full Week 17 validation (`npx prisma validate`, `npm run check`), boot `shopify app dev` from a fresh terminal, and verify `/app`, `/app/inventory`, and `/app/settings` end-to-end.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Solo Practice Challenge (write a clear, client-ready `README.md` in `velora-smart-inventory`).
- **3:20–3:45 (25m) — Debug & Test:** Run `npm run check` one final time after editing `README.md`.
- **3:45–4:00 (15m) — Document & Git Commit:** Push `velora-smart-inventory` (`main` branch) to GitHub.

#### 1. Plain-English Explanation & Key Terms Glossary
Before we dive into embedded Session Tokens, Polaris Web Components, and GraphQL `2026-10` next week, let's lock in a rock-solid Week 17 checkpoint in Git so you can always roll back to a known working state.

**Key Terms Glossary:**
- **`npx prisma validate`:** Checks that `prisma/schema.prisma` has valid syntax, relations, and indexes.
- **Clean Boot Test:** Starting `shopify app dev` in a brand-new terminal and clicking every route to prove nothing depends on leftover terminal state.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[prisma validate] --> [tsc --noEmit] --> [npm run build] --> [Clean shopify app dev] --> [git push origin main]
```
Week 17 QA is like locking in a save point in a video game before entering the boss level: you verify the database, types, build, and live routes all work from scratch, then save your clean progress to GitHub.

#### 2. Real Example / Code / Exact Clicks
**Week 17 Verification Commands:**
```bash
npx prisma validate
npx tsc --noEmit
npm run build
git status
```

**Line-by-Line Plain-English Walkthrough:**
- **`npx prisma validate`:** Verifies `prisma/schema.prisma` syntax, relations, and `@unique` / `@@index` directives against PostgreSQL rules.
- **`npx tsc --noEmit`:** Verifies zero TypeScript errors across all loaders, actions, utilities, and routes.
- **`npm run build`:** Verifies the production client + server bundle compiles cleanly.
- **`git status`:** Lists all modified/untracked files so you can confirm `.env` and `node_modules/` are excluded before your Week 17 commit.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run `npx prisma validate`, `npx tsc --noEmit`, and `npm run build`—all three must pass.
2. Start `shopify app dev` from a fresh terminal and verify `/app`, `/app/inventory`, and `/app/settings` all load inside `velora-fashion-dev`.
3. Push your Week 17 foundation to GitHub:
   ```bash
   git add .
   git commit -m "feat(week-17): react router v7 shopify app foundation with postgres & prisma"
   git branch -M main
   git remote add origin https://github.com/<your-username>/velora-smart-inventory.git
   git push -u origin main
   ```

**Expected Output / How to Verify It Worked:**
- All 3 CLI checks pass with exit code `0`.
- `git push -u origin main` succeeds and `velora-smart-inventory` appears on GitHub without `.env`, `node_modules/`, or `build/`.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx prisma validate
The schema at prisma\schema.prisma is valid 🚀

$ git push -u origin main
Enumerating objects: 42, done.
Counting objects: 100% (42/42), done.
Writing objects: 100% (42/42), 38.64 KiB | 4.29 MiB/s, done.
To https://github.com/<your-username>/velora-smart-inventory.git
 * [new branch]      main -> main
```

#### 4. 40-Minute Solo Practice Challenge
Write a concise `README.md` in `velora-smart-inventory` documenting:
- Prerequisites (Node `20.10+`, PostgreSQL `16+`, Shopify CLI)
- Local setup steps (`npm install`, copy `.env.example` → `.env`, `npx prisma migrate dev`, `shopify app dev`)
- Current routes (`/app`, `/app/inventory`, `/app/settings`) and Prisma models (`Session`, `LowStockRule`, `InventoryLog`, `AppSettings`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create or overwrite `velora-smart-inventory/README.md` with:
```markdown
# VELORA Smart Inventory Manager

Full-stack embedded Shopify app built with **React Router v7+** (`@shopify/shopify-app-react-router`), **TypeScript**, **Polaris Web Components**, **Prisma + PostgreSQL**, and **Shopify GraphQL Admin API `2026-10`**.

## Prerequisites
- Node.js `20.10+` (or `22 LTS`)
- PostgreSQL `16+` (Docker or Neon/Railway)
- Shopify CLI (`npm install -g @shopify/cli`)

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`:
   ```bash
   cp .env.example .env
   ```
3. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```
4. Start the embedded app with Shopify CLI:
   ```bash
   shopify app dev
   ```

## Current Routes
- `/app` — App Home
- `/app/inventory` — Inventory management
- `/app/settings` — Store alert threshold & email settings

## Database Models (`prisma/schema.prisma`)
- `Session` — Shopify OAuth offline/online session tokens
- `LowStockRule` — Per-variant custom low-stock thresholds
- `InventoryLog` — Audit log of stock quantity changes
- `AppSettings` — Global store threshold and alert email preferences
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake 1:** Accidentally committing `node_modules/`, `.env`, or `build/` to Git.  
  **Fix:** Always run `git status` before `git add .` and verify `.gitignore` blocks `node_modules`, `.env`, and `build/`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run All 4 Gatekeeper Commands:** In `velora-smart-inventory/`, run `npx prisma validate; npx tsc --noEmit; npm run build; git status` and verify every check passes cleanly.
2. **Verify Live App Smoke Test:** Start `shopify app dev`, visit `/app` and `/app/inventory` in `velora-fashion-dev` Admin, submit the test form, and confirm zero console or server errors.
3. **Verify Clean Git History:** Run `git log -n 3 --oneline` and `git diff --cached --name-only` to confirm `.env` is not staged and your commit message is clear.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Establishing a clean Git checkpoint with passing schema validation, type-checking, and production builds before adding complex features saves teams from regressions and proves the repo is ready for any developer to onboard.
- **3-Question Quick Quiz:**
  1. What does `npx prisma validate` check before you push to GitHub?
  2. Why is a "Clean Boot Test" (starting `shopify app dev` in a brand-new terminal) important?
  3. Which three folders/files should you verify are absent from `git status` before committing?

<details>
<summary>Check Quiz Answers</summary>

1. It verifies that `prisma/schema.prisma` has valid syntax, relations, and index directives.
2. It proves the app boots cleanly from scratch without relying on leftover environment variables or cached terminal state.
3. `.env`, `node_modules/`, and `build/`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Full Week 17 verification suite passes | `npx prisma validate`, `npx tsc --noEmit`, and `npm run build` all pass with exit code `0`. | Run all three commands sequentially in PowerShell and inspect `README.md` accuracy. |
| Auth / Validation: Repository cleanliness before push | No `.env`, `node_modules`, or `build/` artifacts are tracked by Git. | Run `git status` and review `git diff` before staging. |
| Edge / Error: Clean clone / fresh environment setup | `.env.example` and `README.md` contain every step needed to boot the app from scratch. | Cross-check `.env.example` keys against `shopify.app.toml` and `prisma/schema.prisma`. |

**Before You Commit:**
```powershell
git status
git add .
git commit -m "Day 119: Complete Week 17 QA and Git foundation"
```

#### 6. End-of-Day Checklist
- [ ] `npx prisma validate`, `npx tsc --noEmit`, and `npm run build` all pass.
- [ ] `README.md` written and accurate.
- [ ] `velora-smart-inventory` pushed to GitHub (`main` branch).
