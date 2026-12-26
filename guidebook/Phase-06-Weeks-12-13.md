# Phase 06 — CRO, Performance & Technical SEO (Weeks 12–13 · Days 78–91)
**Goal:** Turn **VELORA** into a fast, high-converting, search-engine-friendly store and create **3 real case studies** backed by genuine measurements.  
**Service Unlocked:** Shopify CRO, Speed Optimization & Technical SEO ($200–$1,500)  
**Official Docs:** [Shopify Theme Performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance) · [Web Vitals](https://web.dev/articles/vitals)

---

## Week 12: Conversion Rate Optimization (CRO)

### Day 78 — Customer Psychology, Funnels & Core CRO Formulas
#### 1. What You Will Learn (Easy Words)
- **4 Core Formulas Every CRO Developer Knows:**
  1. **Conversion Rate (CR)** = `(Orders ÷ Sessions) × 100`
  2. **Average Order Value (AOV)** = `Revenue ÷ Orders`
  3. **Revenue per Session (RPS)** = `Revenue ÷ Sessions`
  4. **Cart Abandonment Rate** = `(Abandoned Carts ÷ Initiated Carts) × 100`
- **Buyer Psychology:** Shoppers hesitate because of *uncertainty* (Will it fit? Is it good quality? Can I return it?). Good CRO removes doubt.

#### 2. Step-by-Step Build in VELORA
1. Walk through VELORA as a first-time mobile shopper from Homepage → Collection → PDP → Cart → Checkout.
2. Write a 1-page **CRO Audit** listing the top 5 friction points you found.

#### 3. End-of-Day Checklist
- [ ] Memorized the 4 core CRO formulas and practiced calculating them.
- [ ] Completed a written CRO Audit for VELORA.

---

### Day 79 — Case Study 1: Product Page (PDP) Redesign
#### 1. What You Will Learn (Easy Words)
- **Above-the-Fold Hierarchy:** On mobile, shoppers should immediately see: Product Photo → Title & Price → Star Rating / Trust Signal → Variant Picker → Clear Add-to-Cart Button.
- **Trust Signals:** Free returns badge, secure payment icons, clear delivery estimate ("Arrives in 2–4 business days").

#### 2. Step-by-Step Build in VELORA
1. **Case Study 1:** Redesign the VELORA PDP above-the-fold layout: tighten vertical spacing, add trust icons below the Add-to-Cart button, and show a clear delivery window.
2. Take **Before** and **After** screenshots for your portfolio.

#### 3. End-of-Day Checklist
- [ ] Redesigned VELORA PDP above-the-fold layout with trust signals.
- [ ] Saved Before/After screenshots for Case Study 1.

---

### Day 80 — Upselling, Cross-Selling, Bundles & Landing Pages
#### 1. What You Will Learn (Easy Words)
- **Upsell:** "Upgrade to the Leather Edition for $20 more."
- **Cross-sell:** "Add matching Belt."
- **Bundle:** "Buy Jacket + Tee together and save 15%."
- **Landing Page:** A focused page for ad traffic with 1 clear goal, social proof, and zero distracting header/footer clutter.

#### 2. Step-by-Step Build in VELORA
1. Build a dedicated **VELORA Capsule Bundle Landing Page** (`templates/page.bundle-offer.json`) featuring hero offer, 3-step benefits, bundle builder/product list, reviews, and FAQ.

#### 3. End-of-Day Checklist
- [ ] Built dedicated VELORA bundle landing page template.

---

### Day 81 — A/B Testing, Heatmaps & Session Recordings
#### 1. What You Will Learn (Easy Words)
- **A/B Testing:** Showing Version A to 50% of visitors and Version B to 50% to see which makes more money per session (never guess—measure!).
- **Heatmaps & Session Recordings:** Tools like **Microsoft Clarity** (free) show where users tap, how far they scroll, and where they rage-click.

#### 2. Step-by-Step Build in VELORA
1. Create a free **Microsoft Clarity** project and add its tracking snippet cleanly (or via Customer Events / app embed) to your VELORA dev store.
2. Write 1 concrete A/B test hypothesis (e.g., *"Changing CTA from 'Add to Cart' to 'Add to Bag — Free Returns' will increase add-to-cart rate"*).

#### 3. End-of-Day Checklist
- [ ] Connected Microsoft Clarity to VELORA and verified a test session records.
- [ ] Wrote a structured A/B test hypothesis.

---

### Day 82 — Case Study 2: Mobile Conversion & Checkout Friction
#### 1. What You Will Learn (Easy Words)
- **Mobile CRO:** Over 70% of fashion traffic is on phones! Buttons must be thumb-friendly, sticky CTAs must not cover content, and express checkout (Shop Pay / Apple Pay) reduces checkout drop-off.

#### 2. Step-by-Step Build in VELORA
1. **Case Study 2:** Optimize VELORA's mobile PDP & Cart Drawer (thumb-zone CTA sizing, clear shipping/return summary in cart, express checkout note).
2. Capture mobile Before/After screenshots.

#### 3. End-of-Day Checklist
- [ ] Optimized mobile PDP & Cart Drawer ergonomics.
- [ ] Saved Before/After screenshots for Case Study 2.

---

### Day 83 — Honest CRO Case Study Documentation
#### 1. What You Will Learn (Easy Words)
- **Integrity Rule:** Never fake live store revenue! On a portfolio dev store, report **genuine measurements** (load times, tap counts, scroll depth, Lighthouse scores) and clearly label any projected/simulated conversion scenarios as *"Simulated / Projected"*.

#### 2. Step-by-Step Build in VELORA
1. Draft the markdown write-ups for **Case Study 1 (PDP Redesign)** and **Case Study 2 (Mobile CRO)** with clear problem, solution, and honest metrics.

#### 3. End-of-Day Checklist
- [ ] Case Studies 1 & 2 written with genuine observations and zero fabricated traffic claims.

---

### Day 84 — Week 12 Review
#### 1. What You Will Review Today
Walk through VELORA on a real phone (or DevTools mobile view) and verify zero friction.

#### 2. End-of-Day Checklist
- [ ] Mobile shopping journey feels fast, clear, and trustworthy from Home to Checkout.

---

## Week 13: Core Web Vitals, Speed & Technical SEO

### Day 85 — Core Web Vitals (LCP, INP, CLS) & Baseline Audits
#### 1. What You Will Learn (Easy Words)
- **LCP (Largest Contentful Paint):** How fast the main hero/product photo appears (Goal: **≤ 2.5s**).
- **INP (Interaction to Next Paint):** How fast the page reacts when you click/tap a button (Goal: **≤ 200ms**).
- **CLS (Cumulative Layout Shift):** Does the page jump around while loading? (Goal: **≤ 0.1**).

#### 2. Step-by-Step Build in VELORA
1. Run **Lighthouse** (in Chrome DevTools) and **PageSpeed Insights** on VELORA's Homepage, Collection Page, and PDP.
2. Record all baseline scores (Performance, Accessibility, Best Practices, SEO, LCP, INP, CLS) in a spreadsheet or markdown log.

#### 3. End-of-Day Checklist
- [ ] Recorded baseline Lighthouse & PageSpeed Insights scores for Home, Collection, and PDP.

---

### Day 86 — Case Study 3: Image, Font & Layout Shift Optimization
#### 1. What You Will Learn (Easy Words)
- **LCP Fix:** Never lazy-load the hero image or main product image! Use `fetchpriority="high"` and `loading="eager"` on the LCP image, and `loading="lazy"` on everything below the fold.
- **CLS Fix:** Always include `width` and `height` (or CSS `aspect-ratio`) on images and reserve space for announcement bars/banners.
- **Font Fix:** Use system fonts or `font-display: swap` so text appears immediately instead of invisible text.

#### 2. Step-by-Step Build in VELORA
1. Audit hero and PDP main images: ensure `fetchpriority="high"` on LCP image and `loading="lazy"` on below-the-fold sections.
2. Fix any CLS issues (missing `width`/`height` or late-loading banners).

#### 3. End-of-Day Checklist
- [ ] LCP image uses `fetchpriority="high"` and is NOT lazy-loaded.
- [ ] CLS score is `0` (or `≤ 0.05`) on Home, Collection, and PDP.

---

### Day 87 — JS, CSS, Liquid & 3rd-Party Script Optimization
#### 1. What You Will Learn (Easy Words)
- **3rd-Party Scripts:** The #1 speed killer on Shopify stores is bloated apps injecting heavy JS! Learn to audit scripts in Chrome DevTools → Network/Coverage.
- **Defer JS:** Add `defer` to non-critical `<script>` tags so HTML renders first.

#### 2. Step-by-Step Build in VELORA
1. Audit loaded JS/CSS in Chrome DevTools Coverage tab, remove any unused CSS/JS you added, and ensure scripts use `defer` or `type="module"`.
2. Re-run Lighthouse & PageSpeed Insights and record your **After** scores for **Case Study 3 (Speed Optimization)**.

#### 3. End-of-Day Checklist
- [ ] Re-ran Lighthouse and recorded genuine Before vs. After speed improvements for Case Study 3.

---

### Day 88 — Technical SEO: Meta Tags, Canonicals, Sitemap & Redirects
#### 1. What You Will Learn (Easy Words)
- **Meta Title & Description:** What appears on Google search results.
- **Canonical URL (`<link rel="canonical">`)**: Tells Google which URL is the "official" version so duplicate URLs (like `/collections/sale/products/shirt` vs `/products/shirt`) don't hurt rankings.
- **Sitemap & `robots.txt`:** Shopify generates `sitemap.xml` and `robots.txt` automatically (customizable via `robots.txt.liquid`).
- **301 Redirects:** Send old/broken URLs to new ones without losing SEO juice.

#### 2. Step-by-Step Build in VELORA
1. Verify `<title>`, `<meta name="description">`, and `<link rel="canonical">` in `layout/theme.liquid`.
2. Create 2 test URL redirects under **Content → Menus → View URL redirects** in Shopify Admin.

#### 3. End-of-Day Checklist
- [ ] Canonical tags and meta titles/descriptions verified on Home, Collection, and PDP.
- [ ] Created and tested a 301 URL redirect in Shopify Admin.

---

### Day 89 — Structured Data (JSON-LD Product Schema)
#### 1. What You Will Learn (Easy Words)
- **Structured Data (JSON-LD):** Hidden JSON inside `<script type="application/ld+json">` that tells Google exact product price, currency, availability (`InStock` / `OutOfStock`), brand, and reviews so Google can show rich snippets!

#### 2. Step-by-Step Build in VELORA
1. Inspect Horizon's Product JSON-LD output on a VELORA PDP (or add/enhance `Product` + `BreadcrumbList` schema).
2. Test the rendered HTML in **Google Rich Results Test** (`search.google.com/test/rich-results`).

#### 3. End-of-Day Checklist
- [ ] `Product` and `BreadcrumbList` JSON-LD schemas validate with 0 errors in Google Rich Results Test.

---

### Day 90 — Image Alt Text, Internal Linking & Duplicate Content
#### 1. What You Will Learn (Easy Words)
- **Alt Text:** Helps both visually impaired shoppers and Google Image Search.
- **Internal Linking:** Linking blog posts → collections → products helps Google understand your most important pages.

#### 2. Step-by-Step Build in VELORA
1. Audit product images for descriptive alt text and verify heading hierarchy (only **one** `<h1>` per page!).
2. Check that product card links use `{{ product.url }}` cleanly (avoiding unnecessary collection-scoped duplicate links if not needed).

#### 3. End-of-Day Checklist
- [ ] Every page has exactly one `<h1>` and descriptive image `alt` texts.

---

### Day 91 — Phase 06 Milestone Verification
#### 1. What You Will Review Today
Finalize all 3 VELORA case studies (PDP Redesign, Mobile CRO, Speed Optimization).

#### 2. End-of-Day Checklist
- [ ] All 3 case studies have genuine Before/After screenshots and Lighthouse/CWV data.
- [ ] Committed & pushed Phase 06 changes to GitHub.
