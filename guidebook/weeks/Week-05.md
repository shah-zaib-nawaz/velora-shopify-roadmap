# Week 05 (Days 29–35): Theme Directories, JSON Templates, Schemas, Locales, CLI & Theme Check
**Phase:** Phase 03 — Shopify Liquid & Theme Architecture  
**Goal:** Master **Online Store 2.0 / Horizon Theme Architecture**—all 8 theme directories, JSON templates, Section Groups, `{% schema %}` settings, Dynamic Sources, `locales/*.json` translations, GitHub Actions CI (`Shopify/theme-check-action`), and safe Git + unpublished preview workflows.  
**Official Docs:** [Shopify Theme Architecture](https://shopify.dev/docs/storefronts/themes/architecture) · [Section Schema](https://shopify.dev/docs/storefronts/themes/architecture/sections/section-schema) · [Theme Check GitHub Action](https://shopify.dev/docs/storefronts/themes/tools/theme-check/github-action)

---

### Day 29 — Every Theme Directory Explained

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 to memorize all 8 standard Shopify theme directories (`assets/`, `blocks/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/`, `templates/`) and what belongs in each.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Theme Architecture Overview](https://shopify.dev/docs/storefronts/themes/architecture).
- **1:00–2:40 (100m) — Build:** Inspect every one of the 8 directories inside `velora-theme/`, locate `{{ content_for_header }}` and `{{ content_for_layout }}` in `layout/theme.liquid`, inspect `config/settings_schema.json` + `settings_data.json`, and create `velora-theme/ARCHITECTURE.md`.
- **2:40–3:20 (40m) — Solo Practice:** Complete the 8-task "Where Does It Go?" mapping drill in Section 4 and verify each against real files in Horizon.
- **3:20–3:45 (25m) — Debug & Test:** Run `shopify theme check` to ensure `ARCHITECTURE.md` or inspections didn't introduce any unintended changes.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `velora-theme/ARCHITECTURE.md` (`git add ARCHITECTURE.md && git commit -m "Day 29: Document Horizon 8-directory theme architecture"`).

**Files & Tools Needed Today:**
- **Project Folder:** `velora-theme/` (inspecting `assets/`, `blocks/`, `config/`, `layout/theme.liquid`, `locales/`, `sections/`, `snippets/`, `templates/`)
- **File Created:** `velora-theme/ARCHITECTURE.md`
- **CLI Tools:** `shopify theme check`, `git status`
- **Docs:** [Shopify Theme Architecture Overview](https://shopify.dev/docs/storefronts/themes/architecture)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Folder Structure Matters:**  
  Shopify themes are NOT free-form folders—Shopify expects **exact folder names** at the root of `velora-theme/`. If you put a section inside `snippets/` or a CSS file inside `templates/`, Shopify ignores it or throws an error.
- **All 8 Standard Shopify Theme Directories (House Analogy):**
  1. **`assets/`** — Static files: CSS, JS, fonts, icons, SVGs (`velora-custom.css`).
  2. **`blocks/`** — Reusable **Theme Blocks** (modern Horizon architecture! Standalone modular blocks like buttons, headings, product cards).
  3. **`config/`** — Global theme settings (`settings_schema.json` = the options panel; `settings_data.json` = the merchant's saved values like brand colors).
  4. **`layout/`** — The outer picture frame (`theme.liquid`) wrapping every page (`<head>`, header, `{{ content_for_layout }}`, footer).
  5. **`locales/`** — Translation dictionaries (`en.default.json`, `fr.json`) so every button/label can be translated.
  6. **`sections/`** — Full-width page bands (`hero.liquid`, `featured-collection.liquid`) that merchants can add, reorder, and customize in the Theme Editor.
  7. **`snippets/`** — Small reusable Liquid helpers (`velora-product-card.liquid`) rendered with `{% render %}` (never visible directly in the Theme Editor).
  8. **`templates/`** — Page blueprints (`index.json`, `product.json`, `collection.json`, `404.json`) listing which sections appear on each page type.

**Key Terms Glossary:**
- **`layout/theme.liquid`:** Master wrapper template rendered on almost every storefront page.
- **`{{ content_for_header }}`:** Mandatory `<head>` tag where Shopify injects analytics, pixels, and app scripts.
- **`{{ content_for_layout }}`:** Mandatory `<main>` tag where Shopify renders the active page's template sections.
- **`blocks/` (Theme Blocks):** Horizon's modular block files reusable across multiple sections.
- **`config/settings_schema.json` vs `settings_data.json`:** `schema` defines available global settings; `data` stores the merchant's chosen values.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[layout/theme.liquid (Picture Frame)]
        │
        ├──► [templates/*.json (Room Blueprint)] ──► [sections/ & blocks/ (Furniture)]
        │                                                    │
        └──► [config/ & locales/ (Paint & Labels)] ◄─────────┘
```
Think of a Shopify theme like a LEGO house kit with strictly labeled storage bins. `layout/theme.liquid` is the outer baseplate, `templates/` is the instruction booklet saying which rooms go where, and `sections/`, `blocks/`, `assets/`, and `locales/` are the separate bins for walls, bricks, paint, and translated stickers—if you drop a brick in the wrong bin, Shopify won't know how to build it.

#### 2. Real Example / Code / Exact Clicks
```text
velora-theme/
├── assets/          # CSS, JS, images, fonts (e.g. velora.css, velora.js)
├── blocks/          # Horizon modular Theme Blocks (e.g. button.liquid, price.liquid)
├── config/          # settings_schema.json & settings_data.json
├── layout/          # theme.liquid (must include {{ content_for_header }} & {{ content_for_layout }})
├── locales/         # en.default.json, es.json, fr.json
├── sections/        # Page sections with {% schema %} (e.g. velora-banner.liquid)
├── snippets/        # Reusable partials called via {% render %}
└── templates/       # JSON page templates (index.json, product.json, collection.json)
```

**Line-by-Line Plain-English Walkthrough:**
- `assets/`: Holds static files (CSS, JS, images, fonts) served directly via Shopify's CDN.
- `blocks/`: Holds Horizon's modular Theme Blocks (small drag-and-drop pieces like a Price or Button block).
- `config/`: Holds two JSON files—`settings_schema.json` (which global controls exist) and `settings_data.json` (what values the merchant picked).
- `layout/`: Holds `theme.liquid`, the outer HTML wrapper shared by every page, which must contain `{{ content_for_header }}` and `{{ content_for_layout }}`.
- `locales/`: Holds translation dictionaries (`en.default.json`, `fr.json`) used by the `| t` filter.
- `sections/`: Holds full-width page bands with a `{% schema %}` block so merchants can configure them in the Theme Editor.
- `snippets/`: Holds private helper partials loaded inside sections/layouts via `{% render %}`.
- `templates/`: Holds `.json` page blueprints (`index.json`, `product.json`) listing which sections appear on each page type.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `velora-theme/` in VS Code and expand every one of the **8 directories** (`assets/`, `blocks/`, `config/`, `layout/`, `locales/`, `sections/`, `snippets/`, `templates/`).
2. Open `velora-theme/layout/theme.liquid` and locate:
   - `{{ content_for_header }}` inside `<head>...</head>`
   - `{{ content_for_layout }}` inside `<main>...</main>`
3. Open `velora-theme/config/settings_schema.json` (defines global Theme Settings inputs) and `velora-theme/config/settings_data.json` (stores the saved values).
4. Create `velora-theme/ARCHITECTURE.md` documenting each of the 8 directories with real filenames from your `velora-theme/` folder:
   ```markdown
   # VELORA Theme Architecture (Shopify Horizon)

   1. `assets/` — Static CSS, JS, fonts, and SVGs (e.g., `base.css`, `global.js`)
   2. `blocks/` — Modular Horizon Theme Blocks (e.g., `price.liquid`, `button.liquid`)
   3. `config/` — Global theme settings (`settings_schema.json`, `settings_data.json`)
   4. `layout/` — Master page wrapper (`theme.liquid`, `password.liquid`)
   5. `locales/` — Storefront & schema translations (`en.default.json`, `en.default.schema.json`)
   6. `sections/` — Reorderable page sections with `{% schema %}` (`header.liquid`, `footer.liquid`)
   7. `snippets/` — Reusable Liquid partials (`velora-product-card.liquid`, `velora-stock-badge.liquid`)
   8. `templates/` — JSON page blueprints (`index.json`, `product.json`, `collection.json`)
   ```

**Expected Output / How to Verify It Worked:**
- `velora-theme/ARCHITECTURE.md` documents all 8 directories accurately with real file examples from Horizon.
- You can point to `{{ content_for_header }}` and `{{ content_for_layout }}` in `layout/theme.liquid`.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme check
Checking velora-theme ...
[✓] 0 offenses found across 142 files
```
In VS Code, `layout/theme.liquid` shows `{{ content_for_header }}` inside `<head>` and `{{ content_for_layout }}` inside `<main>`, and `ARCHITECTURE.md` sits at the root of `velora-theme/`.

#### 4. 40-Minute Solo Practice Challenge
Play "Where Does It Go?" — map these 8 real tasks to the exact Shopify directory and verify by checking Horizon's existing files:
1. A custom JavaScript cart helper → `assets/`
2. The store's French translation file → `locales/`
3. A reusable star-rating partial → `snippets/`
4. The homepage section layout → `templates/index.json`
5. A new "Editorial Split Banner" merchants can reorder → `sections/`
6. The `<head>` meta tags & Google Fonts link → `layout/theme.liquid`
7. A global "Enable Free Shipping Bar" checkbox → `config/settings_schema.json`
8. A modular Horizon price block → `blocks/`

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

| Task | Exact Directory / File | Why It Belongs There |
| --- | --- | --- |
| 1. Custom JS cart helper | `assets/velora-cart.js` | Static `.js` and `.css` files live in `assets/` and load via `asset_url`. |
| 2. French translation file | `locales/fr.json` | Storefront locale dictionaries live in `locales/` using ISO codes. |
| 3. Reusable star-rating partial | `snippets/velora-rating.liquid` | Small partials rendered via `{% render %}` live in `snippets/`. |
| 4. Homepage section layout | `templates/index.json` | Page section order and settings live in `templates/*.json`. |
| 5. Reorderable Editorial Banner | `sections/velora-editorial-banner.liquid` | Sections with `{% schema %}` + `presets` live in `sections/`. |
| 6. `<head>` meta tags & fonts | `layout/theme.liquid` | Shared `<head>` wrapper across all pages lives in `layout/theme.liquid`. |
| 7. Global Free Shipping checkbox | `config/settings_schema.json` | Global settings controls are defined in `config/settings_schema.json`. |
| 8. Modular Horizon price block | `blocks/price.liquid` | Horizon's reusable Theme Blocks live in `blocks/`. |

Commit `ARCHITECTURE.md`:
```bash
cd velora-theme
git add ARCHITECTURE.md
git commit -m "Day 29: Document Horizon 8-directory theme architecture"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Deleting `{{ content_for_header }}` or `{{ content_for_layout }}` from `layout/theme.liquid`.  
  **Fix:** Both are strictly required by Shopify; deleting them breaks checkout, apps, and page rendering.
- **Mistake:** Putting a `.liquid` file inside `assets/` hoping Liquid tags will run inside CSS/JS.  
  **Fix:** Modern Shopify recommends plain `.css` and `.js` in `assets/` (pass dynamic Liquid variables via CSS custom properties or `data-*` attributes in `theme.liquid` or sections).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Required `theme.liquid` Tags:** Open `velora-theme/layout/theme.liquid` and use `Ctrl+F` to confirm both `content_for_header` and `content_for_layout` are present.
2. **Run Theme Check:** Run `shopify theme check` inside `velora-theme/` to confirm no accidental edits broke existing files.
3. **Verify `ARCHITECTURE.md`:** Run `git status` and `git log -1` after committing to confirm `ARCHITECTURE.md` is tracked cleanly.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** When clients hire you to customize a theme, knowing the exact 8 Shopify directories prevents putting files in the wrong place and lets you immediately locate where global colors (`config/`), reusable blocks (`blocks/`), or page layouts (`templates/`) live.
- **3-Question Quick Quiz:**
  1. What is the difference between `config/settings_schema.json` and `config/settings_data.json`?
  2. Why are `{{ content_for_header }}` and `{{ content_for_layout }}` mandatory in `layout/theme.liquid`?
  3. Which directory holds Horizon's modular Theme Blocks vs. private partials loaded with `{% render %}`?

<details>
<summary>Check Quiz Answers</summary>

1. `settings_schema.json` defines the available global settings controls in the Theme Editor, while `settings_data.json` stores the merchant's saved values.
2. `content_for_header` injects required Shopify scripts, analytics, and app pixels into `<head>`, and `content_for_layout` renders the active page's template sections inside `<main>`.
3. Modular Theme Blocks live in `blocks/`, while private partials loaded with `{% render %}` live in `snippets/`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | All 8 Horizon theme directories are intact and `layout/theme.liquid` renders with `content_for_header` and `content_for_layout`. | Run `shopify theme dev` and inspect the storefront at `1280px` with DevTools Console open (0 layout/script errors). |
| Mobile (`375px`) | Storefront renders cleanly with zero horizontal overflow and `velora-theme/ARCHITECTURE.md` documents the directory map. | Toggle DevTools device toolbar to `375px` and verify `document.documentElement.scrollWidth <= 375`. |
| Edge / Error Case: Missing required Liquid tag or `.liquid` inside `assets/` | Removing `content_for_header`/`content_for_layout` or placing `.liquid` in `assets/` is flagged before commit. | Run `shopify theme check` and confirm 0 errors on `layout/theme.liquid` and `assets/`. |

```bash
git status
git add .
git commit -m "Day 29: document Horizon theme directory architecture"
```

#### 6. End-of-Day Checklist
- [ ] Inspected all 8 theme directories in `velora-theme/`.
- [ ] Located `{{ content_for_header }}` and `{{ content_for_layout }}` in `layout/theme.liquid`.
- [ ] Understand `config/settings_schema.json` vs. `config/settings_data.json`.
- [ ] Created `velora-theme/ARCHITECTURE.md` and committed Day 29 work to Git.

---

### Day 30 — JSON Templates & Section Groups

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on JSON Templates (`"sections"` + `"order"`), why Online Store 2.0 replaced `.liquid` templates, and Section Groups (`{% sections 'header-group' %}`).
- **0:40–1:00 (20m) — Official Docs:** Skim [JSON Templates](https://shopify.dev/docs/storefronts/themes/architecture/templates/json-templates) and [Section Groups](https://shopify.dev/docs/storefronts/themes/architecture/sections/section-groups).
- **1:00–2:40 (100m) — Build:** Inspect `templates/index.json`, `product.json`, `collection.json`, and `sections/header-group.json` + `footer-group.json`; then reorder two homepage sections in `shopify theme dev` Customizer and watch `templates/index.json` sync locally.
- **2:40–3:20 (40m) — Solo Practice:** Create `templates/product.editorial.json`, assign it to one VELORA coat in Shopify Admin, and preview the alternate layout.
- **3:20–3:45 (25m) — Debug & Test:** Run `shopify theme check` to confirm valid JSON syntax and verify every key in `"sections"` exists in `"order"`.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `templates/product.editorial.json` and template updates to Git.

**Files & Tools Needed Today:**
- **Files Inspected/Created:** `velora-theme/templates/index.json`, `templates/product.json`, `templates/collection.json`, `templates/product.editorial.json` (new), `sections/header-group.json`, `sections/footer-group.json`, `layout/theme.liquid`
- **Admin / Editor:** Shopify Theme Editor (`shopify theme dev` link) + **Shopify Admin → Products** (Theme template dropdown)
- **CLI Tools:** `shopify theme dev`, `shopify theme check`, `git diff`
- **Docs:** [JSON Templates](https://shopify.dev/docs/storefronts/themes/architecture/templates/json-templates)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Shopify Switched from `.liquid` Templates to `.json` Templates:**  
  In old Shopify 1.0 themes, `templates/product.liquid` had hardcoded HTML—a merchant couldn't add a FAQ section or move Reviews above Related Products without hiring a developer!  
  In **Online Store 2.0 & Horizon**, templates (`templates/index.json`, `templates/product.json`, `templates/collection.json`) are **JSON files** that simply list *which* sections appear and *in what order* (`"order": [...]`).
- **Section Groups (`sections/header-group.json`, `sections/footer-group.json`):**  
  Header and Footer appear on *every* page. **Section Groups** let merchants add/reorder multiple sections inside the Header area (like an Announcement Bar + Main Header) and Footer area (like Newsletter + Main Footer) from the Theme Editor!  
  They are rendered in `layout/theme.liquid` with `{% sections 'header-group' %}` and `{% sections 'footer-group' %}`.

**Key Terms Glossary:**
- **JSON Template:** A `.json` file in `templates/` defining a page's sections, settings, and display `"order"`.
- **Section Group:** A `.json` file in `sections/` grouping global sections (`header-group.json`, `footer-group.json`) rendered via `{% sections '...' %}`.
- **Alternate Template:** A second template for the same resource type (e.g., `product.editorial.json` selectable in Admin).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Theme Editor Drag & Drop] ──► [Updates "order": [...] in index.json]
                                         │
[layout/theme.liquid] ──► {% sections 'header-group' %} + {{ content_for_layout }}
```
Imagine a restaurant menu printed on magnetic strips instead of permanent ink. A JSON template (`index.json`) is just the list of dish names and the order they're stacked on the board—the merchant can slide "Featured Collection" above "Story Banner" with a mouse, and Shopify simply rewrites the list order in JSON without anyone touching HTML.

#### 2. Real Example / Code / Exact Clicks
```json
// Example: templates/page.about.json (Custom JSON template for About VELORA)
{
  "sections": {
    "main": {
      "type": "main-page",
      "settings": {}
    },
    "velora_story": {
      "type": "velora-story-banner",
      "settings": {
        "heading": "Crafted for Everyday Longevity"
      }
    }
  },
  "order": [
    "main",
    "velora_story"
  ]
}
```

```liquid
<!-- Inside layout/theme.liquid -->
{% sections 'header-group' %}
<main id="MainContent" role="main">
  {{ content_for_layout }}
</main>
{% sections 'footer-group' %}
```

**Line-by-Line Plain-English Walkthrough:**
- `"sections": { "main": { "type": "main-page", ... }, "velora_story": { ... } }`: Declares two sections for this page. `"main"` and `"velora_story"` are unique IDs for this template, while `"type"` points to the actual `.liquid` file in `sections/`.
- `"settings": { "heading": "Crafted for Everyday Longevity" }`: Stores the merchant's saved text/options for that section.
- `"order": [ "main", "velora_story" ]`: Controls the top-to-bottom visual order on the page. Dragging sections in the Theme Editor simply reorders this array!
- `{% sections 'header-group' %}` (plural `sections`!): Renders all sections grouped inside `sections/header-group.json` across every page of the store.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `velora-theme/templates/index.json`, `templates/product.json`, and `templates/collection.json` in VS Code and inspect their `"sections"` object and `"order"` array.
2. Open `velora-theme/sections/header-group.json` and `sections/footer-group.json` to see how Section Groups compose multiple global sections.
3. Run `shopify theme dev --store velora-fashion-dev.myshopify.com`, open the Theme Editor URL printed in the terminal (`https://velora-fashion-dev.myshopify.com/admin/themes/.../editor`), drag two homepage sections into a different order in the left sidebar, and click **Save**.
4. In your terminal, run `git diff templates/index.json` to see Shopify CLI automatically syncing the `"order"` array back to your local file.

**Expected Output / How to Verify It Worked:**
- `git diff templates/index.json` shows the `"order"` array updated to match your drag-and-drop change in the Theme Editor.
- `shopify theme check` passes with valid JSON syntax.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ git diff templates/index.json
   "order": [
-    "hero_banner",
-    "featured_collection"
+    "featured_collection",
+    "hero_banner"
   ]
```
In the terminal running `shopify theme dev`, you will also see `[Synced] templates/index.json` right after clicking **Save** in the Theme Editor.

#### 4. 40-Minute Solo Practice Challenge
Create a new alternate product template `velora-theme/templates/product.editorial.json` (copy the structure of `templates/product.json` and add an extra section or reorder a section). Then in Shopify Admin → **Products**, assign one VELORA outerwear coat to the `editorial` theme template and preview how two products can use different layouts!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Copy `velora-theme/templates/product.json` to `velora-theme/templates/product.editorial.json`:
```bash
cp templates/product.json templates/product.editorial.json
```
(In PowerShell: `Copy-Item templates\product.json templates\product.editorial.json`).

2. Open `templates/product.editorial.json` and either add a `rich-text` (or `hero` / `collection-list` present in your `sections/` folder) or reorder the existing keys in `"order"` (for example, moving `"product-recommendations"` or adding an editorial text band above recommendations). Ensure every key in `"order"` exists in `"sections"`.

3. While `shopify theme dev` is running:
   - Go to **Shopify Admin → Products → VELORA Wool Trench Coat**.
   - On the right sidebar under **Theme template**, change `Default product` to `editorial` and click **Save**.
   - Click **Preview** on `VELORA Wool Trench Coat` (uses `editorial`) vs. `VELORA Classic Oversized Tee` (uses `Default product`) to verify the two products render different layouts!

4. Run `shopify theme check` and commit:
```bash
cd velora-theme
shopify theme check
git add templates/
git commit -m "Day 30: Inspect JSON templates and add product.editorial.json"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving a trailing comma `,` or `// comment` in a `.json` template file.  
  **Fix:** Standard JSON (apart from Shopify's auto-generated `/* ... */` header comment) does not allow `//` comments or trailing commas. Always validate JSON syntax.
- **Mistake:** Adding a section key under `"sections": { "my_sec": ... }` without adding `"my_sec"` to the `"order": [...]` array.  
  **Fix:** Every key in `"sections"` must also appear in `"order"`, or Shopify won't render it.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Sync Diff Check:** After reordering sections in the Theme Editor and clicking **Save**, run `git diff templates/index.json` in your terminal to confirm `"order"` updated locally.
2. **Alternate Template Admin Check:** Confirm `editorial` appears in **Shopify Admin → Products → VELORA Wool Trench Coat → Theme template** dropdown (note: `shopify theme dev` must be running for the new template to show up).
3. **JSON Validation:** Run `shopify theme check` to confirm zero JSON syntax errors or orphaned keys in `templates/product.editorial.json`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Brands often want custom landing pages or different product layouts for flagship items versus basics (like `product.editorial.json` vs. `Default product`). Building alternate JSON templates lets merchants assign custom layouts in Admin with zero duplicate theme code.
- **3-Question Quick Quiz:**
  1. In a JSON template, what happens if you add a section key under `"sections"` but forget to include its key in the `"order"` array?
  2. How are Section Groups like `sections/header-group.json` rendered inside `layout/theme.liquid`?
  3. How do you assign an alternate template like `templates/product.editorial.json` to a specific product?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify will not render that section on the page—every key in `"sections"` must also appear in `"order"`.
2. Using the plural `{% sections 'header-group' %}` tag.
3. Open the product in **Shopify Admin → Products**, select `editorial` under the **Theme template** dropdown on the right sidebar, and click **Save**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `templates/product.editorial.json` and `sections/header-group.json` / `footer-group.json` render sections in order. | Open the alternate `product.editorial` template in `shopify theme dev` at `1280px` and verify section order. |
| Mobile (`375px`) | Alternate product template and header/footer groups stack cleanly without clipped sections. | Inspect `product.editorial` at `375px` in DevTools and verify all sections remain readable. |
| Edge / Error Case: Invalid JSON or missing section type in template | Malformed JSON or an unknown `type` in `templates/product.editorial.json` is caught immediately. | Run `shopify theme check` and validate JSON syntax (`python -m json.tool` or VS Code JSON schema). |

```bash
git status
git add .
git commit -m "Day 30: inspect JSON templates and add product.editorial template"
```

#### 6. End-of-Day Checklist
- [ ] Read and understood `templates/index.json`, `product.json`, and `collection.json`.
- [ ] Inspected `sections/header-group.json` and `sections/footer-group.json`.
- [ ] Observed `shopify theme dev` syncing Theme Editor changes back to local JSON files.
- [ ] Created and tested an alternate `templates/product.editorial.json` template.
- [ ] Committed Day 30 work to Git.

---

### Day 31 — Section Schema, Settings, Presets & Dynamic Sources

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `{% schema %}`, input setting types (`image_picker`, `text`, `richtext`, `url`, `range`, `color`, `checkbox`), `"presets"`, and Metafield **Dynamic Sources**.
- **0:40–1:00 (20m) — Official Docs:** Skim [Section Schema](https://shopify.dev/docs/storefronts/themes/architecture/sections/section-schema) and [Input Settings](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings).
- **1:00–2:40 (100m) — Build:** Create `sections/velora-story-banner.liquid` + `assets/velora-custom.css` (loaded in `theme.liquid`), add the section in the Theme Editor, and create + bind a `Fabric Care` Product Metafield via Dynamic Sources.
- **2:40–3:20 (40m) — Solo Practice:** Add `bg_color` (`color`) and `reverse_layout` (`checkbox`) settings to `velora-story-banner.liquid` and test toggling them live in the Customizer.
- **3:20–3:45 (25m) — Debug & Test:** Verify responsive desktop/mobile layout, Dynamic Source output on 2 products, and run `shopify theme check`.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `sections/velora-story-banner.liquid` and `assets/velora-custom.css` to Git.

**Files & Tools Needed Today:**
- **Files Created/Edited:** `velora-theme/sections/velora-story-banner.liquid` (new), `velora-theme/assets/velora-custom.css` (new), `velora-theme/layout/theme.liquid`
- **Admin Pages:** **Shopify Admin → Settings → Metafields and metaobjects → Products** (`custom.fabric_care`), **Admin → Products**, and **Theme Editor**
- **CLI Tools:** `shopify theme dev`, `shopify theme check`
- **Docs:** [Section Schema](https://shopify.dev/docs/storefronts/themes/architecture/sections/section-schema)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is `{% schema %}`?**  
  At the bottom of every `.liquid` file in `sections/`, there is a `{% schema %} ... {% endschema %}` JSON block. Think of it as the **control panel blueprint** for the Shopify Theme Editor: it tells Shopify the section's name, what input controls (text boxes, image pickers, color pickers, collection pickers, range sliders) appear in the sidebar, and `"presets"` so merchants can click **"+ Add section"** to add it to any page!
- **Settings vs. Presets:**
  - **`settings`**: Define the inputs (`id`, `type`, `label`, `default`), accessed in Liquid via `{{ section.settings.heading }}`.
  - **`presets`**: Without `"presets": [{ "name": "VELORA Story Banner" }]`, your section **will NOT show up** in the Theme Editor's "Add section" menu!
- **Dynamic Sources (Metafield Binding):**  
  In the Theme Editor, merchants can click the tiny **Connect dynamic source** (database icon) next to a setting (like `heading` or `richtext`) to bind it to a Product Metafield (e.g., `Fabric Care`). That means one section can show *different* care instructions for every product automatically!

**Key Terms Glossary:**
- **`{% schema %}`:** JSON configuration block at the bottom of a section defining its Theme Editor UI.
- **`presets`:** Array inside `{% schema %}` that makes a section appear in the Theme Editor's "Add section" picker.
- **Metafield:** Custom structured data field attached to a Product, Collection, or Page (e.g., `Fabric Care`).
- **Dynamic Source:** Theme Editor feature linking a section setting directly to a Metafield.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[{% schema %} in .liquid] ──► [Generates Theme Editor Sidebar Sliders/Pickers]
                                         │
[Product Metafield (custom.fabric_care)] ──(Dynamic Source)──► [Renders Unique Text Per Product]
```
Think of `{% schema %}` as the dashboard of a car: it creates the steering wheel, radio knobs, and A/C sliders that the driver (the merchant) sees in the Theme Editor. A **Dynamic Source** is like a smart label on the dashboard that automatically reads each product's own sticky note (`Fabric Care` metafield) so one template can display 50 different care instructions without 50 copies of the section.

#### 2. Real Example / Code / Exact Clicks
```liquid
{%- comment -%} sections/velora-story-banner.liquid {%- endcomment -%}
<section
  class="velora-story{% if section.settings.reverse_layout %} velora-story--reverse{% endif %}"
  style="padding-block: {{ section.settings.padding_y }}px; background-color: {{ section.settings.bg_color }};"
>
  <div class="velora-story__inner">
    {%- if section.settings.image != blank -%}
      {{
        section.settings.image
        | image_url: width: 1200
        | image_tag: widths: '400, 800, 1200', loading: 'lazy', class: 'velora-story__img'
      }}
    {%- endif -%}
    <div class="velora-story__content">
      <h2>{{ section.settings.heading | escape }}</h2>
      <div class="rte">{{ section.settings.body }}</div>
      {%- if section.settings.cta_label != blank and section.settings.cta_link != blank -%}
        <a href="{{ section.settings.cta_link }}" class="btn-primary">
          {{ section.settings.cta_label | escape }}
        </a>
      {%- endif -%}
    </div>
  </div>
</section>

{% schema %}
{
  "name": "VELORA Story Banner",
  "tag": "section",
  "class": "section-velora-story",
  "settings": [
    {
      "type": "image_picker",
      "id": "image",
      "label": "Editorial Image"
    },
    {
      "type": "text",
      "id": "heading",
      "label": "Heading",
      "default": "Crafted for Everyday Longevity"
    },
    {
      "type": "richtext",
      "id": "body",
      "label": "Story Text",
      "default": "<p>Organic heavyweight cottons and timeless tailoring.</p>"
    },
    {
      "type": "text",
      "id": "cta_label",
      "label": "Button Label",
      "default": "Explore Collection"
    },
    {
      "type": "url",
      "id": "cta_link",
      "label": "Button Link"
    },
    {
      "type": "range",
      "id": "padding_y",
      "min": 20,
      "max": 100,
      "step": 4,
      "unit": "px",
      "label": "Vertical Padding",
      "default": 48
    }
  ],
  "presets": [
    {
      "name": "VELORA Story Banner"
    }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- comment -%} sections/velora-story-banner.liquid {%- endcomment -%}`: A Liquid comment stripped from the final HTML output (`-%}` trims whitespace).
- `class="velora-story{% if section.settings.reverse_layout %} velora-story--reverse{% endif %}"`: Always applies `.velora-story`, and conditionally appends `.velora-story--reverse` when the merchant checks the **Image on right** toggle.
- `style="padding-block: {{ section.settings.padding_y }}px; background-color: {{ section.settings.bg_color }};"`: Injects the merchant's chosen vertical padding and background color directly as inline CSS on the `<section>`.
- `{%- if section.settings.image != blank -%} ... {%- endif -%}`: Prevents rendering an empty broken `<img>` tag before the merchant picks an image in the Theme Editor.
- `section.settings.image | image_url: width: 1200 | image_tag: widths: '400, 800, 1200', loading: 'lazy', class: 'velora-story__img'`: Generates a responsive `<img>` with `srcset` widths (`400`, `800`, `1200`) and lazy-loading for performance.
- `<h2>{{ section.settings.heading | escape }}</h2>`: Outputs the plain-text heading safely escaped so stray HTML characters cannot break the page.
- `<div class="rte">{{ section.settings.body }}</div>`: Does *not* use `| escape` because `richtext` settings output safe `<p>` and `<strong>` HTML tags.
- `{%- if section.settings.cta_label != blank and section.settings.cta_link != blank -%}`: Only renders the CTA button when *both* a label and a URL are provided.
- `"tag": "section"` & `"class": "section-velora-story"`: Tells Shopify to wrap the section in a `<section class="shopify-section section-velora-story">` element automatically.
- `{ "type": "range", "id": "padding_y", "min": 20, "max": 100, "step": 4, "unit": "px" }`: Creates a smooth slider from 20px to 100px in the Theme Editor.
- `"presets": [{ "name": "VELORA Story Banner" }]`: Essential! Makes **VELORA Story Banner** appear in the Theme Editor's **+ Add section** menu.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-theme/sections/velora-story-banner.liquid` using the exact Liquid and `{% schema %}` from Section 2.
2. Create `velora-theme/assets/velora-custom.css`:
   ```css
   .velora-story__inner {
     max-width: 1280px;
     margin-inline: auto;
     padding-inline: 1.5rem;
     display: grid;
     gap: 2rem;
     align-items: center;
   }
   .velora-story__img {
     width: 100%;
     aspect-ratio: 4 / 5;
     object-fit: cover;
   }
   @media (min-width: 768px) {
     .velora-story__inner {
       grid-template-columns: 1fr 1fr;
     }
   }
   ```
3. Load `velora-custom.css` inside `<head>` in `velora-theme/layout/theme.liquid`:
   ```liquid
   {{ 'velora-custom.css' | asset_url | stylesheet_tag }}
   ```
4. In the `shopify theme dev` Theme Editor, click **+ Add section**, search **VELORA Story Banner**, add it to the homepage, upload a Nano Banana image, tweak the **Vertical Padding** slider, and click **Save**.
5. Create and bind a Product Metafield:
   - Go to **Shopify Admin → Settings → Metafields and metaobjects → Products → Add definition**.
   - Name: `Fabric Care`, Namespace and key: `custom.fabric_care`, Type: **Single line text** → **Save**.
   - Open 2 products in **Admin → Products**, scroll to **Product metafields → Fabric Care**, enter `"100% Organic Cotton · Machine wash cold"` on one and `"80% Virgin Wool · Dry clean only"` on the other, and **Save**.
   - In the Theme Editor on the **Default product** template, add **VELORA Story Banner**, click the **Connect dynamic source** (database cylinder) icon next to **Heading**, pick `Fabric Care`, and **Save**.

**Expected Output / How to Verify It Worked:**
- **VELORA Story Banner** appears in the Theme Editor's **Add section** list and renders cleanly on desktop & mobile.
- Viewing the 2 products with `Fabric Care` metafields shows different care instructions per product automatically.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements on /products/velora-wool-trench-coat
<section id="shopify-section-template--123__velora_story" class="shopify-section section-velora-story">
  <section class="velora-story" style="padding-block: 48px; background-color: #faf9f6;">
    ...
    <h2>80% Virgin Wool · Dry clean only</h2>
```
In **Theme Editor → Add section**, **VELORA Story Banner** appears in the search list, and clicking the database icon next to **Heading** shows `Fabric Care (Product)`.

#### 4. 40-Minute Solo Practice Challenge
Add a **Background Color** `color` setting (`"id": "bg_color"`, `"default": "#faf9f6"`) and a **Layout Flip** `checkbox` setting (`"id": "reverse_layout"`, `"label": "Image on right"`, `"default": false`) to `velora-story-banner.liquid` schema, and wire both into the Liquid/CSS so merchants can flip the image left/right with one click!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add these two objects to the `"settings"` array inside `velora-theme/sections/velora-story-banner.liquid`:
```json
    {
      "type": "color",
      "id": "bg_color",
      "label": "Background Color",
      "default": "#faf9f6"
    },
    {
      "type": "checkbox",
      "id": "reverse_layout",
      "label": "Image on right",
      "default": false
    }
```

2. Add the desktop flip rule to `velora-theme/assets/velora-custom.css`:
```css
@media (min-width: 768px) {
  .velora-story--reverse .velora-story__img {
    order: 2;
  }
  .velora-story--reverse .velora-story__content {
    order: 1;
  }
}
```

3. Refresh the Theme Editor, toggle **Image on right** and change **Background Color**, verify the image and text swap sides live, then run `shopify theme check` and commit:
```bash
cd velora-theme
shopify theme check
git add sections/velora-story-banner.liquid assets/velora-custom.css layout/theme.liquid
git commit -m "Day 31: VELORA Story Banner schema, Dynamic Sources, and color/flip controls"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Section doesn't appear in "Add section" in the Theme Editor.  
  **Fix:** You forgot `"presets": [{ "name": "..." }]` inside `{% schema %}`.
- **Mistake:** Invalid JSON inside `{% schema %}` (like a trailing comma after `"presets"`).  
  **Fix:** `shopify theme dev` will immediately show a schema JSON error in the terminal—check the line number and remove the trailing comma.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CSS Load Check:** On `http://127.0.0.1:9292`, open DevTools → **Network** → **CSS** and verify `velora-custom.css` returns `200`.
2. **Customizer Controls Check:** In the Theme Editor, toggle **Image on right**, drag **Vertical Padding**, and pick a **Background Color**. Confirm the preview updates live before clicking **Save**.
3. **Dynamic Source Check:** Open both products you tagged with `Fabric Care` on `http://127.0.0.1:9292/products/...` and confirm each displays its own unique care text.
4. **Lint Check:** Run `shopify theme check` to confirm zero schema or asset warnings.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Custom sections with clean `{% schema %}` controls and Metafield Dynamic Sources empower merchants to edit images, copy, padding, and product-specific care details themselves in the Theme Editor without paying a developer for every text tweak.
- **3-Question Quick Quiz:**
  1. If you create a new file in `sections/` with `{% schema %}` settings, why might it still be missing from the Theme Editor's **+ Add section** list?
  2. Why do we output `{{ section.settings.body }}` (a `richtext` setting) without `| escape`?
  3. What does connecting a **Dynamic Source** to a Product Metafield allow a single section to do?

<details>
<summary>Check Quiz Answers</summary>

1. It is missing `"presets": [{ "name": "..." }]` inside `{% schema %}`.
2. `richtext` settings output safe HTML tags (`<p>`, `<strong>`); applying `| escape` would print literal `<p>` tags as plain text on the page.
3. It dynamically pulls each product's own Metafield value (such as `custom.fabric_care`) so one shared template renders unique content per product automatically.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `sections/velora-story-banner.liquid` renders image, heading, richtext, CTA, and respects layout-flip/background settings. | Add Story Banner in Theme Editor at `1280px`, toggle layout flip, and verify image/text alignment. |
| Mobile (`375px`) | Story Banner stacks media and copy vertically with legible padding and no text overflow. | Preview the section at `375px` in DevTools and confirm stacked layout and readable contrast. |
| Edge / Error Case: Blank Dynamic Source metafield (`custom.fabric_care`) | When a product has no `Fabric Care` metafield value, the bound setting falls back gracefully without broken markup. | Bind Dynamic Source to a product with an empty metafield and verify no `Liquid error` or empty box appears. |

```bash
git status
git add .
git commit -m "Day 31: build velora-story-banner section with schema and dynamic sources"
```

#### 6. End-of-Day Checklist
- [ ] Created `sections/velora-story-banner.liquid` with `image_picker`, `text`, `richtext`, `url`, `range`, and `presets`.
- [ ] Added and customized the section inside the Horizon Theme Editor.
- [ ] Created a Product Metafield (`Fabric Care`) and tested **Dynamic Sources** binding.
- [ ] Added background color and layout-flip checkbox in the solo challenge.
- [ ] Committed Day 31 work to Git.

---

### Day 32 — Locales & Translations

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `locales/*.json`, the `| t` translation filter, interpolation (`{{ count }}`), and `t:` schema keys.
- **0:40–1:00 (20m) — Official Docs:** Skim [Theme Locales](https://shopify.dev/docs/storefronts/themes/architecture/locales) and [Liquid `t` filter](https://shopify.dev/docs/api/liquid/filters/t).
- **1:00–2:40 (100m) — Build:** Add the `"velora"` namespace to `locales/en.default.json`, replace hardcoded English strings in `velora-stock-badge.liquid` and `velora-add-to-cart.liquid` with `| t`, and run `shopify theme check`.
- **2:40–3:20 (40m) — Solo Practice:** Add French translations in `locales/fr.json` and preview with `?locale=fr` (or Markets) to confirm buttons switch to French.
- **3:20–3:45 (25m) — Debug & Test:** Run `shopify theme check` to confirm zero `MissingTemplate` or missing translation key warnings.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 32 translation files and updated snippets to Git.

**Files & Tools Needed Today:**
- **Files Edited/Created:** `velora-theme/locales/en.default.json`, `velora-theme/locales/fr.json`, `velora-theme/snippets/velora-stock-badge.liquid`, `velora-theme/snippets/velora-add-to-cart.liquid`
- **Admin Page:** **Shopify Admin → Settings → Languages** (to enable French for `?locale=fr`)
- **CLI Tools:** `shopify theme check`
- **Docs:** [Theme Locales](https://shopify.dev/docs/storefronts/themes/architecture/locales)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Hardcoded English Text Breaks Multi-Market Stores:**  
  Remember **Shopify Markets** from Week 1? If VELORA sells in France or Spain and you hardcode `>Add to Cart<` directly in Liquid, French shoppers see English buttons!
- **`locales/*.json` + the `| t` Filter:**  
  Instead of hardcoding text, you store every UI label in `locales/en.default.json` (like `"velora": { "cart": { "add_to_cart": "Add to Cart" } }`) and render it in Liquid as `{{ 'velora.cart.add_to_cart' | t }}`. When a shopper switches to French (`locales/fr.json`), Shopify automatically swaps in `"Ajouter au panier"`!
- **Schema Labels Too:**  
  Even `{% schema %}` labels can use `"t:sections.velora_story.name"` pointing to `locales/en.default.schema.json`.

**Key Terms Glossary:**
- **Locale File (`locales/en.default.json`):** JSON dictionary mapping translation keys to storefront text in the default language.
- **`| t` (Translate Filter):** Looks up a key in the active locale file and substitutes variables.
- **Interpolation (`{{ count }}`):** Placeholder inside a translation string filled dynamically via `| t: count: qty`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Liquid: {{ 'velora.cart.add_to_cart' | t }}]
        │
        ├──► (English shopper) ──► [locales/en.default.json] ──► "Add to Cart"
        └──► (French shopper)  ──► [locales/fr.json]         ──► "Ajouter au panier"
```
Imagine a universal remote control where the buttons don't have painted words—they just have numbered codes like `button_1`. Depending on which language card (`en.default.json` or `fr.json`) you slide into the remote, `button_1` automatically lights up as `"Add to Cart"` for New York shoppers or `"Ajouter au panier"` for Paris shoppers.

#### 2. Real Example / Code / Exact Clicks
```json
// Inside locales/en.default.json (add a "velora" namespace at the end)
{
  "velora": {
    "badges": {
      "sold_out": "Sold Out",
      "low_stock": "Only {{ count }} left!",
      "sale": "Sale"
    },
    "cart": {
      "add_to_cart": "Add to Cart",
      "free_shipping_unlocked": "You unlocked Free Shipping!"
    }
  }
}
```

```liquid
{%- comment -%} Using | t with dynamic interpolation in Liquid {%- endcomment -%}
<button type="submit">
  {{ 'velora.cart.add_to_cart' | t }}
</button>
<span>
  {{ 'velora.badges.low_stock' | t: count: current_variant.inventory_quantity }}
</span>
```

**Line-by-Line Plain-English Walkthrough:**
- `"velora": { "badges": { ... }, "cart": { ... } }`: Groups your custom translations under a `"velora"` namespace so they never collide with Horizon's built-in keys.
- `"low_stock": "Only {{ count }} left!"`: Defines a dynamic placeholder `{{ count }}` inside the string.
- `{{ 'velora.cart.add_to_cart' | t }}`: Looks up `velora → cart → add_to_cart` in the active language file (`en.default.json` or `fr.json`).
- `{{ 'velora.badges.low_stock' | t: count: current_variant.inventory_quantity }}`: Looks up the string and replaces `{{ count }}` with the actual inventory number (e.g., `3`).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `velora-theme/locales/en.default.json`, scroll to the bottom before the final closing `}`, add a comma after the last existing top-level key, and paste the `"velora"` object from Section 2.
2. Update `velora-theme/snippets/velora-stock-badge.liquid` with the complete localized snippet:
   ```liquid
   {%- comment -%} snippets/velora-stock-badge.liquid {%- endcomment -%}
   {%- assign current_variant = product.selected_or_first_available_variant -%}
   {%- assign is_on_sale = false -%}
   {%- if current_variant.compare_at_price > current_variant.price -%}
     {%- assign is_on_sale = true -%}
   {%- endif -%}

   {%- unless current_variant.available -%}
     <span class="badge badge--sold-out">{{ 'velora.badges.sold_out' | t }}</span>
   {%- else -%}
     {%- if current_variant.inventory_management == 'shopify' and current_variant.inventory_quantity > 0 and current_variant.inventory_quantity <= 3 -%}
       <span class="badge badge--low-stock">{{ 'velora.badges.low_stock' | t: count: current_variant.inventory_quantity }}</span>
     {%- elsif is_on_sale -%}
       <span class="badge badge--sale">{{ 'velora.badges.sale' | t }}</span>
     {%- endif -%}
   {%- endunless -%}
   ```
3. Update `velora-theme/snippets/velora-add-to-cart.liquid` so its button text uses `{{ 'velora.cart.add_to_cart' | t }}` and `{{ 'velora.badges.sold_out' | t }}`:
   ```liquid
   {%- comment -%} snippets/velora-add-to-cart.liquid {%- endcomment -%}
   {%- assign current_variant = product.selected_or_first_available_variant -%}
   {%- form 'product', product -%}
     <input type="hidden" name="id" value="{{ current_variant.id }}">
     <button
       type="submit"
       name="add"
       class="velora-atc-btn"
       {% unless current_variant.available %}disabled{% endunless %}
     >
       {%- if current_variant.available -%}
         {{ 'velora.cart.add_to_cart' | t }}
       {%- else -%}
         {{ 'velora.badges.sold_out' | t }}
       {%- endif -%}
     </button>
   {%- endform -%}
   ```
4. Run `shopify theme check` in `velora-theme/` to confirm zero missing-translation offenses.

**Expected Output / How to Verify It Worked:**
- Storefront renders `"Sold Out"`, `"Only 3 left!"`, and `"Add to Cart"` with zero `"Translation missing"` strings.
- `shopify theme check` reports zero translation-key errors.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme check
Checking velora-theme ...
[✓] 0 offenses found (MissingTemplate: 0, UndefinedObject: 0)
```
In the browser on `http://127.0.0.1:9292/products/velora-classic-tee`, the badge renders `Only 3 left!` and the button renders `Add to Cart` (and switching to `?locale=fr` renders `Ajouter au panier`).

#### 4. 40-Minute Solo Practice Challenge
Create (or update) `velora-theme/locales/fr.json` with French translations for your `"velora"` keys (`"Rupture de stock"`, `"Plus que {{ count }} en stock !"`, `"Ajouter au panier"`). Preview your store with `?locale=fr` (or via Shopify Markets / Translate & Adapt) and watch your custom VELORA buttons switch to French!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Open `velora-theme/locales/fr.json` (if Horizon already has `fr.json`, add `"velora"` at the end; otherwise create `locales/fr.json` with the following):
```json
{
  "velora": {
    "badges": {
      "sold_out": "Rupture de stock",
      "low_stock": "Plus que {{ count }} en stock !",
      "sale": "Promo"
    },
    "cart": {
      "add_to_cart": "Ajouter au panier",
      "free_shipping_unlocked": "Livraison gratuite débloquée !"
    }
  }
}
```

2. Ensure French is enabled as a language in **Shopify Admin → Settings → Languages** (click **Add language → French → Publish** if testing `?locale=fr` live), then visit `http://127.0.0.1:9292/?locale=fr` to see your badges and buttons switch to French.

3. Run `shopify theme check` and commit:
```bash
cd velora-theme
shopify theme check
git add locales/ snippets/velora-stock-badge.liquid snippets/velora-add-to-cart.liquid
git commit -m "Day 32: Localize VELORA badges and cart labels with | t and fr.json"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Typo in the translation key (`'velora.badge.sold_out'` instead of `'velora.badges.sold_out'`), causing the storefront to print `Translation missing: en.velora.badge.sold_out`.  
  **Fix:** Always run `shopify theme check`—it catches every missing translation key instantly.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Theme Check:** Execute `shopify theme check` inside `velora-theme/` and confirm zero `MissingTranslation` or JSON syntax errors.
2. **Search for Missing Strings:** On `http://127.0.0.1:9292`, press `Ctrl+U` (**View Page Source**) and `Ctrl+F` for `Translation missing`—must return 0 matches.
3. **French Locale Verification:** After publishing French in **Admin → Settings → Languages**, visit `http://127.0.0.1:9292/?locale=fr` and confirm your custom labels render in French.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** International brands selling across Shopify Markets cannot have hardcoded English buttons like `"Add to Cart"` on French or Spanish storefronts. Using `locales/*.json` with the `| t` filter makes your theme multi-language ready and lets merchants edit button copy in Admin without touching code.
- **3-Question Quick Quiz:**
  1. What appears on the storefront if you make a typo in a `| t` translation key?
  2. How do you pass a dynamic number (like `current_variant.inventory_quantity`) into a translation string containing `{{ count }}`?
  3. Why should custom keys be grouped under a namespace like `"velora"` in `locales/en.default.json`?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify outputs a `Translation missing: en.velora...` string on the page (which `shopify theme check` also catches).
2. Pass it as a named argument to the `| t` filter: `{{ 'velora.badges.low_stock' | t: count: current_variant.inventory_quantity }}`.
3. Grouping under `"velora"` prevents key name collisions with Horizon's built-in translation keys.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | All custom strings render via `| t` from `locales/en.default.json` and switch cleanly in `locales/fr.json`. | Preview the storefront in English and French at `1280px` and verify translated UI labels. |
| Mobile (`375px`) | Longer translated strings (e.g., French labels) wrap cleanly without breaking buttons or headers. | Switch to French at `375px` and check buttons/badges for text truncation or overflow. |
| Edge / Error Case: Missing translation key or broken `{{ count }}` interpolation | Missing keys would show `translation missing:` in the DOM and fail Theme Check. | Run `shopify theme check` and search rendered HTML for `translation missing`. |

```bash
git status
git add .
git commit -m "Day 32: add velora locale keys and French translations"
```

#### 6. End-of-Day Checklist
- [ ] Added `"velora"` translation keys to `locales/en.default.json`.
- [ ] Replaced hardcoded English strings in custom snippets with `| t` (including `{{ count }}` interpolation).
- [ ] Tested French translations in `locales/fr.json` and verified with `shopify theme check`.
- [ ] Committed Day 32 work to Git.

---

### Day 33 — Theme Check & GitHub Actions CI

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Continuous Integration (CI) and how `Shopify/theme-check-action@v2` protects `main` from broken Liquid/JSON pushes.
- **0:40–1:00 (20m) — Official Docs:** Skim [Theme Check GitHub Action](https://shopify.dev/docs/storefronts/themes/tools/theme-check/github-action).
- **1:00–2:40 (100m) — Build:** Create `.github/workflows/theme-check.yml`, inspect `.theme-check.yml`, create a private GitHub repo `velora-theme`, push `main`, and watch GitHub Actions run green.
- **2:40–3:20 (40m) — Solo Practice:** Test CI failure detection on a `test/ci-check` branch + PR with an intentional `img_url` error, watch CI fail, fix it, watch CI pass, then clean up the test branch.
- **3:20–3:45 (25m) — Debug & Test:** Confirm `main` Actions tab shows a green checkmark.
- **3:45–4:00 (15m) — Document & Git Commit:** Ensure local `main` is synced and clean.

**Files & Tools Needed Today:**
- **Files Created/Inspected:** `velora-theme/.github/workflows/theme-check.yml` (new), `velora-theme/.theme-check.yml`
- **Web Platform:** `https://github.com` → New Private Repo (`velora-theme`) → **Actions** tab & **Pull requests** tab
- **CLI Tools:** `git remote set-url`, `git push`, `git checkout -b`
- **Docs:** [Theme Check GitHub Action](https://shopify.dev/docs/storefronts/themes/tools/theme-check/github-action)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is CI (Continuous Integration)?**  
  When you work on a team (or solo on a live client store), it's easy to accidentally push a broken Liquid tag or missing translation to GitHub. **GitHub Actions CI** is an automated robot that runs `shopify theme check` on **every single `git push` or Pull Request**. If there's an error, GitHub marks the commit with a red `X` so broken code never reaches production!
- **`Shopify/theme-check-action`:**  
  Shopify maintains an official GitHub Action (`Shopify/theme-check-action@v2`) that takes 10 lines of YAML to set up.

**Key Terms Glossary:**
- **CI (Continuous Integration):** Automated checks triggered on every commit or Pull Request.
- **GitHub Actions:** GitHub's built-in CI/CD runner configured via `.github/workflows/*.yml`.
- **`.theme-check.yml`:** Optional project-level config file customizing which Theme Check rules or directories are ignored.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[git push / Pull Request] ──► [GitHub Actions Runner (ubuntu-latest)]
                                       │
                             [Shopify/theme-check-action@v2]
                                 ├──► Pass ──► Green ✓ (Safe to Merge)
                                 └──► Fail ──► Red ✗   (PR Blocked)
```
Think of GitHub Actions CI like a robotic security guard standing at the door of your `main` branch. Every time you try to drop off new code with `git push`, the robot opens every Liquid and JSON file and runs `shopify theme check`—if even one comma is out of place, it flashes a red `X` so broken code never sneaks onto the live store.

#### 2. Real Example / Code / Exact Clicks
```yaml
# .github/workflows/theme-check.yml
name: Shopify Theme Check
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  theme-check:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Run Shopify Theme Check
        uses: Shopify/theme-check-action@v2
```

**Line-by-Line Plain-English Walkthrough:**
- `name: Shopify Theme Check`: Names the workflow as it appears in GitHub's **Actions** tab.
- `on: push: branches: [main]` and `pull_request: branches: [main]`: Tells GitHub to run this check automatically whenever code is pushed to `main` or a Pull Request targets `main`.
- `runs-on: ubuntu-latest`: Spins up a clean, free Linux cloud runner for each check.
- `uses: actions/checkout@v4`: Downloads your theme repository onto that runner.
- `uses: Shopify/theme-check-action@v2`: Runs Shopify's official Theme Check linter and fails the build if any errors are found.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Inside `velora-theme/`, create `.github/workflows/theme-check.yml`:
   ```bash
   cd velora-theme
   mkdir -p .github/workflows
   ```
   Paste the exact YAML from Section 2 into `.github/workflows/theme-check.yml`.
2. Inspect `.theme-check.yml` at the root of `velora-theme/` (if present) to see how rules/ignores are configured.
3. On `github.com`, create a new **Private** repository named `velora-theme` (empty—no README or license).
4. Point your local repo to your GitHub remote (replacing `YOUR_USERNAME`), commit `.github/workflows/theme-check.yml`, and push `main`:
   ```bash
   git add .github/workflows/theme-check.yml
   git commit -m "Day 33: Add Shopify Theme Check GitHub Actions CI"
   git remote set-url origin https://github.com/YOUR_USERNAME/velora-theme.git
   git branch -M main
   git push -u origin main
   ```
5. Open your GitHub repository → **Actions** tab and watch **Shopify Theme Check** run and turn green.

**Expected Output / How to Verify It Worked:**
- GitHub **Actions** tab shows a green checkmark (`✓`) on `Shopify Theme Check` for your `main` branch commit.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ git push -u origin main
Enumerating objects: 18, done.
To https://github.com/YOUR_USERNAME/velora-theme.git
 * [new branch]      main -> main
```
On GitHub under **Actions → Shopify Theme Check**, the workflow log prints:
`Run Shopify/theme-check-action@v2` → `0 offenses found` → green checkmark `✓`.

#### 4. 40-Minute Solo Practice Challenge
Test your CI safety net! Create a new branch `test/ci-check`, add a deliberate error (like `{{ product.featured_image | img_url: '200x' }}`), push the branch, open a Pull Request to `main`, and watch GitHub Actions block/flag the PR with the exact `DeprecatedFilter` error. Fix the line, push again, watch it turn green, then close/delete the test branch.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `test/ci-check` and add a snippet with a deprecated `img_url` filter:
```bash
git checkout -b test/ci-check
echo "{{ product.featured_image | img_url: '200x' }}" > snippets/ci-test.liquid
git add snippets/ci-test.liquid
git commit -m "test: trigger CI DeprecatedFilter check"
git push -u origin test/ci-check
```

2. On GitHub, click **Compare & pull request** targeting `main`. Under Checks, **Shopify Theme Check** fails with a red `X` and reports `DeprecatedFilter: img_url is deprecated; use image_url`.

3. Fix the line, push again, and watch the PR check turn green:
```bash
echo "{{ product.featured_image | image_url: width: 200 | image_tag }}" > snippets/ci-test.liquid
git add snippets/ci-test.liquid
git commit -m "fix: replace deprecated img_url with image_url"
git push
```

4. Close the test PR without merging, then delete the test branch locally and remotely:
```bash
git checkout main
git branch -D test/ci-check
git push origin --delete test/ci-check
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Putting `theme-check.yml` in the root folder instead of `.github/workflows/theme-check.yml`.  
  **Fix:** GitHub Actions only scans `.github/workflows/*.yml`.
- **Mistake:** Pushing without running `shopify theme check` locally first.  
  **Fix:** Always run `shopify theme check` in VS Code terminal before `git push`—it saves waiting for CI.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Remote URL:** Run `git remote -v` inside `velora-theme/` to confirm `origin` points to your own GitHub repo (not `Shopify/horizon`).
2. **GitHub Actions Check:** Open `github.com/YOUR_USERNAME/velora-theme/actions` and confirm the latest run on `main` shows a green `✓`.
3. **Verify Cleanup:** Run `git branch -a` and `git status` to confirm `test/ci-check` and `snippets/ci-test.liquid` are completely removed and you are back on `main`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Setting up `Shopify/theme-check-action@v2` in GitHub Actions protects client stores from broken Liquid or invalid JSON ever reaching `main`. Agencies expect developers to work in GitHub PRs where automated CI checks must pass before merging.
- **3-Question Quick Quiz:**
  1. In which exact folder path must GitHub Actions workflow files be placed?
  2. Which official Shopify action runs Theme Check inside a GitHub Actions workflow?
  3. Why should you still run `shopify theme check` locally before `git push`?

<details>
<summary>Check Quiz Answers</summary>

1. `.github/workflows/` (e.g., `.github/workflows/theme-check.yml`).
2. `Shopify/theme-check-action@v2`.
3. Running it locally catches errors immediately in your terminal so you don't waste time waiting for a cloud CI run to fail.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `.github/workflows/theme-check.yml` runs `Shopify/theme-check-action@v2` and passes green on PR/push. | Open GitHub **Actions** tab on desktop and confirm the latest workflow run succeeded. |
| Mobile (`375px`) | Theme Check passes without breaking responsive storefront templates or assets. | Run `shopify theme check` locally and verify the dev store renders cleanly at `375px`. |
| Edge / Error Case: Intentional lint/Liquid error in a test PR | CI fails on the test PR and blocks merging until the violation is fixed. | Push a test branch with a deliberate unused/invalid tag, confirm red CI, then revert and confirm green. |

```bash
git status
git add .
git commit -m "Day 33: add Shopify Theme Check GitHub Actions CI workflow"
```

#### 6. End-of-Day Checklist
- [ ] Created `.github/workflows/theme-check.yml` using `Shopify/theme-check-action@v2`.
- [ ] Pushed `velora-theme` to GitHub and verified the **Actions** run passed green.
- [ ] Verified CI catches errors on a test PR in the solo challenge.

---

### Day 34 — Development Theme Workflow & Safe Git Branching

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on why you NEVER edit a live client theme directly and the 4-step professional Shopify Git + `--unpublished` preview workflow.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify CLI `theme push`](https://shopify.dev/docs/storefronts/themes/tools/cli/commands#push) and [Theme Library & Previews](https://help.shopify.com/en/manual/online-store/themes/managing-themes).
- **1:00–2:40 (100m) — Build:** Create branch `feat/velora-announcement`, make a visible polish, run `shopify theme check`, push to an **Unpublished** preview theme (`shopify theme push --unpublished --theme "VELORA Week 5 Preview"`), verify in Admin, open PR, and merge after CI passes.
- **2:40–3:20 (40m) — Solo Practice:** Practice `shopify theme list` and document the 4-step live-sync checklist (`pull` `templates/` & `config/settings_data.json` before merging) in `velora-theme/README.md`.
- **3:20–3:45 (25m) — Debug & Test:** Confirm the live Horizon theme was untouched while `"VELORA Week 5 Preview"` renders your branch changes cleanly.
- **3:45–4:00 (15m) — Document & Git Commit:** Pull `main` (`git checkout main && git pull origin main`) and commit `README.md` updates.

**Files & Tools Needed Today:**
- **Files Edited/Created:** `velora-theme/sections/velora-story-banner.liquid`, `velora-theme/README.md` (new/updated)
- **Admin Page:** **Shopify Admin → Online Store → Themes → Theme library**
- **CLI Tools:** `shopify theme check`, `shopify theme push --unpublished`, `shopify theme list`, `shopify theme pull --live --only ...`
- **Docs:** [Shopify CLI `theme push`](https://shopify.dev/docs/storefronts/themes/tools/cli/commands#push)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why You NEVER Edit a Live Client Theme Directly:**  
  Imagine a physical clothing store is packed with shoppers, and a carpenter starts sawing down the front counter in front of them! Editing a live theme breaks checkout for real paying customers.
- **The Professional 2026 Shopify Git Workflow:**
  1. Create a feature branch: `git checkout -b feat/velora-announcement`.
  2. Develop locally with `shopify theme dev` (creates a temporary **Development Theme** only you can see).
  3. Push your branch to an **Unpublished Theme** on Shopify (`shopify theme push --unpublished --theme "VELORA Week 5 Preview"`) so the client/PM can click a **Preview link** safely without touching the live store!
  4. Merge PR into `main` only after CI passes and the preview is approved.

**Key Terms Glossary:**
- **Feature Branch:** Isolated Git branch (`feat/...`) for building one change safely.
- **Unpublished Theme:** A theme stored in Shopify Admin's **Theme library** that can be previewed via link without affecting live shoppers.
- **`shopify theme push --unpublished`:** Uploads local files to a new or named unpublished theme instead of overwriting live.
- **Live-Sync Pull:** Pulling `templates/*.json` and `config/settings_data.json` from live so merchant Customizer edits aren't overwritten.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[git checkout -b feat/...] ──► [shopify theme dev (Local)]
                                       │
[shopify theme push --unpublished] ◄───┘ ──► [Shareable Preview Link (Live Store Untouched)]
```
Think of an `--unpublished` theme like a dress rehearsal on a private stage while the real store stays open for shoppers. You build on a side branch, upload to a hidden preview theme for the client to inspect, and only merge to `main` once everyone approves—so paying customers never see a half-finished page.

#### 2. Real Example / Code / Exact Clicks
```bash
# 1. Start a clean feature branch from main
git checkout main
git pull origin main
git checkout -b feat/velora-announcement

# 2. Work locally with live reload
shopify theme dev --store velora-fashion-dev.myshopify.com

# 3. Run Theme Check before pushing
shopify theme check

# 4. Push to an UNPUBLISHED preview theme for client review
shopify theme push --unpublished --theme "VELORA Week 5 Preview"

# 5. Commit & push branch to GitHub
git add .
git commit -m "feat: add velora announcement polish"
git push -u origin feat/velora-announcement
```

**Line-by-Line Plain-English Walkthrough:**
- `git checkout main && git pull origin main`: Ensures you are starting from the latest approved code on GitHub.
- `git checkout -b feat/velora-announcement`: Creates a safe side-branch so `main` stays clean while you work.
- `shopify theme dev ...`: Previews your branch live on `127.0.0.1:9292` while you edit.
- `shopify theme check`: Lints your files locally before uploading anything.
- `shopify theme push --unpublished --theme "VELORA Week 5 Preview"`: Uploads your branch as a separate, hidden **Unpublished Theme** in Shopify Admin so clients can test a shareable preview link without touching the live store.
- `git push -u origin feat/velora-announcement`: Sends your branch to GitHub so you can open a Pull Request and trigger CI.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `velora-theme/`, create a clean feature branch:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feat/velora-announcement
   ```
2. Make a small visible polish in `sections/velora-story-banner.liquid` (for example, update the default `"heading"` in `{% schema %}` to `"Timeless Essentials, Crafted to Last"`).
3. Run `shopify theme check` to confirm 0 errors, then push to an unpublished preview theme:
   ```bash
   shopify theme push --unpublished --theme "VELORA Week 5 Preview" --store velora-fashion-dev.myshopify.com
   ```
4. Open **Shopify Admin → Online Store → Themes**, scroll to **Theme library**, find `"VELORA Week 5 Preview"`, click `...` → **Preview** (or **Share preview**), and verify your changes render without affecting the live Horizon theme.
5. Commit and push `feat/velora-announcement` to GitHub, open a PR into `main`, wait for `Shopify Theme Check` CI to turn green, and click **Merge pull request**. Then sync locally:
   ```bash
   git checkout main
   git pull origin main
   ```

**Expected Output / How to Verify It Worked:**
- `"VELORA Week 5 Preview"` appears in **Admin → Online Store → Themes → Theme library** with a working **Preview** link.
- Live Horizon theme remains untouched.
- PR merges into `main` with a green CI check.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme push --unpublished --theme "VELORA Week 5 Preview" --store velora-fashion-dev.myshopify.com
╭─ success ────────────────────────────────────────────────────────╮
│ Your theme was pushed to VELORA Week 5 Preview (#142857390123)   │
│ Preview: https://velora-fashion-dev.myshopify.com/?preview_theme_id=142857390123
╰──────────────────────────────────────────────────────────────────╯
```
In **Shopify Admin → Online Store → Themes → Theme library**, `VELORA Week 5 Preview` appears with an **Unpublished** badge while your live theme remains untouched.

#### 4. 40-Minute Solo Practice Challenge
Use `shopify theme list` to inspect your store's theme IDs and learn how developers safely pull the live store's `config/settings_data.json` and `templates/*.json` (`shopify theme pull --live --only templates/*.json config/settings_data.json`) before starting or merging a branch—so merchant Theme Editor edits never get overwritten! Document this 4-step sync checklist in `velora-theme/README.md`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Run `shopify theme list --store velora-fashion-dev.myshopify.com` to see your `live`, `unpublished`, and `development` theme IDs.
2. Pull only live Customizer data (`templates/*.json` and `config/settings_data.json`) without overwriting your Liquid code:
```bash
shopify theme pull --live --only "templates/*.json" "config/settings_data.json" --store velora-fashion-dev.myshopify.com
```
3. Document the 4-step safe live-sync workflow in `velora-theme/README.md`:
```markdown
# VELORA Theme — Safe Deployment & Sync Workflow

1. **Pull Live Customizer State:** Before branching or merging, run `shopify theme pull --live --only "templates/*.json" "config/settings_data.json"` so merchant Theme Editor changes are preserved.
2. **Develop on a Feature Branch:** `git checkout -b feat/your-feature` and preview locally via `shopify theme dev`.
3. **Lint & Push Unpublished Preview:** Run `shopify theme check`, then `shopify theme push --unpublished --theme "Preview Name"` for client QA.
4. **CI-Gated Merge:** Open a GitHub PR, wait for `Shopify/theme-check-action` to pass green, merge to `main`, and run `git pull origin main`.
```
4. Commit `README.md`:
```bash
cd velora-theme
git add README.md
git commit -m "Day 34: Document safe live-sync and unpublished preview workflow"
git push origin main
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Running `shopify theme push --live` without pulling merchant Theme Editor changes first—wiping out images/text the client added in the Customizer!  
  **Fix:** Always push to `--unpublished` for review, or pull `templates/` and `config/settings_data.json` before merging.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Unpublished Theme in Admin:** Open **Shopify Admin → Online Store → Themes → Theme library**, confirm `"VELORA Week 5 Preview"` is listed as `unpublished` (not `live`), and click **Preview** to verify your heading polish.
2. **Theme List Audit:** Run `shopify theme list --store velora-fashion-dev.myshopify.com` and confirm your live theme ID is unchanged.
3. **Git Sync Check:** Run `git status` and `git log -2` on `main` to verify your PR merge and `README.md` commit are both synced with `origin/main`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Pushing straight to a live store without pulling `templates/*.json` and `config/settings_data.json` is the #1 way inexperienced freelancers wipe out a client's homepage banners and Theme Editor settings. Using `--unpublished` previews and live-sync pulls keeps client revenue safe.
- **3-Question Quick Quiz:**
  1. Why should you push feature work with `shopify theme push --unpublished` instead of `--live`?
  2. Which two sets of files should you pull from live (`shopify theme pull --live --only ...`) so you don't overwrite a merchant's Theme Editor edits?
  3. What should you run after merging a Pull Request on GitHub before starting your next branch?

<details>
<summary>Check Quiz Answers</summary>

1. `--unpublished` creates a separate preview theme in the **Theme library** that clients can QA via a shareable link without risking live storefront traffic.
2. `templates/*.json` and `config/settings_data.json`.
3. `git checkout main && git pull origin main`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Unpublished preview theme pushed from feature branch renders identically to local `shopify theme dev`. | Open the preview URL from **Admin -> Online Store -> Themes** at `1280px` and verify layout. |
| Mobile (`375px`) | Unpublished preview theme renders cleanly on mobile without requiring changes to the live published theme. | Open the preview URL with DevTools at `375px` and check navigation and hero spacing. |
| Edge / Error Case: Merchant edits in Admin overwriting local JSON | Pulling theme changes before branching prevents overwriting live merchant customizations. | Run `shopify theme pull --only=templates/*.json,config/settings_data.json` and check `git diff` before pushing. |

```bash
git status
git add .
git commit -m "Day 34: document safe preview-theme and Git branching workflow"
```

#### 6. End-of-Day Checklist
- [ ] Created a feature branch, ran `shopify theme check`, and pushed an **unpublished preview theme**.
- [ ] Verified the unpublished preview in **Admin → Online Store → Themes**.
- [ ] Merged PR into `main` with green GitHub Actions CI.
- [ ] Documented the safe live-sync workflow in `velora-theme/README.md`.

---

### Day 35 — Week 5 Review

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 to consolidate your Weeks 4–5 Liquid & Online Store 2.0 mental model before Week 6.
- **0:40–1:00 (20m) — Official Docs:** Skim [Horizon Theme Blocks Overview](https://shopify.dev/docs/storefronts/themes/architecture/blocks/theme-blocks) as a preview for Week 6.
- **1:00–2:40 (100m) — Build:** Run `shopify theme check` and `shopify theme list` on `main`, clean up temporary preview themes, and verify `velora-story-banner`, `Fabric Care` Dynamic Sources, and `locales/en.default.json` translations on `shopify theme dev`.
- **2:40–3:20 (40m) — Solo Practice:** Write the closed-book 1-page cheat sheet (8 directories, templates vs. sections, 5-command Git + CLI workflow) in Section 4.
- **3:20–3:45 (25m) — Debug & Test:** Confirm `git status` is clean, local `main` matches GitHub `origin/main`, and GitHub Actions CI is green.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit your Week 5 cheat sheet / review notes and tag your Phase 03 milestone.

**Files & Tools Needed Today:**
- **Files Created/Verified:** `velora-theme/week-05-cheatsheet.md`, `sections/velora-story-banner.liquid`, `locales/en.default.json`
- **CLI Tools:** `shopify theme check`, `shopify theme list`, `shopify theme delete`, `shopify theme dev`, `git status`
- **Web Platform:** GitHub **Actions** tab + `http://127.0.0.1:9292`
- **Docs:** [Horizon Theme Blocks Overview](https://shopify.dev/docs/storefronts/themes/architecture/blocks/theme-blocks)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What You Mastered in Weeks 4 & 5:**  
  You went from zero Liquid knowledge to running **Shopify CLI**, writing clean **Liquid**, building **Online Store 2.0 JSON templates**, **Section Groups**, **`{% schema %}` sections**, **Dynamic Sources**, **multi-language `locales/*.json`**, **automated GitHub Actions CI**, and **safe unpublished preview deployments**. You are now ready for Week 6: **Horizon `/blocks` & 10 Custom VELORA Sections**!

**Key Terms Glossary:**
- **Online Store 2.0 (OS 2.0):** Shopify's modular theme architecture built around JSON templates, `{% schema %}` sections everywhere, and Dynamic Sources.
- **Theme Blocks (`/blocks`):** Horizon's next-gen reusable block architecture (your focus in Week 6).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[8 Directories] + [JSON Templates] + [{% schema %} + Metafields] + [locales/*.json]
                                       │
                             [Theme Check CI + --unpublished]
                                       │
                         [Ready for Week 6: Horizon /blocks]
```
You now have the full "city map" of a modern Shopify theme: folders are the neighborhoods, JSON templates are the street addresses, `{% schema %}` is the building permit, `locales/` is the bilingual street signs, and GitHub CI + `--unpublished` previews are the traffic lights keeping everything safe.

#### 2. Real Example / Code / Exact Clicks
```bash
# Final Week 5 Health Check
cd velora-theme
git checkout main
git pull origin main
shopify theme check
shopify theme list
```

**Line-by-Line Plain-English Walkthrough:**
- `cd velora-theme`: Enters your Shopify theme repository.
- `git checkout main && git pull origin main`: Switches to `main` and downloads any merged PR commits from GitHub.
- `shopify theme check`: Runs the full linter across your entire theme to confirm zero errors before moving to Week 6.
- `shopify theme list`: Displays all themes currently on your dev store (`live`, `unpublished`, `development`) along with their IDs so you can clean up old test themes.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `velora-theme/`, sync `main` and run Theme Check:
   ```bash
   git checkout main
   git pull origin main
   shopify theme check
   ```
2. List your store's themes and delete any old temporary preview themes you no longer need (keep your live Horizon theme + 1 clean preview if desired):
   ```bash
   shopify theme list --store velora-fashion-dev.myshopify.com
   shopify theme delete --theme <OLD_PREVIEW_ID> --store velora-fashion-dev.myshopify.com
   ```
3. Start `shopify theme dev --store velora-fashion-dev.myshopify.com`, open `http://127.0.0.1:9292`, and verify:
   - `velora-story-banner` renders cleanly on desktop & mobile.
   - `Fabric Care` Dynamic Source metafield renders on product pages.
   - `locales/en.default.json` translations render with zero `"Translation missing"` messages.

**Expected Output / How to Verify It Worked:**
- `shopify theme check` passes cleanly on `main`.
- GitHub Actions `Shopify/theme-check-action` is green on `main`.
- All Week 5 custom features work live on `127.0.0.1:9292`.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme check
Checking velora-theme ...
[✓] 0 offenses found

$ shopify theme list --store velora-fashion-dev.myshopify.com
  Horizon        #142800000001  [live]
  Development    #142857390456  [development]
```
`git status` outputs `On branch main / nothing to commit, working tree clean`, and `http://127.0.0.1:9292` loads with zero console errors.

#### 4. 40-Minute Solo Practice Challenge
Without looking at your notes, draw/write a 1-page cheat sheet (`velora-theme/week-05-cheatsheet.md`) covering:
1. All **8 Shopify theme directories** and what each one holds.
2. The difference between `templates/*.json` and `sections/*.liquid`.
3. The 5-command safe Git + Shopify CLI workflow from `git checkout -b` to `shopify theme push --unpublished` to PR merge.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `velora-theme/week-05-cheatsheet.md`:

```markdown
# Week 5 Cheat Sheet — Shopify Theme Architecture

## 1. The 8 Shopify Theme Directories
- `assets/` — Static CSS, JS, fonts, icons
- `blocks/` — Horizon modular Theme Blocks
- `config/` — `settings_schema.json` (controls) & `settings_data.json` (saved values)
- `layout/` — `theme.liquid` (`{{ content_for_header }}` & `{{ content_for_layout }}`)
- `locales/` — Translation JSON files (`en.default.json`, `fr.json`)
- `sections/` — Reorderable page bands with `{% schema %}` + `presets`
- `snippets/` — Reusable Liquid partials loaded via `{% render %}`
- `templates/` — JSON page blueprints (`index.json`, `product.json`, `collection.json`)

## 2. `templates/*.json` vs. `sections/*.liquid`
- `templates/*.json` defines **which** sections appear on a page, their saved settings, and their display `"order"` array.
- `sections/*.liquid` defines the **HTML/Liquid markup** and the **`{% schema %}`** control panel for an individual section.

## 3. The 5-Command Safe Git + Shopify CLI Workflow
1. `git checkout -b feat/my-change` (branch off synced `main`)
2. `shopify theme dev --store velora-fashion-dev.myshopify.com` (live local preview)
3. `shopify theme check` (lint before pushing)
4. `shopify theme push --unpublished --theme "VELORA Preview"` (safe client QA link)
5. `git push -u origin feat/my-change` -> Open PR -> Green CI -> Merge to `main`
```

Commit your Week 5 milestone:
```bash
cd velora-theme
git add week-05-cheatsheet.md
git commit -m "Complete Week 5: Phase 03 cheat sheet and Theme Check verified"
git push origin main
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving local `main` out of sync with GitHub `main` after merging a PR.  
  **Fix:** Always run `git checkout main && git pull origin main` after merging every PR.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Health Check:** Run `shopify theme check` inside `velora-theme/` on `main` and confirm 0 errors.
2. **Store Theme List Check:** Run `shopify theme list --store velora-fashion-dev.myshopify.com` and verify no stale temporary preview themes are left behind.
3. **GitHub CI & Sync Check:** Run `git status` (`nothing to commit, working tree clean`) and confirm GitHub **Actions** shows a green `✓` on your latest `main` push.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Keeping a clean `main` branch, deleting stale preview themes, and verifying `shopify theme check` passes before starting a new sprint is how senior Shopify engineers keep client stores maintainable over months of feature work.
- **3-Question Quick Quiz:**
  1. What is the difference between `templates/*.json` and `sections/*.liquid`?
  2. Which Shopify CLI command lists all `live`, `unpublished`, and `development` themes and their IDs on your store?
  3. Why should you delete old temporary preview themes with `shopify theme delete`?

<details>
<summary>Check Quiz Answers</summary>

1. `templates/*.json` defines which sections appear on a page, their saved settings, and their `"order"` array, whereas `sections/*.liquid` defines the HTML/Liquid markup and the `{% schema %}` control panel.
2. `shopify theme list` (e.g., `shopify theme list --store velora-fashion-dev.myshopify.com`).
3. To keep the store's **Theme library** clean and within Shopify's theme limit without leaving outdated QA previews around.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-story-banner`, Dynamic Sources, and `| t` translations all render cleanly on `main`. | Start `shopify theme dev` on `main` and verify all Week 5 features at `1280px`. |
| Mobile (`375px`) | All Week 5 sections and translated controls fit within `375px` with zero horizontal scroll. | Check `document.documentElement.scrollWidth <= 375` in DevTools Console on mobile. |
| Edge / Error Case: Stale local branch or failing Theme Check before Week 6 | Theme Check and GitHub Actions CI are both 100% green on `main` before starting Horizon blocks. | Run `shopify theme check` locally and verify `git status` is clean on `main`. |

```bash
git status
git add .
git commit -m "Day 35: complete Week 5 review and Theme Check verification"
```

#### 6. End-of-Day Checklist
- [ ] `shopify theme check` passes cleanly on `main`.
- [ ] GitHub Actions `Shopify/theme-check-action` is green on `main`.
- [ ] Verified `velora-story-banner`, Dynamic Sources, and `| t` translations on the dev store.
- [ ] Completed Week 5 cheat sheet and ready for **Week 6: Horizon `/blocks` Architecture & 10 Custom VELORA Sections**.
