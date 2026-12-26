# Week 04 (Days 22–28): Liquid Syntax, Objects, Loops, Snippets, Image/Money Filters & Forms
**Phase:** Phase 03 — Shopify Liquid & Theme Architecture  
**Goal:** Master **Shopify Liquid** templating, connect your local VS Code to your live **VELORA** store using **Shopify CLI**, and write clean, fast, error-free Liquid validated by **`shopify theme check`**.  
**Official Docs:** [Shopify Liquid Reference](https://shopify.dev/docs/api/liquid) · [Shopify CLI for Themes](https://shopify.dev/docs/storefronts/themes/tools/cli) · [Theme Check](https://shopify.dev/docs/storefronts/themes/tools/theme-check)

---

### Day 22 — Liquid Syntax, Objects & Shopify CLI Setup

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on server-side Liquid rendering, `{{ output }}` vs. `{% tag %}` vs. `| filter`, and how `shopify theme dev` works.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Liquid Basics](https://shopify.dev/docs/api/liquid/basics) and [Shopify CLI for Themes](https://shopify.dev/docs/storefronts/themes/tools/cli).
- **1:00–2:40 (100m) — Build:** Install `@shopify/cli@latest`, clone `Shopify/horizon` into `velora-theme/`, install the VS Code Shopify Liquid extension, and run `shopify theme dev --store velora-fashion-dev.myshopify.com` to open `127.0.0.1:9292`.
- **2:40–3:20 (40m) — Solo Practice:** Build `snippets/day22-debug.liquid` printing `shop.name`, `shop.currency`, `cart.item_count`, `cart.total_price | money`, and `request.page_type`, test it on Home/Product/Collection, then remove it.
- **3:20–3:45 (25m) — Debug & Test:** Confirm hot-reload works when saving a file in VS Code and `git status` is clean after removing the temporary debug snippet.
- **3:45–4:00 (15m) — Document & Git Commit:** Initialize or verify Git in `velora-theme/` and save Day 22 notes.

**Files & Tools Needed Today:**
- **CLI Tools:** Node.js (`node -v`), `@shopify/cli@latest` (`shopify version`), `git`
- **Project Folder:** `velora-theme/` (cloned from `https://github.com/Shopify/horizon.git`), temporary `snippets/day22-debug.liquid`, `layout/theme.liquid`
- **VS Code Extension:** **Shopify Liquid** (`Shopify.theme-check-vscode`)
- **Local Preview URL:** `http://127.0.0.1:9292`
- **Docs:** [Shopify Liquid Basics](https://shopify.dev/docs/api/liquid/basics)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is Liquid?**  
  In Week 3, you loaded products from a static `products.json` file. On a real Shopify store, products live in Shopify's database. **Liquid** is Shopify's server-side template language that pulls real store data (`product.title`, `product.price`, `cart.item_count`) and turns it into HTML *before* the page reaches the shopper's browser!
- **The 3 Building Blocks of Liquid:**
  1. **`{{ ... }}` (Output):** Prints something onto the page (like `{{ product.title }}`).
  2. **`{% ... %}` (Logic Tags):** Controls decisions and loops (`{% if %}`, `{% for %}`, `{% assign %}`). Outputs nothing by itself.
  3. **`| filter` (Filters):** Modifies an output (like `{{ product.price | money }}` turning `3800` cents into `$38.00`).
- **Shopify CLI (`shopify theme dev`):**  
  Never edit theme code in the tiny browser box! **Shopify CLI** lets you clone **Horizon** to your computer, edit files in VS Code, and preview changes live at `http://127.0.0.1:9292` with instant hot-reload.

**Key Terms Glossary:**
- **Liquid:** Shopify's open-source server-side templating language (`.liquid` files).
- **Output Delimiters `{{ ... }}`:** Evaluates and prints a Liquid object or filter result into HTML.
- **Tag Delimiters `{% ... %}`:** Executes logic (loops, conditionals, variable assignment) without printing.
- **Filter (`|`):** Transforms an output value from left to right (e.g., `| money`, `| escape`).
- **Shopify CLI:** Command-line tool for local theme development, syncing, and linting.
- **Development Theme:** Temporary hidden theme created by `shopify theme dev` for live local previewing.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopify Database (Products)] --> [Liquid Template ({{ }} & {% %})] --> [Plain HTML] --> [Browser]
```
Think of **Liquid** like a mail-merge letter template: instead of writing 30 separate flyers by hand, you write one flyer with blanks (`Hello, {{ product.title }} — {{ product.price | money }}`) and Shopify's server fills in the real product name and price before mailing the finished HTML page to the shopper's browser. **Shopify CLI** (`shopify theme dev`) lets you edit those templates on your laptop and see changes live at `http://127.0.0.1:9292`.

#### 2. Real Example / Code / Exact Clicks
```bash
# 1. Verify Node.js & install Shopify CLI (if not installed)
node -v
npm install -g @shopify/cli@latest
shopify version

# 2. Clone Shopify's official Horizon theme into a new folder
git clone https://github.com/Shopify/horizon.git velora-theme
cd velora-theme

# 3. Connect to your VELORA dev store and start live local preview
shopify theme dev --store velora-fashion-dev.myshopify.com
```

```liquid
{%- comment -%} Example: Printing Global & Page Objects {%- endcomment -%}
<h1>Welcome to {{ shop.name }}</h1>
<p>Items in cart: {{ cart.item_count }}</p>
<p>Current product: {{ product.title }} — {{ product.price | money }}</p>
```

**Line-by-Line Plain-English Walkthrough:**
- `npm install -g @shopify/cli@latest`: Installs Shopify's command-line tool globally on your computer so you can run `shopify` from any folder.
- `git clone https://github.com/Shopify/horizon.git velora-theme`: Downloads Shopify's official Horizon starter theme into a new folder named `velora-theme`.
- `shopify theme dev --store velora-fashion-dev.myshopify.com`: Logs into your dev store, uploads a temporary hidden Development Theme, and opens a local hot-reloading server at `http://127.0.0.1:9292`.
- `{%- comment -%} ... {%- endcomment -%}`: A Liquid comment—Shopify strips it completely before sending HTML to the browser.
- `{{ shop.name }}` & `{{ cart.item_count }}`: Double curly braces print live store values directly into the HTML.
- `{{ product.price | money }}`: Takes the product's price in cents (e.g., `3800`) and passes it through the `| money` filter to print `$38.00`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your terminal, verify Node.js (`node -v` — v18+ or v20+), and install Shopify CLI globally:
   ```bash
   npm install -g @shopify/cli@latest
   shopify version
   ```
2. Clone `https://github.com/Shopify/horizon.git` into a new `velora-theme/` folder (outside `velora-frontend/`):
   ```bash
   git clone https://github.com/Shopify/horizon.git velora-theme
   cd velora-theme
   ```
3. Start your local dev server connected to your Week 1 store (`velora-fashion-dev.myshopify.com`):
   ```bash
   shopify theme dev --store velora-fashion-dev.myshopify.com
   ```
   Complete the browser login prompt when asked, then open `http://127.0.0.1:9292` in Chrome (enter your storefront password if prompted).
4. In VS Code, open the **Extensions** panel (`Ctrl+Shift+X`), search for **Shopify Liquid** (`Shopify.theme-check-vscode`), and install it for Liquid syntax highlighting and Theme Check squiggles.
5. Open `http://127.0.0.1:9292/products/velora-classic-oversized-tee` (or click any product on the homepage) to verify Horizon renders your Week 1 catalog.

**Expected Output / How to Verify It Worked:**
- Terminal outputs `Serving ...` and `Preview your theme: http://127.0.0.1:9292`.
- `http://127.0.0.1:9292` loads your live **VELORA** store with all 30 products from Week 1.

#### 3b. Exact Expected Terminal / Browser Output
In your terminal running `shopify theme dev` and in Chrome at `http://127.0.0.1:9292`:
```text
# Terminal (inside velora-theme/)
$ shopify theme dev --store velora-fashion-dev.myshopify.com
Serving C:/.../velora-theme
Preview your theme:
  • http://127.0.0.1:9292

# Browser (http://127.0.0.1:9292/products/velora-classic-oversized-tee)
Renders live Horizon product page with VELORA Classic Oversized Tee ($38.00)
```

#### 4. 40-Minute Solo Practice Challenge
Open the official [Shopify Liquid Objects Reference](https://shopify.dev/docs/api/liquid/objects) and write a tiny test snippet `snippets/day22-debug.liquid` that prints:
- `shop.name` and `shop.currency`
- `cart.item_count` and `cart.total_price | money`
- `request.page_type` (tells you if you are on `index`, `product`, `collection`, etc.)  
Render it temporarily in `layout/theme.liquid` using `{% render 'day22-debug' %}`, view it on Home + Product + Collection pages, then remove it when done.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-theme/snippets/day22-debug.liquid`:
```liquid
<div
  style="background: #141414; color: #faf9f6; padding: 8px 16px; font-size: 12px; font-family: monospace;"
>
  <strong>Store:</strong> {{ shop.name }} ({{ shop.currency }}) |
  <strong>Cart:</strong> {{ cart.item_count }} items ({{ cart.total_price | money }}) |
  <strong>Page Type:</strong> {{ request.page_type }}
</div>
```

2. Temporarily open `velora-theme/layout/theme.liquid`, find `<body>`, and add right below it:
```liquid
{% render 'day22-debug' %}
```

3. Save and check `http://127.0.0.1:9292`:
   - On Homepage (`/`): prints `Page Type: index`
   - On Collection (`/collections/outerwear`): prints `Page Type: collection`
   - On Product (`/products/velora-wool-trench-coat`): prints `Page Type: product`

4. Remove `{% render 'day22-debug' %}` from `layout/theme.liquid`, delete `snippets/day22-debug.liquid`, and verify `git status` is clean.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Confusing `{{ ... }}` with `{% ... %}` (writing `{{ if product.available }}`).  
  **Fix:** Use **curly-percent** `{% ... %}` for logic/commands, and **double-curly** `{{ ... }}` only when printing a value.
- **Mistake:** Editing code inside Shopify Admin's online code editor while running `shopify theme dev` locally—your local push will overwrite online edits!  
  **Fix:** Pick one source of truth: edit locally in VS Code and use Git.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Connection Check:** Confirm your terminal running `shopify theme dev` shows `Serving ...` and `http://127.0.0.1:9292` with zero authentication errors.
2. **Hot-Reload Check:** While `day22-debug.liquid` is active, change a word inside it, press `Ctrl+S` in VS Code, and watch `http://127.0.0.1:9292` update automatically in Chrome.
3. **Cleanup Check:** After removing `day22-debug.liquid` and its `{% render %}` line from `layout/theme.liquid`, run `git status` inside `velora-theme/` to confirm `nothing to commit, working tree clean`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies never edit live client themes in the browser code box because one typo can break checkout or overwrite a teammate's work. Running `shopify theme dev` locally with VS Code and Git lets you test changes safely on a hidden Development Theme with instant hot-reload.
- **3-Question Quick Quiz:**
  1. What is the difference between `{{ ... }}` and `{% ... %}` in Liquid?
  2. Why shouldn't you edit theme files in Shopify Admin's online editor while running `shopify theme dev` locally?
  3. What does `{{ request.page_type }}` return when a shopper is viewing a product page?

<details>
<summary>Check Quiz Answers</summary>

1. `{{ ... }}` evaluates and outputs a value into HTML, whereas `{% ... %}` executes logic (like `if`, `for`, or `assign`) without printing anything.
2. Local `shopify theme dev` syncs your local files to the development theme and will overwrite edits made in the online Admin editor.
3. `product` (and `index` on the homepage, `collection` on collection pages).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `shopify theme dev` serves `velora-theme/` at `127.0.0.1:9292` and renders Home, Product, and Collection templates cleanly. | Run `shopify theme dev --store velora-fashion-dev.myshopify.com` and open `http://127.0.0.1:9292` at `1280px`. |
| **Mobile (375px)** | Local preview at `127.0.0.1:9292` renders Horizon mobile layout cleanly with live-reload working. | Inspect `127.0.0.1:9292` in DevTools at `375px` across Home and Product pages. |
| **Edge / Error Case** | Temporary `day22-debug.liquid` is removed before committing and `shopify theme dev` shows zero Liquid syntax errors in terminal. | Check `git status` to confirm no debug snippet remains and verify terminal output is error-free. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 22: Set up Shopify CLI, Horizon theme, and Liquid basics"
```

#### 6. End-of-Day Checklist
- [ ] Installed Shopify CLI and cloned `Shopify/horizon` into `velora-theme/`.
- [ ] Connected `shopify theme dev` to `velora-fashion-dev` and opened `127.0.0.1:9292`.
- [ ] Installed VS Code Shopify Liquid extension.
- [ ] Tested `day22-debug.liquid` across Home, Product, and Collection pages and cleaned up.

---

### Day 23 — Variables (`assign`, `capture`) & Conditions (`if`, `unless`, `case`)

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `assign` vs. `capture`, `if / elsif / else / unless / case`, and Liquid's truthiness trap (`0` and `""` are truthy; use `!= blank`).
- **0:40–1:00 (20m) — Official Docs:** Skim [Liquid Control Flow](https://shopify.dev/docs/api/liquid/tags/if) and [Liquid Variable Tags](https://shopify.dev/docs/api/liquid/tags/assign).
- **1:00–2:40 (100m) — Build:** Create `velora-theme/snippets/velora-stock-badge.liquid` handling Sold Out (`unless`), Low Stock (`<= 3`), and Sale (`Save $X`), and test it on your real `0`-stock, `3`-stock, and Sale VELORA products.
- **2:40–3:20 (40m) — Solo Practice:** Build `snippets/velora-fit-note.liquid` using `{% capture %}` and `{% case product.type %}` with a `!= blank` wrapper guard.
- **3:20–3:45 (25m) — Debug & Test:** Verify all 3 badge states (`Sold Out`, `Only 3 left!`, `Save $10.00`) render accurately on `127.0.0.1:9292`.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `velora-stock-badge.liquid` and `velora-fit-note.liquid` to Git.

**Files & Tools Needed Today:**
- **Files Created/Edited:** `velora-theme/snippets/velora-stock-badge.liquid` (new), `velora-theme/snippets/velora-fit-note.liquid` (new), `velora-theme/layout/theme.liquid` (temporary test render)
- **Local Preview URL:** `http://127.0.0.1:9292/products/...` (test 0-stock, 3-stock, and Sale products)
- **Docs:** [Liquid Control Flow (`if`)](https://shopify.dev/docs/api/liquid/tags/if)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Variables (`assign` vs `capture`):**
  - `{% assign discount = 20 %}` stores a single value (number, text, true/false, or object).
  - `{% capture badge_html %} ... {% endcapture %}` records a **multi-line block of HTML/text** into a variable so you can reuse it or check if it's empty!
- **Conditions (`if`, `elsif`, `else`, `unless`, `case`):**
  - `{% if ... %}` runs code when a condition is **true**.
  - `{% unless ... %}` is the exact opposite of `if`—it runs when a condition is **false** (great for `{% unless product.available %}Sold Out{% endunless %}`).
  - `{% case ... %}` is a clean switchboard when checking one variable against 3+ values (like `request.page_type` or `product.type`).
- **Liquid Truthiness Trap:**  
  In Liquid, **everything is truthy except `false` and `nil`**. Even `0` and `""` (empty string) are truthy! To check if text is empty, always use `{% if text != blank %}`.

**Key Terms Glossary:**
- **`assign`:** Creates a Liquid variable for a single expression.
- **`capture`:** Captures rendered HTML/text between `{% capture %}` and `{% endcapture %}` into a string variable.
- **`unless`:** Inverted `if` block that executes only when the condition is false.
- **`case / when`:** Multi-branch switch statement for matching one variable against exact values.
- **`blank`:** Special Liquid keyword matching `nil`, `""`, whitespace-only strings, and empty arrays/hashes.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Variant Available?] --(false: unless)--> ["Sold Out"]
                     --(true)----------> [Stock <= 3?] --(yes)--> ["Only 3 left!"]
                                                       --(no + sale)--> ["Save $10.00"]
```
Think of `assign` as putting one label on a jar (`discount = 20`), while `capture` is recording a whole recipe onto a sticky note so you can check if the note is `blank` before showing a box on the page. `if` and `unless` act like traffic lights: `if` says "go when true," and `unless` says "go when false" (like showing `"Sold Out"` unless the item is available).

#### 2. Real Example / Code / Exact Clicks
```liquid
{%- comment -%} snippets/velora-stock-badge.liquid {%- endcomment -%}
{%- assign current_variant = product.selected_or_first_available_variant -%}
{%- assign is_on_sale = false -%}
{%- if current_variant.compare_at_price > current_variant.price -%}
  {%- assign is_on_sale = true -%}
{%- endif -%}

{%- unless current_variant.available -%}
  <span class="badge badge--sold-out">Sold Out</span>
{%- else -%}
  {%- if current_variant.inventory_management == 'shopify' and current_variant.inventory_quantity > 0 and current_variant.inventory_quantity <= 3 -%}
    <span class="badge badge--low-stock">Only {{ current_variant.inventory_quantity }} left!</span>
  {%- elsif is_on_sale -%}
    {%- assign savings = current_variant.compare_at_price | minus: current_variant.price -%}
    <span class="badge badge--sale">Save {{ savings | money }}</span>
  {%- endif -%}
{%- endunless -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- assign current_variant = product.selected_or_first_available_variant -%}`: Grabs the exact size/color variant currently selected (or the first in-stock one).
- `{%- assign is_on_sale = false -%}` + `{%- if current_variant.compare_at_price > current_variant.price -%}`: Starts with a default `false` flag, then flips `is_on_sale` to `true` only if the original "compare-at" price is higher than the current price.
- `{%- unless current_variant.available -%}`: Reads like plain English: *"Unless this variant is available (i.e. if it is sold out), show the Sold Out badge."*
- `{%- else -%}`: Runs only when the variant *is* available for purchase.
- `current_variant.inventory_management == 'shopify' and ... <= 3`: Checks that Shopify is tracking stock and there are 1–3 units left, printing `"Only X left!"`.
- `{%- assign savings = current_variant.compare_at_price | minus: current_variant.price -%}`: Subtracts the sale price from the original price in cents, then `{{ savings | money }}` formats it as `$10.00`.
- `{%- endif -%}` & `{%- endunless -%}`: Every `if` and `unless` block in Liquid must be closed explicitly with its matching `end` tag.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Inside `velora-theme/snippets/`, create `velora-stock-badge.liquid` and paste the exact Liquid code from Section 2.
2. To test it live on product pages while `shopify theme dev` is running, temporarily add this line inside `velora-theme/layout/theme.liquid` right above `{{ content_for_layout }}`:
   ```liquid
   {%- if request.page_type == 'product' -%}
     <div style="padding: 12px 24px; background: #faf9f6; border-bottom: 1px solid #e6e4de;">
       {% render 'velora-stock-badge', product: product %}
     </div>
   {%- endif -%}
   ```
3. Visit your 3 test products on `http://127.0.0.1:9292`:
   - Your `0`-stock product/variant (e.g., `/products/velora-silk-scarf` or `?variant=...`)
   - Your `3`-stock variant (`VELORA Classic Oversized Tee` — `Black / M`)
   - A Sale item (`VELORA Classic Oversized Tee` — Price `$38`, Compare-at `$48`)

**Expected Output / How to Verify It Worked:**
- Your `0`-stock test product displays `Sold Out`.
- Your `3`-stock test variant displays `Only 3 left!`.
- Your sale item displays `Save $10.00` (exact difference between `compare_at_price` and `price`).

#### 3b. Exact Expected Terminal / Browser Output
Visiting the 3 test products at `http://127.0.0.1:9292` renders the exact badge banner above the page content:
```text
# 0-stock variant (/products/velora-silk-scarf)
Sold Out

# 3-stock variant (/products/velora-classic-oversized-tee?variant=...)
Only 3 left!

# Sale item ($38.00 vs $48.00 compare-at)
Save $10.00
```

#### 4. 40-Minute Solo Practice Challenge
Use `{% capture %}` to build a `snippets/velora-fit-note.liquid` snippet that uses `{% case product.type %}` to output custom fabric/fit notes for `Outerwear`, `Tops`, `Footwear`, and `Accessories`, and only prints the wrapper `<div class="fit-box">` if the captured text is `!= blank`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-theme/snippets/velora-fit-note.liquid`:
```liquid
{%- capture fit_note_text -%}
  {%- case product.type -%}
    {%- when 'Outerwear' -%}
      Structured shoulder with room for layering. True to size.
    {%- when 'Tops' -%}
      Relaxed drop-shoulder silhouette in heavyweight organic cotton.
    {%- when 'Footwear' -%}
      European sizing. If between sizes, size up.
    {%- when 'Accessories' -%}
      One size. Crafted for everyday travel and gifting.
  {%- endcase -%}
{%- endcapture -%}

{%- assign clean_note = fit_note_text | strip -%}
{%- if clean_note != blank -%}
  <div class="fit-box" style="padding: 10px 14px; border: 1px solid #e6e4de; margin-top: 8px;">
    <strong>VELORA Fit Note:</strong> {{ clean_note }}
  </div>
{%- endif -%}
```

2. Test it alongside `velora-stock-badge` in `layout/theme.liquid` (`{% render 'velora-fit-note', product: product %}`) on an `Outerwear` product and a `Bottoms` product (which has no `when` branch—verifying `.fit-box` is NOT rendered when `clean_note == blank`).

3. Commit your Day 23 snippets to Git:
```bash
cd velora-theme
git add snippets/velora-stock-badge.liquid snippets/velora-fit-note.liquid
git commit -m "Day 23: Stock badge and capture/case fit-note snippets"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Writing `{% if product.description %}` expecting an empty string to be false.  
  **Fix:** In Liquid, `""` is truthy! Always write `{% if product.description != blank %}`.
- **Mistake:** Using JavaScript operators like `===` or `&&` or `||`.  
  **Fix:** Liquid uses `==`, `!=`, `and`, `or`, `contains`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test All 3 Badge States:** Open `http://127.0.0.1:9292` and visit:
   - Your `0`-stock product → confirm `Sold Out` appears.
   - Your `3`-stock variant → confirm `Only 3 left!` appears.
   - A Sale product with >3 stock → confirm `Save $10.00` (or exact savings) appears.
2. **Test `blank` Guard on Fit Note:** Visit a `Bottoms` product (which has no `{% when 'Bottoms' %}` branch), right-click → **Inspect** in DevTools **Elements**, and verify `<div class="fit-box">` is completely absent from the DOM.
3. **Check Terminal for Liquid Errors:** Look at your `shopify theme dev` terminal—confirm there are no red `Liquid error` warnings.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants frequently ask for dynamic urgency badges (`"Only 3 left!"`, `"Save $10.00"`, `"Sold Out"`) and product-type-specific fit notes. Writing these cleanly in Liquid with `!= blank` guards prevents empty boxes from cluttering the product page.
- **3-Question Quick Quiz:**
  1. Why does `{% if product.description %}` still evaluate to true even when a product has an empty description `""`?
  2. When should you use `{% capture %}` instead of `{% assign %}`?
  3. Which logical operators does Liquid use instead of JavaScript's `===`, `&&`, and `||`?

<details>
<summary>Check Quiz Answers</summary>

1. In Liquid, only `false` and `nil` are falsy—empty strings `""` and `0` are truthy, so you must check `{% if product.description != blank %}`.
2. Use `{% capture %}` when you need to record a multi-line block of rendered HTML or `case`/`if` output into a variable, and `{% assign %}` for single-expression values.
3. Liquid uses `==`, `and`, and `or`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `snippets/velora-stock-badge.liquid` and `snippets/velora-fit-note.liquid` render Sold Out, Low Stock, Sale, and fit notes accurately. | Preview products with `0` stock, `2` stock, and Compare-at pricing on `127.0.0.1:9292` at `1280px`. |
| **Mobile (375px)** | Stock badges and fit notes wrap cleanly inside mobile product cards and product details at `375px`. | Inspect badge and fit-note placement in DevTools at `375px`. |
| **Edge / Error Case** | Product with no Compare-at price, normal stock, or unknown product type triggers `unless` / `case else` fallback without blank HTML. | Test a full-price, high-stock product with an unmapped `product.type` to verify fallback behavior. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 23: Build velora-stock-badge and velora-fit-note snippets"
```

#### 6. End-of-Day Checklist
- [ ] Built `snippets/velora-stock-badge.liquid` using `assign`, `if`, and `unless`.
- [ ] Verified Sold Out, Low Stock, and Sale badges on real VELORA products.
- [ ] Built `snippets/velora-fit-note.liquid` with `capture` and `case/when`.
- [ ] Committed Day 23 work to Git.

---

### Day 24 — Loops (`for`) & Reusable Snippets (`render`)

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `{% for %}` loops, `forloop` properties, `{% else %}` fallback, and why `{% render %}` replaced deprecated `{% include %}`.
- **0:40–1:00 (20m) — Official Docs:** Skim [Liquid `render` tag](https://shopify.dev/docs/api/liquid/tags/render) and [Liquid `for` tag](https://shopify.dev/docs/api/liquid/tags/for).
- **1:00–2:40 (100m) — Build:** Create `snippets/velora-product-card.liquid` accepting `card_product`, render `velora-stock-badge` inside it, and loop over `collections['new-arrivals'].products` with an `{% else %}` fallback.
- **2:40–3:20 (40m) — Solo Practice:** Add a **Color Swatch Preview** loop inside `velora-product-card.liquid` using `card_product.options_with_values`.
- **3:20–3:45 (25m) — Debug & Test:** Verify `new-arrivals` renders cards cleanly, then test an invalid collection handle (`collections['nonexistent'].products`) to confirm the `{% else %}` fallback renders.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `velora-product-card.liquid` to Git.

**Files & Tools Needed Today:**
- **Files Created/Edited:** `velora-theme/snippets/velora-product-card.liquid` (new), `velora-theme/snippets/day24-grid-test.liquid` (temporary test)
- **Local Preview URL:** `http://127.0.0.1:9292` (homepage)
- **Docs:** [Liquid `render` tag](https://shopify.dev/docs/api/liquid/tags/render)

#### 1. Plain-English Explanation & Key Terms Glossary
- **`for` Loops (Repeating Cards Automatically):**  
  Instead of writing 30 product cards by hand, `{% for product in collection.products %}` loops through every product in a collection and stamps out one card per product.
- **`forloop` Helper Object:**  
  Inside every `for` loop, Shopify gives you `forloop.index` (`1, 2, 3...`), `forloop.first`, `forloop.last`, and `forloop.length`.
- **`{% render %}` (2026 Standard — NEVER `{% include %}`):**  
  `{% include %}` is deprecated and leaks variables across files causing weird bugs. **`{% render 'snippet-name', product: product %}`** creates a clean, isolated scope: you explicitly pass in only the data the snippet needs!

**Key Terms Glossary:**
- **`for` Loop:** Iterates over an array/collection, executing the block once per item.
- **`forloop`:** Built-in loop metadata object (`forloop.index`, `forloop.first`, `forloop.last`).
- **`{% render %}`:** Modern tag to render a snippet with an isolated variable scope.
- **`{% else %}` (inside `for`):** Fallback block that runs when the looped collection is empty.
- **`options_with_values`:** Product property listing each option (`Size`, `Color`) and its available values.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[for product in collection.products] --> [render 'velora-product-card', card_product: product]
                                     -->(empty collection: {% else %})--> ["No products found"]
```
Think of a **`for` loop** like a cookie cutter stamping out one product card for every item in a collection, and **`{% render %}`** like handing each card to a clean private kitchen station so variables from Card #1 never accidentally spill onto Card #2. If the cookie dough tray is empty, `{% else %}` neatly prints `"No products found"` instead of leaving a blank hole.

#### 2. Real Example / Code / Exact Clicks
```liquid
{%- comment -%} Rendering a collection grid with {% render %} {%- endcomment -%}
<div class="velora-grid">
  {%- for product in collections['new-arrivals'].products limit: 12 -%}
    {%- render 'velora-product-card',
      card_product: product,
      is_priority: forloop.first
    -%}
  {%- else -%}
    <p>No products found in this collection yet.</p>
  {%- endfor -%}
</div>
```

```liquid
{%- comment -%} snippets/velora-product-card.liquid {%- endcomment -%}
<article class="velora-card">
  <a href="{{ card_product.url }}">
    <h3>{{ card_product.title | escape }}</h3>
    <p>{{ card_product.price | money }}</p>
  </a>
  {%- render 'velora-stock-badge', product: card_product -%}
</article>
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- for product in collections['new-arrivals'].products limit: 12 -%}`: Loops over at most 12 products from the `new-arrivals` collection, naming the current item `product` on each pass.
- `{%- render 'velora-product-card', card_product: product, is_priority: forloop.first -%}`: Loads `snippets/velora-product-card.liquid` in a clean isolated scope, handing it `card_product` and a boolean `is_priority` (`true` only on item #1).
- `{%- else -%}` (inside `for`): Runs automatically if the collection is empty or missing—printing a friendly message instead of a blank void.
- `{{ card_product.title | escape }}`: Prints the product title safely (`| escape` prevents special characters like `<` or `"` from breaking HTML).
- `{%- render 'velora-stock-badge', product: card_product -%}`: Reuses yesterday's stock badge snippet inside every card!

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-theme/snippets/velora-product-card.liquid` with the `velora-card` code from Section 2.
2. Create a temporary test snippet `velora-theme/snippets/day24-grid-test.liquid` containing the `for` loop over `collections['new-arrivals'].products limit: 12` from Section 2, and render `{% render 'day24-grid-test' %}` on the homepage in `layout/theme.liquid` (`{% if request.page_type == 'index' %}`).
3. Open `http://127.0.0.1:9292` and verify your real `New Arrivals` products render as cards with titles, prices, and stock badges.
4. Temporarily change `'new-arrivals'` to `'nonexistent'` in `day24-grid-test.liquid`, save, and confirm `No products found in this collection yet.` renders. Change it back to `'new-arrivals'`.

**Expected Output / How to Verify It Worked:**
- Real `New Arrivals` products from your Week 1 catalog render as cards with titles, prices, and stock badges.
- Testing an empty handle outputs `No products found in this collection yet.` instead of a blank screen.

#### 3b. Exact Expected Terminal / Browser Output
On `http://127.0.0.1:9292` when rendering `new-arrivals` vs. a nonexistent handle:
```text
# With collections['new-arrivals'].products
<div class="velora-grid">
  <article class="velora-card">...VELORA Wool Trench Coat — $220.00...</article>
  ... (up to 12 product cards)
</div>

# With collections['nonexistent'].products
<div class="velora-grid">
  <p>No products found in this collection yet.</p>
</div>
```

#### 4. 40-Minute Solo Practice Challenge
Use `{% for %}` to build a **Color Swatch Preview** inside `velora-product-card.liquid`:
- Loop through `card_product.options_with_values`.
- Find the option where `option.name == 'Color'`.
- Loop through `option.values` and render a small `<span class="swatch-dot" title="{{ value | escape }}"></span>` for each color!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `velora-theme/snippets/velora-product-card.liquid`:

```liquid
{%- comment -%} snippets/velora-product-card.liquid {%- endcomment -%}
<article class="velora-card">
  <a href="{{ card_product.url }}">
    <h3>{{ card_product.title | escape }}</h3>
    <p>{{ card_product.price | money }}</p>
  </a>

  {%- for option in card_product.options_with_values -%}
    {%- if option.name == 'Color' -%}
      <div class="velora-card__swatches" aria-label="Available colors">
        {%- for value in option.values -%}
          <span
            class="swatch-dot"
            title="{{ value | escape }}"
            style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 1px solid #ccc; margin-right: 4px; background-color: {{ value | handleize }};"
          ></span>
        {%- endfor -%}
      </div>
    {%- endif -%}
  {%- endfor -%}

  {%- render 'velora-stock-badge', product: card_product -%}
</article>
```

Commit `velora-product-card.liquid` (after removing temporary `day24-grid-test.liquid` when done testing, or keeping it until Day 25):
```bash
cd velora-theme
git add snippets/velora-product-card.liquid
git commit -m "Day 24: Reusable velora-product-card with isolated render scope and swatches"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `{% include 'card' %}` from old 2019 YouTube tutorials.  
  **Fix:** Always use `{% render 'card', card_product: product %}`. `include` is deprecated and flagged by `shopify theme check`.
- **Mistake:** Expecting a variable defined outside `{% render %}` to exist inside the snippet automatically.  
  **Fix:** Pass every needed variable explicitly as an argument to `{% render %}`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Collection Handle Check:** On `http://127.0.0.1:9292`, verify your `new-arrivals` cards appear. If you see `"No products found in this collection yet."`, open **Shopify Admin → Collections → New Arrivals → Search engine listing** to verify the exact URL handle.
2. **Swatch Inspection:** Right-click a swatch dot → **Inspect** in Chrome DevTools **Elements** tab and confirm `title="Black"` (or your color name) and `background-color` rendered properly.
3. **Clickable Link Check:** Click a card title and confirm it navigates to `/products/...` for that exact product.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Reusable product cards (`snippets/velora-product-card.liquid`) are the backbone of every Shopify theme—one clean snippet powers Homepage grids, Collection pages, Search results, and Related Products. Using `{% render %}` prevents variable leaks across sections that cause hard-to-debug pricing or badge bugs.
- **3-Question Quick Quiz:**
  1. Why should you always use `{% render %}` instead of `{% include %}` in modern Shopify themes?
  2. Inside a `{% for %}` loop, when does the `{% else %}` block run?
  3. Which Liquid object gives you `forloop.first` and `forloop.index` inside a loop?

<details>
<summary>Check Quiz Answers</summary>

1. `{% include %}` is deprecated and leaks parent variables into snippets; `{% render %}` creates an isolated scope where you explicitly pass only the variables the snippet needs.
2. It runs when the looped collection or array is empty (0 items).
3. The built-in `forloop` helper object.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `snippets/velora-product-card.liquid` renders a collection grid via `{% render %}` with isolated scope and color swatches. | Open a populated collection on `127.0.0.1:9292` at `1280px` and inspect cards + swatches. |
| **Mobile (375px)** | Collection cards and color swatch dots wrap cleanly without overflowing `375px`. | Inspect the collection grid and swatches in DevTools at `375px`. |
| **Edge / Error Case** | An empty collection hits the `{% else %}` fallback message cleanly, and `{% render %}` does not leak outer loop variables. | Preview an empty collection (or `limit: 0` test) to verify the `{% else %}` fallback renders. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 24: Create reusable velora-product-card snippet and swatches"
```

#### 6. End-of-Day Checklist
- [ ] Created `snippets/velora-product-card.liquid` using isolated `{% render %}` scope.
- [ ] Looped over a real VELORA collection with `{% for %}` and `{% else %}` fallback.
- [ ] Built Color Swatch loop using `options_with_values` in the solo challenge.
- [ ] Committed Day 24 work to Git.

---

### Day 25 — Pagination, Money Filters & Image Filters

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `{% paginate %}` (50-item limit), cents-based Money Filters, and 2026 `image_url | image_tag` (vs. deprecated `img_url`).
- **0:40–1:00 (20m) — Official Docs:** Skim [Liquid `image_url`](https://shopify.dev/docs/api/liquid/filters/image_url) and [`image_tag`](https://shopify.dev/docs/api/liquid/filters/image_tag).
- **1:00–2:40 (100m) — Build:** Upgrade `velora-product-card.liquid` to render responsive `image_url | image_tag` with `widths`, `sizes`, `loading: 'lazy'`, `placeholder_svg_tag` fallback, and `compare_at_price` display.
- **2:40–3:20 (40m) — Solo Practice:** Add **Hover Second-Image Swap** (`card_product.images[1]`) inside `velora-product-card.liquid`.
- **3:20–3:45 (25m) — Debug & Test:** Inspect the rendered `<img>` in Chrome DevTools Elements panel to verify Shopify generated `srcset`, `width`, `height`, and `loading="lazy"`.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 25 responsive image & money filter upgrades to Git.

**Files & Tools Needed Today:**
- **Files Edited:** `velora-theme/snippets/velora-product-card.liquid`
- **Browser & DevTools:** Chrome at `http://127.0.0.1:9292` → DevTools **Elements** tab (inspecting `<img>` attributes)
- **Docs:** [Liquid `image_url`](https://shopify.dev/docs/api/liquid/filters/image_url) · [Liquid `image_tag`](https://shopify.dev/docs/api/liquid/filters/image_tag)

#### 1. Plain-English Explanation & Key Terms Glossary
- **`{% paginate %}` (Why You Can't Load 500 Products at Once):**  
  Shopify limits `for` loops to 50 items per page so servers stay fast. Wrapping a collection loop in `{% paginate collection.products by 12 %}` splits a big catalog into fast pages (`Page 1, 2, 3`) and gives you `{{ paginate | default_pagination }}` for page links!
- **Money Filters:**  
  Shopify stores prices in **cents** (`3800`, not `38.00`).
  - `{{ 3800 | money }}` → `$38.00`
  - `{{ 3800 | money_without_trailing_zeros }}` → `$38`
  - `{{ 3800 | money_with_currency }}` → `$38.00 USD`
- **2026 Image Filters (`image_url` + `image_tag`):**  
  Old themes used `img_url` (deprecated!). Modern 2026 Shopify uses **`image_url`** + **`image_tag`**, which automatically generates responsive `srcset`, `width`, `height` (preventing layout shift / CLS!), and `loading="lazy"`.

**Key Terms Glossary:**
- **`{% paginate %}`:** Splits large collections/articles into pages of up to 50 items.
- **`money` Filter:** Formats integer cents into the store's active currency format.
- **`image_url` + `image_tag`:** Modern Shopify filters that output responsive `<img srcset="..." width="..." height="...">`.
- **CLS (Cumulative Layout Shift):** Visual jumping when images load without `width`/`height` attributes (`image_tag` prevents this automatically).
- **`placeholder_svg_tag`:** Renders a clean built-in Shopify SVG placeholder when a product has no image.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[500 Products] --> [paginate by 12] --> [Page 1 (12 cards)] + [Previous / 1 2 3 / Next]
[featured_image] --> [| image_url: width: 800 | image_tag] --> [<img srcset="300w, 500w, 800w" width height>]
```
Think of **`{% paginate %}`** like splitting a 500-page book into 12-page chapters so shoppers don't have to download the whole book at once. Meanwhile, **`image_url | image_tag`** acts like a smart photo printer that automatically hands phones a small `300w` image and desktops a crisp `800w` image, with exact `width` and `height` tags so the page never jumps while loading.

#### 2. Real Example / Code / Exact Clicks
```liquid
{%- paginate collection.products by 12 -%}
  <div class="velora-grid">
    {%- for product in collection.products -%}
      <article class="velora-card">
        {%- if product.featured_image != blank -%}
          {{
            product.featured_image
            | image_url: width: 800
            | image_tag:
              widths: '300, 500, 800',
              sizes: '(min-width: 1024px) 25vw, 50vw',
              loading: 'lazy',
              alt: product.featured_image.alt | default: product.title
          }}
        {%- else -%}
          {{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}
        {%- endif -%}
        <h3>{{ product.title | escape }}</h3>
        <p>{{ product.price | money_without_trailing_zeros }}</p>
      </article>
    {%- endfor -%}
  </div>

  {%- if paginate.pages > 1 -%}
    <nav class="pagination" aria-label="Pagination">
      {{ paginate | default_pagination }}
    </nav>
  {%- endif -%}
{%- endpaginate -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- paginate collection.products by 12 -%}`: Splits the collection into pages of 12 products so the server stays fast even on huge catalogs.
- `product.featured_image | image_url: width: 800`: Builds a Shopify CDN URL for the product's main photo scaled to 800px wide.
- `| image_tag: widths: '300, 500, 800', sizes: '...', loading: 'lazy'`: Wraps that URL in a complete `<img>` tag with responsive `srcset` sizes, automatic `width`/`height` attributes, and lazy loading.
- `alt: product.featured_image.alt | default: product.title`: Uses the image's alt text if set, or falls back (`| default:`) to the product title for accessibility.
- `{{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}`: Displays a clean built-in Shopify SVG silhouette if a product has no photo yet.
- `{{ paginate | default_pagination }}`: Automatically prints `← Previous 1 2 3 Next →` links whenever `paginate.pages > 1`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Update `velora-theme/snippets/velora-product-card.liquid` to render responsive images, `placeholder_svg_tag`, and Compare-at pricing:
   ```liquid
   <article class="velora-card">
     <a href="{{ card_product.url }}">
       <div class="velora-card__media">
         {%- if card_product.featured_image != blank -%}
           {{
             card_product.featured_image
             | image_url: width: 800
             | image_tag:
               widths: '300, 500, 800',
               sizes: '(min-width: 1024px) 25vw, 50vw',
               loading: 'lazy',
               alt: card_product.featured_image.alt | default: card_product.title
           }}
         {%- else -%}
           {{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}
         {%- endif -%}
       </div>
       <h3>{{ card_product.title | escape }}</h3>
       <p>
         <span>{{ card_product.price | money }}</span>
         {%- if card_product.compare_at_price > card_product.price -%}
           <s>{{ card_product.compare_at_price | money }}</s>
         {%- endif -%}
       </p>
     </a>
     {%- render 'velora-stock-badge', product: card_product -%}
   </article>
   ```
2. Open `http://127.0.0.1:9292`, right-click a rendered product image → **Inspect**, and verify the `<img>` element in DevTools **Elements** includes `srcset="... 300w, ... 500w, ... 800w"`, `width`, `height`, and `loading="lazy"`.

**Expected Output / How to Verify It Worked:**
- Product cards render crisp Nano Banana photos with `srcset="... 300w, ... 500w, ... 800w"` in the DOM.
- Sale items show both the current price and the crossed-out compare-at price.

#### 3b. Exact Expected Terminal / Browser Output
Inspecting a rendered card's `<img>` and price in Chrome DevTools **Elements** at `http://127.0.0.1:9292`:
```html
<img
  src="//velora-fashion-dev.myshopify.com/cdn/shop/files/trench-coat.jpg?v=...&width=800"
  srcset="//.../trench-coat.jpg?...&width=300 300w, //.../trench-coat.jpg?...&width=500 500w, //.../trench-coat.jpg?...&width=800 800w"
  sizes="(min-width: 1024px) 25vw, 50vw"
  loading="lazy"
  width="800"
  height="1067"
  alt="VELORA Wool Trench Coat"
>
<p><span>$220.00</span><s>$260.00</s></p>
```

#### 4. 40-Minute Solo Practice Challenge
Add **Hover Second-Image Swap** in `velora-product-card.liquid`:
- Check `{% if card_product.images.size > 1 %}`.
- Render `card_product.images[1]` with `image_url: width: 800 | image_tag: loading: 'lazy', class: 'card-img-secondary'` so CSS can fade it in on hover!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Update `.velora-card__media` inside `velora-theme/snippets/velora-product-card.liquid`:
```liquid
<div class="velora-card__media" style="position: relative; overflow: hidden;">
  {%- if card_product.featured_image != blank -%}
    {{
      card_product.featured_image
      | image_url: width: 800
      | image_tag:
        widths: '300, 500, 800',
        sizes: '(min-width: 1024px) 25vw, 50vw',
        loading: 'lazy',
        class: 'card-img-primary',
        alt: card_product.featured_image.alt | default: card_product.title
    }}
    {%- if card_product.images.size > 1 -%}
      {{
        card_product.images[1]
        | image_url: width: 800
        | image_tag:
          widths: '300, 500, 800',
          sizes: '(min-width: 1024px) 25vw, 50vw',
          loading: 'lazy',
          class: 'card-img-secondary',
          alt: card_product.images[1].alt | default: card_product.title
      }}
    {%- endif -%}
  {%- else -%}
    {{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}
  {%- endif -%}
</div>
```

2. Add this hover swap CSS (e.g., in `assets/velora-custom.css` or a `<style>` tag during testing):
```css
.velora-card__media .card-img-secondary {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition: opacity 0.25s ease;
}
.velora-card:hover .card-img-secondary {
  opacity: 1;
}
```

3. Commit your Day 25 changes:
```bash
cd velora-theme
git add snippets/velora-product-card.liquid
git commit -m "Day 25: Responsive image_url/image_tag, money filters, and hover swap"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using deprecated `| img_url: '800x'` instead of `| image_url: width: 800 | image_tag`.  
  **Fix:** Always use `image_url` + `image_tag` in 2026; `img_url` is deprecated.
- **Mistake:** Putting `loading="lazy"` on the **Hero** (above-the-fold) image.  
  **Fix:** Lazy-load images *below* the fold (`product cards`), never the main Hero banner (`fetchpriority: 'high'`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Inspect `<img>` Attributes:** Right-click a product card photo on `http://127.0.0.1:9292` → **Inspect**. Confirm the `<img>` tag has `srcset` (`300w`, `500w`, `800w`), `width`, `height`, `loading="lazy"`, and a non-empty `alt`.
2. **Hover Swap Check:** Hover your mouse over a product with 2+ gallery images and verify `card-img-secondary` fades in smoothly without shifting the card height.
3. **Price & Strikethrough Check:** Verify a Sale item displays both the current price and `<s>$48.00</s>` strikethrough price.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Unoptimized images and layout shifts (CLS) destroy mobile Core Web Vitals and Google ad quality scores. Using `image_url | image_tag` with `widths` and `sizes` lets Shopify's CDN serve the exact right image size per device while automatically adding `width` and `height` to prevent page jumping.
- **3-Question Quick Quiz:**
  1. Why is `image_url | image_tag` preferred over the older `img_url` filter?
  2. Why should you NEVER put `loading="lazy"` on an above-the-fold Hero banner image?
  3. How does Shopify store prices in Liquid (for example, `$38.00`), and which filter formats it for display?

<details>
<summary>Check Quiz Answers</summary>

1. `img_url` is deprecated; `image_url | image_tag` automatically generates responsive `srcset`, `width`, and `height` attributes (preventing Cumulative Layout Shift).
2. Lazy-loading the Hero image delays the Largest Contentful Paint (LCP) because the browser waits to fetch it instead of loading it immediately with `fetchpriority: 'high'`.
3. Shopify stores prices in integer **cents** (`3800`), and the `| money` (or `| money_without_trailing_zeros`) filter formats it into the store's currency string (`$38.00`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Product cards output responsive `srcset` via `image_url | image_tag`, formatted `money`, and hover second-image swap. | Inspect `<img>` `srcset` in DevTools Elements and hover a 2+ image product card at `1280px`. |
| **Mobile (375px)** | Browser selects an appropriately sized `srcset` candidate for `375px` without oversized image downloads. | Check DevTools Network **Img** tab at `375px` to verify responsive image sizing. |
| **Edge / Error Case** | A product with `0` images renders `placeholder_svg_tag`, and a 1-image product skips second-image hover swap cleanly. | Test a product with no featured image (or `media.size == 1`) and verify no broken `<img>` tags. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 25: Add responsive image_tag, money filters, and hover swap"
```

#### 6. End-of-Day Checklist
- [ ] Product cards render responsive `srcset` images via `image_url | image_tag`.
- [ ] Added `placeholder_svg_tag` fallback for products without images.
- [ ] Used `money` / `money_without_trailing_zeros` properly.
- [ ] Implemented hover second-image swap in the solo challenge.
- [ ] Committed Day 25 work to Git.

---

### Day 26 — Shopify Forms (`{% form %}`)

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on why `{% form %}` is required (security tokens, `form.posted_successfully?`, `form.errors`) and the 4 main Shopify form types.
- **0:40–1:00 (20m) — Official Docs:** Skim [Liquid `form` tag](https://shopify.dev/docs/api/liquid/tags/form).
- **1:00–2:40 (100m) — Build:** Create `snippets/velora-newsletter-form.liquid` (`{% form 'customer' %}`) and `snippets/velora-add-to-cart.liquid` (`{% form 'product', product %}`), and test newsletter signup in `shopify theme dev`.
- **2:40–3:20 (40m) — Solo Practice:** Build `snippets/velora-contact-form.liquid` using `{% form 'contact' %}` with Name, Email, Order Number, and Message fields.
- **3:20–3:45 (25m) — Debug & Test:** Submit a test email in the newsletter form and verify the new customer tagged `newsletter` appears in **Shopify Admin → Customers**.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit all 3 form snippets to Git.

**Files & Tools Needed Today:**
- **Files Created:** `velora-theme/snippets/velora-newsletter-form.liquid`, `velora-theme/snippets/velora-add-to-cart.liquid`, `velora-theme/snippets/velora-contact-form.liquid`
- **Admin Page:** **Shopify Admin → Customers** (to verify newsletter signups)
- **Local Preview URL:** `http://127.0.0.1:9292`
- **Docs:** [Liquid `form` tag](https://shopify.dev/docs/api/liquid/tags/form)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why You Can't Write Plain `<form action="/cart/add">` Without `{% form %}`:**  
  Shopify protects stores from spam, bots, and invalid submissions using hidden security tokens (`form_type`, `utf8`). The **`{% form 'type' %} ... {% endform %}`** tag automatically generates the exact `<form>` tag, hidden security inputs, and gives you `form.posted_successfully?` and `form.errors`!
- **The 4 Main Shopify Form Types:**
  1. `{% form 'product', product %}` — Add-to-Cart form on product pages.
  2. `{% form 'customer' %}` — Newsletter signup form.
  3. `{% form 'contact' %}` — Contact Us form.
  4. `{% form 'cart' %}` — Cart page update/checkout form.

**Key Terms Glossary:**
- **`{% form %}`:** Liquid tag generating a Shopify-authenticated `<form>` element.
- **`form.posted_successfully?`:** Boolean that is `true` after a valid form submission.
- **`form.errors`:** Error object rendered cleanly via `{{ form.errors | default_errors }}`.
- **`contact[email]`:** Required `name` attribute format for Shopify customer and contact form inputs.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[{% form 'customer' %}] --> [Injects hidden security tokens] --> [User submits email]
  --> [Success: form.posted_successfully? == true] | [Error: form.errors | default_errors]
```
Think of **`{% form %}`** like mailing a letter in an official stamped envelope instead of a plain scrap of paper: Shopify automatically slips hidden anti-spam security stamps (`form_type`, `utf8`) inside the envelope so the server trusts the submission, saves the subscriber in **Admin → Customers**, and gives you `form.posted_successfully?` to show a thank-you note.

#### 2. Real Example / Code / Exact Clicks
```liquid
{%- comment -%} snippets/velora-newsletter-form.liquid {%- endcomment -%}
{%- form 'customer', class: 'velora-newsletter-form' -%}
  <input type="hidden" name="contact[tags]" value="newsletter" />

  {%- if form.posted_successfully? -%}
    <p class="form-success" role="status">
      Welcome to VELORA! Check your inbox for 10% off.
    </p>
  {%- endif -%}

  {%- if form.errors -%}
    <div class="form-error" role="alert">
      {{ form.errors | default_errors }}
    </div>
  {%- endif -%}

  <label for="NewsletterEmail" class="visually-hidden">Email address</label>
  <input
    id="NewsletterEmail"
    type="email"
    name="contact[email]"
    value="{{ form.email }}"
    placeholder="Enter your email"
    required
  />
  <button type="submit">Subscribe</button>
{%- endform -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- form 'customer', class: 'velora-newsletter-form' -%}`: Tells Shopify to output a `<form>` wired to the store's Customer/Newsletter endpoint, complete with hidden security tokens.
- `<input type="hidden" name="contact[tags]" value="newsletter" />`: Automatically tags anyone who submits this form with `newsletter` inside Shopify Admin → Customers.
- `{%- if form.posted_successfully? -%}`: Becomes `true` right after the page reloads from a successful submission, showing the welcome message.
- `{{ form.errors | default_errors }}`: If the user entered an invalid email, prints Shopify's built-in error message.
- `name="contact[email]"`: Exact field name Shopify requires so it knows where to save the email address.
- `value="{{ form.email }}"`: Keeps the user's typed email in the box if there was a validation error so they don't have to retype it.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-theme/snippets/velora-newsletter-form.liquid` using the exact code from Section 2.
2. Create `velora-theme/snippets/velora-add-to-cart.liquid`:
   ```liquid
   {%- assign current_variant = product.selected_or_first_available_variant -%}
   {%- form 'product', product, class: 'velora-product-form' -%}
     <input type="hidden" name="id" value="{{ current_variant.id }}" />
     <button
       type="submit"
       class="btn-primary"
       {% unless current_variant.available %}disabled{% endunless %}
     >
       {%- if current_variant.available -%}
         Add to Cart
       {%- else -%}
         Sold Out
       {%- endif -%}
     </button>
   {%- endform -%}
   ```
3. Temporarily render `{% render 'velora-newsletter-form' %}` in `layout/theme.liquid`, open `http://127.0.0.1:9292`, submit a test email (e.g., `test.velora.shopper@example.com`), and then check **Shopify Admin → Customers** to confirm the customer appears with the `newsletter` tag.

**Expected Output / How to Verify It Worked:**
- Submitting the newsletter form shows `"Welcome to VELORA! Check your inbox for 10% off."`
- **Shopify Admin → Customers** lists the submitted email with the `newsletter` tag.

#### 3b. Exact Expected Terminal / Browser Output
After submitting `test.velora.shopper@example.com` in the newsletter form on `http://127.0.0.1:9292`:
```text
# Browser (after form submit redirect)
Welcome to VELORA! Check your inbox for 10% off.

# Shopify Admin -> Customers
Name / Email: test.velora.shopper@example.com
Email subscription: Subscribed
Tags: newsletter
```

#### 4. 40-Minute Solo Practice Challenge
Build a clean **Contact Form** snippet `snippets/velora-contact-form.liquid` using `{% form 'contact' %}` with fields for Name (`contact[name]`), Email (`contact[email]`), Order Number (`contact[order_number]`), and Message (`contact[body]`), plus `form.posted_successfully?` and `form.errors` handling.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-theme/snippets/velora-contact-form.liquid`:
```liquid
{%- form 'contact', id: 'VeloraContactForm', class: 'velora-contact-form' -%}
  {%- if form.posted_successfully? -%}
    <p class="form-success" role="status">
      Thank you for contacting VELORA. Our team will reply within 24 hours.
    </p>
  {%- endif -%}

  {%- if form.errors -%}
    <div class="form-error" role="alert">
      {{ form.errors | default_errors }}
    </div>
  {%- endif -%}

  <div class="field">
    <label for="ContactName">Name</label>
    <input
      id="ContactName"
      type="text"
      name="contact[name]"
      value="{{ form.name }}"
      required
    />
  </div>

  <div class="field">
    <label for="ContactEmail">Email</label>
    <input
      id="ContactEmail"
      type="email"
      name="contact[email]"
      value="{{ form.email }}"
      required
    />
  </div>

  <div class="field">
    <label for="ContactOrder">Order Number (optional)</label>
    <input
      id="ContactOrder"
      type="text"
      name="contact[order_number]"
      value="{{ form.order_number }}"
      placeholder="#1001"
    />
  </div>

  <div class="field">
    <label for="ContactBody">Message</label>
    <textarea
      id="ContactBody"
      name="contact[body]"
      rows="4"
      required
    >{{ form.body }}</textarea>
  </div>

  <button type="submit" class="btn-primary">Send Message</button>
{%- endform -%}
```

2. Commit all 3 form snippets to Git:
```bash
cd velora-theme
git add snippets/velora-newsletter-form.liquid snippets/velora-add-to-cart.liquid snippets/velora-contact-form.liquid
git commit -m "Day 26: Customer newsletter, product add-to-cart, and contact forms"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Nesting one `{% form %}` inside another `{% form %}` (browsers forbid nested forms and strip the inner one!).  
  **Fix:** Never put a newsletter form or product form inside another `<form>`.
- **Mistake:** Wrong input `name` attribute (e.g., `name="email"` instead of `name="contact[email]"` on customer/contact forms).  
  **Fix:** Shopify requires `contact[email]`, `contact[tags]`, `contact[body]`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Inspect Hidden Form Inputs:** Right-click the rendered newsletter form on `http://127.0.0.1:9292` → **Inspect**. Confirm Shopify injected `<input type="hidden" name="form_type" value="customer">` and `<input type="hidden" name="utf8" value="✓">`.
2. **Newsletter Admin Verification:** Submit `test.velora.shopper@example.com`, confirm the `"Welcome to VELORA!"` status message renders, then open **Shopify Admin → Customers** and verify that email appears with the `newsletter` tag.
3. **Nested Form Check:** In DevTools **Elements**, confirm no `<form>` tag is nested inside another `<form>`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Custom newsletter popups, footer signups, and wholesale/contact forms are bread-and-butter freelance requests. Using Shopify's native `{% form %}` tag handles CSRF tokens, spam protection, customer tagging (`contact[tags]`), and validation errors without paying for third-party form apps.
- **3-Question Quick Quiz:**
  1. Why does Shopify require `{% form 'customer' %}` instead of a plain HTML `<form>` tag?
  2. What happens in the browser if you accidentally nest one `{% form %}` inside another `{% form %}`?
  3. What exact `name` attribute must the email input use inside `{% form 'customer' %}` or `{% form 'contact' %}`?

<details>
<summary>Check Quiz Answers</summary>

1. `{% form %}` automatically generates the required action URL, hidden security inputs (`form_type`, `utf8`), and provides `form.posted_successfully?` and `form.errors`.
2. HTML forbids nested `<form>` elements, so the browser strips the inner `<form>` tag and breaks submission.
3. `name="contact[email]"`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `velora-newsletter-form`, `velora-add-to-cart`, and `velora-contact-form` render valid Shopify `{% form %}` tags and submit cleanly. | Submit the newsletter form on `127.0.0.1:9292` and verify the new customer in Shopify Admin. |
| **Mobile (375px)** | Form inputs, labels, and submit buttons stack cleanly with comfortable tap targets at `375px`. | Test all three forms in DevTools at `375px`. |
| **Edge / Error Case** | Submitting invalid email or empty required fields renders `form.errors` feedback instead of failing silently. | Submit an invalid/empty form to verify `form.errors` output and error styling. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 26: Build newsletter, add-to-cart, and contact Liquid forms"
```

#### 6. End-of-Day Checklist
- [ ] Built `snippets/velora-newsletter-form.liquid` with `{% form 'customer' %}`.
- [ ] Built `snippets/velora-add-to-cart.liquid` with `{% form 'product', product %}`.
- [ ] Built `snippets/velora-contact-form.liquid` in the solo challenge.
- [ ] Verified newsletter submission creates a customer in Shopify Admin.
- [ ] Committed Day 26 work to Git.

---

### Day 27 — Liquid Performance & Clean Code

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on TTFB, why `all_products` inside loops kills speed, nested loop risks, and `{%- -%}` whitespace control.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Theme Performance Best Practices](https://shopify.dev/docs/storefronts/themes/best-practices/performance).
- **1:00–2:40 (100m) — Build:** Audit all Week 4 snippets (`velora-stock-badge`, `velora-product-card`, `velora-newsletter-form`, `velora-add-to-cart`, `velora-contact-form`), add `{%- -%}` whitespace control, `limit:` guards, `!= blank` guards, and `@param` doc comments.
- **2:40–3:20 (40m) — Solo Practice:** Open `127.0.0.1:9292` → **View Page Source**, inspect raw HTML output from your snippets, and eliminate any empty `<div></div>` or excessive blank lines.
- **3:20–3:45 (25m) — Debug & Test:** Confirm every snippet still renders identically on Home, Collection, and Product pages after cleanup.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 27 performance & code-quality refactor to Git.

**Files & Tools Needed Today:**
- **Files Audited/Edited:** All `velora-theme/snippets/velora-*.liquid` files + `velora-theme/layout/theme.liquid`
- **Browser Tool:** Chrome → `http://127.0.0.1:9292` → Right-click → **View Page Source** (`Ctrl+U`)
- **Docs:** [Shopify Theme Performance Best Practices](https://shopify.dev/docs/storefronts/themes/best-practices/performance)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Slow Liquid Hurts Sales:**  
  Liquid runs on Shopify's servers *before* the browser even starts downloading HTML. If you write a slow nested loop (like looping through 50 products × 50 collections = 2,500 iterations), your **TTFB (Time to First Byte)** slows down and Google drops your search ranking.
- **3 Golden Rules of Fast Liquid:**
  1. **No `all_products` inside loops:** `all_products['handle']` is a slow database lookup; never call it inside a `for` loop.
  2. **Avoid `{% for %}` inside `{% for %}` on large lists:** Keep loops shallow or use `limit:`.
  3. **Whitespace Control (`{%-` and `-%}`):** Adding hyphens trims extra blank lines from generated HTML, keeping pages clean and lighter.

**Key Terms Glossary:**
- **TTFB (Time to First Byte):** How long the browser waits for the server's first byte of HTML (directly affected by Liquid speed).
- **Whitespace Control (`{%- ... -%}`):** Strips whitespace/newlines before and after Liquid tags in the output HTML.
- **`@param` Doc Comment:** Structured `{%- comment -%}` header documenting expected snippet arguments.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[{%- ... -%}] --> [Strips blank lines] --> [Compact HTML] --> [Faster TTFB]
[!= blank guard] --> [Skips empty wrappers]
```
Think of **Liquid Performance & Whitespace Control** like packing a suitcase neatly instead of tossing clothes in loose: adding hyphens (`{%- ... -%}`) squeezes out empty air (blank lines), checking `!= blank` avoids packing empty boxes (`<div></div>`), and adding `@param` notes at the top of each snippet labels every pocket so you know what goes inside.

#### 2. Real Example / Code / Exact Clicks
```liquid
{%- comment -%}
  Renders a limited featured collection grid.
  @param featured_collection {Object} - Shopify collection object
{%- endcomment -%}
{%- if featured_collection != blank and featured_collection.products_count > 0 -%}
  <div class="velora-grid">
    {%- for product in featured_collection.products limit: 8 -%}
      {%- render 'velora-product-card', card_product: product -%}
    {%- endfor -%}
  </div>
{%- endif -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- comment -%} ... @param featured_collection {Object} ... {%- endcomment -%}`: Documents what inputs the snippet expects so future developers (and you in 3 months) know immediately how to call it.
- `{%- if featured_collection != blank and featured_collection.products_count > 0 -%}`: Guard check—prevents printing an empty `<div class="velora-grid"></div>` wrapper if the collection wasn't passed or has 0 products.
- `{%- for product in featured_collection.products limit: 8 -%}`: Caps the loop at 8 items so the page never accidentally renders 500 cards at once.
- `{%- render 'velora-product-card', card_product: product -%}`: Delegates each card's HTML to the reusable `velora-product-card` snippet in an isolated scope.
- `{%-` and `-%}`: The hyphens tell Liquid to trim surrounding spaces and blank lines so the final HTML sent to shoppers is compact.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open all 6 Week 4 snippets in `velora-theme/snippets/` (`velora-stock-badge.liquid`, `velora-fit-note.liquid`, `velora-product-card.liquid`, `velora-newsletter-form.liquid`, `velora-add-to-cart.liquid`, `velora-contact-form.liquid`).
2. Add a structured `@param` comment block and `!= blank` guard at the top of each snippet. Here is the complete, whitespace-trimmed `snippets/velora-product-card.liquid`:
   ```liquid
   {%- comment -%}
     Renders a VELORA product card with responsive image, price, and stock badge.
     @param card_product {Object} - Shopify product object (required)
   {%- endcomment -%}
   {%- if card_product != blank -%}
     <article class="velora-card">
       <a href="{{ card_product.url }}">
         <div class="velora-card__media">
           {%- if card_product.featured_image != blank -%}
             {{
               card_product.featured_image
               | image_url: width: 800
               | image_tag:
                 widths: '300, 500, 800',
                 sizes: '(min-width: 1024px) 25vw, 50vw',
                 loading: 'lazy',
                 alt: card_product.featured_image.alt | default: card_product.title
             }}
           {%- else -%}
             {{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}
           {%- endif -%}
         </div>
         <h3>{{ card_product.title | escape }}</h3>
         <p>
           <span>{{ card_product.price | money }}</span>
           {%- if card_product.compare_at_price > card_product.price -%}
             <s>{{ card_product.compare_at_price | money }}</s>
           {%- endif -%}
         </p>
       </a>
       {%- render 'velora-stock-badge', product: card_product -%}
     </article>
   {%- endif -%}
   ```
3. Replace any remaining `{% ... %}` tags inside your custom snippets with `{%- ... -%}` so multi-line logic blocks don't emit blank lines.
4. Remove any temporary `{% render 'day24-grid-test' %}` or test lines you added to `layout/theme.liquid` during Days 23–26 so `layout/theme.liquid` is clean.

**Expected Output / How to Verify It Worked:**
- View Page Source shows compact, readable HTML with zero large blocks of empty blank lines.
- Every custom snippet has a clean `@param` header comment and `!= blank` guard.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome **View Page Source** (`Ctrl+U`) on `http://127.0.0.1:9292` after trimming whitespace and removing temporary test renders:
```html
<!-- Clean, compact HTML with no giant gaps of blank lines -->
<article class="velora-card">
  <a href="/products/velora-wool-trench-coat">
    <div class="velora-card__media"><img ...></div>
    <h3>VELORA Wool Trench Coat</h3>
    <p><span>$220.00</span><s>$260.00</s></p>
  </a><span class="badge badge--sale">Save $40.00</span>
</article>
```

#### 4. 40-Minute Solo Practice Challenge
Open your `127.0.0.1:9292` preview, right-click → **View Page Source**, and inspect the raw HTML output of your snippets. Clean up any messy extra indentation or empty `<div></div>` tags by adding `{%-` / `-%}` and `!= blank` checks.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `velora-theme/snippets/velora-product-card.liquid`, guard `.velora-card__swatches` with `{%- capture swatches_html -%}` so an empty `<div class="velora-card__swatches"></div>` is NEVER printed for products without a `Color` option:
```liquid
{%- capture swatches_html -%}
  {%- for option in card_product.options_with_values -%}
    {%- if option.name == 'Color' -%}
      {%- for value in option.values -%}
        <span
          class="swatch-dot"
          title="{{ value | escape }}"
          style="display: inline-block; width: 12px; height: 12px; border-radius: 50%; border: 1px solid #ccc; margin-right: 4px; background-color: {{ value | handleize }};"
        ></span>
      {%- endfor -%}
    {%- endif -%}
  {%- endfor -%}
{%- endcapture -%}
{%- assign swatches_clean = swatches_html | strip -%}
{%- if swatches_clean != blank -%}
  <div class="velora-card__swatches" aria-label="Available colors">
    {{ swatches_clean }}
  </div>
{%- endif -%}
```

2. Commit your Day 27 refactor:
```bash
cd velora-theme
git add snippets/ layout/theme.liquid
git commit -m "Day 27: Whitespace control, @param docs, and blank-wrapper guards"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Looping over `collections['all'].products` without `paginate` or `limit` on a store with thousands of products.  
  **Fix:** Always use `{% paginate %}` or `limit:`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **View Page Source Audit:** On `http://127.0.0.1:9292`, press `Ctrl+U` (**View Page Source**), search (`Ctrl+F`) for `velora-card`, and confirm there are no 10-line gaps of blank whitespace or empty `<div class="velora-card__swatches"></div>` elements.
2. **`layout/theme.liquid` Cleanliness Check:** Run `git diff layout/theme.liquid` inside `velora-theme/` to confirm all temporary Days 23–26 test `{% render %}` lines have been removed.
3. **Snippet Guard Check:** Confirm every custom snippet starts with a `{%- comment -%}` `@param` block and a `!= blank` guard where applicable.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Speed optimization audits on Shopify stores frequently uncover slow Liquid loops (like calling `all_products` inside a `for` loop) that spike server Time to First Byte (TTFB). Writing bounded loops (`limit:` / `paginate`) and clean whitespace-trimmed Liquid keeps stores fast as catalogs grow.
- **3-Question Quick Quiz:**
  1. What does **TTFB (Time to First Byte)** measure, and how does Liquid affect it?
  2. Why should you never call `all_products['handle']` inside a `{% for %}` loop?
  3. What do the hyphens in `{%-` and `-%}` do to the generated HTML?

<details>
<summary>Check Quiz Answers</summary>

1. TTFB measures how long the browser waits for the server's first byte of HTML; since Liquid runs on Shopify's servers before sending HTML, slow nested Liquid loops directly increase TTFB.
2. `all_products` performs a separate store lookup each time—calling it inside a loop can trigger dozens of slow lookups and even hit Shopify's lookup limits.
3. They strip leading and trailing whitespace/newlines around the Liquid tag so the final HTML doesn't contain excessive blank lines.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | All Week 4 snippets use `!= blank`, `limit:`, `{%- -%}` whitespace control, and `@param` docblocks with identical visual output. | Open **View Page Source** on `127.0.0.1:9292` and confirm clean HTML without excessive blank lines. |
| **Mobile (375px)** | Whitespace and Liquid refactoring preserves exact `375px` mobile layout and card spacing. | Compare mobile storefront rendering in DevTools at `375px` before and after cleanup. |
| **Edge / Error Case** | Passing `blank` or `nil` optional parameters to a snippet does not render empty HTML wrappers (`<div></div>`). | Inspect View Page Source on a product missing optional metafields/tags to confirm empty wrappers are skipped. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 27: Optimize Liquid whitespace, blank checks, and param docs"
```

#### 6. End-of-Day Checklist
- [ ] Audited all Week 4 snippets for `limit:`, `!= blank`, and clean `{%- -%}` whitespace control.
- [ ] Added `@param` documentation comments to each snippet.
- [ ] Verified clean HTML output in View Page Source.
- [ ] Committed Day 27 work to Git.

---

### Day 28 — Week 4 Review & Theme Check

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `shopify theme check` and why Theme Store / agency CI pipelines treat `0 errors` as mandatory.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Theme Check](https://shopify.dev/docs/storefronts/themes/tools/theme-check).
- **1:00–2:40 (100m) — Build:** Run `shopify theme check` on `velora-theme/`, inspect every error/warning in your custom `velora-*.liquid` files, fix all offenses, and commit clean Week 4 code.
- **2:40–3:20 (40m) — Solo Practice:** Deliberately inject 3 classic mistakes (`{% include %}`, `img_url`, unclosed `{% if %}`) in a temporary snippet, run `shopify theme check` to learn its output, then delete it and re-verify a clean pass.
- **3:20–3:45 (25m) — Debug & Test:** Re-run `shopify theme check` and verify `0 errors` across your custom snippets.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit your verified Week 4 milestone (`git commit -m "Complete Week 4: Clean VELORA Liquid snippets passing Theme Check"`).

**Files & Tools Needed Today:**
- **CLI Tools:** `shopify theme check`, `shopify theme check --auto-fix`, `git`
- **Project Folder:** `velora-theme/` (specifically `snippets/velora-*.liquid`)
- **Docs:** [Shopify Theme Check](https://shopify.dev/docs/storefronts/themes/tools/theme-check)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is `shopify theme check`?**  
  **Theme Check** is Shopify's official automated linter for themes. Think of it as a strict senior Shopify reviewer built into your terminal: it scans every `.liquid`, `.json`, and `.js` file for deprecated tags (`include`, `img_url`), missing `alt` text, performance bugs, syntax errors, and missing translations—before you ever push to a live store!

**Key Terms Glossary:**
- **Linter:** Automated static-analysis tool that flags bugs, deprecated code, and style violations.
- **`shopify theme check`:** Official Shopify CLI command that lints an entire theme.
- **`--auto-fix`:** Flag that automatically fixes safe formatting/simple offenses.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[velora-theme/*.liquid] --> [shopify theme check] --> [0 Offenses] --> [git commit]
                                                   --> [Errors/Warnings] --> [Fix or --auto-fix]
```
Think of **`shopify theme check`** like a spellchecker and safety inspector for Shopify themes: before you hand your theme to a client or commit to Git, it reads every `.liquid` file and catches old deprecated tags (`include`, `img_url`), missing `alt` text, and syntax typos automatically.

#### 2. Real Example / Code / Exact Clicks
```bash
# Run Theme Check across the entire velora-theme/ folder
cd velora-theme
shopify theme check

# Auto-fix safe formatting/simple issues
shopify theme check --auto-fix
```

**Line-by-Line Plain-English Walkthrough:**
- `cd velora-theme`: Moves your terminal into the root of your Shopify theme folder (where `assets/`, `snippets/`, and `templates/` live).
- `shopify theme check`: Scans every file in the theme against Shopify's official ruleset and prints a report of any errors, warnings, and exact file/line numbers.
- `shopify theme check --auto-fix`: Automatically repairs safe formatting or simple lint issues for you, leaving only logic/manual fixes for you to review.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your terminal inside `velora-theme/` and run:
   ```bash
   shopify theme check
   ```
2. Read every `ERROR` or `WARNING` in the files you created this week (`snippets/velora-*.liquid`), and fix any flagged issues (or run `shopify theme check --auto-fix` for formatting).
3. Re-run `shopify theme check` to confirm **0 offenses** in your custom snippets.
4. Commit your Week 4 milestone:
   ```bash
   git add .
   git commit -m "Complete Week 4: Clean VELORA Liquid snippets passing Theme Check"
   ```

**Expected Output / How to Verify It Worked:**
- Terminal output lists **0 offenses** in all `snippets/velora-*.liquid` files.
- `git status` is clean after committing.

#### 3b. Exact Expected Terminal / Browser Output
Inside `velora-theme/` when running `shopify theme check` and checking `git status`:
```text
$ shopify theme check
Checking ...
0 errors, 0 warnings in snippets/velora-*.liquid

$ git status
On branch main
nothing to commit, working tree clean
```

#### 4. 40-Minute Solo Practice Challenge
Intentionally introduce 3 classic mistakes into a temporary test snippet (`{% include 'velora-product-card' %}`, `{{ product.featured_image | img_url: '400x' }}`, and an unclosed `{% if %}`), run `shopify theme check`, read the exact error messages (`DeprecatedTag`, `DeprecatedFilter`, `LiquidSyntaxError`), then delete the test snippet and re-run `shopify theme check` to confirm a clean pass.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-theme/snippets/day28-broken-test.liquid`:
```liquid
{% include 'velora-product-card' %}
{{ product.featured_image | img_url: '400x' }}
{% if product.available %}
  <span>In stock</span>
```

2. Run `shopify theme check` in `velora-theme/`:
```bash
shopify theme check
```
You will see 3 exact offenses reported against `snippets/day28-broken-test.liquid`:
- `DeprecatedTag`: `include` is deprecated; use `render` instead.
- `DeprecatedFilter`: `img_url` is deprecated; use `image_url` instead.
- `LiquidSyntaxError` (or `SyntaxError`): Unclosed `{% if %}` tag.

3. Delete the temporary file and re-verify a clean pass:
```bash
rm snippets/day28-broken-test.liquid
shopify theme check
```
(On Windows PowerShell: `Remove-Item snippets\day28-broken-test.liquid; shopify theme check`).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Ignoring `shopify theme check` warnings because "the page still loads."  
  **Fix:** Shopify Theme Store, CI pipelines, and senior tech leads reject themes with Theme Check errors. Treat `0 errors` as mandatory.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Theme Check:** Run `shopify theme check` inside `velora-theme/` and confirm zero offenses appear under `snippets/velora-*.liquid`.
2. **Verify Temporary Test Deleted:** Confirm `snippets/day28-broken-test.liquid` does not appear in `git status`.
3. **Verify Milestone Commit:** Run `git log -1` and confirm `"Complete Week 4: Clean VELORA Liquid snippets passing Theme Check"` is recorded on a clean working tree.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies and Shopify Plus merchants run `shopify theme check` in automated CI/CD pipelines before deploying to production. Passing Theme Check with `0 errors` guarantees your custom Liquid has no deprecated tags, syntax bugs, or obvious performance traps.
- **3-Question Quick Quiz:**
  1. What does `shopify theme check` do?
  2. Which flag lets `shopify theme check` automatically fix safe formatting or simple lint issues?
  3. Name two deprecated Liquid constructs that Theme Check flags immediately.

<details>
<summary>Check Quiz Answers</summary>

1. It runs Shopify's official static-analysis linter across `.liquid`, `.json`, and `.js` files to catch syntax errors, deprecated tags/filters, and performance/accessibility issues.
2. `--auto-fix` (`shopify theme check --auto-fix`).
3. `{% include %}` (replaced by `{% render %}`) and `| img_url` (replaced by `| image_url`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `shopify theme check` passes with zero errors/warnings on Week 4 snippets and pages render cleanly on `127.0.0.1:9292`. | Run `shopify theme check` in `velora-theme/` and inspect Home, Collection, and Product pages at `1280px`. |
| **Mobile (375px)** | All Week 4 Liquid components (cards, badges, swatches, forms) pass visual QA at `375px`. | Walk through Home, Collection, and Product pages in DevTools at `375px`. |
| **Edge / Error Case** | Intentional Theme Check violation (e.g., unused `assign` or deprecated filter) is flagged by `shopify theme check` and resolved cleanly. | Verify `shopify theme check` reports `0` errors across all custom `snippets/velora-*.liquid` files. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 28: Pass shopify theme check and finalize Week 4 Liquid"
```

#### 6. End-of-Day Checklist
- [ ] Ran `shopify theme check` on `velora-theme/`.
- [ ] Fixed all errors/warnings in Week 4 custom snippets.
- [ ] Tested Theme Check error detection in the solo challenge.
- [ ] Committed Week 4 Liquid work to Git.
