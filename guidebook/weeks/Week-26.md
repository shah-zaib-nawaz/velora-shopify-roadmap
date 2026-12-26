# Week 26 — 7 Portfolio Case Studies & Career Launch (Days 176–182)

**Phase 12:** Portfolio, Freelancing & Remote Jobs · **Level:** Professional AI Shopify Full-Stack Developer  
**Target Domain:** `shahzaibnawaz.dev`

---

### Day 176 — Case Study Framework + Case Studies 1 & 2 (VELORA Store & Custom Horizon Theme)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how founders and agency leads evaluate developer portfolios (business problem → architecture → measurable results, not just tech buzzwords).
- **00:40–01:00 (20m) Official Docs:** Review your VELORA Store & Horizon Theme specs, screenshots, and live links.
- **01:00–02:40 (100m) Build:** Create `case-study-template.md`, write **Case Study 1 (VELORA Premium Shopify Store)** and **Case Study 2 (Custom Horizon Theme Engineering)**, and publish them on `shahzaibnawaz.dev`.
- **02:40–03:20 (40m) Solo Practice:** Rewrite the opening hook of both case studies so a non-technical founder grasps the business value in under 10 seconds.
- **03:20–03:45 (25m) Debug & Test:** Verify desktop + mobile screenshots load fast and all live preview/GitHub links work.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `docs(day-176): portfolio case studies 1 and 2`.

**Files & Tools Needed Today:**
- **Folders / Files:** `portfolio/content/case-study-template.md`, `portfolio/content/case-study-1-velora-store.md`, `portfolio/content/case-study-2-horizon-theme.md`, `portfolio/public/images/`
- **Target URL:** `https://shahzaibnawaz.dev`

#### 1. Plain-English Explanation & Key Terms Glossary
Clients and hiring managers don't want to read *"I built a store using Liquid."* They want to know **what business problem you solved** and **how it made or saved money**.
Every great engineering case study follows a 5-part formula:
1. **Business Problem** (Why did this matter?)
2. **Solution & Architecture** (What did you build?)
3. **Tech Stack** (Exact tools, APIs, versions)
4. **Engineering Process & Highlights** (Hard problems you solved)
5. **Measurable Results & Links** (Metrics, screenshots, live demo, GitHub repo)

**Key Terms Glossary:**
- **Case Study:** A structured project story proving you can solve real business problems, not just write syntax.
- **Value Hook:** The first 2–3 sentences that explain *who* the project helps and *what* outcome it achieved.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Business Problem] --> [Architecture & Stack] --> [Hard Engineering Highlights] --> [Measurable Results + Live Links]
```
If you tell a store owner *"I wrote 40 files of Liquid,"* they'll glaze over. A great case study tells a 30-second story: *Here was the headache → Here is the system I built → Here is the proof (screenshots, live store, GitHub repo).*

#### 2. Real Example / Code / Exact Clicks
```markdown
# [Project Title]
**Role:** Full-Stack Shopify & AI Developer | **Timeline:** X Weeks | **Live Demo:** [Link] | **GitHub:** [Repo]

## 1. Business Problem
(2–3 sentences describing the merchant/user pain point.)

## 2. Solution
(2–3 sentences explaining what you built and why.)

## 3. Tech Stack
- Shopify Horizon Theme, Liquid, Online Store 2.0, Web Components...

## 4. Key Engineering Highlights
- Bullet 1 (specific technical decision, e.g., Metafield-driven fabric-care tabs)
- Bullet 2 (accessibility / performance / security detail)

## 5. Results & Impact
- Lighthouse Performance: XX → XX
- LCP / CLS / INP metrics
```

**Line-by-Line Plain-English Walkthrough:**
- `**Role:** ... | **Live Demo:** [Link] | **GitHub:** [Repo]` — Puts proof links at the very top so busy recruiters can click straight to your live work in 1 second.
- `## 1. Business Problem` — Explains *why* a store owner cared (e.g., slow setup, generic templates), proving you think about business ROI, not just code.
- `## 2. Solution` — Summarizes what you built in plain English so non-technical founders understand it immediately.
- `## 3. Tech Stack` — Lists exact versions and tools (`Horizon Theme`, `Online Store 2.0`, `Liquid`) for technical reviewers.
- `## 4. Key Engineering Highlights` — Calls out 2–3 specific hard problems you solved (metafields, accessibility, zero-CLS).
- `## 5. Results & Impact` — Shows measurable before/after metrics instead of vague claims.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `portfolio/content/case-study-template.md` using Section 2.
2. Create `portfolio/content/case-study-1-velora-store.md`:
   ```markdown
   # VELORA — Minimalist Menswear DTC Flagship Store
   **Role:** Full-Stack Shopify Developer | **Timeline:** 3 Weeks | **Live Demo:** https://velora-dev.myshopify.com | **GitHub:** https://github.com/shahzaibnawaz/velora-store

   ## 1. Business Problem
   Launching a minimalist menswear DTC brand required a fast, launch-ready storefront capable of presenting 30 SKUs, dynamic fabric and sizing specs, and regional shipping rules without relying on bloated third-party page builders.

   ## 2. Solution
   Architected the complete Shopify store structure: 30-product catalog with clean size/color variants, automated collections, structured product metafields (`fabric_weight`, `care_instructions`, `fit_notes`), regional shipping zones, and legal policies.

   ## 3. Tech Stack
   - Shopify Admin, Online Store 2.0, Product Metafields, Automated Collections, Bogus Gateway QA

   ## 4. Key Engineering Highlights
   - **Zero-App Product Specs:** Used native Shopify Metafields (`custom.fabric_weight`, `custom.care_instructions`) so every product page renders consistent, merchant-editable care and fabric tabs.
   - **Automated Merchandising:** Built tag- and type-driven automated collections (`Shirts`, `Outerwear`, `Trousers`, `Footwear`, `Under $100`) that self-update as new inventory arrives.

   ## 5. Results & Impact
   - 30 SKUs launched with standardized variants, metafields, and verified end-to-end test checkout.
   - Zero third-party page-builder scripts, keeping base theme bundle overhead minimal.
   ```
3. Create `portfolio/content/case-study-2-horizon-theme.md`:
   ```markdown
   # Custom Horizon Theme Engineering (Online Store 2.0)
   **Role:** Shopify Theme Engineer | **Timeline:** 2 Weeks | **Live Demo:** https://velora-dev.myshopify.com | **GitHub:** https://github.com/shahzaibnawaz/velora-horizon-theme

   ## 1. Business Problem
   Off-the-shelf templates felt generic and forced non-technical staff to request developer help for every minor homepage or product-story layout change.

   ## 2. Solution
   Built modular Online Store 2.0 Liquid sections on Shopify's Horizon theme with intuitive `{% schema %}` Theme Editor controls, accessible Web Components, and responsive `375px–1440px` layouts.

   ## 3. Tech Stack
   - Shopify Horizon Theme, Liquid, Online Store 2.0 JSON Templates, Vanilla JS Web Components, CSS Grid/Flexbox

   ## 4. Key Engineering Highlights
   - **Merchant-Editable Schemas:** Exposed color, spacing, heading, and collection-picker settings in `{% schema %}` so marketing teams can rearrange sections visually.
   - **Accessibility & Zero-CLS:** Implemented keyboard-navigable drawers, `aria-expanded` state toggles, and explicit aspect-ratio image containers to eliminate layout shift.

   ## 5. Results & Impact
   - Responsive across `375px` mobile and `1440px` desktop viewports with `0` horizontal overflow.
   - Reusable section library ready for rapid client store launches.
   ```
4. Add 2 desktop + 2 mobile screenshots to `portfolio/public/images/` and publish both pages on `shahzaibnawaz.dev`.

**Expected Output / How to Verify It Worked:**
- Case Studies 1 & 2 are live on `shahzaibnawaz.dev` with crisp screenshots, zero placeholder text, and working demo/repo links.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ grep -rn "\[Project Title\]\|\[Link\]\|\[Repo\]\|XX" portfolio/content/
(no output — 0 placeholder strings remaining)
```
Opening `https://shahzaibnawaz.dev/case-studies/velora-store` and `.../horizon-theme` renders both case studies with working Live Demo links, GitHub repo links, and `200 OK` desktop + mobile screenshots.

#### 4. 40-Minute Solo Practice Challenge
Read the first paragraph of both case studies aloud. Rewrite any jargon-heavy opener so a non-technical store owner understands the business ROI in under 10 seconds.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

**Case Study 1 — 10-Second Founder Hook:**
> VELORA needed a fast, launch-ready menswear storefront capable of presenting 30 products, dynamic fabric/sizing specs, and regional shipping rules without relying on bloated third-party page builders. I architected the complete Shopify store structure—automated collections, metafield-driven product tabs, and streamlined checkout—cutting storefront setup time while keeping every product page consistent and easy for non-technical staff to manage.

**Case Study 2 — 10-Second Founder Hook:**
> Generic theme templates hurt brand trust and force merchants to pay developers for every minor layout tweak. I engineered custom Online Store 2.0 sections on Shopify's Horizon theme with intuitive Theme Editor controls, accessible keyboard navigation, and zero-CLS mobile layouts—giving the brand a bespoke luxury storefront that marketing teams can update in seconds without touching code.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Listing 20 buzzwords without explaining what *you* actually built.  
  **Fix:** Tie every technology to a concrete feature (e.g., *"Used Shopify Metafields to render dynamic fabric-care tabs per product"*).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Check for leftover template placeholders:**
   ```bash
   grep -rn "\[Project Title\]\|\[Link\]\|\[Repo\]\|XX" portfolio/content/
   ```
   Confirm zero matches remain in `case-study-1-velora-store.md` or `case-study-2-horizon-theme.md`.
2. **Browser check on `shahzaibnawaz.dev`:** Open both Case Study pages on Desktop (`1440px`) and Mobile (`375x812`), verify all 4 screenshots load (`200 OK` in Network tab), and click every Live Demo and GitHub link.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Founders and agency hiring managers spend less than 15 seconds scanning a portfolio project. Framing Case Studies 1 & 2 around business outcomes first—and technical architecture second—turns your VELORA Store and Horizon Theme work into high-converting proof of value.
- **3-Question Quick Quiz:**
  1. What three-part narrative structure makes a developer case study resonate with both founders and technical leads?
  2. What should the opening hook of a case study accomplish in under 10 seconds?
  3. Why is verifying desktop and mobile screenshots plus live/GitHub links critical before publishing?

<details>
<summary>Check Quiz Answers</summary>

1. Business Problem → Engineering Architecture → Measurable Results.
2. A non-technical founder should immediately understand what business problem you solved and the value it delivered without having to decode tech buzzwords.
3. Broken links or slow/cut-off mobile screenshots immediately undermine credibility with busy agency leads and clients.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Case Studies 1 & 2 drafted | VELORA Store & Custom Horizon Theme case studies include Problem, Solution, Screenshots, Link | Preview Case Studies 1 & 2 in browser and check image/link rendering |
| Quality / accuracy check: real metrics & live links | All Lighthouse/CRO claims match actual measured results; live store & GitHub URLs work | Click every external link and verify 200 OK |
| Edge / error case: broken image path or password gate | Storefront password note or public preview link works cleanly for visitors | Test all links in Incognito window without local dev server running |

```bash
git status
git add .
git commit -m "Day 176: publish Case Studies 1 and 2 (VELORA Store and Custom Horizon Theme)"
```

#### 6. End-of-Day Checklist
- [ ] Case Study 1 (VELORA Premium Store) drafted with screenshots & live link
- [ ] Case Study 2 (Custom Horizon Theme) drafted with screenshots & repo link

---

### Day 177 — Case Studies 3 & 4 (Advanced Shopping Cart & CRO / Speed Optimization)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how agencies evaluate CRO (Conversion Rate Optimization) and Core Web Vitals (LCP, CLS, INP) case studies.
- **00:40–01:00 (20m) Official Docs:** Gather your exact before/after Lighthouse Mobile & Desktop reports from VELORA.
- **01:00–02:40 (100m) Build:** Write **Case Study 3 (Advanced AJAX Shopping Cart)** and **Case Study 4 (CRO & Speed Optimization)** with the Before/After Lighthouse metrics table.
- **02:40–03:20 (40m) Solo Practice:** Export clean side-by-side "Before vs. After" Lighthouse PNGs and verify readability on mobile.
- **03:20–03:45 (25m) Debug & Test:** Check `shahzaibnawaz.dev` mobile layout for tables and images.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `docs(day-177): portfolio case studies 3 and 4`.

**Files & Tools Needed Today:**
- **Folders / Files:** `portfolio/content/case-study-3-ajax-cart.md`, `portfolio/content/case-study-4-cro-speed.md`, `portfolio/public/images/lighthouse-before.webp`, `portfolio/public/images/lighthouse-after.webp`
- **CLI Tools / Browser:** Chrome DevTools → Lighthouse, `npx sharp-cli`

#### 1. Plain-English Explanation & Key Terms Glossary
Agencies love hiring developers who can prove **Conversion Rate Optimization (CRO)** and **Core Web Vitals (CWV)** impact with real numbers. Today you showcase before/after Lighthouse metrics and AJAX cart engineering.

**Key Terms Glossary:**
- **CRO (Conversion Rate Optimization):** UX improvements (like zero-reload AJAX cart drawers and free-shipping progress bars) that increase the percentage of visitors who buy.
- **Core Web Vitals (LCP, CLS, INP):** Google's 3 key user-experience metrics measuring loading speed, visual stability, and interactivity.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Slow Store (64 Lighthouse)] --> [AJAX Cart + fetchpriority + Aspect Boxes] --> [Fast Store (94 Lighthouse, 1.6s LCP)]
```
Saying *"I made the website faster"* is like saying *"I made my bike fast."* Showing a Before/After scoreboard (`64 → 94` Lighthouse, `4.1s → 1.6s` LCP) proves to agency founders in two seconds that your work directly protects their ad spend and mobile conversions.

#### 2. Real Example / Code / Exact Clicks
```markdown
| Metric | Before Optimization | After Optimization |
|---|---|---|
| Lighthouse Performance (Mobile) | 64 | 94 |
| Largest Contentful Paint (LCP) | 4.1s | 1.6s |
| Cumulative Layout Shift (CLS) | 0.24 | 0.01 |
```

**Line-by-Line Plain-English Walkthrough:**
- `| Metric | Before Optimization | After Optimization |` — Creates a scannable Markdown comparison table so clients see your exact speed improvements in 2 seconds.
- `Lighthouse Performance (Mobile): 64 → 94` — Shows a +30-point mobile speed jump (mobile is where most DTC traffic shops).
- `Largest Contentful Paint (LCP): 4.1s → 1.6s` — Proves the main hero product image now loads in well under Google's `2.5s` "Good" threshold.
- `Cumulative Layout Shift (CLS): 0.24 → 0.01` — Proves buttons and text no longer jump around while the page loads.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `portfolio/content/case-study-3-ajax-cart.md`:
   ```markdown
   # VELORA Slide-Over AJAX Cart & Upsell Drawer
   **Role:** Shopify Frontend Engineer | **Timeline:** 1 Week | **Live Demo:** https://velora-dev.myshopify.com | **GitHub:** https://github.com/shahzaibnawaz/velora-horizon-theme

   ## 1. Business Problem
   Redirecting shoppers to `/cart` on every "Add to Cart" click interrupted browsing momentum and lowered multi-item cart additions.

   ## 2. Solution
   Engineered a zero-reload slide-over AJAX cart drawer powered by Shopify's Cart API (`/cart/add.js`, `/cart/change.js`) and Section Rendering API (`/?sections=cart-drawer,cart-icon-bubble`), complete with a dynamic `$100` free-shipping progress bar and in-drawer upsell cards.

   ## 3. Tech Stack
   - Shopify Ajax Cart API, Section Rendering API, Vanilla JS, Accessible Dialog (`aria-live="polite"`)

   ## 4. Key Engineering Highlights
   - **Single-Request UI Sync:** Used `/?sections=cart-drawer,cart-icon-bubble` to re-render server-side Liquid cart HTML in one fetch without duplicating pricing/discount logic in JS.
   - **AOV Incentives:** Built a live free-shipping progress bar (`$100` threshold) and one-click complementary cross-sell cards inside the drawer.

   ## 5. Results & Impact
   - Zero full-page reloads during add, quantity update, or item removal flows.
   - Keyboard-accessible (`Esc` to close, focus management) on desktop and `375px` mobile.
   ```
2. Create `portfolio/content/case-study-4-cro-speed.md`:
   ```markdown
   # VELORA Core Web Vitals & CRO Optimization
   **Role:** Shopify Performance & CRO Engineer | **Timeline:** 1 Week | **Live Demo:** https://velora-dev.myshopify.com

   ## 1. Business Problem
   Unoptimized hero imagery, render-blocking scripts, and un-sized media containers caused a `64` Mobile Lighthouse score and `4.1s` LCP, hurting mobile conversion potential.

   ## 2. Solution
   Audited and refactored the critical rendering path with responsive `srcset` images, `fetchpriority="high"` on the hero LCP asset, deferred non-critical scripts, and preloaded web fonts.

   ## 3. Tech Stack
   - Chrome DevTools Lighthouse, Core Web Vitals (LCP, CLS, INP), Liquid `image_tag`, `fetchpriority`, WebP

   ## 4. Key Engineering Highlights
   - **LCP Prioritization:** Added `fetchpriority="high"` and explicit `width`/`height` on the above-the-fold hero image while lazy-loading below-the-fold collections.
   - **Zero Layout Shift:** Reserved aspect-ratio boxes for product cards and dynamic banners.

   ## 5. Results & Impact
   | Metric | Before Optimization | After Optimization |
   |---|---|---|
   | Lighthouse Performance (Mobile) | 64 | 94 |
   | Largest Contentful Paint (LCP) | 4.1s | 1.6s |
   | Cumulative Layout Shift (CLS) | 0.24 | 0.01 |
   ```
3. Publish both pages on `shahzaibnawaz.dev` and test table horizontal scrolling on `375px` mobile.

**Expected Output / How to Verify It Worked:**
- Both case studies render cleanly with exact Lighthouse numbers and crisp before/after visuals.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Portfolio page render of Case Study 4 metrics table:
Metric                          | Before | After
--------------------------------+--------+------
Lighthouse Performance (Mobile) | 64     | 94
Largest Contentful Paint (LCP)  | 4.1s   | 1.6s
Cumulative Layout Shift (CLS)   | 0.24   | 0.01
```
At `375x812` mobile viewport in Chrome DevTools, `document.documentElement.scrollWidth <= window.innerWidth` evaluates to `true`.

#### 4. 40-Minute Solo Practice Challenge
Export side-by-side "Before vs. After" Lighthouse PNGs, compress them to WebP/optimized PNG, and verify the numbers are legible on a 375px phone screen.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Capture your Lighthouse Mobile reports (`lighthouse-before.png` and `lighthouse-after.png`) in Chrome DevTools → Lighthouse.
2. Convert and optimize them to WebP (using `sharp-cli` or `cwebp`):
   ```bash
   npx sharp-cli -i portfolio/public/images/lighthouse-before.png -o portfolio/public/images/lighthouse-before.webp
   npx sharp-cli -i portfolio/public/images/lighthouse-after.png -o portfolio/public/images/lighthouse-after.webp
   ```
3. Render them in a responsive 2-column grid (`grid-cols-1 md:grid-cols-2 gap-4`) with the Markdown metrics table directly underneath so mobile users can read exact numbers even on a 375px screen.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Claiming *"improved site speed"* with zero numbers.  
  **Fix:** Always include exact LCP, CLS, INP, and Lighthouse scores.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify WebP image sizes stay lightweight:** Check `portfolio/public/images/lighthouse-before.webp` and `lighthouse-after.webp` are each under `150 KB`.
2. **Test mobile table layout (`375x812`):** Open Case Studies 3 & 4 on `shahzaibnawaz.dev` in Chrome DevTools Mobile view and run `document.documentElement.scrollWidth <= window.innerWidth` in Console (must return `true`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** CRO and Core Web Vitals optimization are among the easiest Shopify services to sell because merchants see a direct link between speed/cart UX and revenue. Presenting a clean Before/After Lighthouse metrics table gives clients tangible ROI proof.
- **3-Question Quick Quiz:**
  1. Which three Core Web Vitals metrics matter most to Shopify agencies evaluating a Speed & CRO case study?
  2. Why is a side-by-side "Before vs. After" Lighthouse metrics table effective in Case Studies 3 & 4?
  3. What mobile layout check should you perform on `shahzaibnawaz.dev` for your tables and Lighthouse PNGs?

<details>
<summary>Check Quiz Answers</summary>

1. LCP (Largest Contentful Paint), CLS (Cumulative Layout Shift), and INP (Interaction to Next Paint).
2. It provides instant, objective visual proof of performance gains rather than vague claims like "made the site faster."
3. Verify that tables and comparison images scale cleanly on mobile screens without horizontal overflow or unreadable tiny text.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Case Studies 3 & 4 published | Advanced Cart & CRO/Speed case studies live with before/after Lighthouse table | Inspect Case Studies 3 & 4 on desktop and mobile viewports |
| Accuracy check: verified Lighthouse metrics | Before/after LCP, CLS, TBT, and Performance scores match saved audit screenshots | Compare table numbers against saved Lighthouse reports |
| Edge / error case: wide comparison table on mobile | Table scrolls horizontally or stacks cleanly at `375px` width without page overflow | Check `375px` viewport in DevTools for horizontal scrollbar |

```bash
git status
git add .
git commit -m "Day 177: publish Case Studies 3 and 4 (Advanced Cart and CRO Speed Optimization)"
```

#### 6. End-of-Day Checklist
- [ ] Case Study 3 (Advanced Cart) published with live demo & technical breakdown
- [ ] Case Study 4 (CRO & Speed) published with before/after Lighthouse table

---

### Day 178 — Case Studies 5 & 6 (Smart Inventory App & Automated WMS / Order Sync)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how to present backend/API architecture to both technical leads (Mermaid diagrams, Vitest) and non-technical clients (zero duplicate orders, zero overselling).
- **00:40–01:00 (20m) Official Docs:** Gather your Day 153 Mermaid diagram and Day 154 WMS screenshots.
- **01:00–02:40 (100m) Build:** Write **Case Study 5 (VELORA Smart Inventory App)** and **Case Study 6 (Automated WMS & Order Sync)** on `shahzaibnawaz.dev`.
- **02:40–03:20 (40m) Solo Practice:** Add a **"Reliability Guarantees"** callout box to Case Study 6 explaining how you proved zero duplicate orders and 429 rate-limit recovery.
- **03:20–03:45 (25m) Debug & Test:** Verify Mermaid diagram / SVG renders cleanly in your portfolio without horizontal overflow.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `docs(day-178): portfolio case studies 5 and 6`.

**Files & Tools Needed Today:**
- **Folders / Files:** `portfolio/content/case-study-5-smart-inventory-app.md`, `portfolio/content/case-study-6-wms-order-sync.md`
- **Assets:** Day 153 Mermaid diagram, Day 154 WMS `/admin` DLQ Replay screenshots

#### 1. Plain-English Explanation & Key Terms Glossary
Now you showcase **Full-Stack & Enterprise Integration Engineering** (\$500–\$3,000+ tier): embedded Shopify Apps (Remix + Polaris + Prisma) and resilient backend systems (`velora-wms` with HMAC webhooks, idempotency, exponential backoff queues, and dead-letter replay).

**Key Terms Glossary:**
- **Reliability Guarantees:** Concrete engineering proofs (e.g., `X-Shopify-Webhook-Id` deduplication + `vitest` round-trip tests) that reassure enterprise clients.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Hidden Backend Code] --> [Mermaid Architecture Map + Vitest Proof + DLQ Screenshot] --> [Client Trusts Reliability]
```
Backend systems are invisible—there's no pretty button to screenshot. So you make the invisible visible with a clean Mermaid flowchart, a screenshot of the `/admin` Dead-Letter Replay dashboard, and your passing `vitest` results proving zero duplicate orders.

#### 2. Real Example / Code / Exact Clicks
Embed your **Mermaid architecture diagram** from Day 153 inside Case Study 6 (`Webhook → HMAC + Idempotency → sync_jobs Queue → Worker → Shopify fulfillmentCreate + DLQ Replay`).

**Line-by-Line Plain-English Walkthrough:**
- `Webhook → HMAC + Idempotency` — Shows that every incoming Shopify event is cryptographically verified and deduplicated before entering the system.
- `sync_jobs Queue → Worker` — Shows that heavy work runs asynchronously in a PostgreSQL `FOR UPDATE SKIP LOCKED` queue with automatic retries on `429` rate limits.
- `Shopify fulfillmentCreate + DLQ Replay` — Shows the closed-loop sync back to Shopify plus one-click recovery from the `/admin` Dead-Letter Queue dashboard.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `portfolio/content/case-study-5-smart-inventory-app.md`:
   ```markdown
   # VELORA Smart Inventory Embedded Shopify App
   **Role:** Full-Stack Shopify App Developer | **Timeline:** 2 Weeks | **GitHub:** https://github.com/shahzaibnawaz/velora-smart-inventory

   ## 1. Business Problem
   Merchants managing 30+ SKUs across multiple sizes had no automated low-stock alert workspace inside Shopify Admin and risked silent stockouts on top sellers.

   ## 2. Solution
   Built an embedded Shopify Admin app using Remix, Shopify App Bridge, Polaris (`IndexTable`, `Badge`, `Banner`), and Prisma/PostgreSQL that surfaces real-time variant inventory, low-stock threshold alerts, and webhook-driven updates.

   ## 3. Tech Stack
   - Remix, TypeScript, Shopify App Bridge, Shopify Polaris, Admin GraphQL API (`2026-01`), Prisma, PostgreSQL

   ## 4. Key Engineering Highlights
   - **Native Admin UX:** Built with Polaris `IndexTable` and status `Badge` tones (`critical`, `warning`, `success`) so it feels indistinguishable from Shopify's own Admin UI.
   - **Webhook-Driven Freshness:** Subscribed to `inventory_levels/update` webhooks with HMAC verification to keep local threshold state synchronized.

   ## 5. Results & Impact
   - Instant visibility into low-stock SKUs (`<= 5` units) directly inside Shopify Admin.
   - Zero manual CSV exports needed for daily restock checks.
   ```
2. Create `portfolio/content/case-study-6-wms-order-sync.md`:
   ```markdown
   # VELORA WMS — Enterprise Order Sync & Recovery Engine
   **Role:** Shopify Integration & Backend Engineer | **Timeline:** 2 Weeks | **GitHub:** https://github.com/shahzaibnawaz/velora-wms

   ## 1. Business Problem
   High-volume Shopify stores connecting to external warehouses, CRMs, and accounting systems suffer from duplicate orders, `429` API rate-limit drops, and silent background job failures.

   ## 2. Solution
   Engineered `velora-wms` in Node.js, TypeScript, Express, and PostgreSQL featuring `bulkOperationRunQuery` JSONL streaming, HMAC + `X-Shopify-Webhook-Id` idempotency, a `FOR UPDATE SKIP LOCKED` retry queue, CRM/Accounting Outbox workers, and a one-click Dead-Letter Queue (DLQ) Replay `/admin` dashboard.

   ## 3. System Architecture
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

   ## 4. Tech Stack
   - Node.js 20, TypeScript, Express, PostgreSQL, Shopify Admin GraphQL (`2026-01`), Zod, Vitest, Supertest

   ## 5. Results & Impact
   - Verified end-to-end round-trip: `orders/paid` → WMS ingestion → `fulfillmentCreate` tracking sync back to Shopify Admin.
   - Automated Vitest + Supertest integration suite covering HMAC rejection, duplicate webhook deduplication, loop guards, and DLQ replay.
   ```
3. Publish both pages on `shahzaibnawaz.dev`.

**Expected Output / How to Verify It Worked:**
- Case Studies 5 & 6 display Polaris UI screenshots, the WMS architecture diagram, and the DLQ replay dashboard clearly.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx vitest run
 ✓ tests/integration/webhook-order.test.ts (5 tests) 340ms
 Test Files  1 passed (1)
      Tests  5 passed (5)
```
On `https://shahzaibnawaz.dev`, Case Study 6 renders the `flowchart LR` Mermaid SVG cleanly alongside the `/admin` DLQ Replay screenshot.

#### 4. 40-Minute Solo Practice Challenge
Add a **"Reliability Guarantees"** callout box to Case Study 6 summarizing your 3 chaos tests (429 exponential backoff, 5x concurrent webhook deduplication, and DLQ replay).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this callout block to `portfolio/content/case-study-6-wms-order-sync.md`:
```markdown
> **Reliability Guarantees (Verified via Chaos & Vitest Suites):**
> - **Zero Duplicate Orders:** Tested with a 5x concurrent `Promise.all` webhook storm sharing the same `X-Shopify-Webhook-Id` — `1` accepted, `4` deduplicated via PostgreSQL `PRIMARY KEY` constraint.
> - **Rate-Limit Resilience:** Tested with simulated `429 Too Many Requests` faults — jobs automatically rescheduled with exponential backoff + jitter (`2s → 4s → 8s`) and completed without data loss.
> - **Dead-Letter Recovery:** Exhausted jobs (`attempts >= 5`) transition to `dead_letter` and can be inspected and replayed in one click from `/admin` with full `activity_logs` auditability.
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Showing only frontend screenshots for backend integration projects.  
  **Fix:** Include the system architecture diagram, DLQ replay screenshot, and passing `vitest` test summary.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Mermaid diagram rendering:** Open Case Study 6 on `shahzaibnawaz.dev` and confirm the Mermaid SVG renders (not raw ` ```mermaid ` code text) and fits within `375px` mobile width.
2. **Re-verify your `velora-wms` test suite before citing it:**
   ```bash
   npx vitest run
   ```
   Confirm all tests pass so every reliability claim in Case Study 6 is 100% backed by a fresh passing run.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Backend and API projects are invisible to non-technical buyers unless you translate them into business risk avoided (zero overselling, zero duplicate orders) while still showing technical leads Mermaid diagrams and Vitest coverage.
- **3-Question Quick Quiz:**
  1. How should you frame backend engineering work (like Case Study 6 WMS Sync) for non-technical clients versus technical leads?
  2. What two reliability guarantees should be highlighted in Case Study 6's callout box?
  3. Why should Mermaid diagrams or SVGs be checked on mobile viewports on `shahzaibnawaz.dev`?

<details>
<summary>Check Quiz Answers</summary>

1. Lead with business outcomes (zero duplicate orders, zero overselling) for non-technical clients, and back it up with Mermaid architecture diagrams and Vitest integration tests for technical leads.
2. Proven zero duplicate orders (via webhook idempotency) and automatic `429` rate-limit recovery.
3. Wide diagrams frequently cause horizontal page overflow on mobile unless styled responsively.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Case Studies 5 & 6 drafted | Smart Inventory App & WMS case studies include Polaris UI screenshots & Mermaid diagram | Render Case Studies 5 & 6 and verify Mermaid diagram displays cleanly |
| Security / privacy check: redacted credentials | Screenshots & diagrams contain zero real API keys, store tokens, or customer PII | Inspect all embedded screenshots at 100% zoom for sensitive data |
| Edge / error case: Mermaid syntax or dark-mode contrast | Mermaid diagram renders without syntax errors in both light and dark portfolio themes | Toggle theme / inspect SVG output in browser DevTools |

```bash
git status
git add .
git commit -m "Day 178: publish Case Studies 5 and 6 (Smart Inventory App and Automated WMS)"
```

#### 6. End-of-Day Checklist
- [ ] Case Study 5 (Smart Inventory App) drafted with Polaris UI screenshots
- [ ] Case Study 6 (WMS & Order Sync) drafted with Mermaid diagram & recovery details

---

### Day 179 — Case Study 7 (VELORA AI Shopping & Merchant Assistant)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how to position production RAG + Tool-Calling commerce AI (zero hallucination, HITL safety, Storefront MCP) vs. generic "ChatGPT wrappers."
- **00:40–01:00 (20m) Official Docs:** Gather your `eval-results.json` metrics and Week 24/25 screenshots.
- **01:00–02:40 (100m) Build:** Write **Case Study 7: VELORA AI Shopping & Merchant Assistant** highlighting all 5 engineering pillars + RAG flow diagram on `shahzaibnawaz.dev`.
- **02:40–03:20 (40m) Solo Practice:** Add a **"Why Clients Hire Me for Shopify AI"** 3-bullet ROI summary at the end of Case Study 7.
- **03:20–03:45 (25m) Debug & Test:** Verify all screenshots (Storefront Chat Cards, Confirm Add-to-Cart, Merchant Copilot) look sharp on desktop and mobile.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `docs(day-179): portfolio case study 7 flagship ai assistant`.

**Files & Tools Needed Today:**
- **Folders / Files:** `portfolio/content/case-study-7-velora-ai.md`, `eval-results.json`
- **Assets:** Day 168 Storefront Chat screenshots, Day 175 `/app/ai-copilot` screenshots

#### 1. Plain-English Explanation & Key Terms Glossary
This is your **flagship differentiator** (\$1,000–\$5,000+ tier). Most Shopify developers know Liquid; very few can build **production-grounded AI** with `pgvector` Hybrid RAG, `strict: true` function calling, prompt-injection guardrails, human-in-the-loop cart confirmation, and Shopify Storefront MCP.

**Key Terms Glossary:**
- **Production-Grounded AI:** AI constrained by live database/API tools and automated evals so it never hallucinates prices or out-of-stock items.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[Generic Chatbot: Guesses Prices]  vs.  [VELORA AI: pgvector + Live GraphQL + 20-Query Eval + HITL Confirm]
```
Anyone can paste an API key into a chat box in an afternoon. Case Study 7 proves you built an **industrial-strength** commerce AI—one that checks real stock, blocks prompt hackers, asks before touching a cart, and passes 20 automated tests.

#### 2. Real Example / Code / Exact Clicks
Highlight these 5 engineering pillars in Case Study 7:
1. **Zero-Hallucination Hybrid Search:** `pgvector` (`gemini-embedding-001`) + live SQL/GraphQL price & stock filters.
2. **Dual 2026 SDKs:** `@google/genai` (`gemini-3-flash-preview`) & OpenAI Responses API (`client.responses.parse()`).
3. **Human-in-the-Loop Safety:** Explicit confirmation button before `/cart/add.js` mutation.
4. **20-Query Eval & Security:** Automated groundedness evals + prompt-injection defense + token rate limiting.
5. **Merchant Copilot & Storefront MCP:** `/app/ai-copilot` + `/api/mcp` JSON-RPC testing.

**Line-by-Line Plain-English Walkthrough:**
- **Pillar 1 (Hybrid Search):** Explains how vector meaning search + SQL `stock_qty > 0` filters prevent out-of-stock recommendations.
- **Pillar 2 (Dual 2026 SDKs):** Shows clients you use current 2026 APIs (`@google/genai`, `responses.parse`) with automatic fallback, not outdated 2024 libraries.
- **Pillar 3 (HITL Safety):** Reassures merchants the AI never modifies carts or orders without an explicit customer click.
- **Pillar 4 (20-Query Eval & Security):** Proves you test AI like real software—catching prompt injections and capping API spend.
- **Pillar 5 (Merchant Copilot & Storefront MCP):** Shows you build for both shoppers *and* store owners, plus modern Agentic Commerce.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `portfolio/content/case-study-7-velora-ai.md`:
   ```markdown
   # VELORA AI — Grounded Shopping Assistant & Merchant Copilot
   **Role:** AI E-Commerce Developer | **Timeline:** 3 Weeks | **Live Demo:** https://velora-dev.myshopify.com | **GitHub:** https://github.com/shahzaibnawaz/velora-ai

   ## 1. Business Problem
   Generic store chatbots hallucinate prices, recommend out-of-stock sizes, and lack safeguards against prompt injection or unapproved cart mutations.

   ## 2. Solution
   Built a dual-surface commerce AI system:
   1. **Storefront AI Shopping Assistant** (Horizon Theme App Embed + App Proxy) backed by `pgvector` Hybrid RAG, live Shopify GraphQL stock checks, interactive Product Cards, and Human-in-the-Loop (HITL) confirmed `/cart/add.js`.
   2. **Embedded AI Merchant Copilot** (`/app/ai-copilot`) providing SQL-first 24h sales briefings, Zod-validated SEO copy generation (`productUpdate`), review sentiment alerts, and demand velocity forecasts.

   ## 3. RAG & Tool-Calling Flow
   ```mermaid
   flowchart LR
     U[Shopper in Horizon Drawer] -->|App Proxy /apps/velora-ai| API[Express AI Router]
     API -->|Injection + Rate Limit| SEC[Security Guardrails]
     SEC --> LLM[Gemini 3 Flash / OpenAI Fallback]
     LLM -->|search_products| HYB[pgvector + SQL Stock/Price Filter]
     LLM -->|check_inventory| GQL[Live Shopify GraphQL]
     LLM -->|add_to_cart| HITL[Confirm Button -> /cart/add.js]
   ```

   ## 4. Tech Stack
   - `@google/genai` (`gemini-3-flash-preview`, `gemini-embedding-001`), `openai` (`client.responses.parse()`), PostgreSQL + `pgvector`, Shopify Theme App Extension, App Proxy, Storefront MCP (`/api/mcp`), Zod

   ## 5. Results & Impact
   - **20/20 PASSED** on automated commerce + prompt-injection eval suite (`eval-results.json`).
   - **Zero** unconfirmed cart mutations and **zero** out-of-stock recommendations.
   - Per-session + IP sliding-window rate limiting (`429`) and `ai_usage_logs` cost tracking.
   ```
2. Embed your Day 168 Storefront Chat Drawer screenshots (Product Cards, Comparison Table, Confirm Add-to-Cart) and Day 175 `/app/ai-copilot` screenshots alongside `eval-results.json` metrics.
3. Publish Case Study 7 as the featured flagship project on `shahzaibnawaz.dev`.

**Expected Output / How to Verify It Worked:**
- Case Study 7 is live on `shahzaibnawaz.dev` with all 5 engineering pillars, eval results, and crisp UI screenshots.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ npx tsx -e "const r = require('./eval-results.json'); console.log('Total:', r.length, 'Passed:', r.filter(x => x.pass).length);"
Total: 20 Passed: 20
```
On `https://shahzaibnawaz.dev`, Case Study 7 displays the RAG Mermaid diagram, `20/20 PASSED` eval badge, Storefront Chat Card screenshot, and `/app/ai-copilot` screenshot.

#### 4. 40-Minute Solo Practice Challenge
Add a **"Why Clients Hire Me for Shopify AI"** 3-bullet summary connecting your technical safeguards directly to merchant ROI (fewer support tickets, higher AOV, zero wrong-price liability).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Append this section to `portfolio/content/case-study-7-velora-ai.md`:
```markdown
## Why Clients Hire Me for Shopify AI
- **Zero Wrong-Price or Out-of-Stock Liability:** Unlike generic chatbots that hallucinate discounts or unavailable items, every recommendation is filtered through live PostgreSQL + Shopify GraphQL inventory checks and verified by a 20-query eval suite.
- **Higher AOV Without Annoying Popups:** Native Horizon Theme App Embed renders interactive product cards, comparison tables, and outfit cross-sells with one-click confirmed `/cart/add.js` checkout acceleration.
- **Lower Support Overhead & Controlled API Spend:** Automatic policy RAG answers shipping/return questions 24/7, escalates complex issues to human tickets with 3-bullet summaries, and enforces per-session rate limits + daily spend caps.
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Saying *"I built a ChatGPT wrapper."*  
  **Fix:** Position it accurately: *"Built a production RAG & tool-calling commerce assistant with live Shopify GraphQL inventory verification and human-in-the-loop cart safety."*

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `eval-results.json` matches your published metrics:**
   ```bash
   npx tsx -e "const r = require('./eval-results.json'); console.log('Total:', r.length, 'Passed:', r.filter(x => x.pass).length);"
   ```
   Confirm `20/20` passed before publishing the number on `shahzaibnawaz.dev`.
2. **Browser check:** Open Case Study 7 on `shahzaibnawaz.dev` (Desktop & `375x812` Mobile) and verify the Mermaid RAG diagram and all Storefront + Copilot screenshots load with `0` console errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** The market is flooded with fragile "ChatGPT wrappers." Positioning Case Study 7 around production engineering—`pgvector` hybrid search, live GraphQL stock checks, 20-query evals, HITL cart confirmation, and Storefront MCP—justifies premium AI consulting rates.
- **3-Question Quick Quiz:**
  1. What separates a production Shopify AI system (Case Study 7) from a generic "ChatGPT wrapper"?
  2. Which two distinct audiences do the Storefront Chat Cards and Merchant Copilot screenshots demonstrate?
  3. Why add a 3-bullet **"Why Clients Hire Me for Shopify AI"** ROI summary at the end of Case Study 7?

<details>
<summary>Check Quiz Answers</summary>

1. Grounded hybrid RAG + live GraphQL inventory checks, automated 20-query evals, server-side HITL confirmation before cart mutations, rate limiting, and MCP integration.
2. Shopper-facing conversion/UX (Storefront Chat Cards & Confirm Add-to-Cart) and merchant-facing operations/analytics (Merchant Copilot).
3. It converts technical readers directly into leads by summarizing business ROI (higher AOV, fewer support tickets, safe AI guardrails).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: Case Study 7 (VELORA AI) live | Includes RAG architecture diagram, storefront card screenshots, and Merchant Copilot UI | Preview Case Study 7 and verify all diagrams and screenshots load |
| Accuracy check: grounded AI eval metrics | Eval pass rate, latency (`< 2.5s`), and HITL guardrail details match Week 23–25 outputs | Cross-check stated metrics with `eval-20.ts` results |
| Edge / error case: large diagram/image weight | Images are compressed (WebP/PNG) so Case Study 7 page weight stays fast on mobile | Check Network tab total image transfer size on Case Study 7 |

```bash
git status
git add .
git commit -m "Day 179: publish Case Study 7 (VELORA AI Shopping and Merchant Assistant)"
```

#### 6. End-of-Day Checklist
- [ ] Case Study 7 published with RAG diagram, storefront cards & Merchant Copilot screenshots

---

### Day 180 — Recording Crisp 60–90 Second Demo Videos for All 7 Projects

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Master the 4-part 60–90s engineering demo script (Hook → Live Action → Under the Hood → CTA).
- **00:40–01:00 (20m) Official Docs:** Pre-start all local/dev servers (`velora-wms`, Shopify app, storefront) before recording.
- **01:00–02:40 (100m) Build:** Record crisp 60–90s 1080p demo videos for all 7 projects and embed them into their respective Case Study pages on `shahzaibnawaz.dev`.
- **02:40–03:20 (40m) Solo Practice:** Watch your Case Study 7 video with the sound **OFF**—re-record if the UI flow isn't crystal clear visually.
- **03:20–03:45 (25m) Debug & Test:** Verify all 7 embedded videos load lazily (`loading="lazy"` or facade) and play smoothly on mobile & desktop.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-180): embed 7 project demo videos on portfolio`.

**Files & Tools Needed Today:**
- **Recording Tools:** OBS Studio or Loom (`1080p`, `16:9`)
- **Running Services:** `velora-wms`, `npm run worker`, `shopify app dev`
- **Target Pages:** All 7 Case Study pages on `https://shahzaibnawaz.dev`

#### 1. Plain-English Explanation & Key Terms Glossary
A busy agency founder or client will spend **60 seconds** watching a crisp Loom/screen-recorded demo before they ever read 1,000 words of text.
Formula for a killer 60–90s engineering demo:
- **0–10s:** Hook — *"Hi, I'm Shahzaib. Here's the AI Shopping Assistant I built for VELORA."*
- **10–50s:** Live action — Show the actual feature working (click, type prompt, show real cart update or fulfillment tracking).
- **50–75s:** Under the hood — Briefly flash the architecture/code/eval pass.
- **75–90s:** CTA — *"Links to the live demo and GitHub repo are below."*

**Key Terms Glossary:**
- **Video Facade / Lazy Embed:** Loading a lightweight thumbnail first and only initializing the video player on click so your portfolio keeps a 95+ Lighthouse score.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[0-10s Hook] --> [10-50s Live UI Action] --> [50-75s Under the Hood] --> [75-90s CTA] --> [Lazy Facade on Portfolio]
```
Hiring managers are busy—they'll watch a 75-second video long before they read a 1,000-word essay. By pre-starting your servers and using a lightweight thumbnail facade (`Watch 75s Demo`), your videos tell the story fast without slowing down your portfolio site.

#### 2. Real Example / Code / Exact Clicks
**60–90s Video Checklist:**
- Resolution: `1080p`, `16:9`, browser zoom `100%–110%` so text is readable.
- Audio: Clear mic, zero background noise, steady pacing.
- Length: Strictly **under 90 seconds** per project!

**Line-by-Line Plain-English Walkthrough:**
- `Resolution: 1080p, 16:9, browser zoom 100%–110%` — Ensures code, prices, and Polaris tables stay crisp and readable even when watched in a small embedded player.
- `Audio: Clear mic, zero background noise` — Makes you sound calm and senior; re-record if a notification or fan noise interrupts.
- `Length: Strictly under 90 seconds` — Respects busy hiring managers' time and keeps retention high from Hook to CTA.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Pre-start your local servers (`velora-wms`, `npm run worker`, `shopify app dev`) and open clean browser tabs (no bookmarks bar).
2. Record 7 tight 60–90s 1080p demo videos (Loom or OBS) following the 4-part script in Section 1.
3. Embed each video on its Case Study page on `shahzaibnawaz.dev` using a lightweight click-to-load video facade so your portfolio keeps a `95+` Lighthouse score:
   ```html
   <!-- Lightweight Click-to-Load Video Facade (reusable component) -->
   <div class="video-facade" data-embed-url="https://www.loom.com/embed/YOUR_VIDEO_ID?autoplay=1">
     <img src="/images/case-study-7-thumb.webp" alt="VELORA AI Demo Walkthrough" loading="lazy" width="1280" height="720" />
     <button type="button" aria-label="Play 75-second demo video" onclick="
       const wrap = this.parentElement;
       const iframe = document.createElement('iframe');
       iframe.src = wrap.dataset.embedUrl;
       iframe.allow = 'autoplay; fullscreen';
       iframe.loading = 'lazy';
       iframe.style.cssText = 'width:100%;aspect-ratio:16/9;border:0;border-radius:12px;';
       wrap.replaceWith(iframe);
     ">▶ Watch 75s Demo</button>
   </div>
   ```

**Expected Output / How to Verify It Worked:**
- All 7 Case Study pages have working, fast-loading 60–90s demo videos that play cleanly on desktop and mobile.

#### 3b. Exact Expected Terminal / Browser Output
```html
<!-- Initial page load on shahzaibnawaz.dev renders lightweight facade (no heavy iframe until click): -->
<div class="video-facade" data-embed-url="https://www.loom.com/embed/...">
  <img src="/images/case-study-7-thumb.webp" alt="VELORA AI Demo Walkthrough" loading="lazy" width="1280" height="720" />
  <button type="button" aria-label="Play 75-second demo video">▶ Watch 75s Demo</button>
</div>
```
Clicking the button replaces the facade with a `16:9` `<iframe>` and starts playback with `0` console errors.

#### 4. 40-Minute Solo Practice Challenge
Watch your Case Study 7 demo video on mute. Confirm a busy founder can follow every step (prompt → cards → Confirm Add-to-Cart → Copilot) purely from cursor movement and UI changes.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Use this exact 75-second silent-readable shot list for Case Study 7:
- **0:00–0:10:** Start on VELORA storefront PDP (`Obsidian Tee`). Click **"Ask VELORA AI"**.
- **0:10–0:25:** Click chip `"Show me black shirts under $50"` → pause 2 seconds on the rendered Product Cards so prices & thumbnails are clearly legible.
- **0:25–0:45:** Type `"Add the Medium Obsidian Tee to my cart"` → pause 2 seconds on the **Confirm Add to Cart** guardrail box → click **Confirm Add to Cart** → point cursor at the updated header cart bubble (`1`).
- **0:45–1:05:** Switch tab to Shopify Admin → `/app/ai-copilot` → scroll smoothly past the Morning Briefing, Low-Stock table, and Product Copy Generator.
- **1:05–1:15:** Flash terminal showing `npx tsx scripts/eval-20.ts` → `20/20 PASSED`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Recording a 7-minute rambling video where you spend 2 minutes waiting for `npm run dev` to start.  
  **Fix:** Have servers running *before* hitting record; keep every video tight at 60–90s.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify all 7 videos play in an Incognito browser:** Open each of the 7 Case Study pages on `shahzaibnawaz.dev` in Incognito and click Play to confirm none are set to "Private" or restricted access.
2. **Check lazy loading in DevTools → Network:** Reload a Case Study page and confirm heavy video streams do *not* auto-download until clicked (keeping initial page load fast).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Busy founders and agency recruiters rarely clone a repo first—they watch a 60-second video. A crisp 4-part demo video (Hook → Live Action → Under the Hood → CTA) proves your software actually works in real time and dramatically boosts interview callbacks.
- **3-Question Quick Quiz:**
  1. What are the 4 parts of the 60–90 second engineering demo script?
  2. Why should you watch your Case Study 7 demo video with the sound **OFF**?
  3. Why should embedded demo videos use `loading="lazy"` or a click-to-load facade on `shahzaibnawaz.dev`?

<details>
<summary>Check Quiz Answers</summary>

1. Hook (problem/outcome) → Live Action (working UI) → Under the Hood (architecture/code) → CTA (next step).
2. Many recruiters and clients watch demos muted; if the UI flow isn't crystal clear visually without audio, it needs tighter framing or clearer visual cues.
3. Eagerly loading 7 video players slows initial page load and hurts your portfolio's Core Web Vitals and Lighthouse score.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: 7 crisp 60–90s demo videos embedded | All 7 project demos play smoothly on `shahzaibnawaz.dev` on desktop & mobile | Play each video for 10s+ on desktop and mobile emulator |
| Security / privacy check: clean browser recordings | Recordings show clean Incognito/demo tabs with no personal bookmarks, emails, or keys | Scrub through all 7 videos to verify no accidental PII/secrets |
| Edge / error case: slow network / autoplay block | Videos use `preload="metadata"`, poster images, and explicit controls so mobile never stalls | Test under Slow 3G throttling in DevTools |

```bash
git status
git add .
git commit -m "Day 180: record and embed 60-90s demo videos for all 7 portfolio projects"
```

#### 6. End-of-Day Checklist
- [ ] All 7 demo videos (60–90s each) recorded and embedded on `shahzaibnawaz.dev`
- [ ] Videos load fast and play cleanly on mobile & desktop

---

### Day 181 — Portfolio Conversion, Contact CTAs & GitHub Pinned Repos

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand portfolio conversion optimization: clear positioning, 3 productized service tiers, and frictionless contact CTAs.
- **00:40–01:00 (20m) Official Docs:** Review GitHub profile README and pinned repository best practices.
- **01:00–02:40 (100m) Build:** Add 3 Service Tiers and Contact CTAs to `shahzaibnawaz.dev`, test every link in Incognito, and polish your GitHub bio + 6 pinned repos.
- **02:40–03:20 (40m) Solo Practice:** Run Google Lighthouse on `shahzaibnawaz.dev` itself and fix any Performance, Accessibility, or SEO score below `95`.
- **03:20–03:45 (25m) Debug & Test:** Verify zero `404`s and zero leaked `.env` files across all public GitHub repos.
- **03:45–04:00 (15m) Document & Git Commit:** Commit `feat(day-181): portfolio service tiers, contact cta, and lighthouse polish`.

**Files & Tools Needed Today:**
- **Target URLs:** `https://shahzaibnawaz.dev`, `https://github.com/<your-username>`
- **Browser Tools:** Incognito Window, Chrome DevTools → Lighthouse

#### 1. Plain-English Explanation & Key Terms Glossary
Having great case studies is useless if a client thinks *"Wow, this guy is great—wait, how do I hire him?"* and leaves! Today you optimize `shahzaibnawaz.dev` for conversion and polish your GitHub profile so every link reinforces your positioning as an **AI Shopify Full-Stack Developer**.

**Key Terms Glossary:**
- **Productized Service Tiers:** Clear, easy-to-understand service packages with transparent price ranges.
- **Incognito Link Audit:** Testing every external link while logged out so you catch private repos or broken URLs immediately.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[7 Case Studies] --> [3 Productized Service Tiers] --> [1-Click Contact CTA] --> [6 Pinned GitHub Repos (No .env)]
```
Imagine a restaurant with delicious food, but no menu prices and no cash register! Adding 3 clear Service Tiers, a simple *"Book a 15-min call"* CTA, and 6 clean pinned GitHub repos makes it effortless for a client to go from impressed to hiring you.

#### 2. Real Example / Code / Exact Clicks
**3 Clear Service Tiers on `shahzaibnawaz.dev`:**
- **Custom Horizon Themes & CRO** (\$300–\$1,500)
- **Shopify Apps, Integrations & Migrations** (\$500–\$3,000)
- **AI Shopping & Merchant Assistants** (\$1,000–\$5,000+)

**Frictionless Contact CTA:** Every case study ends with *"Need something like this for your Shopify store? Book a 15-min call or email hello@shahzaibnawaz.dev."*

**Line-by-Line Plain-English Walkthrough:**
- **3 Service Tiers with Price Ranges:** Qualifies leads automatically so clients immediately see what you offer and your typical project budget.
- **Frictionless Contact CTA:** Removes guesswork at the bottom of every case study by giving two instant next steps (15-min call link or direct email).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Add the 3 Service Tiers and Contact CTA block from Section 2 to `shahzaibnawaz.dev` (homepage + footer of all 7 case studies):
   ```markdown
   ## Work With Me
   - **Custom Horizon Themes & CRO (\$300–\$1,500):** Bespoke Online Store 2.0 sections, AJAX cart drawers, and 90+ Mobile Lighthouse speed optimization.
   - **Shopify Apps, Integrations & Migrations (\$500–\$3,000):** Embedded Remix/Polaris apps, WooCommerce-to-Shopify migrations, and idempotent WMS/ERP sync pipelines.
   - **AI Shopping & Merchant Assistants (\$1,000–\$5,000+):** Grounded `pgvector` Hybrid RAG assistants, human-in-the-loop cart flows, and Merchant Copilots.

   > **Need something like this for your Shopify store?**  
   > Book a 15-minute discovery call or email **hello@shahzaibnawaz.dev**.
   ```
2. Open `https://shahzaibnawaz.dev` in an Incognito browser window and click every single case study, demo video, GitHub link, and contact CTA.
3. On GitHub, update your bio to:
   `AI Shopify Full-Stack Developer | Horizon Themes, Node/TS Apps, WMS Integrations & RAG Assistants`
   and pin your top 6 repos (confirming every repo has `.env` excluded and a clear `README.md`).

**Expected Output / How to Verify It Worked:**
- Zero `404`s in Incognito; GitHub profile displays 6 pinned repos with crisp READMEs and screenshots.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ git ls-files | grep "\.env"
(no output — zero .env files tracked in git)
```
Lighthouse audit on `https://shahzaibnawaz.dev` reports `Performance >= 95`, `Accessibility >= 95`, `Best Practices >= 95`, `SEO >= 95`, and all 6 pinned GitHub repos load `200 OK` in Incognito.

#### 4. 40-Minute Solo Practice Challenge
Run Lighthouse on `shahzaibnawaz.dev` (Desktop & Mobile) and resolve any issues until Performance, Accessibility, Best Practices, and SEO are all `>= 95`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Run Lighthouse in Chrome DevTools on `https://shahzaibnawaz.dev` (Mobile + Desktop).
2. Fix the 3 most common portfolio deductions:
   - **Performance:** Convert PNG screenshots to `.webp`, add explicit `width`/`height` attributes, and lazy-load offscreen videos.
   - **Accessibility:** Ensure contrast ratio `>= 4.5:1` on muted text, add descriptive `alt` text on every screenshot, and use sequential headings (`h1` → `h2` → `h3`).
   - **SEO:** Add unique `<title>` and `<meta name="description">` tags on the homepage and all 7 case study pages.
3. Re-run Lighthouse and confirm all 4 categories score `>= 95`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Linking to a private GitHub repo from a public portfolio (visitors see `404`).  
  **Fix:** Verify every linked repo is public (with all `.env` secrets scrubbed!) or clearly labeled as a private client repo with architecture screenshots.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `.env` is never tracked in git before pushing public repos:**
   ```bash
   git ls-files | grep "\.env"
   ```
   This command must return **nothing** (empty output). If `.env` appears, remove it from git tracking (`git rm --cached .env`) and rotate any exposed keys immediately.
2. **Run Lighthouse on `https://shahzaibnawaz.dev` (Mobile + Desktop):** Confirm Performance, Accessibility, Best Practices, and SEO are all `>= 95`.
3. **Incognito link check:** Click all 7 Case Studies, all 6 pinned GitHub links, and the Contact CTA while logged out to confirm zero `404`s.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** A great portfolio still loses leads if visitors don't know what services you sell, how to contact you, or if your GitHub repos look messy. Clear productized service tiers, fast Lighthouse scores (`95+`), and clean pinned repos turn portfolio traffic into booked discovery calls.
- **3-Question Quick Quiz:**
  1. Why do **3 productized service tiers** convert better than a generic "Hire me for Shopify" line?
  2. Why should you test every link on `shahzaibnawaz.dev` in Incognito and audit public GitHub repos before outreach?
  3. What minimum Lighthouse score (`>= 95`) should `shahzaibnawaz.dev` achieve across Performance, Accessibility, and SEO?

<details>
<summary>Check Quiz Answers</summary>

1. Productized tiers package your skills into clear scopes and outcomes, making it easy for clients to self-select what they need and start a conversation.
2. Incognito catches broken private links or `404`s that only worked while logged in, and auditing GitHub ensures zero leaked `.env` files or credentials.
3. At least `95` across Performance, Accessibility, and SEO—especially since you're pitching yourself as a Shopify speed and engineering specialist.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: portfolio CTAs & 6 pinned GitHub repos | All 7 case studies, contact CTAs, and 6 pinned GitHub repos with READMEs are live | Click every CTA and pinned repo link in Incognito |
| Security / hygiene check: public repos clean | All 6 pinned GitHub repos have `.env` gitignored, `.env.example` present, and no leaked keys | Check each repo's file tree and recent commit history |
| Edge / error case: contact form or Calendly/email link | Contact form submits cleanly (or mailto/booking link opens) with clear confirmation state | Submit a test inquiry through the portfolio contact CTA |

```bash
git status
git add .
git commit -m "Day 181: polish portfolio conversion CTAs and 6 pinned GitHub repositories"
```

#### 6. End-of-Day Checklist
- [ ] All 7 case studies live on `shahzaibnawaz.dev`
- [ ] Every demo link, video, and contact CTA tested in Incognito
- [ ] GitHub profile bio & 6 pinned repos polished

---

### Day 182 — Career Launch: Resume/CV, LinkedIn, Upwork & Agency Outreach

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) Learn:** Understand how to write concise, personalized cold outreach to Shopify Plus agencies and remote hiring managers.
- **00:40–01:00 (20m) Official Docs:** Review ATS-friendly 1-page resume formatting rules.
- **01:00–02:40 (100m) Build:** Finalize 1-page Resume/CV, update LinkedIn + Upwork specialized profile, and send your first **10 personalized outreach messages**.
- **02:40–03:20 (40m) Solo Practice:** Build a simple **Outreach Tracker** (`Company`, `Contact`, `Date Sent`, `Status`, `Follow-up Date`) and log all 10 leads.
- **03:20–03:45 (25m) Debug & Test:** Do one final end-to-end check of `shahzaibnawaz.dev` and your LinkedIn Featured links.
- **03:45–04:00 (15m) Document & Git Commit:** Celebrate completing all 182 days of the VELORA Roadmap!

**Files & Tools Needed Today:**
- **Folders / Files:** `Shahzaib-Nawaz-Shopify-AI-Developer.pdf`, `portfolio/outreach-tracker.csv`
- **Platforms:** LinkedIn, Upwork, `https://shahzaibnawaz.dev`

#### 1. Plain-English Explanation & Key Terms Glossary
You have spent 26 weeks (182 days) going from zero to building a complete Shopify store, custom Horizon theme, AJAX cart, embedded Polaris app, enterprise PostgreSQL WMS, and a grounded 2026 AI Shopping & Merchant Assistant. Now it is time to **ship yourself to the market**.

**Key Terms Glossary:**
- **ATS-Friendly Resume:** A clean, single-column 1-page PDF resume with measurable metrics that automated applicant tracking systems parse cleanly.
- **Personalized Outreach:** Referencing a real store or project from the recipient's agency and linking directly to a relevant 60s demo video.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```
[1-Page ATS Resume] + [LinkedIn & Upwork] --> [10 Personalized Agency Messages] --> [Outreach Tracker + 5-Day Follow-Up]
```
You just built a complete 7-project Shopify & AI portfolio—now you open the shop doors! Instead of blasting 100 robotic resumes, you send 10 thoughtful, specific notes with a 60-second demo link and track every follow-up in your spreadsheet.

#### 2. Real Example / Code / Exact Clicks
**Short, High-Impact Cold Outreach Template (Shopify Agencies / Founders):**
> Subject: Quick demo: AI + Shopify Full-Stack Dev (Horizon, Apps, WMS)
>
> Hi [Name],
>
> I noticed [Agency/Brand] builds high-converting Shopify stores. I recently engineered an end-to-end Shopify ecosystem (**VELORA**) including a custom Horizon theme, an embedded inventory app, a PostgreSQL WMS sync engine, and a grounded AI shopping assistant (`@google/genai` + `pgvector`).
>
> Here is a 60-second walkthrough of the AI & app work: [shahzaibnawaz.dev link]
>
> If you ever need an extra pair of hands on Shopify apps, API integrations, or AI features, I'd love to connect.
>
> Best,
> Shahzaib Nawaz

**Line-by-Line Plain-English Walkthrough:**
- `Hi [Name], I noticed [Agency/Brand]...` — Shows you researched their actual agency instead of blasting a generic template.
- `I recently engineered an end-to-end Shopify ecosystem (VELORA)...` — Gives immediate proof of senior-level breadth (Theme + App + WMS + AI) in one sentence.
- `Here is a 60-second walkthrough... [shahzaibnawaz.dev link]` — Gives them a low-friction 60s video to watch instead of asking for a 30-minute call right away.
- `If you ever need an extra pair of hands...` — Polite, zero-pressure closing that opens the door for freelance overflow or full-time roles.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Export your 1-page ATS-friendly PDF Resume (`Shahzaib-Nawaz-Shopify-AI-Developer.pdf`) with single-column layout, live links to `shahzaibnawaz.dev` and GitHub, and measurable outcomes (94 Mobile Lighthouse, `1.6s` LCP, idempotent WMS sync, `20/20` grounded AI evals).
2. Update your **LinkedIn** headline (`AI Shopify Full-Stack Developer | Horizon Themes, Node/TS Apps, WMS Integrations & RAG`), add `shahzaibnawaz.dev` + Case Study 7 video to **Featured**, and publish your launch post.
3. Update your **Upwork** specialized profile (*Shopify Full-Stack & AI Integrations*) with your 3 service tiers and Case Study screenshots.
4. Send your first **10 personalized outreach messages** using the template in Section 2 to Shopify Plus/Partner agencies and remote job postings.

**Expected Output / How to Verify It Worked:**
- Resume PDF exported, LinkedIn & Upwork live, `shahzaibnawaz.dev` passing 100% link audit, and 10 outreach messages logged with 5-day follow-up dates.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ wc -l portfolio/outreach-tracker.csv
11 portfolio/outreach-tracker.csv
```
`Shahzaib-Nawaz-Shopify-AI-Developer.pdf` copies cleanly as single-column ATS text, `shahzaibnawaz.dev` passes `0` broken links in Incognito, and 10 outreach rows are logged with `Follow-up Date` set.

#### 4. 40-Minute Solo Practice Challenge
Create an **Outreach Tracker** (Notion or Google Sheets: `Company`, `Contact`, `Date Sent`, `Status`, `Follow-up Date`) and log your first 10 messages so you follow up consistently 5 days later.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `portfolio/outreach-tracker.csv` (or import into Google Sheets / Notion) with all 10 personalized leads:
```csv
Company,Contact,Channel,Case Study Linked,Date Sent,Status,Follow-up Date
Studio Nord Shopify Plus,Alex Rivera,LinkedIn DM,Case Study 7 (AI Assistant),2026-12-23,Sent,2026-12-28
Vanguard Commerce Agency,Maya Chen,Email,Case Study 6 (WMS Sync),2026-12-23,Sent,2026-12-28
Kestrel DTC Studio,Liam Patel,LinkedIn DM,Case Study 4 (CWV Speed),2026-12-23,Sent,2026-12-28
Northstar Ecom Partners,Hannah Brooks,Email,Case Study 5 (Inventory App),2026-12-23,Sent,2026-12-28
Atlas Shopify Collective,Daniel Kim,LinkedIn DM,Case Study 2 (Horizon Theme),2026-12-23,Sent,2026-12-28
Harbor & Loom Digital,Sofia Rossi,Email,Case Study 3 (AJAX Cart),2026-12-23,Sent,2026-12-28
Meridian Plus Agency,Noah Bennett,LinkedIn DM,Case Study 7 (AI Assistant),2026-12-23,Sent,2026-12-28
Redwood Commerce Labs,Priya Nair,Email,Case Study 6 (WMS Sync),2026-12-23,Sent,2026-12-28
Beacon DTC Engineering,Lucas Meyer,LinkedIn DM,Case Study 1 (VELORA Store),2026-12-23,Sent,2026-12-28
Summit Shopify Builders,Elena Torres,Email,Case Study 7 (AI Assistant),2026-12-23,Sent,2026-12-28
```
Send one polite 2-line follow-up to any lead that hasn't replied by its `Follow-up Date`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Sending generic copy-paste *"I am a passionate developer, hire me"* messages.  
  **Fix:** Reference something specific about their agency/store and link directly to a relevant 60s demo video.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify your Resume PDF links and ATS readability:** Open `Shahzaib-Nawaz-Shopify-AI-Developer.pdf`, press `Ctrl+A` / `Ctrl+C`, and paste into a plain text editor to confirm text copies cleanly in single-column order, and click every embedded hyperlink (`shahzaibnawaz.dev`, GitHub, LinkedIn).
2. **Verify your Outreach Tracker has 10 logged leads:**
   ```bash
   wc -l portfolio/outreach-tracker.csv
   ```
   Confirm at least `11` lines (1 header + 10 personalized outreach rows with `Follow-up Date` set).
3. **Final Incognito check:** Open your LinkedIn profile and `https://shahzaibnawaz.dev` in Incognito to confirm your Featured links, Case Studies, and Contact CTA all load cleanly.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Technical skill alone doesn't land contracts—consistent, personalized outreach does. Sending tailored messages to Shopify Plus agencies and hiring managers with live case studies and tracking follow-ups turns 26 weeks of engineering into paid freelance projects and full-time roles.
- **3-Question Quick Quiz:**
  1. Why does concise, personalized cold outreach outperform copy-pasted mass templates when contacting Shopify Plus agencies?
  2. What columns should your **Outreach Tracker** include for every lead?
  3. Why should you do a final end-to-end check of `shahzaibnawaz.dev` and your LinkedIn Featured links before sending your first 10 messages?

<details>
<summary>Check Quiz Answers</summary>

1. Agency founders receive dozens of generic pitches daily; referencing a specific store, speed bottleneck, or integration need proves you did your homework and stands out immediately.
2. `Company`, `Contact`, `Date Sent`, `Status`, and `Follow-up Date`.
3. The moment a recipient clicks your outreach link, your portfolio and Featured links are their first impression—any broken link wastes the outreach.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
|---|---|---|
| Happy path: final audit, CV, profiles & 10 outreach | `shahzaibnawaz.dev` passes 0-broken-link audit; 1-page CV, LinkedIn, Upwork, and 10 outreach sent | Run link checker on `shahzaibnawaz.dev` and verify CV PDF opens cleanly |
| Accuracy check: consistent metrics across assets | Project titles, metrics, and URLs match across portfolio, CV, LinkedIn, and Upwork | Cross-check live URLs and metrics in CV PDF against `shahzaibnawaz.dev` |
| Edge / error case: ATS PDF parsing / mobile CV view | 1-page CV PDF has selectable text (not flattened image) and clean margins | Select and copy text from exported CV PDF to verify ATS readability |

```bash
git status
git add .
git commit -m "Day 182: complete final portfolio audit, CV, profiles, and launch outreach"
```

#### 6. End-of-Day Checklist
- [ ] `shahzaibnawaz.dev` final audit passed (0 broken links, 7 case studies + 7 videos live)
- [ ] 1-page Resume/CV finalized
- [ ] LinkedIn & Upwork profiles updated with VELORA portfolio
- [ ] First 10 personalized outreach messages / job applications sent!
