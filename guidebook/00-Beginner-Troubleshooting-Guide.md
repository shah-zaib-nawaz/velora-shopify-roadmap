# Beginner Troubleshooting & Error Dictionary (Phases 01–12)

Keep this page bookmarked. Whenever you see a red error message in PowerShell, Chrome DevTools, or Shopify CLI, find it below.

---

## 1. Windows & PowerShell Errors
- **`running scripts is disabled on this system`** (when running `shopify` or `npm`)
  - **Fix:** Run once in PowerShell:
    ```powershell
    Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
    ```
- **`'git' or 'node' is not recognized as the name of a cmdlet`**
  - **Fix:** You installed Git/Node while VS Code was already open. **Close VS Code completely and reopen it** so it loads the new `PATH`.

---

## 2. Git & GitHub Errors
- **`fatal: not a git repository`**
  - **Fix:** You are in the parent folder. `cd` into your project folder (e.g., `cd velora-theme`) or run `git init`.
- **`Updates were rejected because the remote contains work that you do not have locally`**
  - **Fix:** Pull first before pushing:
    ```powershell
    git pull --rebase origin main
    git push origin main
    ```
- **Accidentally committed `.env` or API keys**
  - **Fix:** Immediately rotate/revoke the API key in Shopify/Gemini/OpenAI dashboard, add `.env` to `.gitignore`, and run `git rm --cached .env`.

---

## 3. Shopify CLI & Horizon Theme Errors
- **`shopify theme dev` asks for store password or shows a blank page**
  - **Fix:** Pass your exact store domain: `shopify theme dev --store=velora-fashion-dev.myshopify.com`, and copy the storefront password from **Shopify Admin → Online Store → Preferences**.
- **Liquid error: `Liquid syntax error: Unknown tag 'include'` or `Theme Check` warning**
  - **Fix:** Use `{% render 'snippet-name', product: product %}` instead of `include`, and pass variables explicitly.
- **Section doesn't show up in Theme Editor "Add section"**
  - **Fix:** Your `{% schema %}` is missing a `"presets": [{ "name": "Section Name" }]` array, or has a trailing comma making the JSON invalid.

---

## 4. Storefront JavaScript & AJAX Cart Errors
- **`POST /cart/add.js` returns `422 Unprocessable Content`**
  - **Cause:** Variant is sold out, quantity exceeds available inventory, or you passed `product.id` instead of **`variant.id`**.
  - **Fix:** Always pass the **variant ID** (`product.selected_or_first_available_variant.id`), and display `data.description` in an alert banner.
- **Cart works on English (`/`) but breaks on `/fr` or `/en-gb`**
  - **Fix:** Prefix every fetch URL with `` `${window.Shopify.routes.root}cart/add.js` ``.

---

## 5. Shopify App, Prisma & GraphQL `2026-10` Errors
- **`Error: P1001: Can't reach database server`**
  - **Fix:** PostgreSQL isn't running or `DATABASE_URL` in `.env` has the wrong port/password. Start Docker/Neon and test with `npx prisma studio`.
- **GraphQL mutation returns HTTP `200`, but nothing changed in Shopify**
  - **Fix:** Check `data.<mutationName>.userErrors`! GraphQL returns `200 OK` even for validation errors.
- **`401 Unauthorized` on Shopify Webhook**
  - **Fix:** You parsed JSON *before* verifying HMAC! Always verify HMAC-SHA256 against the **raw request buffer**.

---

## 6. AI SDK (`@google/genai` & OpenAI Responses API) Errors
- **AI invents a product price or says a sold-out size is in stock**
  - **Fix:** Never rely on LLM memory for prices/stock. Force a tool call (`check_variant_stock`) that reads live Shopify/PostgreSQL data before answering.
- **Storefront chat widget fails with CORS error**
  - **Fix:** Route storefront chat requests through a **Shopify App Proxy** (`/apps/velora-ai/chat`) instead of calling `localhost` or an external API directly from browser JS.
