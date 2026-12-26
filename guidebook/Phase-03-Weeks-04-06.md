# Phase 03 — Shopify Liquid & Theme Architecture (Weeks 4–6 · Days 22–42)
**Goal:** Master **Liquid**, Shopify's theme folder structure, **Shopify CLI**, **Theme Check**, and **Horizon Theme Blocks** by building 10 editable VELORA sections.  
**Service Unlocked:** Liquid Customization & Custom Section Development ($50–$300)  
**Official Docs:** [Liquid Reference](https://shopify.dev/docs/api/liquid) · [Theme Architecture](https://shopify.dev/docs/storefronts/themes/architecture) · [Horizon GitHub](https://github.com/Shopify/horizon)

---

## Week 4: Liquid Programming Mastery

### Day 22 — Liquid Syntax, Objects & Shopify CLI Setup
#### 1. What You Will Learn (Easy Words)
- **Liquid:** Shopify's template language that runs on Shopify's servers and turns store data (like product titles and prices) into HTML.
- **Two main tags:**
  - `{{ ... }}` **Output** (prints something, e.g., `{{ product.title }}`).
  - `{% ... %}` **Logic** (if/else, loops, variables).
- **Objects:** Store data buckets like `product`, `collection`, `cart`, `shop`, `customer`.

#### 2. Step-by-Step Build in VELORA
1. Install **Shopify CLI** (`npm install -g @shopify/cli@latest`) and verify with `shopify version`.
2. Clone `https://github.com/Shopify/horizon.git` into a new `velora-theme` folder.
3. Run `shopify theme dev --store=velora-fashion-dev.myshopify.com` to get a live local preview URL.

#### 3. End-of-Day Checklist
- [ ] Shopify CLI installed and `shopify theme dev` runs without errors.
- [ ] Live preview of Horizon opens in the browser and auto-reloads when you save a file.

---

### Day 23 — Variables (`assign`, `capture`) & Conditions (`if`, `unless`, `case`)
#### 1. What You Will Learn (Easy Words)
- **`assign`:** Saves a value in a variable (`{% assign on_sale = false %}`).
- **`capture`:** Saves a block of HTML/text into a variable.
- **`if` / `elsif` / `else` & `unless`:** Run code only when a condition is true (`unless` means "if NOT").
- **`case` / `when`:** Clean way to check one variable against many possible values.

#### 2. Step-by-Step Build in VELORA
1. Write Liquid logic on a test product card/snippet to check `product.available` and `product.compare_at_price > product.price`.
2. Display dynamic badges: `"Sold Out"`, `"Sale"`, or `"Low Stock"` (when `selected_or_first_available_variant.inventory_quantity <= 5`).

#### 3. End-of-Day Checklist
- [ ] Used `assign`, `if/else`, `unless`, and `case/when` in real Liquid code.
- [ ] Product badges dynamically reflect actual VELORA inventory and sale prices.

---

### Day 24 — Loops (`for`) & Reusable Snippets (`render`)
#### 1. What You Will Learn (Easy Words)
- **`for` loop:** Repeats code for every item in a list (e.g., `{% for product in collection.products %}`). Gives you helpers like `forloop.index` and `forloop.first`.
- **`render` tag:** Loads a snippet from `/snippets` (e.g., `{% render 'product-badge', product: card_product %}`). Unlike the old `include` tag, `render` keeps variables isolated so snippets don't accidentally break each other.

#### 2. Step-by-Step Build in VELORA
1. Create `snippets/velora-badge.liquid` that accepts `product` as a parameter.
2. Render it inside product cards using `{% render 'velora-badge', product: product %}`.

#### 3. End-of-Day Checklist
- [ ] Created a clean snippet using `render` (never `include`).
- [ ] Passed explicit variables into the snippet and verified it renders on collection pages.

---

### Day 25 — Pagination, Money Filters & Image Filters
#### 1. What You Will Learn (Easy Words)
- **Filters (`|`):** Transform output from left to right, e.g., `{{ product.title | escape }}` or `{{ product.price | money }}`.
- **Money Filters:** `money`, `money_with_currency`, `money_without_trailing_zeros`.
- **Image Filters:** `image_url` + `image_tag` automatically create responsive `srcset` images so mobile phones don't download huge desktop photos!
- **`paginate`:** Splits long lists (e.g., 50+ products) into pages (`{% paginate collection.products by 12 %}`).

#### 2. Step-by-Step Build in VELORA
1. Practice `{{ product.featured_image | image_url: width: 800 | image_tag: widths: '300, 600, 800', sizes: '(min-width: 750px) 25vw, 50vw', loading: 'lazy' }}`.
2. Verify in browser DevTools that responsive `srcset` attributes are generated.

#### 3. End-of-Day Checklist
- [ ] Used `money` filters and `escape` properly.
- [ ] Used `image_url | image_tag` with `widths` and `sizes`.

---

### Day 26 — Shopify Forms (`{% form %}`)
#### 1. What You Will Learn (Easy Words)
- **`{% form %}` tag:** Shopify's built-in tag that creates secure HTML `<form>` elements with hidden tokens for `product` (Add to Cart), `customer` (Newsletter/Signup), `contact` (Contact Us), and `cart`.

#### 2. Step-by-Step Build in VELORA
1. Build a minimal `{% form 'product', product %}` with a hidden `name="id"` variant input and submit button.
2. Build a `{% form 'customer' %}` newsletter signup form that shows `form.posted_successfully?` or `form.errors`.

#### 3. End-of-Day Checklist
- [ ] Tested submitting the product form (adds item to cart).
- [ ] Tested submitting the newsletter form and verified success/error state rendering.

---

### Day 27 — Liquid Performance & Clean Code
#### 1. What You Will Learn (Easy Words)
- **Liquid Speed:** Liquid runs on Shopify's servers before the page is sent. Avoid nested `for` loops over huge collections, avoid calling `all_products` inside loops, and keep snippets small.

#### 2. Step-by-Step Build in VELORA
1. Review all Week 4 Liquid snippets, remove unused variables, and add short Liquid `{% comment %}...{% endcomment %}` headers explaining parameters.

#### 3. End-of-Day Checklist
- [ ] All Week 4 snippets have clean parameter comments and no redundant loops.

---

### Day 28 — Week 4 Review & Theme Check
#### 1. What You Will Review Today
Run Shopify's official linter on your theme code.

#### 2. End-of-Day Checklist
- [ ] Ran `shopify theme check` in terminal and resolved all errors/warnings.
- [ ] Committed Week 4 progress to GitHub.

---

## Week 5: Theme Architecture, JSON Templates & Git Workflow

### Day 29 — Every Theme Directory Explained
#### 1. What You Will Learn (Easy Words)
- `layout/` — Outer shell of every page (`theme.liquid` has `<head>`, header, `{{ content_for_layout }}`, footer).
- `templates/` — JSON files defining which sections appear on a page (`index.json`, `product.json`).
- `sections/` — Big page building blocks merchants can add, move, and configure in the Theme Editor.
- `blocks/` — **Horizon's** reusable, nestable UI components.
- `snippets/` — Small reusable Liquid pieces (no Theme Editor settings).
- `assets/` — CSS, JS, fonts, icons.
- `config/` — Global theme settings (`settings_schema.json` & `settings_data.json`).
- `locales/` — Multi-language translations (`en.default.json`).

#### 2. Step-by-Step Build in VELORA
1. Open Horizon's `layout/theme.liquid`, `templates/index.json`, and `config/settings_schema.json` and trace how a page is assembled from top to bottom.

#### 3. End-of-Day Checklist
- [ ] Can explain the purpose of all 8 Shopify theme directories without looking.

---

### Day 30 — JSON Templates & Section Groups
#### 1. What You Will Learn (Easy Words)
- **JSON Templates:** Instead of writing HTML for a whole page, `templates/page.campaign.json` lists section IDs, their order, and their saved settings.
- **Section Groups:** Special JSON files (`sections/header-group.json`, `sections/footer-group.json`) so header/footer sections stay consistent across every page.

#### 2. Step-by-Step Build in VELORA
1. Create a new custom JSON template `templates/page.velora-lookbook.json` and assign it to a test Page in Shopify Admin.

#### 3. End-of-Day Checklist
- [ ] Created `templates/page.velora-lookbook.json` and verified it appears in Theme Editor.

---

### Day 31 — Section Schema, Settings, Presets & Dynamic Sources
#### 1. What You Will Learn (Easy Words)
- **`{% schema %}`:** JSON at the bottom of a section file that tells the Theme Editor what inputs to show (text, image_picker, range slider, color, collection).
- **`presets`:** Allows merchants to click **"Add section"** in the Theme Editor and pick your section.
- **Dynamic Sources:** Little database icon in Theme Editor that connects a section setting directly to a Product/Page **Metafield**.

#### 2. Step-by-Step Build in VELORA
1. Create a starter section `sections/velora-promo-strip.liquid` with `heading`, `bg_color`, `padding_top`, and `presets`.
2. Add it to the homepage in Theme Editor and test changing settings live.

#### 3. End-of-Day Checklist
- [ ] Custom section appears under "Add section" in Theme Editor.
- [ ] Changing settings updates the preview live without touching code.

---

### Day 32 — Locales & Translations
#### 1. What You Will Learn (Easy Words)
- **`locales/en.default.json`:** Stores UI text (like `"Add to cart"`, `"Sold out"`) so merchants can translate the theme into any language using `{{ 'products.product.add_to_cart' | t }}`.

#### 2. Step-by-Step Build in VELORA
1. Move any hardcoded English UI labels in your custom section into `locales/en.default.json` and render them with the `| t` filter.

#### 3. End-of-Day Checklist
- [ ] Zero hardcoded UI labels in your custom section; all use `| t`.

---

### Day 33 — Theme Check & GitHub Actions CI
#### 1. What You Will Learn (Easy Words)
- **Theme Check:** Official linter that catches slow Liquid, missing translations, deprecated tags, and invalid JSON schemas.
- **GitHub Actions (`Shopify/theme-check-action`):** Runs Theme Check automatically on every Pull Request.

#### 2. Step-by-Step Build in VELORA
1. Add `.github/workflows/theme-check.yml` using `Shopify/theme-check-action` to your `velora-theme` repository.
2. Push a branch and watch the automated check run on GitHub.

#### 3. End-of-Day Checklist
- [ ] GitHub Action `Shopify/theme-check-action` runs and passes green on GitHub.

---

### Day 34 — Development Theme Workflow & Safe Git Branching
#### 1. What You Will Learn (Easy Words)
- Never edit a client's live published theme directly! Always work on a feature branch + `shopify theme dev` (or an unpublished preview theme), test, and merge via PR.

#### 2. Step-by-Step Build in VELORA
1. Practice creating branch `feat/velora-promo-strip`, pushing to a preview theme with `shopify theme push --unpublished`, and merging to `main`.

#### 3. End-of-Day Checklist
- [ ] Practiced full safe branch → unpublished preview → PR → merge workflow.

---

### Day 35 — Week 5 Review
#### 1. What You Will Review Today
Ensure your local repo, GitHub Actions, and VELORA dev store are cleanly synced.

#### 2. End-of-Day Checklist
- [ ] `shopify theme check` passes with 0 errors.
- [ ] `main` branch on GitHub matches the clean baseline.

---

## Week 6: Horizon Theme Architecture & 10 Editable VELORA Sections

### Day 36 — Horizon `/blocks` Architecture + Sections 1 & 2
#### 1. What You Will Learn (Easy Words)
- **Theme Blocks (`/blocks/*.liquid`):** Unlike older themes (like Dawn) where blocks only lived inside one section, Horizon puts reusable blocks in `/blocks/`!
- **Nesting (up to 8 levels):** A Container block can hold a Heading block, Text block, and Button block inside it.
- **`{% content_for 'blocks' %}` & `{"type": "@theme"}`:** Tells a section to accept any global theme block from `/blocks/`.

#### 2. Step-by-Step Build in VELORA
1. Inspect 2–3 existing files in Horizon's `/blocks/` folder to see how they use `{% content_for 'blocks' %}` and `block.shopify_attributes`.
2. Build **Section 1: VELORA Hero Banner** (using Horizon theme blocks for heading, subtext, CTA button) and **Section 2: Announcement Slider**.

#### 3. End-of-Day Checklist
- [ ] Built **1. Hero Banner** and **2. Announcement Slider** with merchant-editable settings.
- [ ] Both sections work in Horizon's Theme Editor with drag-and-drop blocks.

---

### Day 37 — Horizon Product Cards & Metafields + Sections 3 & 4
#### 1. What You Will Learn (Easy Words)
- **Metafields:** Custom extra fields on Products, Collections, or Pages (e.g., `custom.fabric_care`, `custom.badge_text`).

#### 2. Step-by-Step Build in VELORA
1. Build **Section 3: Featured Collections** (grid of VELORA collections with overlay titles).
2. Build **Section 4: Product Carousel** (horizontally scrollable collection showcase reusing Horizon's product card block).

#### 3. End-of-Day Checklist
- [ ] Built **3. Featured Collections** and **4. Product Carousel**.
- [ ] Carousel scrolls smoothly on mobile touch and desktop buttons.

---

### Day 38 — Nested Theme Blocks + Sections 5 & 6
#### 1. What You Will Learn (Easy Words)
- **Nested Blocks:** Building a flexible layout block in `/blocks/` that can contain child blocks up to 8 levels deep.

#### 2. Step-by-Step Build in VELORA
1. Build **Section 5: Image with Text** (split layout accepting nested theme blocks on the text side).
2. Build **Section 6: Video Banner** (supports Shopify-hosted video or autoplay muted loop with fallback poster).

#### 3. End-of-Day Checklist
- [ ] Built **5. Image with Text** and **6. Video Banner**.
- [ ] Verified nested blocks can be reordered inside the Theme Editor.

---

### Day 39 — Metaobjects + Sections 7 & 8
#### 1. What You Will Learn (Easy Words)
- **Metaobjects:** Like creating your own custom database table in Shopify Admin (e.g., a `Testimonial` table with `customer_name`, `quote`, `rating`, `photo`).

#### 2. Step-by-Step Build in VELORA
1. Create a `Testimonial` Metaobject definition in Shopify Admin and add 4 sample VELORA reviews.
2. Build **Section 7: Testimonials** (pulling from Metaobjects or blocks) and **Section 8: FAQ Accordion** (using native `<details><summary>` for zero-JS accessibility!).

#### 3. End-of-Day Checklist
- [ ] Created `Testimonial` Metaobject in Shopify Admin.
- [ ] Built **7. Testimonials** and **8. FAQ Accordion**.

---

### Day 40 — Newsletter & Countdown Timer + Sections 9 & 10
#### 1. What You Will Learn (Easy Words)
- **Web Component Countdown:** Wrapping a countdown timer in a clean custom element so multiple timers on a page never conflict.

#### 2. Step-by-Step Build in VELORA
1. Build **Section 9: Newsletter** (using `{% form 'customer' %}` with Horizon styling).
2. Build **Section 10: Promotional Countdown** (merchant enters target ISO date/time in schema; JS custom element ticks days/hours/mins/secs).

#### 3. End-of-Day Checklist
- [ ] Built **9. Newsletter** and **10. Promotional Countdown**.
- [ ] All 10 VELORA sections are complete and merchant-editable.

---

### Day 41 — Sidekick AI Block Generation & Dynamic Sources
#### 1. What You Will Learn (Easy Words)
- **Sidekick in Theme Editor:** In 2026 Horizon, merchants can prompt Sidekick to generate custom theme blocks saved directly in `/blocks/`. As a developer, you audit and refine them for accessibility and CSS consistency.

#### 2. Step-by-Step Build in VELORA
1. Test prompting Sidekick (or writing a custom block in `/blocks/`) for a small promo strip, then inspect and clean up the generated `.liquid` file.
2. Connect Dynamic Sources (metafields) to at least 2 of your 10 sections.

#### 3. End-of-Day Checklist
- [ ] Tested Dynamic Sources with a Product/Page metafield.
- [ ] Audited all `/blocks/` and `/sections/` files for clean `shopify_attributes`.

---

### Day 42 — Phase 03 Final Verification
#### 1. What You Will Review Today
Full Theme Check and mobile/desktop Theme Editor test of all 10 sections.

#### 2. End-of-Day Checklist
- [ ] All 10 custom VELORA sections pass `shopify theme check` with 0 errors.
- [ ] Committed & pushed Phase 03 milestone to GitHub.
