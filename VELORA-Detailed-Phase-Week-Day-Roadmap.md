# VELORA — AI Shopify Full-Stack Developer Roadmap (2026–2027)
## Complete Phase, Week & Day-by-Day Breakdown (Updated with Latest 2026 Official Docs)

- **Duration:** 26 Weeks (182 Days) · **Daily Commitment:** 3–4 Hours/Day
- **Main Project:** **VELORA** — Premium Fashion E-Commerce Brand
- **Theme Baseline:** Shopify **Horizon** (`Shopify/horizon`)
- **AI Coding Assistant:** Google Antigravity · **Image Generation:** Nano Banana
- **Excluded (Skip for now):** Shopify Plus, Hydrogen, Headless Commerce, Legacy REST Admin API, `checkout.liquid`, Shopify Scripts

---

## Latest 2026 Official Documentation & Stack Updates

Before starting, note these critical **2026 updates** verified against official documentation (`shopify.dev`, `ai.google.dev`, `platform.openai.com`):

1. **Shopify Horizon & Theme Blocks (`/blocks`)**:
   - Horizon replaces Dawn-style section-scoped blocks with first-class **Theme Blocks** stored in `/blocks/*.liquid`.
   - Supports **nested blocks up to 8 levels deep**, rendered via `{% content_for 'blocks' %}` and targeted via `{"type": "@theme"}` in section schemas.
   - **Shopify Sidekick** can generate custom theme blocks directly into `/blocks` from natural language prompts.
2. **Shopify App Stack (React Router v7+ & Polaris Web Components)**:
   - `npm init @shopify/app@latest` now scaffolds **React Router (v7+)** with `@shopify/shopify-app-react-router` (replacing `@shopify/shopify-app-remix`).
   - **Polaris Web Components** (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-button>`, `<s-stack>`) are the default UI standard across Admin, Checkout, and POS—replacing heavy legacy React Polaris imports.
3. **GraphQL Admin API Versioning (2026)**:
   - Quarterly stable releases (`2026-01`, `2026-04`, `2026-07`, `2026-10`) with a 12-month support window (`POST /admin/api/2026-10/graphql.json`).
   - Legacy REST Admin API is deprecated for new public apps—use GraphQL Admin API + Bulk Operations exclusively.
4. **Web Pixels API (Customer Events)**:
   - All storefront & checkout analytics run inside the sandboxed **Web Pixels API** (`page_viewed`, `product_viewed`, `product_added_to_cart`, `checkout_started`, `checkout_completed`), replacing DOM script injection and `checkout.liquid`.
5. **Shopify Functions (Wasm)**:
   - Custom discounts and cart transforms compile to **WebAssembly (Wasm)** (256 kB binary limit) using **Rust** (`shopify_function` + `typegen`) or **JS/TS** (Javy + `@shopify/shopify_function`).
6. **Shopify Dev MCP & Storefront MCP**:
   - **Shopify Dev MCP** connects AI coding assistants to live Shopify schemas, docs, and code validation.
   - **Storefront MCP** (`https://{shop}.myshopify.com/api/mcp`) exposes unauthenticated JSON-RPC catalog, policy, and cart tools for AI agents.
7. **2026 AI SDKs**:
   - **Gemini API:** `google-genai` (Python) / `@google/genai` (TypeScript) supporting `generate_content` and the modern `interactions` API.
   - **OpenAI API:** **Responses API** (`client.responses.parse()` with Pydantic/Zod `text_format` for Structured Outputs and `strict: true` for Function Calling).

---

## Daily 4-Hour Learning Routine (Apply Every Active Day)

| Block | Time | Focus |
|---|---|---|
| 1. Learn Concept | 40 min | Understand what it is and why it is needed |
| 2. Read Official Docs | 20 min | Study official docs & working examples |
| 3. Build in VELORA | 100 min | Implement a real working feature in VELORA |
| 4. Practice Independently | 40 min | Rebuild or extend without copying |
| 5. Debug & Test | 25 min | Test desktop, mobile, and edge cases |
| 6. Document & Commit | 15 min | Explain in your own words & push to GitHub |

> **Weekly Cadence:** Days 1–6 are active Learn + Build days. **Day 7** of every week is dedicated to **Weekly Review, Edge-Case Testing, Refactoring, and Catch-up** (no new features).

---

# Phase 01 — E-Commerce & Shopify Fundamentals
**Duration:** Week 1 (Days 1–7) · **Level:** Beginner  
**Official Docs:** [Shopify Help Center](https://help.shopify.com) · [Shopify Academy](https://www.shopify.com/academy) · [Horizon Theme Docs](https://shopify.dev/docs/storefronts/themes)  
**Service Unlocked:** Shopify Store Setup ($50–$200)

### Week 1 — Store Setup & Core Commerce Concepts
- **Day 1:**
  - **Learn:** How e-commerce works, DTC vs. B2C vs. B2B models, customer journey & sales funnel.
  - **Build:** Create Shopify Partner account, spin up the **VELORA** development store, explore Shopify Admin.
- **Day 2:**
  - **Learn:** Conversion rate, Average Order Value (AOV), Customer Lifetime Value (CLV), product & variant architecture.
  - **Build:** Generate fashion product imagery with **Nano Banana**; add the first 15 VELORA products with size/color variants and SKUs.
- **Day 3:**
  - **Learn:** Inventory tracking, collections (manual vs. automated), merchandising basics.
  - **Build:** Add remaining 15 VELORA products (30 total) and organize into 5 collections (e.g., New Arrivals, Outerwear, Essentials, Footwear, Accessories).
- **Day 4:**
  - **Learn:** Store navigation, pages, blogs, Shopify Markets (multi-currency/region), and legal policies.
  - **Build:** Configure main & footer navigation, create About/Contact pages, and generate store policies (Privacy, Refund, Terms, Shipping).
- **Day 5:**
  - **Learn:** Shipping zones/rates, fulfillment workflows, returns & refunds, payment settings (Bogus Gateway / Shopify Payments test mode).
  - **Build:** Configure shipping profiles, tax/payment test settings, and install the **Shopify Horizon** theme.
- **Day 6:**
  - **Learn:** Themes vs. Apps ecosystem, **Shopify Magic** & **Sidekick** for store setup and content.
  - **Build:** Customize Horizon basic branding (logo, colors, typography) and complete a full end-to-end test order + refund.
- **Day 7:**
  - **Review & Verify:** Audit all 30 products, 5 collections, navigation links, and test order flow on mobile & desktop. Document setup notes.

---

# Phase 02 — Web Development Fundamentals
**Duration:** Weeks 2–3 (Days 8–21) · **Level:** Junior Frontend Developer  
**Official Docs:** [MDN Web Docs](https://developer.mozilla.org) · [JavaScript.info](https://javascript.info)  
**Service Unlocked:** Responsive Frontend Development

### Week 2 — Semantic HTML, Modern CSS & Developer Tooling
- **Day 8:**
  - **Learn:** Semantic HTML5 structure, headings, links, navigation, forms/inputs, tables, and accessibility (ARIA, keyboard nav).
  - **Build:** Scaffold standalone `velora-frontend` repo with Git/GitHub, Node.js, npm, and semantic HTML for the VELORA homepage.
- **Day 9:**
  - **Learn:** CSS selectors, box model, colors, typography, CSS custom properties (variables), and Figma inspection basics.
  - **Build:** Define VELORA design tokens (colors, spacing, fonts) in CSS variables and build the announcement bar + responsive header.
- **Day 10:**
  - **Learn:** Flexbox, CSS Grid, positioning, mobile-first responsive design, media queries.
  - **Build:** Build the VELORA hero banner and responsive 4-column/2-column product card grid.
- **Day 11:**
  - **Learn:** Modern CSS **Container Queries** (`@container`), transitions, and smooth micro-animations.
  - **Build:** Make VELORA product cards component-responsive using container queries and add hover image-swap transitions.
- **Day 12:**
  - **Learn:** Accessible mobile drawers, focus management, and CSS layout debugging in Browser DevTools.
  - **Build:** Build the VELORA slide-out mobile menu and responsive footer.
- **Day 13:**
  - **Learn:** Product gallery layouts, aspect-ratio locking, and responsive image sizing.
  - **Build:** Build the standalone VELORA product gallery (main image + clickable thumbnail strip).
- **Day 14:**
  - **Review & Verify:** Test standalone HTML/CSS layout across mobile (375px), tablet (768px), and desktop (1440px). Commit to GitHub.

### Week 3 — Modern JavaScript, Web Components & Async Patterns
- **Day 15:**
  - **Learn:** JS variables, data types, functions, arrays/objects, conditions/loops, ES modules.
  - **Build:** Structure `velora-frontend` JS into clean ES modules and load mock VELORA product data from JSON.
- **Day 16:**
  - **Learn:** DOM manipulation, event delegation, and `localStorage` state persistence.
  - **Build:** Implement interactive product filters (by category, size, price) on the standalone VELORA collection view.
- **Day 17:**
  - **Learn:** Promises, `async`/`await`, Fetch API, and structured error handling (`try/catch`).
  - **Build:** Simulate async product loading with loading skeletons and graceful error states.
- **Day 18:**
  - **Learn:** **Web Components** (`customElements.define`, lifecycle callbacks, light DOM vs. Shadow DOM)—crucial for Horizon.
  - **Build:** Refactor VELORA product card and mobile menu into reusable custom elements (`<velora-product-card>`, `<velora-drawer>`).
- **Day 19:**
  - **Learn:** Cart state management in JS, quantity math, and drawer accessibility.
  - **Build:** Build the standalone interactive shopping cart drawer (add, remove, update quantity, subtotal, `localStorage` persistence).
- **Day 20:**
  - **Learn:** Code cleanup, JSDoc comments, and Git branching/PR workflow.
  - **Build:** Connect product gallery, filters, and cart drawer together into one cohesive standalone VELORA storefront prototype.
- **Day 21:**
  - **Review & Verify:** Cross-browser test (Chrome/Edge/Firefox), check console for zero errors, tag v1.0 of standalone frontend.

---

# Phase 03 — Shopify Liquid & Theme Architecture
**Duration:** Weeks 4–6 (Days 22–42) · **Level:** Junior Shopify Developer  
**Official Docs:** [Liquid Reference](https://shopify.dev/docs/api/liquid) · [Theme Architecture](https://shopify.dev/docs/storefronts/themes/architecture) · [Horizon GitHub](https://github.com/Shopify/horizon)  
**Service Unlocked:** Liquid Customization & Custom Section Development ($50–$300)

### Week 4 — Liquid Programming Mastery
- **Day 22:**
  - **Learn:** Liquid syntax (`{{ }}`, `{% %}`), objects (`product`, `collection`, `shop`, `cart`), and basic filters (`escape`, `handle`).
  - **Build:** Set up local Shopify CLI (`shopify theme dev`) connected to VELORA dev store; experiment with rendering product data.
- **Day 23:**
  - **Learn:** Variables (`assign`, `capture`), control flow (`if`, `unless`, `case`/`when`).
  - **Build:** Build dynamic product availability badges ("Sold Out", "Low Stock", "New") using Liquid logic.
- **Day 24:**
  - **Learn:** Iteration (`for` loops, `forloop` object, `limit`, `offset`), `render` tag (isolated scope vs. deprecated `include`).
  - **Build:** Create reusable Liquid snippets for VELORA product badges and price displays.
- **Day 25:**
  - **Learn:** `paginate` tag, **Money filters** (`money`, `money_with_currency`), and **Image filters** (`image_url`, `image_tag`).
  - **Build:** Implement responsive `image_tag` with `widths` and `sizes` attributes on VELORA product cards.
- **Day 26:**
  - **Learn:** Shopify `{% form %}` tags (`product`, `cart`, `customer`, `contact`).
  - **Build:** Build a working Liquid product add-to-cart form and newsletter signup form.
- **Day 27:**
  - **Learn:** Liquid performance patterns (avoiding N+1 loops, minimizing `all_products` misuse).
  - **Build:** Refactor Week 4 snippets for clean scope and fast Liquid rendering.
- **Day 28:**
  - **Review & Verify:** Run `shopify theme check` on all edited Liquid files and fix every warning.

### Week 5 — Theme Architecture, CLI & Git Workflow
- **Day 29:**
  - **Learn:** Purpose of every theme folder: `layout`, `templates`, `sections`, `blocks`, `snippets`, `assets`, `config`, `locales`.
  - **Build:** Clone `Shopify/horizon` locally, connect to GitHub, and map out Horizon's directory structure.
- **Day 30:**
  - **Learn:** JSON templates (`templates/*.json`), section groups (`header-group.json`, `footer-group.json`), and `config/settings_schema.json`.
  - **Build:** Create a custom JSON template for a VELORA campaign landing page.
- **Day 31:**
  - **Learn:** Section `{% schema %}` structure, input settings, presets, and **Dynamic Sources** (connecting metafields in Theme Editor).
  - **Build:** Add merchant-editable typography, spacing, and color scheme settings to a custom section.
- **Day 32:**
  - **Learn:** Translations (`locales/*.json`) and Theme Editor live preview workflow.
  - **Build:** Externalize all hardcoded strings in your custom sections into `locales/en.default.json`.
- **Day 33:**
  - **Learn:** **Theme Check** rules, `Shopify/theme-check-action` CI, and development theme workflow.
  - **Build:** Set up GitHub Actions with `Shopify/theme-check-action` on the VELORA theme repo.
- **Day 34:**
  - **Learn:** Theme upgrade safety and keeping customizations modular.
  - **Build:** Practice creating a clean feature branch, testing on a dev theme preview, and merging via PR.
- **Day 35:**
  - **Review & Verify:** Confirm CI Theme Check passes green on GitHub and Theme Editor settings work cleanly.

### Week 6 — Horizon Theme Architecture & 10 Custom Sections
- **Day 36:**
  - **Learn:** **Horizon architecture**: `/blocks` directory, **Theme Blocks** (nested up to 8 levels), `{% content_for 'blocks' %}`, `{"type": "@theme"}`.
  - **Build:** Study Horizon's existing `/blocks` and JS custom elements; build **Section 1: Hero Banner** & **Section 2: Announcement Slider**.
- **Day 37:**
  - **Learn:** Horizon CSS architecture, theme blocks vs. snippets, and **Metafields** / **Metaobjects** fundamentals.
  - **Build:** Build **Section 3: Featured Collections** & **Section 4: Product Carousel** using Horizon product card blocks.
- **Day 38:**
  - **Learn:** Creating custom reusable theme blocks inside `/blocks` that accept nested child blocks.
  - **Build:** Build **Section 5: Image with Text** & **Section 6: Video Banner** with nested Horizon theme blocks.
- **Day 39:**
  - **Learn:** Defining Metaobjects in Shopify Admin (e.g., Customer Testimonials) and rendering them dynamically in Liquid.
  - **Build:** Build **Section 7: Testimonials** (backed by Metaobjects) & **Section 8: FAQ Accordion**.
- **Day 40:**
  - **Learn:** Shopify customer/newsletter forms and countdown timer JS custom elements.
  - **Build:** Build **Section 9: Newsletter** & **Section 10: Promotional Countdown**.
- **Day 41:**
  - **Learn:** Using **Shopify Sidekick** to generate and refine theme blocks in `/blocks` and auditing generated Liquid.
  - **Build:** Test all 10 sections in the Theme Editor with dynamic sources and mobile preview.
- **Day 42:**
  - **Review & Verify:** Full Theme Check pass, verify all 10 VELORA sections are 100% merchant-editable, commit & push.

---

# Phase 04 — Professional Shopify Theme Development
**Duration:** Weeks 7–9 (Days 43–63) · **Level:** Shopify Theme Developer  
**Official Docs:** [Storefront Themes](https://shopify.dev/docs/storefronts/themes) · [Accessibility](https://shopify.dev/docs/storefronts/themes/best-practices/accessibility)  
**Service Unlocked:** Complete Custom Theme Development & Store Redesign ($300–$1,500) — *Start applying for small freelance gigs after Phase 04.*

### Week 7 — Homepage & Navigation
- **Day 43:**
  - **Learn:** Header UX patterns, sticky headers, and accessible mega-menu keyboard navigation.
  - **Build:** Build VELORA custom responsive header + multi-column mega menu with collection imagery.
- **Day 44:**
  - **Learn:** Mobile navigation drawers, sub-menu slide transitions, and touch targets.
  - **Build:** Build VELORA mobile navigation drawer with nested menu levels.
- **Day 45:**
  - **Learn:** Predictive search UX and Shopify's predictive search resource patterns.
  - **Build:** Integrate predictive search bar in header showing live product, collection, and page suggestions.
- **Day 46:**
  - **Learn:** Merchandising blocks and `localStorage`-backed recently viewed products.
  - **Build:** Build VELORA promotional banners, featured products, and recently viewed products section.
- **Day 47:**
  - **Learn:** Footer architecture, newsletter integration, country/currency selectors (Markets).
  - **Build:** Build VELORA custom footer with region/currency selector and policy links.
- **Day 48:**
  - **Learn:** Figma-to-Shopify pixel-accurate spacing, typography scale, and color contrast (WCAG AA).
  - **Build:** Polish VELORA homepage spacing, typography, and contrast against design specs.
- **Day 49:**
  - **Review & Verify:** Audit homepage keyboard navigation, screen-reader landmarks, and mobile responsiveness.

### Week 8 — Product Page (PDP) Development
- **Day 50:**
  - **Learn:** PDP conversion hierarchy, media galleries, zoom, and video handling.
  - **Build:** Build VELORA product gallery with pinch/click image zoom and product video support.
- **Day 51:**
  - **Learn:** Variant options, color swatches (via metaobjects/metafields), and size selectors.
  - **Build:** Build VELORA color swatches and size selector pills with out-of-stock visual states.
- **Day 52:**
  - **Learn:** Variant selection JS, dynamic pricing updates, and live stock availability messaging.
  - **Build:** Wire variant switching to update price, SKU, availability, and gallery image without reload.
- **Day 53:**
  - **Learn:** Size guide modals (`<dialog>`), sticky add-to-cart bars, and shipping info blocks.
  - **Build:** Build VELORA accessible size guide modal, sticky mobile/desktop add-to-cart bar, and shipping info block.
- **Day 54:**
  - **Learn:** Product metafields (fabric, care, fit) and collapsible information tabs.
  - **Build:** Build product information tabs pulling from custom product metafields.
- **Day 55:**
  - **Learn:** Product recommendations & Frequently Bought Together (FBT) bundling UX.
  - **Build:** Build VELORA product recommendations & FBT multi-add section.
- **Day 56:**
  - **Review & Verify:** Test edge cases (1-variant products, sold-out variants, long titles, missing images).

### Week 9 — Collection & Supporting Pages
- **Day 57:**
  - **Learn:** Storefront Filtering (`collection.filters`), sorting (`sort_by`), and URL parameter handling.
  - **Build:** Build VELORA collection filtering sidebar/drawer and sort dropdown.
- **Day 58:**
  - **Learn:** Pagination vs. "Load More" async appending, quick view, and quick add.
  - **Build:** Build "Load More" pagination, Quick View modal, and 1-click Quick Add on VELORA product cards.
- **Day 59:**
  - **Learn:** Search results templates (`search.liquid` / JSON) and product badges.
  - **Build:** Build VELORA search results page with filter support and dynamic product badges.
- **Day 60:**
  - **Learn:** Supporting page templates (About, Contact, FAQ) and blog/article templates.
  - **Build:** Build custom templates for About, Contact, FAQ, Blog, and Article pages.
- **Day 61:**
  - **Learn:** Custom 404 experience and recovery navigation.
  - **Build:** Build VELORA custom 404 page with search bar and popular collections.
- **Day 62:**
  - **Learn:** Maintainable code standards, cross-browser testing, and theme upgrade planning.
  - **Build:** Refactor duplicated Liquid/CSS into shared snippets/tokens across the entire theme.
- **Day 63:**
  - **Review & Verify:** Full end-to-end QA of VELORA storefront (Home → Collection → PDP → Search → Pages). Prepare Phase 4 freelance showcase.

---

# Phase 05 — Advanced JavaScript & Shopify AJAX
**Duration:** Weeks 10–11 (Days 64–77) · **Level:** Advanced Theme Developer  
**Official Docs:** [Ajax API](https://shopify.dev/docs/api/ajax) · [Section Rendering API](https://shopify.dev/docs/api/ajax/section-rendering) · [Cart API](https://shopify.dev/docs/api/ajax/reference/cart)  
**Service Unlocked:** Advanced Cart Customization & Shopify Bug Fixing ($300–$1,500)

### Week 10 — Shopify AJAX APIs & Horizon JS Architecture
- **Day 64:**
  - **Learn:** Horizon's existing JS architecture & custom elements (avoiding duplicate functionality!).
  - **Build:** Map out Horizon's cart & product JS events and state flow in VELORA.
- **Day 65:**
  - **Learn:** **AJAX Cart API** (`/cart.js`, `/cart/add.js`, `/cart/update.js`, `/cart/change.js`) & **Locale-aware URLs** (`window.Shopify.routes.root`).
  - **Build:** Implement locale-aware `fetch` wrapper for Cart API with proper `FormData`/JSON handling.
- **Day 66:**
  - **Learn:** **Section Rendering API** (`?section_id=...` & bundled `sections` parameter) for zero-reload DOM updates.
  - **Build:** Connect AJAX add-to-cart to Section Rendering API to refresh cart drawer + header cart count in one request.
- **Day 67:**
  - **Learn:** **Predictive Search API** (`/search/suggest.json`) & **Product Recommendations API** (`/recommendations/products.json`).
  - **Build:** Upgrade VELORA predictive search and PDP recommendations with debouncing and `AbortController` request cancellation.
- **Day 68:**
  - **Learn:** **Product API** (`/products/{handle}.js`), custom events (`dispatchEvent`), and event delegation.
  - **Build:** Build quick-view variant loader using Product API + custom events for cart updates.
- **Day 69:**
  - **Learn:** Loading states, optimistic/disabled UI buttons, and graceful API error handling (e.g., 422 inventory exceeded).
  - **Build:** Add spinner/loading states and inline stock-limit error banners to all AJAX cart actions.
- **Day 70:**
  - **Review & Verify:** Test rapid clicking, slow 3G network throttling, and multi-currency URLs.

### Week 11 — Advanced VELORA Shopping Cart Drawer
- **Day 71:**
  - **Learn:** Cart drawer UX, live quantity `+`/`-` updates, and line item removal.
  - **Build:** Build/extend VELORA slide-out cart drawer with instant quantity updates and remove buttons.
- **Day 72:**
  - **Learn:** Dynamic totals, discount code preview/messages, and cart notifications.
  - **Build:** Add dynamic subtotal/savings display and non-blocking add-to-cart toast/drawer notification.
- **Day 73:**
  - **Learn:** Free shipping progress bar calculation (merchant-configurable threshold).
  - **Build:** Build dynamic free shipping progress bar inside the VELORA cart drawer.
- **Day 74:**
  - **Learn:** Cart upsells (pulling complementary products) and empty-cart recommendations.
  - **Build:** Add 1-click cart upsell cards and empty-cart curated collection recommendations.
- **Day 75:**
  - **Learn:** Line item properties (product personalization) and cart attributes/notes (`note`, `attributes`).
  - **Build:** Add gift wrapping toggle, custom gift message/cart notes, and monogram/personalization input.
- **Day 76:**
  - **Learn:** Ensuring Web Pixels / Customer Events fire cleanly on all AJAX cart mutations.
  - **Build:** Verify cart drawer events sync cleanly across tabs and trigger native Shopify cart events.
- **Day 77:**
  - **Review & Verify:** Stress-test cart drawer (empty → add → personalize → gift wrap → quantity → remove → checkout).

---

# Phase 06 — CRO, Performance & Technical SEO
**Duration:** Weeks 12–13 (Days 78–91) · **Level:** Shopify Optimization Developer  
**Official Docs:** [Theme Performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance) · [Web Vitals](https://web.dev/articles/vitals) · [Shopify SEO](https://help.shopify.com/en/manual/promoting-marketing/seo)  
**Service Unlocked:** Shopify CRO, Speed Optimization & Technical SEO ($200–$1,500)

### Week 12 — Conversion Rate Optimization (CRO)
- **Day 78:**
  - **Learn:** Customer psychology, sales funnels, and core formulas (Conversion Rate, AOV, Revenue per Session, Cart Abandonment).
  - **Build:** Audit VELORA's funnel from landing page to checkout and document friction points.
- **Day 79:**
  - **Learn:** Product page hierarchy, trust signals (reviews, guarantees, payment badges), and mobile thumb-zone ergonomics.
  - **Build:** **Case Study 1 (PDP Redesign):** Reorder VELORA PDP above-the-fold layout with trust badges and clearer CTA hierarchy.
- **Day 80:**
  - **Learn:** Upselling, cross-selling, product bundles, and landing page design for paid traffic.
  - **Build:** Build a dedicated high-converting VELORA campaign landing page with bundle offers.
- **Day 81:**
  - **Learn:** **A/B testing** methodology, **heatmaps**, and **session recordings** (Microsoft Clarity setup).
  - **Build:** Integrate Microsoft Clarity on VELORA dev store and design an A/B test hypothesis for mobile PDP.
- **Day 82:**
  - **Learn:** Checkout friction reduction (Shop Pay, guest checkout clarity, transparent shipping costs).
  - **Build:** **Case Study 2 (Mobile CRO):** Optimize mobile sticky bar, cart drawer upsells, and express checkout visibility.
- **Day 83:**
  - **Learn:** Writing honest, data-backed CRO case studies (clearly labeling simulated vs. live traffic metrics).
  - **Build:** Document Case Studies 1 & 2 with before/after screenshots and clear metric labels.
- **Day 84:**
  - **Review & Verify:** Review mobile usability and CRO checklist across all key VELORA templates.

### Week 13 — Core Web Vitals, Speed & Technical SEO
- **Day 85:**
  - **Learn:** **Core Web Vitals** (**LCP**, **INP**, **CLS**), Lighthouse, and PageSpeed Insights diagnostics.
  - **Build:** Run baseline Lighthouse & PageSpeed Insights audits on VELORA (Home, Collection, PDP) and record scores.
- **Day 86:**
  - **Learn:** Responsive images, `fetchpriority="high"` on LCP hero/product image, lazy loading below-the-fold, and explicit dimensions for CLS = 0.
  - **Build:** Fix LCP image preloading/priority and eliminate layout shifts across VELORA sections.
- **Day 87:**
  - **Learn:** JS optimization (`defer`, removing unused scripts), CSS optimization, font loading (`font-display: swap`), Liquid performance, and 3rd-party script auditing.
  - **Build:** **Case Study 3 (Speed Optimization):** Trim render-blocking assets, optimize fonts/JS, and re-run Lighthouse to measure gains.
- **Day 88:**
  - **Learn:** Technical SEO: meta titles/descriptions, canonical URLs, `robots.txt.liquid`, `sitemap.xml`, and URL redirects.
  - **Build:** Audit and fix canonical tags, meta templates, and set up test 301 redirects in Shopify Admin.
- **Day 89:**
  - **Learn:** **Structured Data (JSON-LD)**: `Product`, `Offer`, `BreadcrumbList`, and `Organization` schemas.
  - **Build:** Implement/verify valid JSON-LD Product & Breadcrumb schema in VELORA and test with Google Rich Results Test.
- **Day 90:**
  - **Learn:** Image alt text, internal linking, duplicate collection URL handling, and Google Search Console concepts.
  - **Build:** Fix collection product link canonicalization and audit all VELORA alt texts and heading hierarchy.
- **Day 91:**
  - **Review & Verify:** Finalize all 3 VELORA CRO/Speed/SEO case studies with genuine Lighthouse/CWV measurements.

---

# Phase 07 — Analytics & Marketing Integrations
**Duration:** Week 14 (Days 92–98) · **Level:** E-Commerce Tracking Specialist  
**Official Docs:** [Web Pixels API](https://shopify.dev/docs/api/web-pixels-api) · [Customer Events](https://help.shopify.com/en/manual/promoting-marketing/pixels) · [Klaviyo Developers](https://developers.klaviyo.com)  
**Service Unlocked:** E-Commerce Tracking & Marketing Integration ($200–$1,500)

### Week 14 — Web Pixels, GA4, Meta CAPI & Klaviyo Flows
- **Day 92:**
  - **Learn:** **Shopify Customer Events** & **Web Pixels API** sandbox architecture, customer privacy/consent (`customerPrivacy` API), and UTM tracking.
  - **Build:** Configure Google & YouTube channel / GA4 + Google Tag Manager via Customer Events on VELORA.
- **Day 93:**
  - **Learn:** Standard e-commerce events (`page_viewed`, `product_viewed`, `collection_viewed`, `product_added_to_cart`, `product_removed_from_cart`, `checkout_started`, `checkout_completed`, `search_submitted`).
  - **Build:** Write and test a custom Web Pixel in Shopify Admin that logs and validates all 8 standard VELORA events.
- **Day 94:**
  - **Learn:** **Meta Pixel**, **Conversions API (CAPI)** deduplication (`event_id`), and Google Merchant Center feed concepts.
  - **Build:** Set up Meta Pixel / CAPI test configuration and verify event deduplication & Shopify Analytics alignment.
- **Day 95:**
  - **Learn:** Event debugging (GA4 DebugView, Meta Test Events, Shopify Pixel Helper) and consent-mode verification.
  - **Build:** Debug full funnel from product view → cart → test checkout and verify zero duplicate/missing events.
- **Day 96:**
  - **Learn:** **Klaviyo** integration, customer profiles, event syncing, and segmentation.
  - **Build:** Connect Klaviyo to VELORA; build **Welcome Email Flow** and **Customer Segmentation** (VIP, First-Time, Lapsed).
- **Day 97:**
  - **Learn:** Automated lifecycle email flows (Abandoned Cart vs. Abandoned Checkout, Post-Purchase, Win-Back).
  - **Build:** Build **Abandoned Cart**, **Abandoned Checkout**, **Post-Purchase**, and **Win-Back** flows in Klaviyo.
- **Day 98:**
  - **Review & Verify:** Trigger test events to verify Klaviyo flow entry & GA4/Pixel event accuracy.

---

# Phase 08 — Shopify Automation
**Duration:** Weeks 15–16 (Days 99–112) · **Level:** Automation Developer  
**Official Docs:** [Shopify Flow](https://help.shopify.com/en/manual/shopify-flow) · [n8n Docs](https://docs.n8n.io)  
**Service Unlocked:** Shopify Business Automation ($200–$1,500)

### Week 15 — Shopify Flow
- **Day 99:**
  - **Learn:** **Shopify Flow** architecture: Triggers, Conditions, Actions, Liquid variables in Flow, and plan availability.
  - **Build:** Set up Shopify Flow on VELORA and build **Workflow 1: VIP Customer Tagging** (when lifetime spend > threshold).
- **Day 100:**
  - **Learn:** Inventory triggers, scheduled workflows, and internal email/Slack notifications.
  - **Build:** Build **Workflow 2: Low-Stock Alerts** & **Workflow 3: High-Value Order Notifications**.
- **Day 101:**
  - **Learn:** Product & order triggers, metafield updates, and automated tagging rules.
  - **Build:** Build **Workflow 4: Automatic Product Tagging** (e.g., "New Arrival" / "Bestseller" / "Low Stock").
- **Day 102:**
  - **Learn:** Fraud/order risk triggers and customer segmentation automation.
  - **Build:** Build **Workflow 5: Order Risk Review Notifications** & **Workflow 6: Automated Customer Segment Tagging**.
- **Day 103:**
  - **Learn:** Flow workflow testing, run logs, troubleshooting failed runs, and "Send HTTP Request" action.
  - **Build:** Test all 6 Flow workflows with simulated orders/inventory changes and inspect run logs.
- **Day 104:**
  - **Learn:** Combining Shopify Flow HTTP actions with external webhooks.
  - **Build:** Connect a Flow trigger to emit a webhook payload for external processing.
- **Day 105:**
  - **Review & Verify:** Audit all Flow workflows for infinite-loop safety and edge cases.

### Week 16 — n8n & External Business Automation
- **Day 106:**
  - **Learn:** **n8n** fundamentals, self-hosted/cloud setup, webhooks, HTTP Request nodes, and API authentication.
  - **Build:** Set up n8n workspace; build **Automation 1: Shopify → Google Sheets** (real-time order reporting).
- **Day 107:**
  - **Learn:** JSON transformation, conditional branching (`IF`/`Switch`), and email/SMTP nodes.
  - **Build:** Build **Automation 2: Shopify → Email** (automated supplier purchase-order notifications).
- **Day 108:**
  - **Learn:** Integrating LLM nodes (OpenAI/Gemini) inside n8n with structured prompts.
  - **Build:** Build **Automation 3: Shopify → AI** (auto-generate SEO product descriptions when a draft product is created).
- **Day 109:**
  - **Learn:** Scheduled workflows (Cron), batching, and bi-directional stock sync patterns.
  - **Build:** Build **Automation 4: Shopify → Inventory System** (scheduled stock synchronization) & **Automation 5: Daily Sales Report → Dashboard/Slack**.
- **Day 110:**
  - **Learn:** AI-assisted support triage, human-in-the-loop (drafting instead of auto-sending), and PII safety.
  - **Build:** Build **Automation 6: Shopify → AI → Email Draft** (customer support reply drafts based on order status).
- **Day 111:**
  - **Learn:** Error handling workflows, exponential retries, dead-letter logging, and webhook HMAC verification in n8n.
  - **Build:** Add error-trigger workflows, retry logic, and execution logging to all 6 n8n automations.
- **Day 112:**
  - **Review & Verify:** End-to-end test all 6 n8n automations; export workflow JSONs to GitHub.

---

# Phase 09 — Shopify App Development
**Duration:** Weeks 17–20 (Days 113–140) · **Level:** Full-Stack Shopify Developer  
**Official Docs:** [Shopify Apps](https://shopify.dev/docs/apps) · [React Router App Template](https://shopify.dev/docs/api/shopify-app-react-router) · [Polaris Web Components](https://shopify.dev/docs/api/app-home/polaris-web-components) · [GraphQL Admin API](https://shopify.dev/docs/api/admin-graphql)  
**Project:** **VELORA Smart Inventory Manager**  
**Service Unlocked:** Custom Shopify Application Development ($500–$3,000)

### Week 17 — Application Foundations (React Router v7+ & Prisma)
- **Day 113:**
  - **Learn:** Modern Shopify app stack: **React Router (v7+)** (`@shopify/shopify-app-react-router`), TypeScript, Node.js, Vite, and Shopify CLI.
  - **Build:** Scaffold **VELORA Smart Inventory Manager** with `npm init @shopify/app@latest` (React Router template) and install on VELORA dev store.
- **Day 114:**
  - **Learn:** React Router `loader` and `action` architecture, client-server boundaries, and `shopify.server.ts`.
  - **Build:** Explore generated routes, auth middleware, and add your first custom route inside the embedded admin.
- **Day 115:**
  - **Learn:** PostgreSQL + **Prisma** schema modeling, migrations, and session storage.
  - **Build:** Connect PostgreSQL (local/Neon/Railway), configure Prisma models (`LowStockRule`, `InventoryLog`, `AppSettings`), and run migrations.
- **Day 116:**
  - **Learn:** Environment variables, `.env` security, `shopify.app.toml` configuration, and tunnel/preview workflows.
  - **Build:** Configure `shopify.app.toml` scopes (`read_products`, `write_products`, `read_inventory`, `write_inventory`, `read_orders`) and test `shopify app dev`.
- **Day 117:**
  - **Learn:** Deployment architecture for Shopify apps (Railway / Render / Fly.io) and production env setup.
  - **Build:** Set up production build scripts and verify clean TypeScript compilation (`tsc --noEmit`).
- **Day 118:**
  - **Learn:** Error boundaries in React Router and structured server logging.
  - **Build:** Add route error boundaries and clean API error handling utilities.
- **Day 119:**
  - **Review & Verify:** Confirm app installs, authenticates, and persists Prisma data cleanly on VELORA dev store.

### Week 18 — Embedded App Fundamentals, Polaris Web Components & GraphQL
- **Day 120:**
  - **Learn:** Embedded apps, OAuth flow, **Session Tokens** (App Bridge), and `authenticate.admin(request)`.
  - **Build:** Verify authenticated admin loaders/actions and test session token handling across navigation.
- **Day 121:**
  - **Learn:** **App Bridge** (navigation, modals, toast notifications, contextual save bar) & **Polaris Web Components** (`<s-page>`, `<s-layout>`, `<s-card>`, `<s-button>`, `<s-stack>`).
  - **Build:** Build the app shell and navigation using Polaris Web Components and App Bridge toasts.
- **Day 122:**
  - **Learn:** **GraphQL Admin API (2026-10)**: queries, mutations, cursor-based pagination (`pageInfo`, `endCursor`), and `userErrors`.
  - **Build:** Write GraphQL queries to fetch VELORA products, variants, and inventory levels with cursor pagination.
- **Day 123:**
  - **Learn:** GraphQL cost-bucket rate limits, query complexity, and API versioning (`2026-01`..`2026-10` 12-month lifecycle).
  - **Build:** Implement a reusable GraphQL client wrapper that inspects `extensions.cost` and handles throttling.
- **Day 124:**
  - **Learn:** Inventory mutations (`inventorySetQuantities`, `productVariantUpdate`) and location IDs.
  - **Build:** Build a working single-variant inventory adjustment mutation with `userErrors` feedback.
- **Day 125:**
  - **Learn:** TypeScript GraphQL codegen (`@shopify/api-codegen-preset`) for type-safe queries/mutations.
  - **Build:** Configure GraphQL codegen in the app so all queries/mutations are strictly typed.
- **Day 126:**
  - **Review & Verify:** Audit GraphQL queries for minimal field selection and proper pagination.

### Week 19 — Core App Functionality (VELORA Smart Inventory Manager)
- **Day 127:**
  - **Learn:** Dashboard KPI design and aggregating store + Prisma data in React Router loaders.
  - **Build:** Build **Dashboard** (total SKUs, low-stock count, out-of-stock count, recent activity).
- **Day 128:**
  - **Learn:** Search, filtering, and URL-driven table state in React Router.
  - **Build:** Build **Product & Inventory Management** table with live search, collection/status filters, and pagination.
- **Day 129:**
  - **Learn:** Low-stock threshold rules and alert evaluation logic.
  - **Build:** Build **Low-Stock Alerts** system (per-product/global threshold rules stored in Prisma + alert badge).
- **Day 130:**
  - **Learn:** Bulk update UX patterns and batching GraphQL mutations safely.
  - **Build:** Build **Bulk Inventory Updates** (select multiple variants → adjust stock → log to `InventoryLog`).
- **Day 131:**
  - **Learn:** Streaming/generating CSV exports and sales report aggregation.
  - **Build:** Build **CSV Export** for inventory reports and **Sales Reports** view (top-selling vs. slow-moving SKUs).
- **Day 132:**
  - **Learn:** App settings persistence and audit trail UX.
  - **Build:** Build **Application Settings** (alert thresholds, notification email) and **Activity History** log.
- **Day 133:**
  - **Review & Verify:** Test every CRUD flow, bulk update, and CSV export in the embedded Shopify Admin.

### Week 20 — Webhooks, Extensions, Shopify Functions & Production Readiness
- **Day 134:**
  - **Learn:** Shopify **Webhooks** (`inventory_levels/update`, `orders/create`, `app/uninstalled`), HMAC verification, and mandatory GDPR compliance webhooks.
  - **Build:** Register and handle `orders/create`, `inventory_levels/update`, and GDPR webhooks with background job processing.
- **Day 135:**
  - **Learn:** **Theme App Extensions** (App Blocks & App Embeds) for injecting storefront UI cleanly without touching theme code.
  - **Build:** Build a **Theme App Extension** ("Low Stock Urgency Badge" app block) and add it to the VELORA Horizon PDP.
- **Day 136:**
  - **Learn:** **Shopify Functions** (Wasm, 256 kB limit) using Rust (`shopify_function` + `typegen`) or JS/TS (Javy + `@shopify/shopify_function`).
  - **Build:** Build a **Shopify Function** (e.g., VIP/Bundle Discount or Cart Transform) and test it in VELORA checkout.
- **Day 137:**
  - **Learn:** Shopify **Billing API** (`appSubscriptionCreate`), distribution types (Custom vs. Public App Store), and merchant plan checks.
  - **Build:** Implement a test Billing subscription flow and plan-gating helper.
- **Day 138:**
  - **Learn:** Automated testing with **Vitest** (unit/API) and **Playwright** (E2E), plus monitoring/health checks.
  - **Build:** Write Vitest tests for inventory/alert logic and Playwright smoke tests for key app routes.
- **Day 139:**
  - **Learn:** App Store requirements (privacy policy, performance, embedded UX checklist) and deployment.
  - **Build:** Deploy **VELORA Smart Inventory Manager** to Railway/Render with PostgreSQL and test live on dev store.
- **Day 140:**
  - **Review & Verify:** Run full test suite (`vitest`, `playwright`), verify webhooks on deployed URL, and tag v1.0.

---

# Phase 10 — Advanced Integrations & Backend Engineering
**Duration:** Weeks 21–22 (Days 141–154) · **Level:** Shopify Integration Engineer  
**Official Docs:** [Bulk Operations](https://shopify.dev/docs/api/usage/bulk-operations/imports) · [Webhooks Best Practices](https://shopify.dev/docs/apps/build/webhooks/best-practices)  
**Service Unlocked:** API Integrations, Migration & Enterprise Workflows ($500–$3,000)

### Week 21 — GraphQL Bulk Operations, Queues & Warehouse Sync Architecture
- **Day 141:**
  - **Learn:** **GraphQL Bulk Operations** (`bulkOperationRunQuery`, `bulkOperationRunMutation`), JSONL streaming, and `bulk_operations/finish` webhook.
  - **Build:** Scaffold external **Simulated Warehouse Management System (WMS)** (Node.js/TypeScript + PostgreSQL) and run a Bulk Query to export VELORA's full catalog.
- **Day 142:**
  - **Learn:** Webhook verification (HMAC-SHA256), **idempotency** keys (`X-Shopify-Webhook-Id`), and preventing duplicate order processing.
  - **Build:** Build an idempotent webhook ingestion endpoint in the WMS that deduplicates incoming Shopify events.
- **Day 143:**
  - **Learn:** **Queue systems & background workers** (BullMQ / Redis or DB-backed job queue), **API throttling**, and exponential backoff.
  - **Build:** Move Shopify ↔ WMS sync jobs into a background worker queue with rate-limit-aware retries.
- **Day 144:**
  - **Learn:** Data synchronization strategies (webhooks + scheduled reconciliation), database indexing, and caching.
  - **Build:** Implement **Product Sync** and **Inventory Sync** between VELORA and the WMS with indexed lookup tables.
- **Day 145:**
  - **Learn:** Order lifecycle & **Fulfillment API** (`fulfillmentCreateV2`, tracking numbers, carrier info).
  - **Build:** Implement **Order Sync** (Shopify → WMS) and **Fulfillment & Shipment Tracking Updates** (WMS → Shopify).
- **Day 146:**
  - **Learn:** Supplier management, data validation (Zod), and error monitoring.
  - **Build:** Add Supplier Management CRUD and strict Zod payload validation to the WMS.
- **Day 147:**
  - **Review & Verify:** Simulate a rate-limit/network failure and verify queue retry & idempotency behavior.

### Week 22 — Failed Sync Recovery, Admin Dashboard & Store Migrations
- **Day 148:**
  - **Learn:** Dead-letter queues, manual replay mechanisms, and audit logging.
  - **Build:** Build **Failed Synchronization Recovery**, **Activity Logs**, and a clean **WMS Admin Dashboard**.
- **Day 149:**
  - **Learn:** **WooCommerce to Shopify migration** architecture (products, variants, customers, orders, SEO).
  - **Build:** Write a migration script that transforms sample WooCommerce JSON/CSV data into Shopify GraphQL/CSV format.
- **Day 150:**
  - **Learn:** Product CSV migration, customer data migration (test data, password reset/invite flow), and **URL Redirects** (`urlRedirectCreate` in GraphQL).
  - **Build:** Automate bulk 301 URL redirect creation in VELORA from legacy WooCommerce URLs.
- **Day 151:**
  - **Learn:** **CRM integration** (e.g., HubSpot/Klaviyo sync) and **Accounting integration** (e.g., Xero/QuickBooks invoice webhook concepts).
  - **Build:** Build a simulated CRM & Accounting sync worker triggered on `orders/paid` and `refunds/create`.
- **Day 152:**
  - **Learn:** Integration testing, load testing sync pipelines, and writing integration runbooks.
  - **Build:** Write integration tests covering Product, Inventory, Order, and Fulfillment round-trips.
- **Day 153:**
  - **Learn:** Packaging integration projects for enterprise clients (architecture diagrams, SLA monitoring).
  - **Build:** Document WMS architecture diagram and sync recovery playbook in GitHub README.
- **Day 154:**
  - **Review & Verify:** End-to-end test: Order placed on VELORA → WMS receives → WMS fulfills with tracking → Shopify marks fulfilled.

---

# Phase 11 — AI-Powered Shopify Development
**Duration:** Weeks 23–25 (Days 155–175) · **Level:** AI E-Commerce Developer (Core Competitive Specialization)  
**Official Docs:** [Gemini API (`google-genai`)](https://ai.google.dev/gemini-api/docs) · [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses) · [Shopify Dev MCP](https://shopify.dev/docs/apps/build/dev-mcp)  
**Service Unlocked:** AI-Powered E-Commerce Solutions ($1,000–$5,000+)

### Week 23 — AI Fundamentals for Commerce (2026 SDKs & RAG)
- **Day 155:**
  - **Learn:** **Gemini API** (`google-genai` / `@google/genai` SDK, `generate_content` & `interactions`) and **OpenAI Responses API** (`client.responses.parse()`).
  - **Build:** Set up a TypeScript/Node AI service for VELORA calling both Gemini and OpenAI APIs cleanly.
- **Day 156:**
  - **Learn:** Prompt engineering for commerce, **Structured Outputs** (Zod `text_format` / Gemini `response_schema`), and **Function Calling** (`strict: true`).
  - **Build:** Build typed tool schemas for `search_products`, `check_inventory`, and `get_store_policy`.
- **Day 157:**
  - **Learn:** **Embeddings**, **Vector Databases** (pgvector in PostgreSQL / Pinecone), **Semantic Search**, and **RAG** (Retrieval-Augmented Generation).
  - **Build:** Generate embeddings for all 30 VELORA products + store policies and store them in `pgvector`.
- **Day 158:**
  - **Learn:** Hybrid search (semantic vector + SQL price/size/availability filters) so AI never hallucinates stock or prices.
  - **Build:** Build a hybrid VELORA product retrieval endpoint ("black shirts under $50 in medium").
- **Day 159:**
  - **Learn:** **AI Evaluation** (eval datasets, groundedness, latency), **Token Cost optimization**, and **AI Security** (prompt injection defense, PII masking).
  - **Build:** Create a 20-query eval script testing accuracy of price, inventory, and policy answers.
- **Day 160:**
  - **Learn:** Designing safe human-in-the-loop confirmation before consequential actions (cart mutation, order lookup).
  - **Build:** Add confirmation/guardrail middleware to tool execution.
- **Day 161:**
  - **Review & Verify:** Run eval suite and verify 100% grounded prices/inventory and zero prompt-injection leaks.

### Week 24 — VELORA AI Shopping Assistant
- **Day 162:**
  - **Learn:** Conversational storefront widget UX (accessible drawer/bubble in Horizon Theme App Extension).
  - **Build:** Build the VELORA AI Shopping Assistant chat UI embedded via Theme App Extension.
- **Day 163:**
  - **Learn:** Tool-calling loop for live **Product Search** & **Real Inventory Checks** via Storefront/Admin GraphQL.
  - **Build:** Wire queries like *"Show me black shirts under $50"* and *"Is this product available in medium?"* to live store data.
- **Day 164:**
  - **Learn:** Size guidance & **Outfit / Cross-Sell Recommendations** using product metadata + embeddings.
  - **Build:** Wire *"Which size should I choose?"* (using VELORA size chart RAG) and *"Recommend shoes with this outfit."*
- **Day 165:**
  - **Learn:** **Product Comparison** structured cards and rich **Product Cards** inside chat responses.
  - **Build:** Render interactive VELORA product cards and side-by-side comparison tables inside the assistant.
- **Day 166:**
  - **Learn:** **Store Policy Q&A** (RAG over shipping/return policies) and **Cart Assistance** (with explicit user confirmation).
  - **Build:** Wire *"What is your return policy?"* and add-to-cart confirmation buttons inside chat.
- **Day 167:**
  - **Learn:** **Human Support Handoff** (detecting frustration/complex issues and escalating with conversation summary).
  - **Build:** Build human handoff trigger that creates a support ticket/email draft with full chat context.
- **Day 168:**
  - **Review & Verify:** Test all 6 target customer prompts end-to-end on mobile & desktop; verify real prices & stock.

### Week 25 — AI Merchant Assistant & Shopify-Native AI
- **Day 169:**
  - **Learn:** Merchant analytics copilot architecture (safe read-only SQL/GraphQL summaries).
  - **Build:** Build **AI Merchant Dashboard** in the VELORA app with **Daily Sales Summary** and **Low-Stock Insights**.
- **Day 170:**
  - **Learn:** Batch AI content generation (brand-voice enforcement, SEO rules).
  - **Build:** Build **AI Product Description Generator** & **Automated Product Tagging** inside the merchant dashboard.
- **Day 171:**
  - **Learn:** Sentiment analysis & clustering on customer reviews and sales trend explanations.
  - **Build:** Build **Customer Review Analysis** & **Sales Trend Analysis** cards.
- **Day 172:**
  - **Learn:** **Product Recommendation Insights**, **Inventory Forecasting experiments**, and **Customer Support Drafts**.
  - **Build:** Add simple demand-velocity forecasting and AI support reply drafts to the merchant dashboard.
- **Day 173:**
  - **Learn:** **Shopify-native AI**: **Shopify Magic**, **Sidekick**, **Canvas**, **Shopify Dev MCP**, and **Storefront MCP** (`https://{shop}.myshopify.com/api/mcp`) / **Agentic Commerce**.
  - **Build:** Test connecting an AI client to VELORA's Storefront MCP endpoint and use Shopify Dev MCP in your IDE workflow.
- **Day 174:**
  - **Learn:** Cost tracking per merchant/session and rate limiting AI endpoints.
  - **Build:** Add token usage logging and per-session rate limits to VELORA AI services.
- **Day 175:**
  - **Review & Verify:** Full QA of both AI Shopping Assistant and AI Merchant Assistant; record demo video clips.

---

# Phase 12 — Portfolio, Freelancing & Remote Jobs
**Duration:** Week 26 (Days 176–182) · **Level:** Professional AI Shopify Full-Stack Developer  
**Target Domain:** `shahzaibnawaz.dev`

### Week 26 — 7 Portfolio Case Studies & Career Launch
- **Day 176:**
  - **Learn:** Structuring high-converting technical case studies (Business Problem → Solution → Tech Stack → Process → Results).
  - **Build:** Write **Case Study 1 (VELORA Premium Shopify Store)** & **Case Study 2 (Custom Horizon Theme)** with screenshots & live demo links.
- **Day 177:**
  - **Learn:** Presenting measurable engineering impact (CWV scores, UX improvements, before/after comparisons).
  - **Build:** Write **Case Study 3 (Advanced Shopping Cart)** & **Case Study 4 (CRO & Speed Optimization)** with before/after Lighthouse metrics.
- **Day 178:**
  - **Learn:** Showcasing full-stack apps and enterprise integrations to agencies and SaaS/retail clients.
  - **Build:** Write **Case Study 5 (VELORA Smart Inventory App)** & **Case Study 6 (Automated Order Management / WMS)** with architecture diagrams.
- **Day 179:**
  - **Learn:** Positioning your AI e-commerce specialization for high-ticket clients ($1,000–$5,000+).
  - **Build:** Write **Case Study 7 (AI Shopping & Merchant Assistant)** with tool-calling & RAG breakdown.
- **Day 180:**
  - **Learn:** Recording crisp 60–90 second Loom/demo videos that sell engineering competence.
  - **Build:** Record short demonstration videos for all 7 projects and embed them on `shahzaibnawaz.dev`.
- **Day 181:**
  - **Learn:** Portfolio conversion optimization (clear positioning, service tiers, frictionless contact CTA), GitHub profile polish, and LinkedIn/Upwork/agency outreach.
  - **Build:** Publish all 7 case studies on `shahzaibnawaz.dev`, verify every live demo & contact button, and update GitHub pinned repos.
- **Day 182:**
  - **Review & Launch:** Final audit of `shahzaibnawaz.dev`, resume/CV, and launch outreach to Shopify agencies, remote roles, and freelance clients.

---

## Career Progression & Earning Targets Reference

| Timeline | Career Milestone | Services to Offer | Suggested Project Pricing |
|---|---|---|---|
| Month 1 | Shopify Fundamentals | Store setup & basic customization | $50–$200 |
| Month 2 | Junior Shopify Theme Developer | Liquid fixes & custom sections | $50–$300 |
| Month 3 | Shopify Theme & CRO Developer | Custom themes & AJAX features | $300–$1,500 |
| Month 4 | Shopify Automation Developer | CRO, performance & automation | $200–$1,500 |
| Month 5 | Full-Stack Shopify Developer Foundations | Custom apps & API integrations | $500–$3,000 |
| Month 6 | AI Shopify Developer Portfolio | AI-powered e-commerce solutions | $1,000–$5,000+ |

> *Note: Suggested pricing targets reflect project scope and demonstrated skills, not guaranteed earnings.*

## What to Skip for Now (Revisit Only When a Project Requires It)
- Shopify Plus, Hydrogen & Headless Commerce
- Legacy Shopify REST Admin API & `checkout.liquid`
- Shopify Scripts (replaced by Shopify Functions)
- Learning every page builder / manual product uploading / dropshipping
- Training AI models from scratch / multiple backend frameworks
