# 12 Real Client Simulation Assignments (Phases 01–12)

Practice these **12 realistic client projects** as you progress through the roadmap. Every assignment includes a **Client Brief, Requirements, Deadline, Estimated Budget, Acceptance Criteria, and Solution**.

---

### Assignment 01 — Build a Fashion Store (After Phase 01 · Week 1)
- **Client Brief:** *"We're launching a minimalist streetwear brand called VELORA with 30 SKUs across 5 collections. We need the store configured, policies added, Horizon installed, and a test order verified."*
- **Deadline:** 3 Days · **Estimated Budget:** $150
- **Requirements:** 30 products with Size/Color variants & SKUs, 5 automated/manual collections, Main/Footer navigation, 4 legal policies, shipping rates ($10 flat / free over $100), Horizon theme, Bogus Gateway test order.
- **Acceptance Criteria:** Zero broken links, every product in its collection, test order + partial refund completed.
- **Solution:** Follow [Week-01.md](./weeks/Week-01.md) (Days 1–6) and import/reference [velora-30-products.json](../data/velora-30-products.json).

---

### Assignment 02 — Convert Figma into Shopify Frontend (After Phase 02 · Week 3)
- **Client Brief:** *"Convert our Figma homepage & product grid into clean, responsive Semantic HTML5, CSS Grid/Container Queries, and vanilla JS Web Components with a `localStorage` cart."*
- **Deadline:** 5 Days · **Estimated Budget:** $250
- **Requirements:** Semantic landmarks, CSS variables, `@container` product cards, mobile drawer, category filter, `localStorage` cart badge.
- **Acceptance Criteria:** Zero horizontal overflow at `375px`, `768px`, and `1440px`; keyboard `Tab` navigation works.
- **Solution:** Build on [projects/velora-frontend/](../projects/velora-frontend/README.md) following [Week-02.md](./weeks/Week-02.md) & [Week-03.md](./weeks/Week-03.md).

---

### Assignment 03 — Customize a Horizon Theme (After Phase 03 · Week 6)
- **Client Brief:** *"We installed Shopify Horizon, but we need 10 modular, merchant-editable sections and reusable `/blocks/*.liquid` theme blocks so our marketing team can build campaign pages without a developer."*
- **Deadline:** 7 Days · **Estimated Budget:** $450
- **Requirements:** 10 sections (Hero, Announcement Slider, Featured Collections, Product Carousel, Image with Text, Video Banner, Testimonials via Metaobjects, FAQ Accordion, Newsletter, Countdown), `{% content_for 'blocks' %}`, `locales/en.default.json` translations.
- **Acceptance Criteria:** `shopify theme check` passes with `0` errors; all 10 sections work in Theme Editor.
- **Solution:** Follow [Week-06.md](./weeks/Week-06.md) and [projects/velora-theme-starter/](../projects/velora-theme-starter/README.md).

---

### Assignment 04 — Create a Custom Product Page (After Phase 04 · Week 8)
- **Client Brief:** *"Our product page needs color swatches, size pills with sold-out states, an accessible Size Guide modal, sticky Add-to-Cart, metafield care/fabric tabs, and Frequently Bought Together."*
- **Deadline:** 5 Days · **Estimated Budget:** $600
- **Requirements:** Zero-reload variant switching, `<dialog>` size guide, `custom.fabric` & `custom.care_instructions` metafield tabs, FBT multi-add.
- **Acceptance Criteria:** Works for 1-variant products, sold-out variants, and mobile `375px` thumb-zone.
- **Solution:** Follow [Week-08.md](./weeks/Week-08.md) (Days 50–56).

---

### Assignment 05 — Fix a Broken Cart Drawer (After Phase 05 · Week 11)
- **Client Brief:** *"Our cart drawer reloads the whole page when changing quantities, breaks on `/fr/` Markets URLs, and doesn't show our $100 free-shipping progress bar."*
- **Deadline:** 3 Days · **Estimated Budget:** $400
- **Requirements:** Locale-aware `window.Shopify.routes.root` fetch, Section Rendering API (`sections: ['cart-drawer', 'header']`), line `key` updates, free-shipping bar, gift wrap/notes, `422` stock error handling.
- **Acceptance Criteria:** Zero page reloads on add/update/remove; Slow 3G throttling shows loading state without double-adds.
- **Solution:** Follow [Week-10.md](./weeks/Week-10.md) & [Week-11.md](./weeks/Week-11.md).

---

### Assignment 06 — Improve Mobile Performance & SEO (After Phase 06 · Week 13)
- **Client Brief:** *"Our mobile Lighthouse Performance is 58, our hero image loads late (LCP 4.2s), and Google Rich Results shows missing Product schema."*
- **Deadline:** 4 Days · **Estimated Budget:** $500
- **Requirements:** `fetchpriority="high"` + `loading="eager"` on LCP image, `loading="lazy"` below fold, `CLS <= 0.05`, deferred JS, valid JSON-LD `Product` & `BreadcrumbList` schema.
- **Acceptance Criteria:** Mobile Lighthouse Performance `>= 90` and 0 errors in Google Rich Results Test.
- **Solution:** Follow [Week-13.md](./weeks/Week-13.md) (Days 85–91).

---

### Assignment 07 — Migrate WooCommerce to Shopify (After Phase 10 · Week 22)
- **Client Brief:** *"Migrate our 10-product WooCommerce catalog, test customers, and legacy `/product/...` URLs to Shopify without losing Google SEO rankings."*
- **Deadline:** 4 Days · **Estimated Budget:** $800
- **Requirements:** Transform WooCommerce JSON to Shopify `productSet` GraphQL, import test customers, create bulk 301 redirects via `urlRedirectCreate`.
- **Acceptance Criteria:** All products imported with SKUs; visiting `/product/velora-classic-oversized-tee` returns `301` to `/products/velora-classic-oversized-tee`.
- **Solution:** Use [woocommerce-export.json](../data/woocommerce-export.json), [url-redirects.csv](../data/url-redirects.csv), and [Week-22.md](./weeks/Week-22.md) (Days 149–150).

---

### Assignment 08 — Integrate a Third-Party Warehouse API (After Phase 10 · Week 21)
- **Client Brief:** *"Sync our Shopify orders and inventory with our external Warehouse Management System (WMS) using idempotent webhooks, a retry queue, and fulfillment tracking updates."*
- **Deadline:** 7 Days · **Estimated Budget:** $1,500
- **Requirements:** HMAC-SHA256 raw-body verification, `X-Shopify-Webhook-Id` idempotency, background queue with exponential backoff, `fulfillmentCreate` tracking sync.
- **Acceptance Criteria:** Duplicate webhooks are ignored; failed jobs can be replayed from the WMS Admin Dashboard.
- **Solution:** Build on [projects/velora-wms/](../projects/velora-wms/README.md) following [Week-21.md](./weeks/Week-21.md).

---

### Assignment 09 — Build a Custom Shopify App (After Phase 09 · Week 20)
- **Client Brief:** *"Build an embedded Shopify app (`VELORA Smart Inventory Manager`) using React Router v7+, Polaris Web Components, PostgreSQL/Prisma, GraphQL `2026-10`, and a Wasm Discount Function."*
- **Deadline:** 14 Days · **Estimated Budget:** $2,500
- **Requirements:** Embedded OAuth/Session Tokens, Dashboard KPIs, Low-Stock Rules, Bulk Stock Update, CSV Export, Theme App Extension, Shopify Function (Wasm), Vitest tests.
- **Acceptance Criteria:** Deployed on Railway/Render, installs cleanly on dev store, `vitest run` passes.
- **Solution:** Build on [projects/velora-smart-inventory/](../projects/velora-smart-inventory/README.md) following [Week-17.md](./weeks/Week-17.md)–[Week-20.md](./weeks/Week-20.md).

---

### Assignment 10 — Develop an AI Shopping Assistant (After Phase 11 · Week 24)
- **Client Brief:** *"Add a grounded AI Stylist chat widget to our Horizon storefront that searches real inventory, answers return policy questions, recommends outfits, and requires confirmation before adding to cart."*
- **Deadline:** 10 Days · **Estimated Budget:** $3,000
- **Requirements:** App Embed + App Proxy, `@google/genai` or OpenAI Responses API, `pgvector` hybrid RAG, strict function calling, 20-query eval suite, human support handoff.
- **Acceptance Criteria:** 100% grounded prices/stock on all 20 evals; zero prompt-injection leaks.
- **Solution:** Build on [projects/velora-ai/](../projects/velora-ai/README.md) and [eval-queries-20.json](../data/eval-queries-20.json) following [Week-23.md](./weeks/Week-23.md)–[Week-24.md](./weeks/Week-24.md).

---

### Assignment 11 — Perform a Conversion Audit (After Phase 06 · Week 12)
- **Client Brief:** *"Audit our mobile funnel, install Microsoft Clarity, and deliver a prioritized CRO report with Before/After PDP and Cart Drawer recommendations."*
- **Deadline:** 3 Days · **Estimated Budget:** $350
- **Requirements:** Funnel audit using CR, AOV, RPS, and Cart Abandonment formulas; Clarity setup; 2 A/B test hypotheses; honest Before/After documentation.
- **Acceptance Criteria:** Clear, actionable PDF/Markdown report with labeled simulated vs. live metrics.
- **Solution:** Follow [Week-12.md](./weeks/Week-12.md) (Days 78–84).

---

### Assignment 12 — Deliver a Complete Store to a Client (After Phase 12 · Week 26)
- **Client Brief:** *"Package the entire VELORA store, custom Horizon theme, automations, app, and AI assistant for final client handoff and publish it as your flagship portfolio."*
- **Deadline:** 5 Days · **Estimated Budget:** $4,500+
- **Requirements:** 7 portfolio case studies on `shahzaibnawaz.dev`, 60–90s demo videos, clean GitHub READMEs, client handoff docs, and outreach launch.
- **Acceptance Criteria:** All 7 case studies live with working demos, videos, and contact CTA.
- **Solution:** Follow [Week-26.md](./weeks/Week-26.md) and [projects/velora-portfolio/](../projects/velora-portfolio/README.md).
