# Week 13 — Core Web Vitals, Speed & Technical SEO (Days 85–91)

**Phase 06:** CRO, Performance & Technical SEO · **Level:** Shopify Optimization Developer  
**Weekly Goal:** Master Google's **Core Web Vitals** (**LCP**, **INP**, **CLS**), execute **Case Study 3 (Speed Optimization)** on VELORA, audit JavaScript/CSS/Liquid/3rd-party scripts, configure Technical SEO (`meta` tags, canonicals, `robots.txt.liquid`, `sitemap.xml`, 301 redirects), implement valid **JSON-LD** (`Product`, `Offer`, `BreadcrumbList`, `Organization`), and verify everything with Google Lighthouse and Rich Results Test.

**Official Docs:** [Shopify Theme Performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance) · [Web Vitals](https://web.dev/articles/vitals) · [Shopify SEO](https://help.shopify.com/en/manual/promoting-marketing/seo)

---

### Day 85 — Core Web Vitals (LCP, INP, CLS), Lighthouse & PageSpeed Insights Baseline

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Learn **LCP**, **INP** (which replaced FID), and **CLS**, plus the difference between Lab Data (Lighthouse) and Field Data (CrUX / PageSpeed Insights).
- **0:40–1:00 (20m Official Docs):** Read [web.dev Core Web Vitals](https://web.dev/articles/vitals) and [Shopify Theme Performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance).
- **1:00–2:40 (100m Build):** Run clean **Incognito Mobile Lighthouse** audits on VELORA's Home, Collection, and Product (PDP) templates; save "Before" screenshots and create `docs/case-studies/Speed-Baseline.md`.
- **2:40–3:20 (40m Solo Practice):** Record a live **Performance** trace in Chrome DevTools while clicking swatches and cart `+`/`-` buttons to measure interaction latency (INP).
- **3:20–3:45 (25m Debug & Test):** Expand Lighthouse **Diagnostics** for all 3 templates and list the top 3 bottlenecks per template.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "docs(perf): record VELORA Lighthouse mobile baseline"`).

**Files & Tools Needed Today:**
- **Browser & DevTools:** Google Chrome Incognito (`Ctrl+Shift+N` on Windows / `Cmd+Shift+N` on Mac), Chrome DevTools (`F12`) → **Lighthouse** and **Performance** tabs.
- **Storefront URLs:** Home (`/`), Collection (`/collections/all`), and Product (`/products/...`).
- **Workspace Files & Folders:** `docs/case-studies/Speed-Baseline.md` and `docs/case-studies/images/` (to save your 3 "Before" screenshots).
- **External Reference:** [PageSpeed Insights](https://pagespeed.web.dev/) (for live unlocked stores).

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine walking into a restaurant:
1. **LCP (Largest Contentful Paint) — "How fast does my main dish arrive?"**  
   Measures how long it takes for the biggest visible thing on the screen (usually the Hero banner or main Product photo) to finish loading. **Good: ≤ 2.5 seconds.**
2. **INP (Interaction to Next Paint) — "How fast does the waiter respond when I wave?"**  
   *(INP replaced the older FID metric!)* Measures how quickly the page reacts visually when you tap a button, open a menu, or click a swatch. **Good: ≤ 200 milliseconds.**
3. **CLS (Cumulative Layout Shift) — "Do the tables suddenly jump while I'm trying to sit down?"**  
   Measures whether buttons or text jump around while images or fonts load late. **Good: ≤ 0.1 (aim for 0.0).**

**Lighthouse vs. PageSpeed Insights:**
- **Lighthouse** (built into Chrome DevTools) tests from *your computer* (Lab Data)—ideal for password-protected dev stores.
- **PageSpeed Insights** (`pagespeed.web.dev`) tests from Google's servers and shows real-world user data (CrUX Field Data) on live unlocked stores.

**Key Terms Glossary:**
- **LCP (Largest Contentful Paint):** Time until the largest visible image/text block renders (`≤ 2.5s`).
- **INP (Interaction to Next Paint):** Responsiveness delay from user tap/click to the next visual frame (`≤ 200ms`).
- **CLS (Cumulative Layout Shift):** Unexpected visual movement of elements during page load (`≤ 0.1`).
- **TBT (Total Blocking Time):** Lab proxy for INP in Lighthouse measuring how long the main thread is blocked by heavy JS.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Incognito Chrome + Mobile] --> [Lighthouse Audit (LCP / TBT / CLS)] --> [DevTools Console Script] --> [Speed-Baseline.md]
```
Think of a Lighthouse baseline like stepping on a bathroom scale before starting a fitness plan: you take an honest measurement in the exact same conditions (Incognito, Mobile throttling) so you can prove every improvement later. Without a baseline, you're just guessing whether your changes actually made the store faster.

#### 2. Real Example / Code / Exact Clicks
**1. Exact Clicks to Run a Clean Baseline Lighthouse Audit:**
1. Open an **Incognito Chrome window** (`Ctrl+Shift+N`) so Chrome extensions don't skew scores.
2. Navigate to VELORA, unlock the storefront password if prompted, then right-click → **Inspect** → **Lighthouse** tab.
3. Select **Mode: Navigation (Default)**, **Device: Mobile**, and check **Performance, Accessibility, Best Practices, SEO**.
4. Click **Analyze page load** on Home (`/`), Collection (`/collections/all`), and Product (`/products/...`).

**2. Runnable DevTools Console Baseline Diagnostic Script (`velora-baseline-audit.js`):**
Paste this directly into Chrome DevTools **Console** on each template to inspect your LCP candidate, missing image dimensions (CLS risk), and render-blocking scripts before you start editing code:
```javascript
(() => {
  const mainImages = [...document.querySelectorAll('main img')];
  const lcpCandidate = mainImages[0] || null;
  const imagesMissingSize = mainImages.filter(
    (img) => !img.getAttribute('width') || !img.getAttribute('height')
  );
  const lazyAboveFold = mainImages.slice(0, 2).filter((img) => img.loading === 'lazy');
  const blockingScripts = [...document.querySelectorAll('head script[src]')].filter(
    (s) => !s.defer && !s.async && s.type !== 'module'
  );

  console.table({
    pageUrl: location.pathname,
    lcpCandidateSrc: lcpCandidate ? lcpCandidate.currentSrc || lcpCandidate.src : 'None',
    lcpLoadingAttr: lcpCandidate ? lcpCandidate.loading : 'N/A',
    lcpFetchPriority: lcpCandidate ? lcpCandidate.fetchPriority : 'N/A',
    imagesMissingWidthOrHeight: imagesMissingSize.length,
    lazyLoadedTopImages: lazyAboveFold.length,
    renderBlockingHeadScripts: blockingScripts.length,
  });

  if (blockingScripts.length > 0) {
    console.warn('Blocking <head> scripts:', blockingScripts.map((s) => s.src));
  }
})();
```

**Line-by-Line Plain-English Walkthrough:**
- `(() => { ... })();`: Wraps the script in an Immediately Invoked Function Expression (IIFE) so your temporary variables don't collide with any theme JavaScript when pasted into the Console.
- `const mainImages = [...document.querySelectorAll('main img')];`: Finds every `<img>` inside `<main>` (skipping tiny header icons) and converts the NodeList into a standard JavaScript array so `.filter()` and `.slice()` work.
- `const lcpCandidate = mainImages[0] || null;`: Grabs the first main image on the page—which is almost always the Hero banner on Home or the primary photo on a Product page.
- `const imagesMissingSize = mainImages.filter(...)`: Counts how many images are missing explicit `width` or `height` HTML attributes, which is a primary cause of **CLS** (page jumping).
- `const lazyAboveFold = mainImages.slice(0, 2).filter(...)`: Checks if either of the first two visible images has `loading="lazy"`, which delays **LCP** because the browser waits to download them.
- `const blockingScripts = [...document.querySelectorAll('head script[src]')].filter(...)`: Finds `<script>` tags inside `<head>` that lack `defer`, `async`, or `type="module"`, meaning they pause HTML rendering while downloading.
- `console.table({ ... })`: Prints all metrics in a neat, copy-friendly summary table right in DevTools Console.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open an Incognito Chrome window (`Ctrl+Shift+N`), enter your dev store password once so the storefront loads, then run **Mobile Lighthouse** on:
   - Home (`/`)
   - A main Collection (`/collections/all`)
   - A Product Detail Page (`/products/...`)
2. Save screenshots of all 3 "Before" Lighthouse reports in:
   - `docs/case-studies/images/lighthouse-home-before.png`
   - `docs/case-studies/images/lighthouse-collection-before.png`
   - `docs/case-studies/images/lighthouse-pdp-before.png`
3. Run the `velora-baseline-audit.js` Console script on all 3 pages to record exact DOM bottlenecks.
4. Create `docs/case-studies/Speed-Baseline.md` with this complete template (replacing the recorded metrics with your actual observed Lighthouse numbers):

```markdown
# VELORA Speed & Core Web Vitals Baseline (Day 85)

**Audit Environment:** Chrome Incognito · Lighthouse Mobile (Navigation Default) · Simulated 4G / Throttled CPU  
**Date Recorded:** YYYY-MM-DD

## 1. Baseline Lighthouse Scores (Before Optimization)

| Template | URL Tested | Mobile Perf | LCP | TBT (INP Proxy) | CLS | SEO |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Home | `/` | `00` | `0.0s` | `000ms` | `0.00` | `00` |
| Collection | `/collections/all` | `00` | `0.0s` | `000ms` | `0.00` | `00` |
| Product (PDP) | `/products/classic-linen-shirt` | `00` | `0.0s` | `000ms` | `0.00` | `00` |

## 2. Top 3 Lighthouse Diagnostics per Template

### Home (`/`)
1. **LCP Element:** `<img ...>` — note whether `loading="lazy"` or missing `fetchpriority="high"`.
2. **CLS Culprits:** Elements flagged under *Avoid large layout shifts*.
3. **Render-Blocking / Unused JS:** Top scripts/stylesheets flagged under *Eliminate render-blocking resources*.

### Collection (`/collections/all`)
1. **LCP Element:** First collection grid image or banner.
2. **CLS Culprits:** Product card media containers lacking `aspect-ratio` or `width`/`height`.
3. **Render-Blocking / Unused JS:** Unneeded PDP scripts loaded on collection pages.

### Product (PDP) (`/products/classic-linen-shirt`)
1. **LCP Element:** Main PDP gallery image.
2. **CLS Culprits:** Dynamic shipping bar, swatch container, or font swap shifts.
3. **TBT / Main-Thread Work:** Swatch click / Cart Drawer DOM parsing duration.

## 3. Before Screenshots
- ![Home Before](images/lighthouse-home-before.png)
- ![Collection Before](images/lighthouse-collection-before.png)
- ![PDP Before](images/lighthouse-pdp-before.png)
```

**Expected Output / How to Verify It Worked:**
- `docs/case-studies/Speed-Baseline.md` contains exact baseline scores for all 3 templates, top 3 diagnostics per template, and 3 saved "Before" screenshots.

#### 3b. Exact Expected Terminal / Browser Output
When you run `velora-baseline-audit.js` in Chrome DevTools Console on the PDP, you will see a summary table like:
```text
┌──────────────────────────┬─────────────────────────────────────────────────────────┐
│ (index)                  │ Value                                                   │
├──────────────────────────┼─────────────────────────────────────────────────────────┤
│ pageUrl                  │ '/products/classic-linen-shirt'                         │
│ lcpCandidateSrc          │ 'https://cdn.shopify.com/s/files/.../linen-shirt.jpg'   │
│ lcpLoadingAttr           │ 'lazy'                                                  │
│ lcpFetchPriority         │ 'auto'                                                  │
│ imagesMissingWidthOrHeight │ 2                                                     │
│ lazyLoadedTopImages      │ 1                                                       │
│ renderBlockingHeadScripts │ 3                                                      │
└──────────────────────────┴─────────────────────────────────────────────────────────┘
```
And Lighthouse Mobile reports concrete numbers for **Performance**, **LCP** (e.g., `3.8 s`), **TBT** (e.g., `240 ms`), and **CLS** (e.g., `0.14`) under **Metrics**.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Measure INP live in Chrome DevTools.
1. Open Chrome DevTools → **Performance** tab → click **Record**.
2. Click 3 variant swatches, open the Cart Drawer, and click `+` on an item.
3. Stop recording and inspect the **Interactions** track: identify the longest interaction in milliseconds and which JS function caused it.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Open the Performance Panel:**
   - Open a VELORA PDP in Chrome → `F12` → **Performance** tab.
   - Click the **Gear icon** (Capture settings) and optionally set **CPU: 4x slowdown** to simulate a mid-tier mobile phone.
2. **Record the Interaction Trace:**
   - Click the **Record** circle (`Ctrl+E`).
   - Click 3 different variant swatches on the PDP, click **Add to Cart**, and click `+` inside the Cart Drawer.
   - Click **Stop**.
3. **Inspect the `Interactions` Track:**
   - Expand the **Interactions** lane near the top of the timeline.
   - Hover or click the longest bar (colored red/orange if `> 200ms`, green if `<= 200ms`).
   - Look at the **Summary** tab at the bottom to see the breakdown: **Input delay**, **Processing duration**, and **Presentation delay**.
   - Click the **Bottom-Up** or **Call Tree** tab while that interaction is selected to pinpoint the exact JS function (for example, `updateCartLineByKey` / `DOMParser.parseFromString` or variant media swap) that took the most main-thread time.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Running Lighthouse in a normal Chrome window with 12 extensions installed.  
  **Fix:** Always run Lighthouse in **Incognito**.
- **Mistake:** Only testing Desktop Lighthouse and bragging about a `98` score.  
  **Fix:** Google evaluates **Mobile** performance (throttled CPU + 4G).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Clean Lighthouse Environment:**
   - In your Incognito window, click the **Lighthouse** tab → confirm **Mode: Navigation (Default)** and **Device: Mobile** are selected.
   - If you see a warning *"Lighthouse was unable to reliably load the page"* or a password-screen screenshot in the report, make sure you unlocked the dev store password *in that same Incognito tab* before clicking **Analyze page load**.
2. **Verify Exact LCP Element:**
   - After Lighthouse finishes, scroll to **Diagnostics → Largest Contentful Paint element** and click to expand it.
   - Confirm the highlighted DOM node is actually your Hero banner or main PDP photo (not a cookie banner or giant popup).
3. **Verify Git Tracking:**
   - Run `git status` in your terminal to confirm `docs/case-studies/Speed-Baseline.md` and your 3 PNG files under `docs/case-studies/images/` are saved and ready to commit.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Store speed directly impacts Google Ads CPC, organic rankings, and checkout conversion—clients gladly pay `$500–$2,000+` for speed optimization when you start with a clean, honest Mobile Lighthouse baseline across Home, Collection, and PDP.
- **3-Question Quick Quiz:**
  1. What are the "Good" target thresholds for **LCP**, **INP**, and **CLS**?
  2. Why must Lighthouse audits be run in an **Incognito** window on **Mobile**?
  3. What is the difference between **Lab Data** (Lighthouse) and **Field Data** (CrUX / PageSpeed Insights)?

<details>
<summary>Check Quiz Answers</summary>

1. **LCP:** `<= 2.5s`, **INP:** `<= 200ms`, and **CLS:** `<= 0.1` (aim for `0.0`).
2. Browser extensions inject extra JS that skews scores, and Google evaluates Mobile (throttled CPU + 4G) performance rather than fast desktop monitors.
3. **Lab Data** is a controlled simulation run on demand (ideal for password-protected dev stores), while **Field Data** comes from real Chrome users visiting a live unlocked store over the past 28 days.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Clean Baseline)** | Mobile Lighthouse completes on Home, Collection, and PDP with reproducible Perf, LCP, TBT/INP, CLS, and SEO scores saved in `docs/case-studies/Speed-Baseline.md` | Run Incognito Mobile Lighthouse on all 3 templates and verify the Markdown table + 3 PNGs under `docs/case-studies/images/` |
| **Mobile & Threshold Check** | Lighthouse runs under throttled Mobile emulation and flags any metric exceeding Good CWV thresholds (`LCP > 2.5s`, `INP > 200ms`, `CLS > 0.1`) | Confirm Lighthouse Device is set to **Mobile** and check Diagnostics for the exact LCP element |
| **Edge Case (Password-Locked Store)** | Lighthouse fails or audits the `/password` gate if unlocked in a different browser profile instead of the active Incognito tab | Unlock the dev store password inside the *same* Incognito tab, then re-run and confirm the Lighthouse screenshot shows the real storefront |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 85: Capture Mobile Lighthouse CWV baseline and Speed Case Study screenshots"
```

#### 6. End-of-Day Checklist
- [ ] Captured Mobile Lighthouse baseline scores (Perf, LCP, TBT/INP, CLS, SEO) for Home, Collection, and PDP.
- [ ] Saved "Before" screenshots for Case Study 3.
- [ ] Listed top 3 Lighthouse diagnostics per template.

---

### Day 86 — Responsive Images, `fetchpriority="high"`, Lazy Loading & CLS = 0

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand `srcset`/`sizes`, why lazy-loading the LCP image hurts speed, how `fetchpriority="high"` + `section.index == 1` speeds up LCP, and how `width`/`height` + `aspect-ratio` achieve `CLS = 0`.
- **0:40–1:00 (20m Official Docs):** Read Shopify's Liquid [`image_tag`](https://shopify.dev/docs/api/liquid/filters/image_tag) and [`section.index`](https://shopify.dev/docs/api/liquid/objects/section#section-index) docs.
- **1:00–2:40 (100m Build):** Update VELORA's Hero banner and `main-product.liquid` to use `fetchpriority: 'high'` + `loading: 'eager'` for above-the-fold LCP images, `loading: 'lazy'` below the fold, and explicit `aspect-ratio` / `width` / `height` on cards and upsells.
- **2:40–3:20 (40m Solo Practice):** Enable Chrome DevTools **Layout Shift Regions** under `Slow 3G` and eliminate every blue layout-shift flash until `CLS = 0.00`.
- **3:20–3:45 (25m Debug & Test):** Inspect rendered `<img>` tags in DevTools Elements to confirm `srcset`, `sizes`, `fetchpriority="high"`, and `width`/`height` are present.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "perf(images): optimize LCP fetchpriority and eliminate CLS"`).

**Files & Tools Needed Today:**
- **Theme Files:** `sections/velora-hero.liquid` (or `sections/hero.liquid`), `snippets/velora-product-media.liquid` (or `sections/main-product.liquid`), and `assets/base.css`.
- **CLI Tool:** Shopify CLI (`shopify theme dev`) to preview your changes live.
- **DevTools Panels:** **Elements**, **Network** (`Slow 3G` throttling), and **Rendering** (`Layout Shift Regions`).

#### 1. Plain-English Explanation & Key Terms Glossary
Images are usually **70–85% of a Shopify page's weight**. Fixing images gives you the biggest speed boost:
1. **Responsive Images (`srcset` + `sizes`):** Never send a `3000px` billboard photo to a `375px` phone! Shopify's `image_tag` filter builds `srcset` automatically so phones download small files.
2. **Never Lazy-Load the LCP Image!** If you put `loading="lazy"` on your Hero banner or main Product photo, the browser waits until layout finishes before even *starting* to download it!
   - **Above the fold:** `loading: 'eager'` and `fetchpriority: 'high'`.
   - **Below the fold:** `loading: 'lazy'`.
3. **Explicit `width` & `height` for `CLS = 0`:** Always reserve the exact image box before the photo downloads so nothing jumps!

**Key Terms Glossary:**
- **`fetchpriority="high"`:** HTML hint telling the browser to download this critical LCP image before lower-priority assets.
- **`section.index`:** A Shopify Liquid property (`1`, `2`, `3`...) telling you a section's position on the page—so `section.index == 1` automatically targets the top section!
- **`aspect-ratio`:** CSS property (`aspect-ratio: 4 / 5;`) that locks a media box's proportions before the image finishes loading.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[section.index == 1] --> [loading="eager" + fetchpriority="high"] --> [Fast LCP]
[CSS aspect-ratio]   --> [Reserved Empty Box Before Download]     --> [CLS = 0.00]
```
Imagine saving a seat at a movie theater by putting your jacket on the chair before your friend arrives—nobody else sits there, and nobody has to scoot over later. `aspect-ratio` and `width`/`height` save the exact seat for each image so buttons never jump, while `fetchpriority="high"` puts your main hero photo in the VIP express lane.

#### 2. Real Example / Code / Exact Clicks
**Complete `sections/velora-hero.liquid` (Zero-CLS, LCP-Optimized Hero Section):**
```liquid
{%- liquid
  assign is_above_fold = false
  if section.index == 1
    assign is_above_fold = true
  endif

  assign hero_loading = 'lazy'
  assign hero_priority = 'auto'
  assign hero_decoding = 'async'
  if is_above_fold
    assign hero_loading = 'eager'
    assign hero_priority = 'high'
    assign hero_decoding = 'sync'
  endif
-%}

<section
  id="VeloraHero-{{ section.id }}"
  class="velora-hero"
  aria-label="{{ section.settings.heading | default: shop.name | escape }}"
>
  <div class="velora-hero__media">
    {%- if section.settings.image != blank -%}
      {{
        section.settings.image
        | image_url: width: 1600
        | image_tag:
          widths: '375, 550, 750, 1100, 1500, 1600',
          sizes: '100vw',
          loading: hero_loading,
          fetchpriority: hero_priority,
          decoding: hero_decoding,
          class: 'velora-hero__img',
          alt: section.settings.image.alt | default: section.settings.heading | default: shop.name | escape
      }}
    {%- else -%}
      {{ 'lifestyle-1' | placeholder_svg_tag: 'velora-hero__img velora-hero__placeholder' }}
    {%- endif -%}
  </div>

  <div class="velora-hero__overlay">
    <div class="velora-hero__content">
      {%- if section.settings.heading != blank -%}
        {%- if is_above_fold -%}
          <h1 class="velora-hero__heading">{{ section.settings.heading | escape }}</h1>
        {%- else -%}
          <h2 class="velora-hero__heading">{{ section.settings.heading | escape }}</h2>
        {%- endif -%}
      {%- endif -%}

      {%- if section.settings.subheading != blank -%}
        <p class="velora-hero__subheading">{{ section.settings.subheading | escape }}</p>
      {%- endif -%}

      {%- if section.settings.cta_label != blank and section.settings.cta_link != blank -%}
        <a href="{{ section.settings.cta_link }}" class="velora-hero__cta">
          {{ section.settings.cta_label | escape }}
        </a>
      {%- endif -%}
    </div>
  </div>
</section>

{% schema %}
{
  "name": "VELORA Hero Banner",
  "tag": "div",
  "class": "velora-hero-section",
  "settings": [
    {
      "type": "image_picker",
      "id": "image",
      "label": "Hero Image"
    },
    {
      "type": "text",
      "id": "heading",
      "label": "Heading",
      "default": "Modern Minimalist Essentials"
    },
    {
      "type": "text",
      "id": "subheading",
      "label": "Subheading",
      "default": "Crafted in European linen and merino wool."
    },
    {
      "type": "text",
      "id": "cta_label",
      "label": "Button Label",
      "default": "Shop Collection"
    },
    {
      "type": "url",
      "id": "cta_link",
      "label": "Button Link"
    }
  ],
  "presets": [
    {
      "name": "VELORA Hero Banner"
    }
  ]
}
{% endschema %}
```

**Complete Zero-CLS CSS (`assets/base.css`):**
```css
/* Hero Banner: reserve space before image bytes arrive */
.velora-hero {
  position: relative;
  width: 100%;
  overflow: hidden;
  background-color: #eceae4;
}

.velora-hero__media {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
}

@media screen and (min-width: 768px) {
  .velora-hero__media {
    aspect-ratio: 16 / 9;
    max-height: 760px;
  }
}

.velora-hero__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.velora-hero__overlay {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: 2rem;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent 60%);
}

.velora-hero__heading,
.velora-hero__subheading {
  color: #ffffff;
  margin: 0 0 0.75rem;
}

.velora-hero__cta {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 1.5rem;
  background-color: #111111;
  color: #ffffff;
  text-decoration: none;
}

/* Product Card & Upsell Zero-CLS Media Boxes */
.velora-product-card__media {
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background-color: #f4f4f4;
}

.velora-product-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.velora-shipping-bar {
  min-height: 56px;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- liquid ... -%}`: Computes `hero_loading`, `hero_priority`, and `hero_decoding` once at the top of the section so the `image_tag` call stays clean and readable.
- `if section.index == 1`: Automatically detects whether this Hero sits at the very top of the page (above the fold). If yes, it sets `loading: 'eager'`, `fetchpriority: 'high'`, and `decoding: 'sync'` to slash **LCP**. If placed lower down (`section.index > 1`), it safely uses `loading: 'lazy'`.
- `image_url: width: 1600` + `widths: '375, 550, 750, 1100, 1500, 1600'` + `sizes: '100vw'`: Caps the maximum file width at `1600px` and builds a responsive `srcset` so mobile phones download tiny `375px`/`550px` images instead of desktop-sized photos.
- `{%- if is_above_fold -%}<h1 ...>{%- else -%}<h2 ...>{%- endif -%}`: Ensures only the top Hero renders an `<h1>`, preventing duplicate `<h1>` tags if a merchant adds a second banner lower on the page.
- `.velora-hero__media { aspect-ratio: 4 / 5; }` (and `16 / 9` on desktop): Locks the exact rectangular box height *before* the image downloads, eliminating layout shifts (**CLS = 0**).
- `.velora-product-card__media img { width: 100%; height: 100%; object-fit: cover; display: block; }`: Fills the reserved `4:5` box cleanly without stretching and removes the tiny bottom inline-image whitespace gap.
- `.velora-shipping-bar { min-height: 56px; }`: Reserves vertical height for dynamic Cart Drawer / Announcement bars so text below never jumps when JavaScript updates the shipping progress bar.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Save `sections/velora-hero.liquid` (or update your active `sections/hero.liquid` / `sections/image-banner.liquid` with the `section.index == 1` logic above).
2. Create `snippets/velora-product-media.liquid` (and render it inside `sections/main-product.liquid`) so **only** the first product image uses `fetchpriority: 'high'` and `loading: 'eager'`, while secondary gallery images use `loading: 'lazy'`:

```liquid
{%- comment -%}
  Renders product media gallery items with LCP optimization on the first image.
  Usage: {% render 'velora-product-media', product: product %}
{%- endcomment -%}

<div class="velora-product-gallery">
  {%- for media in product.media -%}
    {%- liquid
      assign img_loading = 'lazy'
      assign img_priority = 'auto'
      assign img_decoding = 'async'
      if forloop.first
        assign img_loading = 'eager'
        assign img_priority = 'high'
        assign img_decoding = 'sync'
      endif
    -%}
    <div class="velora-product-card__media">
      {{
        media.preview_image
        | image_url: width: 1200
        | image_tag:
          widths: '375, 550, 750, 1100, 1200',
          sizes: '(min-width: 768px) 50vw, 100vw',
          loading: img_loading,
          fetchpriority: img_priority,
          decoding: img_decoding,
          alt: media.alt | default: product.title | escape
      }}
    </div>
  {%- endfor -%}
</div>
```

3. Append the Zero-CLS CSS block from Section 2 into `assets/base.css` (covering hero media, product cards, and `.velora-shipping-bar`).

**Expected Output / How to Verify It Worked:**
- Inspecting the Hero `<img>` and first PDP `<img>` in DevTools shows `fetchpriority="high"` and **no** `loading="lazy"`.
- Lighthouse "Largest Contentful Paint image was lazily loaded" warning disappears and CLS drops toward `0.00`.

#### 3b. Exact Expected Terminal / Browser Output
Running the check in Chrome DevTools **Console** on the Homepage returns:
```javascript
{
  src: "https://cdn.shopify.com/s/files/.../hero-banner.jpg?width=750",
  loading: "eager",
  fetchPriority: "high",
  hasSrcset: true
}
```
And in Lighthouse **Metrics**, **Cumulative Layout Shift** reads `0` (`0.00`) with zero blue flashes under **Layout Shift Regions**.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Eliminate CLS on VELORA's Homepage and PDP.
1. Open Chrome DevTools → `Ctrl+Shift+P` → **Show Rendering** → check **Layout Shift Regions**.
2. Reload VELORA on `Slow 3G` and watch for blue flashes.
3. Fix every blue flash with explicit `width`/`height`, `aspect-ratio`, or `min-height` until **CLS = 0.00**.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Enable Layout Shift Regions:**
   - Open Chrome DevTools (`F12`) → press `Ctrl+Shift+P` → type `Rendering` → select **Show Rendering**.
   - Scroll down in the Rendering drawer and check **Layout Shift Regions**.
   - In the **Network** tab, set throttling to **Slow 3G** and hard-reload (`Ctrl+Shift+R`).
2. **Diagnose & Fix Blue Flashes:**
   - **Flash on Product Card / Hero images:** Add `aspect-ratio: 4 / 5;` (or `width` & `height` attributes via `image_tag`) on the image container so the browser reserves space before the image bytes arrive.
   - **Flash when Custom Fonts load:** Ensure `@font-face` / `font_face` uses `font_display: 'swap'` (next day) or match fallback font line-height.
   - **Flash on Announcement Bar / Dynamic Shipping Bar:** Give dynamic containers a CSS `min-height` (e.g., `.velora-shipping-bar { min-height: 56px; }`).
3. **Verify `CLS = 0.00`:**
   - Run Mobile Lighthouse in Incognito: confirm **Cumulative Layout Shift** reads `0` (or `0.00`).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Putting `loading="lazy"` on the Hero image.  
  **Fix:** Never lazy-load above-the-fold LCP images; use `fetchpriority="high"` instead.
- **Mistake:** Rendering `{{ image | image_url }}` without `width:` (serving a raw `4000px` original file).  
  **Fix:** Always pass `width:` and `widths:` to `image_tag`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Hero & PDP `<img>` Attributes in DevTools Console:**
   - Open your Homepage (`/`), press `F12` → **Console**, and run:
     ```javascript
     const firstImg = document.querySelector('main img');
     console.log({ src: firstImg?.currentSrc, loading: firstImg?.loading, fetchPriority: firstImg?.fetchPriority, hasSrcset: !!firstImg?.srcset });
     ```
   - Confirm `loading` is `"eager"` (not `"lazy"`), `fetchPriority` is `"high"`, and `hasSrcset` is `true`.
2. **Verify Mobile Image Weight in Network Tab:**
   - Open DevTools → **Network** → filter by **Img** → toggle the **Device Toolbar** (`Ctrl+Shift+M`) to a `375px` mobile screen and reload.
   - Confirm `currentSrc` downloads a smaller width (e.g. `width=375` or `750`), not `width=1600` or `4000`.
3. **Re-run Incognito Mobile Lighthouse:**
   - Confirm the *"Largest Contentful Paint image was lazily loaded"* diagnostic is gone and **CLS** is `0` (or `<= 0.01`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Unoptimized 4000px hero images and lazy-loaded LCP photos are the #1 reason Shopify stores fail Core Web Vitals; fixing `image_tag` `widths`/`sizes`, `fetchpriority="high"`, and `aspect-ratio` delivers instant, measurable speed wins.
- **3-Question Quick Quiz:**
  1. Why does putting `loading="lazy"` on a Hero banner or main PDP image hurt **LCP**?
  2. How does `{% if section.index == 1 %}` automate `fetchpriority="high"` in Liquid?
  3. How do `aspect-ratio: 4 / 5` and explicit `width`/`height` attributes eliminate **CLS**?

<details>
<summary>Check Quiz Answers</summary>

1. Lazy-loading tells the browser to wait until layout finishes before starting the download, delaying the largest visible element on screen.
2. `section.index == 1` detects the very first section at the top of the page, applying `loading: 'eager'` and `fetchpriority: 'high'` automatically while keeping lower sections `lazy`.
3. They reserve the exact rectangular box dimensions before the image bytes finish downloading, so surrounding text and buttons never jump.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (LCP Eager + Priority)** | Hero (`section.index == 1`) and primary PDP image render with `loading="eager"`, `fetchpriority="high"`, and responsive `srcset` | Inspect `document.querySelector('main img')` in DevTools Console and confirm `loading === "eager"` and `fetchPriority === "high"` |
| **Mobile & Threshold Check** | `375px` mobile viewport downloads appropriately sized `width=375`/`750` assets and keeps `CLS <= 0.01` (`0` visual jump) | Toggle DevTools Device Toolbar (`375px`), reload Network → **Img**, and confirm `currentSrc` is not `1600px+` and Lighthouse CLS is `0` |
| **Edge Case (Below-the-Fold Sections)** | Lower sections (`section.index > 1`) and offscreen product cards keep `loading="lazy"` so they do not compete with the LCP download | Inspect a lower section `<img>` in Elements/Console and confirm `loading === "lazy"` with explicit `aspect-ratio` or `width`/`height` |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 86: Optimize responsive images, fetchpriority high, and CLS 0"
```

#### 6. End-of-Day Checklist
- [ ] LCP images (`section.index == 1` and first PDP photo) have `fetchpriority="high"` and `loading="eager"`.
- [ ] Below-the-fold images use `loading="lazy"` and responsive `widths` / `sizes`.
- [ ] All images and dynamic containers have explicit dimensions or `aspect-ratio` (`CLS ≈ 0`).

---

### Day 87 — Case Study 3 (Speed Optimization): JS, CSS, Fonts, Liquid & 3rd-Party Script Audit

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand `defer` vs. `async`, `font-display: swap`, Liquid nested-loop TTFB bottlenecks, and 3rd-party app script bloat.
- **0:40–1:00 (20m Official Docs):** Read Shopify's [Avoiding Render-Blocking Resources](https://shopify.dev/docs/storefronts/themes/best-practices/performance#avoid-render-blocking-stylesheets-and-scripts) and [`font_face`](https://shopify.dev/docs/api/liquid/filters/font_face) docs.
- **1:00–2:40 (100m Build):** Audit `layout/theme.liquid` for `defer`, `preconnect`, and `font_display: 'swap'`; conditionally load page-specific assets (`velora-sticky-atc.js`); check Liquid loops; re-run Mobile Lighthouse and document **Case Study 3**.
- **2:40–3:20 (40m Solo Practice):** Run Chrome DevTools **Coverage** tab to find unused CSS/JS bytes and conditionally load at least one page-specific asset.
- **3:20–3:45 (25m Debug & Test):** Verify zero JS errors after adding `defer` and conditional loading on Home, Collection, and PDP.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "perf(theme): defer scripts, swap fonts, and document Case Study 3"`).

**Files & Tools Needed Today:**
- **Theme Files:** `layout/theme.liquid`, `snippets/product-card.liquid`, and page-specific assets (`assets/velora-sticky-atc.js`, etc.).
- **Documentation Files:** `docs/case-studies/Speed-Case-Study.md` and `docs/case-studies/images/` (After screenshots).
- **DevTools Panels:** **Network** (JS/CSS filter), **Console**, and **Coverage** (`Ctrl+Shift+P` → `Show Coverage`).

#### 1. Plain-English Explanation & Key Terms Glossary
Think of loading a webpage like packing a suitcase for a flight:
- **Render-blocking `<script>` without `defer`:** Stops HTML parsing until the JS downloads and runs. Adding **`defer`** downloads JS in the background and runs it in order after HTML is parsed.
- **Custom Fonts (`font-display: swap`):** Prevents invisible text (**FOIT**) while custom `.woff2` fonts download.
- **Liquid Performance:** Nested `for` loops inside `for` loops over large collections slow down Shopify's server (**TTFB**).
- **3rd-Party App Bloat:** Uninstalled apps often leave dead `<script>` tags in `theme.liquid`. Removing them is one of the highest-paid freelance Shopify services!

**Key Terms Glossary:**
- **`defer`:** Script attribute that downloads in parallel and executes in order after HTML parsing completes.
- **`font-display: swap`:** CSS rule showing fallback system text immediately, then swapping to the brand font once loaded.
- **TTFB (Time to First Byte):** How long Shopify's server takes to render Liquid and send the first byte of HTML.
- **Code Coverage:** A DevTools panel showing how much of each CSS/JS file is actually used on the current page.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[HTML Parse] --> [defer JS downloads in background] --> [Runs in order after HTML]
[request.page_type == 'product'] --> [Loads PDP JS only on Product pages]
```
Think of loading a webpage like packing for a weekend trip: you don't bring ski gear to the beach. Route-gating with `request.page_type` keeps product-only scripts off the Homepage, `defer` lets the browser read the HTML without waiting on JavaScript, and `font_display: 'swap'` lets shoppers read the text right away instead of staring at blank space.

#### 2. Real Example / Code / Exact Clicks
**Complete Performance-Optimized Asset & Font Block (`layout/theme.liquid` inside `<head>`):**
```liquid
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width,initial-scale=1">

    {%- comment -%} 1. Early CDN & Font Handshakes {%- endcomment -%}
    <link rel="preconnect" href="https://cdn.shopify.com" crossorigin>
    {%- unless settings.type_header_font.system? and settings.type_body_font.system? -%}
      <link rel="preconnect" href="https://fonts.shopifycdn.com" crossorigin>
    {%- endunless -%}

    {%- comment -%} 2. Non-blocking Custom Fonts with font-display: swap {%- endcomment -%}
    {%- style -%}
      {{ settings.type_header_font | font_face: font_display: 'swap' }}
      {{ settings.type_body_font | font_face: font_display: 'swap' }}

      :root {
        --font-heading-family: {{ settings.type_header_font.family }}, {{ settings.type_header_font.fallback_families }};
        --font-body-family: {{ settings.type_body_font.family }}, {{ settings.type_body_font.fallback_families }};
      }
    {%- endstyle -%}

    {%- comment -%} 3. Global Stylesheet (critical) + Global Deferred Scripts {%- endcomment -%}
    {{ 'base.css' | asset_url | stylesheet_tag }}
    <script src="{{ 'velora-cart-drawer.js' | asset_url }}" defer></script>

    {%- comment -%} 4. Route-Gated Assets (never downloaded on Homepage/Collection) {%- endcomment -%}
    {%- if request.page_type == 'product' -%}
      {{ 'velora-pdp.css' | asset_url | stylesheet_tag }}
      <script src="{{ 'velora-sticky-atc.js' | asset_url }}" defer></script>
      <script src="{{ 'velora-pdp-cross-sell.js' | asset_url }}" defer></script>
    {%- endif -%}

    {%- if template.suffix == 'campaign-bundle' -%}
      <script src="{{ 'velora-bundle.js' | asset_url }}" defer></script>
    {%- endif -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `<link rel="preconnect" href="https://cdn.shopify.com" crossorigin>`: Opens the TCP/TLS connection to Shopify's image/asset CDN early so critical files start downloading milliseconds sooner.
- `{%- unless settings.type_header_font.system? ... -%}`: Only opens a `preconnect` to `fonts.shopifycdn.com` if the store actually uses custom web fonts (avoiding wasted network connections when using fast system fonts).
- `font_face: font_display: 'swap'`: Outputs `@font-face` rules that render readable fallback text immediately while the `.woff2` font downloads, preventing invisible text (**FOIT**).
- `<script src="{{ 'velora-cart-drawer.js' | asset_url }}" defer></script>`: The `defer` attribute tells the browser to download the script in the background without pausing HTML parsing, then execute it in document order once HTML is ready.
- `{%- if request.page_type == 'product' -%}`: A Liquid route guard so Homepage and Collection visitors never download `velora-pdp.css`, `velora-sticky-atc.js`, or `velora-pdp-cross-sell.js`.
- `{%- if template.suffix == 'campaign-bundle' -%}`: Gates bundle-builder JavaScript strictly to the bundle landing page template.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `layout/theme.liquid`:
   - Add the `<link rel="preconnect">` tags inside `<head>`.
   - Ensure every theme `<script src="...">` uses `defer` (never blocking `<head>` without `defer`).
   - Ensure `font_face` calls include `font_display: 'swap'`.
   - Remove any orphaned/unused 3rd-party app `<script>` tags.
2. Wrap page-specific scripts/styles in `request.page_type` and `template.suffix` guards as shown in Section 2.
3. Inspect `snippets/product-card.liquid`: ensure it does not loop over `collections.all.products` or run nested `for` loops inside every card.
4. Re-run **Mobile Lighthouse** in Incognito on Home, Collection, and PDP, save "After" screenshots (`lighthouse-home-after.png`, `lighthouse-collection-after.png`, `lighthouse-pdp-after.png`), and create `docs/case-studies/Speed-Case-Study.md` comparing Day 85 Baseline vs. Optimized results.

**Expected Output / How to Verify It Worked:**
- Homepage Network tab no longer downloads `velora-sticky-atc.js` or `velora-pdp.css`.
- Lighthouse Performance, LCP, TBT, and CLS improve measurably compared to Day 85's baseline, documented with Before/After screenshots.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Network** (filtered by **JS** on `/`), searching `sticky` returns:
```text
0 / 12 requests matched "sticky"   |   0 B transferred
```
And in **Console**, `document.querySelectorAll('head script[src]')` shows `defer: true` on custom theme scripts with `0` uncaught errors, while Lighthouse **Eliminate render-blocking resources** no longer flags your theme JS.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Conduct a script/CSS audit using Chrome DevTools **Coverage**.
1. Open Chrome DevTools → `Ctrl+Shift+P` → **Show Coverage** → click Reload.
2. Sort by **Unused Bytes** and find CSS/JS files with `80%+` unused code on the Homepage.
3. Gate at least one page-specific asset behind `{% if request.page_type == '...' %}` so the Homepage never downloads it.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Run Code Coverage on Homepage (`/`):**
   - Open DevTools → `Ctrl+Shift+P` → type `Coverage` → select **Show Coverage**.
   - Click the **Reload** icon inside the Coverage tab.
   - Click the **Unused Bytes** column header to sort largest-first.
2. **Gate a Page-Specific Asset in `layout/theme.liquid`:**
   - Suppose `velora-bundle.js` or `velora-pdp.css` shows `100%` unused bytes on `/`.
   - Gate it in `layout/theme.liquid` (or inside the specific section template):
     ```liquid
     {%- if request.page_type == 'product' -%}
       {{ 'velora-pdp.css' | asset_url | stylesheet_tag }}
       <script src="{{ 'velora-sticky-atc.js' | asset_url }}" defer></script>
     {%- endif -%}
     {%- if template.suffix == 'campaign-bundle' -%}
       <script src="{{ 'velora-bundle.js' | asset_url }}" defer></script>
     {%- endif -%}
     ```
3. **Verify:** Reload the Homepage and check Coverage + Network tab—the gated files no longer appear in the Homepage payload at all, reducing total transferred bytes.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Putting `async` on scripts that depend on each other.  
  **Fix:** Use **`defer`** (guarantees execution order), not `async`.
- **Mistake:** Leaving old app snippets in `theme.liquid` after uninstalling an app.  
  **Fix:** Always audit `theme.liquid` and `snippets/` for orphaned app code.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Conditional Script Loading in Network Tab:**
   - Open Homepage (`/`), open DevTools → **Network** → filter by **JS**, and reload (`Ctrl+R`).
   - Type `sticky` in the Network filter box: confirm **0 requests** for `velora-sticky-atc.js` on the Homepage.
   - Navigate to a Product page (`/products/...`): confirm `velora-sticky-atc.js` now loads with status `200`.
2. **Verify Zero Console Errors After `defer`:**
   - Open DevTools → **Console** on Home, Collection, and PDP; click swatches and open the Cart Drawer to confirm zero `Uncaught ReferenceError` or `TypeError` messages.
3. **Verify Render-Blocking Reduction in Lighthouse:**
   - Run Incognito Mobile Lighthouse and expand **Diagnostics → Eliminate render-blocking resources** to confirm no custom VELORA `<script>` files appear as blocking.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Merchants often install 10+ Shopify apps and uninstall half of them, leaving orphaned `<script>` tags and render-blocking assets behind; auditing `theme.liquid`, adding `defer`, and gating page-specific scripts is one of the most lucrative freelance Shopify services.
- **3-Question Quick Quiz:**
  1. Why is `defer` preferred over `async` for theme JavaScript files that depend on each other or the DOM?
  2. What does `font_display: 'swap'` prevent while custom `.woff2` fonts are downloading?
  3. How does `{% if request.page_type == 'product' %}` reduce unused JavaScript bytes on the Homepage?

<details>
<summary>Check Quiz Answers</summary>

1. `defer` downloads scripts in parallel without blocking HTML parsing *and* guarantees they execute in exact document order once HTML is parsed, whereas `async` executes immediately in unpredictable order.
2. It prevents **FOIT** (Flash of Invisible Text) by showing fallback system text immediately until the custom font loads.
3. It prevents Homepage and Collection shoppers from downloading product-only scripts like `velora-sticky-atc.js`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Deferred & Gated JS)** | Theme `<script>` tags load with `defer`, `velora-sticky-atc.js` loads only on `product` pages, and custom fonts use `font_display: 'swap'` | Filter Network → **JS** on `/` (0 requests for `sticky`) and on `/products/...` (`200 OK`), with zero Console errors |
| **Mobile & Threshold Check** | Mobile Lighthouse **Eliminate render-blocking resources** drops custom theme JS/CSS blockers and improves Performance/LCP over Day 85 baseline | Run Incognito Mobile Lighthouse after final edit and compare Before/After metrics in Case Study 3 |
| **Edge Case (Interactive Dependencies)** | Swatches, Cart Drawer, and Sticky ATC initialize cleanly in DOM order after `defer` without `ReferenceError` or `TypeError` | Click variant swatches and open the Cart Drawer on Mobile `375px` while watching DevTools Console |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 87: Defer theme scripts, gate PDP JS, and document Case Study 3 speed gains"
```

#### 6. End-of-Day Checklist
- [ ] All custom `<script>` tags use `defer` and page-specific assets are conditionally loaded.
- [ ] Custom fonts use `font_display: 'swap'`.
- [ ] Re-ran Mobile Lighthouse and documented Case Study 3 Before/After results.

---

### Day 88 — Technical SEO: Meta Tags, Canonicals, `robots.txt.liquid`, Sitemap & 301 Redirects

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand Meta Titles/Descriptions, why Shopify's `<link rel="canonical" href="{{ canonical_url }}">` prevents duplicate collection-scoped URLs, `robots.txt.liquid`, `sitemap.xml`, and 301 Redirects.
- **0:40–1:00 (20m Official Docs):** Read Shopify's [`robots.txt.liquid`](https://shopify.dev/docs/storefronts/themes/architecture/templates/robots-txt-liquid) and [URL Redirects](https://help.shopify.com/en/manual/online-store/menus-and-links/url-redirect) docs.
- **1:00–2:40 (100m Build):** Verify canonical/meta tags in `layout/theme.liquid`, inspect `/sitemap.xml` and `/robots.txt`, optimize Search Engine Listings on 3 VELORA products, and create + test a live 301 Redirect.
- **2:40–3:20 (40m Solo Practice):** Safely customize `templates/robots.txt.liquid` preserving `robots.default_groups` and adding `Disallow: /collections/*+*`.
- **3:20–3:45 (25m Debug & Test):** Verify `/robots.txt` includes all default Shopify disallows plus your custom rule, and confirm your 301 redirect returns `301` in Network tab.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(seo): verify canonicals, customize robots.txt, and add 301 test"`).

**Files & Tools Needed Today:**
- **Theme Files:** `layout/theme.liquid`, `templates/robots.txt.liquid`.
- **Shopify Admin Pages:** **Products** (Search engine listing card) and **Content → Menus → View URL redirects** (or **Online Store → Navigation → View URL redirects**).
- **Storefront Endpoints:** `/sitemap.xml`, `/robots.txt`, and `/summer-sale` (301 redirect test).

#### 1. Plain-English Explanation & Key Terms Glossary
Think of Google as a giant library cataloger visiting your store:
- **Canonical URL (`<link rel="canonical">`):** In Shopify, the same product can have `/products/linen-shirt` AND `/collections/summer/products/linen-shirt`. The canonical tag tells Google: *"This is the ONE official master URL—don't penalize me for duplicate pages!"*
- **`robots.txt.liquid`:** The "Employees Only" sign telling Google not to crawl `/cart` or `/checkout`.
- **`sitemap.xml`:** Shopify automatically generates `yourstore.com/sitemap.xml` listing all products, collections, pages, and blogs.
- **301 Redirect:** Permanently forwards an old/deleted URL to a new URL so visitors and SEO authority aren't lost to a `404`.

**Key Terms Glossary:**
- **Canonical Tag:** `<link rel="canonical" href="{{ canonical_url }}">` specifying the authoritative URL for search engines.
- **Crawl Budget:** The number of pages Googlebot is willing to crawl on your site; blocking faceted filter combinations (`/collections/*+*`) saves crawl budget.
- **301 Redirect:** Permanent HTTP redirect preserving ~90–99% of link equity from an old URL to a new one.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Googlebot] --> [Reads /robots.txt & /sitemap.xml] --> [Indexes Canonical URL]
[Old URL /summer-sale] --(301 Permanent)--> [New URL /collections/all]
```
Think of `robots.txt` as the "Staff Only" sign on a store's backroom door, `sitemap.xml` as the store directory map, and `<link rel="canonical">` as the official name tag when a product can be reached from two hallways. A **301 redirect** is like mail forwarding at the post office—anyone visiting the old address is automatically sent to the new one.

#### 2. Real Example / Code / Exact Clicks
**Complete SEO & Social Meta Block (`layout/theme.liquid` inside `<head>`):**
```liquid
    <title>
      {{ page_title }}
      {%- if current_tags %} &ndash; tagged "{{ current_tags | join: ', ' }}"{% endif -%}
      {%- if current_page != 1 %} &ndash; Page {{ current_page }}{% endif -%}
      {%- unless page_title contains shop.name %} &ndash; {{ shop.name }}{% endunless -%}
    </title>

    {%- if page_description -%}
      <meta name="description" content="{{ page_description | escape }}">
    {%- endif -%}

    <link rel="canonical" href="{{ canonical_url }}">

    <meta property="og:site_name" content="{{ shop.name | escape }}">
    <meta property="og:url" content="{{ canonical_url }}">
    <meta property="og:title" content="{{ page_title | escape }}">
    <meta property="og:type" content="{% if request.page_type == 'product' %}product{% else %}website{% endif %}">
    {%- if page_description -%}
      <meta property="og:description" content="{{ page_description | escape }}">
    {%- endif -%}
```

**Complete `templates/robots.txt.liquid` (Safe Default Groups + Custom Crawl Rule):**
```liquid
{% for group in robots.default_groups %}
  {{- group.user_agent -}}
  {% for rule in group.rules %}
    {{- rule -}}
  {% endfor %}
  {%- if group.user_agent.value == '*' -%}
{{ 'Disallow: /collections/*+*' }}
  {%- endif -%}
  {%- if group.sitemap != blank -%}
    {{ group.sitemap }}
  {%- endif -%}
{% endfor %}
```

**Creating a 301 Redirect in Shopify Admin:**
1. Go to **Shopify Admin → Content → Menus → View URL redirects** (or **Online Store → Navigation → View URL redirects**).
2. Click **Create URL redirect** → **Redirect from:** `/summer-sale` → **Redirect to:** `/collections/all` → **Save**.

**Line-by-Line Plain-English Walkthrough:**
- `{{ page_title }}`: Outputs the dynamic SEO title you set in Shopify Admin (e.g., `"Classic Linen Shirt"`).
- `{%- if current_tags %}` & `{%- if current_page != 1 %}`: Appends the active tag or page number (`– Page 2`) so paginated collection pages have unique `<title>` tags.
- `{%- unless page_title contains shop.name %}`: Appends `– VELORA` at the end only if the title doesn't already include your store name.
- `<meta name="description" content="{{ page_description | escape }}">`: Prints the search snippet description, using `| escape` so quotes in your text never break the HTML attribute.
- `<link rel="canonical" href="{{ canonical_url }}">`: Tells Google the single authoritative URL for the current page, preventing duplicate-content penalties across collection-scoped or UTM URLs.
- `<meta property="og:...">`: Open Graph tags sharing the clean canonical URL, title, and type when shoppers paste your link into WhatsApp, Slack, or Instagram.
- `{% for group in robots.default_groups %}`: Preserves all of Shopify's built-in crawler protections (`/admin`, `/cart`, `/checkout`, `sitemap.xml`) while safely injecting `Disallow: /collections/*+*` on its own line under `User-agent: *` to save crawl budget on multi-tag filter URLs.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `layout/theme.liquid` and verify `<title>`, `<meta name="description">`, `<link rel="canonical" href="{{ canonical_url }}">`, and Open Graph tags appear once inside `<head>`.
2. Visit `/sitemap.xml` and `/robots.txt` on VELORA in your browser to inspect Shopify's auto-generated sitemaps and crawler rules.
3. In **Shopify Admin → Products**, open 3 products, scroll to the **Search engine listing** card at the bottom, click **Edit**, write a concise **Page title** (`< 60` characters) and **Meta description** (`< 155` characters), and click **Save**.
4. Create a 301 Redirect (`/summer-sale` → `/collections/all`) in **Content → Menus → View URL redirects** and visit `/summer-sale` with DevTools Network open to verify HTTP `301`.

**Expected Output / How to Verify It Worked:**
- Visiting `/summer-sale` automatically redirects (`301`) to `/collections/all`.
- Viewing Page Source on `/collections/all/products/linen-shirt` shows `<link rel="canonical" href="https://.../products/linen-shirt">`.

#### 3b. Exact Expected Terminal / Browser Output
Visiting `/robots.txt` in your browser renders:
```text
User-agent: *
Disallow: /admin
Disallow: /cart
Disallow: /orders
Disallow: /checkouts/
Disallow: /checkout
Disallow: /collections/*+*
Sitemap: https://your-velora-store.myshopify.com/sitemap.xml
```
And in DevTools **Network** (**Preserve log** checked) when visiting `/summer-sale`:
```text
Name          Status   Type       Location
summer-sale   301      document   /collections/all
all           200      document   —
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Customize `templates/robots.txt.liquid` safely.
1. Create `templates/robots.txt.liquid` using the complete code in Section 2.
2. Visit `/robots.txt` and confirm all default rules (`/admin`, `/cart`, `/checkout`) AND `Disallow: /collections/*+*` appear on separate lines.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Create `templates/robots.txt.liquid`** in your VELORA theme with the exact Liquid code from Section 2 (notice `{{ 'Disallow: /collections/*+*' }}` sits flush at column 1 without `{%-` stripping the preceding newline, ensuring it prints on its own line).
2. **Push/Save & Verify:**
   - Open `https://your-velora-store.myshopify.com/robots.txt` in your browser.
   - Confirm the output still includes `Disallow: /admin`, `Disallow: /cart`, `Disallow: /checkout`, `Sitemap: https://.../sitemap.xml`, AND your new line `Disallow: /collections/*+*` under `User-agent: *`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Creating a blank `robots.txt.liquid` without `robots.default_groups`, exposing `/checkout` or `/admin` to crawlers.  
  **Fix:** Always preserve `{% for group in robots.default_groups %}`!
- **Mistake:** Deleting an old product without adding a 301 redirect.  
  **Fix:** Always redirect discontinued URLs to the closest replacement or parent collection.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Canonical Tag in DevTools Console:**
   - Visit a collection-scoped product URL like `/collections/all/products/your-product-handle`, open **Console**, and run:
     ```javascript
     console.log('Canonical:', document.querySelector('link[rel="canonical"]')?.href);
     ```
   - Confirm it prints `https://.../products/your-product-handle` (without `/collections/all`).
2. **Verify 301 Redirect Status in Network Tab:**
   - Open DevTools → **Network** → check **Preserve log** → filter by **Doc**.
   - Visit `/summer-sale` in the address bar: confirm the first row shows `/summer-sale` with **Status `301`** and redirects to `/collections/all` (**Status `200`**).
3. **Verify `/robots.txt` and `/sitemap.xml`:**
   - Open `/robots.txt` directly in the browser and check that `Disallow: /collections/*+*` sits on its own clean line (not glued onto the end of the previous rule) and `Disallow: /checkout` is still present.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** During store redesigns or migrations, missing 301 redirects, broken canonical tags, or misconfigured `robots.txt.liquid` files can wipe out years of organic Google traffic overnight—clients rely on technical Shopify developers to protect their search rankings.
- **3-Question Quick Quiz:**
  1. Why does `<link rel="canonical" href="{{ canonical_url }}">` matter on Shopify stores?
  2. What catastrophic mistake happens if you create `templates/robots.txt.liquid` without `{% for group in robots.default_groups %}`?
  3. Why should you create a **301 Redirect** when discontinuing or renaming a product URL?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify can serve the same product at `/products/shirt` and `/collections/summer/products/shirt`; the canonical tag tells Google which single master URL to index so you aren't penalized for duplicate content.
2. You wipe out Shopify's default crawler blocks, exposing `/admin`, `/cart`, and `/checkout` to search engines.
3. A 301 permanently forwards shoppers and ~90–99% of SEO link equity to the replacement URL instead of a dead `404` page.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Canonicals & Redirects)** | Collection-scoped product URLs emit a canonical `<link>` pointing to `/products/...` and `/summer-sale` returns HTTP `301` → `/collections/all` | Run `document.querySelector('link[rel="canonical"]')?.href` in Console and verify `301` in Network (Preserve log) |
| **Mobile & Threshold Check** | `/robots.txt` preserves `robots.default_groups` (`/admin`, `/cart`, `/checkout` disallowed) plus `Disallow: /collections/*+*` on its own line | Open `/robots.txt` directly in the browser and verify `/sitemap.xml` returns valid XML |
| **Edge Case (Missing Meta Description)** | Homepage, Products, and Collections each output a unique `<title>` and escaped `<meta name="description">` without blank tags | Run Lighthouse SEO audit or inspect `<head>` in DevTools Elements on Home, Collection, and PDP |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 88: Configure canonical tags, robots.txt.liquid, and 301 redirects"
```

#### 6. End-of-Day Checklist
- [ ] Verified `<link rel="canonical" href="{{ canonical_url }}">`, `<title>`, and `<meta name="description">` in `theme.liquid`.
- [ ] Inspected `/sitemap.xml` and `/robots.txt` on VELORA.
- [ ] Configured SEO titles/descriptions on products and tested a live 301 Redirect.

---

### Day 89 — Structured Data (JSON-LD): `Product`, `Offer`, `BreadcrumbList` & `Organization`

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand how Google Rich Results work, `schema.org` types (`Organization`, `Product`, `Offer`, `BreadcrumbList`), and why Shopify's `| json` filter prevents broken JSON syntax.
- **0:40–1:00 (20m Official Docs):** Read Google's [Product Structured Data](https://developers.google.com/search/docs/appearance/structured-data/product) and Shopify's [`| json`](https://shopify.dev/docs/api/liquid/filters/json) filter docs.
- **1:00–2:40 (100m Build):** Check Horizon for existing JSON-LD (to avoid duplicates), create `snippets/velora-structured-data.liquid`, render it in `layout/theme.liquid`, and validate with **Google Rich Results Test**.
- **2:40–3:20 (40m Solo Practice):** Upgrade `offers` to support an array of all `product.variants` and re-validate in Rich Results Test.
- **3:20–3:45 (25m Debug & Test):** Test both an in-stock product and an out-of-stock variant to verify `InStock` vs. `OutOfStock` and dollar formatting (`divided_by: 100.0`).
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(seo): add validated Product, Offer, BreadcrumbList, and Organization JSON-LD"`).

**Files & Tools Needed Today:**
- **Theme Files:** `snippets/velora-structured-data.liquid` (new) and `layout/theme.liquid`.
- **Testing Tool:** [Google Rich Results Test](https://search.google.com/test/rich-results) (**Code** tab).
- **DevTools / Browser:** **View Page Source** (`Ctrl+U`) and Chrome DevTools **Console**.

#### 1. Plain-English Explanation & Key Terms Glossary
When you search Google for a product, notice how some results show **Price (`$65.00`), Availability (`In stock`), Star Ratings (`★★★★☆ 4.9`), and Breadcrumbs (`Home > Tops > Linen Shirt`)** right inside Google? Those are **Rich Results**, powered by **JSON-LD Structured Data**—a hidden `<script type="application/ld+json">` block that speaks directly to Google in `schema.org` format.

**Key Terms Glossary:**
- **JSON-LD:** JavaScript Object Notation for Linked Data—Google's preferred format for structured data.
- **Rich Results:** Enhanced Google search listings displaying price, stock status, ratings, and breadcrumbs.
- **`| json` Filter:** Liquid filter that safely wraps strings in quotes and escapes HTML/quotes/newlines so JSON never breaks.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Liquid Product Data] --> [| json & divided_by: 100.0] --> [<script type="application/ld+json">] --> [Google Rich Results]
```
Think of JSON-LD as a nutrition label on the back of a cereal box, written specifically for Google's robots. Shoppers never see it on the page, but Google reads it to know the exact price, stock status, and breadcrumb path so it can show rich details right in search results.

#### 2. Real Example / Code / Exact Clicks
**Complete `snippets/velora-structured-data.liquid` (All 4 Schema Types + Multi-Variant `Offer` Array):**
```liquid
{%- if request.page_type == 'index' -%}
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": {{ shop.name | json }},
    "url": {{ request.origin | json }}
    {%- if settings.logo != blank -%}
      ,"logo": {{ settings.logo | image_url: width: 600 | prepend: 'https:' | json }}
    {%- endif -%}
  }
  </script>
{%- endif -%}

{%- if request.page_type == 'product' -%}
  {%- assign current_variant = product.selected_or_first_available_variant -%}
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": {{ product.title | json }},
    "url": {{ request.origin | append: product.url | json }},
    "description": {{ product.description | strip_html | truncate: 500 | json }},
    {%- if product.media.size > 0 -%}
      "image": [
        {%- for media in product.media limit: 5 -%}
          {{ media.preview_image | image_url: width: 1200 | prepend: 'https:' | json }}{% unless forloop.last %},{% endunless %}
        {%- endfor -%}
      ],
    {%- endif -%}
    "brand": {
      "@type": "Brand",
      "name": {{ product.vendor | default: shop.name | json }}
    },
    "sku": {{ current_variant.sku | default: current_variant.id | json }},
    "offers": [
      {%- for variant in product.variants -%}
        {
          "@type": "Offer",
          "name": {{ variant.title | json }},
          "sku": {{ variant.sku | default: variant.id | json }},
          "url": {{ request.origin | append: variant.url | json }},
          "priceCurrency": {{ cart.currency.iso_code | json }},
          "price": {{ variant.price | divided_by: 100.0 | json }},
          "availability": "https://schema.org/{% if variant.available %}InStock{% else %}OutOfStock{% endif %}"
        }{% unless forloop.last %},{% endunless %}
      {%- endfor -%}
    ]
  }
  </script>

  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": {{ request.origin | json }}
      }
      {%- if collection -%}
      ,{
        "@type": "ListItem",
        "position": 2,
        "name": {{ collection.title | json }},
        "item": {{ request.origin | append: collection.url | json }}
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": {{ product.title | json }},
        "item": {{ request.origin | append: product.url | json }}
      }
      {%- else -%}
      ,{
        "@type": "ListItem",
        "position": 2,
        "name": {{ product.title | json }},
        "item": {{ request.origin | append: product.url | json }}
      }
      {%- endif -%}
    ]
  }
  </script>
{%- endif -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- if request.page_type == 'index' -%}` → `"@type": "Organization"`: Outputs your store's brand name, URL, and logo only on the Homepage so Google knows who owns the site.
- `{{ shop.name | json }}`: The `| json` filter automatically wraps strings in double quotes and escapes special characters (`"`, `\n`) so your JSON never breaks.
- `{{ product.description | strip_html | truncate: 500 | json }}`: Strips `<p>` / `<ul>` HTML tags from the product description, trims it to 500 characters, and formats it as a safe JSON string.
- `"image": [ {%- for media in product.media limit: 5 -%} ... ]`: Outputs up to 5 product images with `prepend: 'https:'` (because Shopify's `image_url` starts with `//cdn.shopify.com/...` and Google requires full `https://` URLs).
- `"brand": { "@type": "Brand", "name": {{ product.vendor | default: shop.name | json }} }`: Uses the product's vendor, falling back to `shop.name` if vendor is empty.
- `"offers": [ {%- for variant in product.variants -%} ... ]`: Loops through every size/color variant so Google sees each variant's `sku`, `url`, `priceCurrency`, decimal dollar `price` (`divided_by: 100.0` converts `6500` cents to `65.0`), and live `InStock` / `OutOfStock` availability.
- `{% unless forloop.last %},{% endunless %}`: Adds a comma between array items and omits the trailing comma after the last item so JSON stays 100% valid.
- `"@type": "BreadcrumbList"`: Lists the page hierarchy (`Home` → `Collection` → `Product`) with `position: 1, 2, 3` so Google can display clean breadcrumb links under your search title.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Search your theme in VS Code (`Ctrl+Shift+F`) for `application/ld+json` or `structured_data` so you know if Horizon already outputs a `Product` schema (if so, replace or disable the duplicate so only one `Product` JSON-LD block exists).
2. Create `snippets/velora-structured-data.liquid` with the complete code in Section 2 and render it inside `layout/theme.liquid` right before `</head>`:
   ```liquid
   {% render 'velora-structured-data' %}
   ```
3. Open a VELORA PDP → right-click → **View Page Source** (`Ctrl+U`) → copy the full HTML (`Ctrl+A`, `Ctrl+C`).
4. Go to **Google Rich Results Test** ([search.google.com/test/rich-results](https://search.google.com/test/rich-results)) → click the **Code** tab → paste the HTML → click **Test Code**.

**Expected Output / How to Verify It Worked:**
- Google Rich Results Test shows green checkmarks for **Product snippets**, **Merchant listings**, and **Breadcrumbs** with `0` critical errors and exact dollar prices (`65.0`, not `6500`).

#### 3b. Exact Expected Terminal / Browser Output
In **Google Rich Results Test** (**Code** tab), the result panel displays:
```text
3 valid items detected
✔ Breadcrumbs        1 valid item detected (0 errors)
✔ Merchant listings  1 valid item detected (0 errors)
✔ Product snippets   1 valid item detected (0 errors)
```
And in DevTools **Console**, parsing the `<script type="application/ld+json">` tag logs:
```javascript
{
  "@type": "Product",
  "name": "Classic Linen Shirt",
  "offers": [
    { "@type": "Offer", "priceCurrency": "USD", "price": 65, "availability": "https://schema.org/InStock" }
  ]
}
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Verify multi-variant `InStock` vs. `OutOfStock` behavior in Rich Results Test.
1. Set 1 variant of a VELORA test product to `0` inventory (with "Continue selling when out of stock" unchecked) and keep another variant in stock.
2. View Page Source, paste into **Google Rich Results Test → Code**, and confirm the sold-out variant outputs `"availability": "https://schema.org/OutOfStock"` while the available variant outputs `"InStock"`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Set Variant Stock in Shopify Admin:**
   - Open a multi-variant VELORA product (e.g., Sizes `S`, `M`, `L`).
   - Set Size `S` inventory to `0` (and confirm **Continue selling when out of stock** is unchecked). Keep `M` and `L` at `10`. Click **Save**.
2. **Inspect & Validate:**
   - Open the PDP in Chrome, press `Ctrl+U` (**View Page Source**), copy all HTML, and paste into [search.google.com/test/rich-results](https://search.google.com/test/rich-results) (**Code** tab).
   - Expand **Product snippets / Merchant listings**: confirm multiple `Offer` entries appear, Size `S` shows `OutOfStock`, Sizes `M`/`L` show `InStock`, prices are decimal dollars (`65.0`), and there are `0` JSON syntax errors.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Outputting `price: {{ current_variant.price }}` (`6500` cents) instead of `| divided_by: 100.0` (`65.0`).  
  **Fix:** Google expects dollars (`65.00`), not cents!
- **Mistake:** Using `"{{ product.description }}"` without `| strip_html | json`.  
  **Fix:** Always use `| strip_html | json`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Valid JSON-LD Parsing in DevTools Console:**
   - Open any VELORA PDP, press `F12` → **Console**, and run:
     ```javascript
     document.querySelectorAll('script[type="application/ld+json"]').forEach((el, i) => {
       try { console.log(`JSON-LD #${i + 1}:`, JSON.parse(el.textContent)); }
       catch (e) { console.error(`JSON-LD #${i + 1} SYNTAX ERROR:`, e); }
     });
     ```
   - Confirm every block parses with zero syntax errors and there is only **1** `Product` block (no duplicate theme schema).
2. **Verify Google Rich Results Test:**
   - View Page Source (`Ctrl+U`) → Copy all (`Ctrl+A`, `Ctrl+C`) → paste into [search.google.com/test/rich-results](https://search.google.com/test/rich-results) (**Code** tab).
   - Confirm **Product snippets**, **Merchant listings**, and **Breadcrumbs** show green checkmarks, `0` critical errors, and dollar prices (e.g., `65.0`, not `6500`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Valid `Product`, `Offer`, and `BreadcrumbList` JSON-LD unlocks Google Rich Results (price, stock status, and breadcrumbs right in search listings), increasing organic click-through rate without paying for ads—and fixing broken or duplicate theme schema is a common SEO audit win.
- **3-Question Quick Quiz:**
  1. Why must `current_variant.price` be piped through `| divided_by: 100.0 | json` inside JSON-LD?
  2. What happens if you interpolate `{{ product.description }}` directly into JSON-LD without `| strip_html | json`?
  3. Why should you search the theme for existing `application/ld+json` blocks before adding `velora-structured-data.liquid`?

<details>
<summary>Check Quiz Answers</summary>

1. Shopify stores prices in cents (`6500`), whereas `schema.org` / Google expects decimal dollars (`65.0`).
2. Raw HTML tags, unescaped quotes, and newlines inside the description will break JSON syntax and fail Google Rich Results validation.
3. To avoid outputting duplicate `Product` schemas, which can cause conflicting structured-data warnings in Google Search Console.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Valid JSON-LD)** | Exactly 1 `Product` schema (plus `Organization` and `BreadcrumbList`) parses cleanly with decimal dollar prices (`65.0`, not `6500`) | Run `JSON.parse` over all `script[type="application/ld+json"]` blocks in Console and test View Source in Google Rich Results Test |
| **Mobile & Threshold Check** | Multi-variant PDP outputs accurate `InStock` / `OutOfStock` availability per `Offer` (`Size S = 0` → `OutOfStock`, `M/L = 10` → `InStock`) | Set one variant to `0` inventory (continue selling unchecked) and inspect `Offer` availability in Rich Results Test |
| **Edge Case (HTML/Quotes in Description)** | Product descriptions containing `<p>`, newlines, or `"` quotes serialize safely via `| strip_html | json` without breaking JSON syntax | Add quotes/HTML to a test product description and confirm `JSON.parse` throws `0` syntax errors |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 89: Add Product, Offer, BreadcrumbList, and Organization JSON-LD schema"
```

#### 6. End-of-Day Checklist
- [ ] Valid `Organization`, `Product` (`Offer` array), and `BreadcrumbList` JSON-LD implemented without duplicates.
- [ ] Passed **Google Rich Results Test** with zero errors.

---

### Day 90 — Image Alt Text, Internal Linking, Duplicate Collection URLs & Search Console

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand why `| within: collection` creates duplicate URLs, why `<h1>` belongs only once per page, and how **Google Search Console (GSC)** monitors indexing.
- **0:40–1:00 (20m Official Docs):** Read Google's [Image SEO Best Practices](https://developers.google.com/search/docs/appearance/google-images).
- **1:00–2:40 (100m Build):** Search VELORA for `within: collection` and replace with `{{ product.url }}`, audit `<h1` tags across all templates, add descriptive `alt` text to 5+ products + Liquid fallbacks, and add PDP breadcrumbs.
- **2:40–3:20 (40m Solo Practice):** Run Lighthouse **SEO** & **Accessibility** audits on Home, Collection, and PDP until SEO reaches `95–100`.
- **3:20–3:45 (25m Debug & Test):** Inspect `document.querySelectorAll('h1')` in Console on every template to confirm length is `1`.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(seo): remove collection-scoped URLs, fix H1 hierarchy, and add alt fallbacks"`).

**Files & Tools Needed Today:**
- **Theme Files:** `snippets/velora-product-card.liquid` (or `snippets/product-card.liquid`), `sections/header.liquid`, `sections/main-product.liquid`, and `snippets/velora-breadcrumbs.liquid` (new).
- **Shopify Admin Pages:** **Products** (product image alt text) and **Online Store → Preferences** (homepage meta description).
- **DevTools & Lighthouse:** Chrome DevTools **Console** and Incognito **Lighthouse** (**SEO** + **Accessibility**).

#### 1. Plain-English Explanation & Key Terms Glossary
Three silent SEO killers on Shopify themes:
1. **Duplicate Collection-Scoped Product URLs (`| within: collection`):** Generates `/collections/summer/products/linen-shirt` instead of `/products/linen-shirt`. Linking directly to `{{ product.url }}` concentrates internal link authority on the canonical URL.
2. **Missing Image Alt Text:** Screen readers and Google Image Search rely on `alt="Cream Linen Button-Down Shirt"`.
3. **Heading Hierarchy (`H1` → `H2` → `H3`):** Every page should have **exactly one `<h1>`** (never use `<h1>` for a navbar logo!).

**Key Terms Glossary:**
- **Internal Linking:** Links between pages on your own store that help Google discover products and understand hierarchy.
- **Alt Text:** Descriptive text attribute (`alt="..."`) for screen readers and image search.
- **Google Search Console (GSC):** Free Google tool for submitting `sitemap.xml` and monitoring search clicks, indexing, and `404` errors.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Clean product.url] + [One <h1> per page] + [Descriptive alt="..."] --> [Lighthouse SEO 95-100]
```
Think of a webpage like a newspaper article: it should have one big headline (`<h1>`), clear subheadings (`<h2>`), and captions (`alt` text) on every photo so both blind readers and Google understand the story. Removing `| within: collection` makes sure every link points straight to the article's one true address instead of creating confusing duplicate paths.

#### 2. Real Example / Code / Exact Clicks
**Complete `snippets/velora-product-card.liquid` (Canonical URLs, Alt Fallbacks & Zero-CLS Media):**
```liquid
{%- comment -%}
  Canonical, accessible product card snippet.
  Usage: {% render 'velora-product-card', card_product: product %}
{%- endcomment -%}

{%- if card_product and card_product != blank -%}
  {%- assign img_alt = card_product.featured_media.alt | default: card_product.title | escape -%}

  <article class="velora-product-card">
    <a
      href="{{ card_product.url }}"
      class="velora-product-card__media-link"
      aria-label="View {{ card_product.title | escape }}"
    >
      <div class="velora-product-card__media">
        {%- if card_product.featured_media -%}
          {{
            card_product.featured_media
            | image_url: width: 800
            | image_tag:
              widths: '240, 375, 550, 750',
              sizes: '(min-width: 990px) 25vw, 50vw',
              loading: 'lazy',
              alt: img_alt
          }}
        {%- else -%}
          {{ 'product-1' | placeholder_svg_tag: 'velora-product-card__placeholder' }}
        {%- endif -%}
      </div>
    </a>

    <div class="velora-product-card__info">
      <h2 class="velora-product-card__title">
        <a href="{{ card_product.url }}" class="velora-product-card__link">
          {{ card_product.title | escape }}
        </a>
      </h2>
      <p class="velora-product-card__price">
        {{ card_product.price | money }}
      </p>
    </div>
  </article>
{%- endif -%}
```

**Complete `snippets/velora-breadcrumbs.liquid`:**
```liquid
<nav class="velora-breadcrumbs" aria-label="Breadcrumb">
  <a href="{{ routes.root_url }}">Home</a>
  {%- if collection -%}
    <span aria-hidden="true"> / </span>
    <a href="{{ collection.url }}">{{ collection.title | escape }}</a>
  {%- endif -%}
  <span aria-hidden="true"> / </span>
  <span aria-current="page">{{ product.title | escape }}</span>
</nav>
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- assign img_alt = card_product.featured_media.alt | default: card_product.title | escape -%}`: Uses the custom descriptive alt text from Shopify Admin when available, and falls back to the escaped product title so no product image ever ships with a missing `alt`.
- `<a href="{{ card_product.url }}" ... aria-label="View {{ card_product.title | escape }}">`: Links directly to the clean canonical `/products/...` URL (never `| within: collection`) and gives screen readers clear link text.
- `sizes: '(min-width: 990px) 25vw, 50vw'`: Tells the browser each card takes `25%` of screen width on a 4-column desktop grid and `50%` on a 2-column mobile grid, so phones download small `240px`/`375px` thumbnails.
- `<h2 class="velora-product-card__title">`: Uses `<h2>` for grid cards (never `<h1>`), keeping the page's single `<h1>` reserved for the collection title.
- `<nav class="velora-breadcrumbs" aria-label="Breadcrumb">`: Provides an accessible breadcrumb trail (`Home / Collection / Product`) with `aria-current="page"` on the active product name.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In VS Code, search (`Ctrl+Shift+F`) for `within: collection` across `snippets/` and `sections/`, and replace `{{ product.url | within: collection }}` with `{{ product.url }}` (or use `snippets/velora-product-card.liquid`).
2. Search (`Ctrl+Shift+F`) for `<h1` across `sections/`: confirm `sections/header.liquid` uses `<span>` or `<a>` (never `<h1>`) for the store logo, and each template (`index`, `collection`, `product`) outputs exactly one `<h1>`.
3. In **Shopify Admin → Products**, add descriptive `alt` text to images on 5+ products (click an image → **Add alt text** → **Save**), and use `product.featured_media.alt | default: product.title | escape` in Liquid.
4. Create `snippets/velora-breadcrumbs.liquid` and render it at the top of `sections/main-product.liquid` with `{% render 'velora-breadcrumbs' %}`.

**Expected Output / How to Verify It Worked:**
- Running `document.querySelectorAll('h1').length` in DevTools Console returns `1` on Home, Collection, and PDP.
- Clicking any product card from a collection opens `/products/...` directly.

#### 3b. Exact Expected Terminal / Browser Output
Running the `h1` and `alt` check in Chrome DevTools **Console** on `/collections/all` outputs:
```javascript
{
  h1Count: 1,
  h1Text: ["All Products"],
  missingAltCount: 0
}
```
And Incognito Mobile Lighthouse displays:
```text
SEO: 100   |   0 images missing [alt]   |   Document has a meta description ✔
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Achieve `100/100` Lighthouse SEO.
1. Run Lighthouse on Home, Collection, and PDP with **SEO** and **Accessibility** checked.
2. Fix any flagged items (missing `alt`, non-crawlable links, small tap targets) until **SEO = 95–100**.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Run Mobile Lighthouse (SEO + Accessibility)** in Incognito on Home, Collection, and PDP.
2. **Fix the 4 Most Common Lighthouse SEO/A11y Flags:**
   - **Image elements do not have `[alt]` attributes:** Add `alt: img_alt` (with `| default: product.title | escape`) to every `image_tag` or `<img>`.
   - **Links do not have descriptive text:** Replace generic `"Click here"` or `"Read more"` with `"Shop {{ collection.title }}"` or add `aria-label="View {{ product.title | escape }}"`.
   - **Document does not have a meta description:** Ensure `{% if page_description %}<meta name="description" content="{{ page_description | escape }}">{% endif %}` is populated by setting descriptions in **Shopify Admin → Online Store → Preferences** (Homepage) and **Search engine listing** (Products/Collections).
   - **Tap targets are not sized appropriately:** Ensure links/buttons meet `≥ 44×44px` on mobile.
3. **Re-run Lighthouse:** Confirm **SEO** scores `95–100` across all 3 templates.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Making the header logo `<h1>` AND the product title `<h1>`.  
  **Fix:** Keep the logo as `<span>` inside `<a>`.
- **Mistake:** Keyword-stuffing alt text (`"best cheap shirt buy online 2026"`).  
  **Fix:** Describe the photo naturally for a human.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `<h1>` Count and Alt Attributes in Console:**
   - Run this snippet in Chrome DevTools **Console** on Home, Collection, and PDP:
     ```javascript
     const h1s = document.querySelectorAll('h1');
     const missingAlt = [...document.querySelectorAll('img')].filter(img => !img.hasAttribute('alt'));
     console.log({ h1Count: h1s.length, h1Text: [...h1s].map(h => h.textContent.trim()), missingAltCount: missingAlt.length });
     ```
   - Confirm `h1Count` is `1` and `missingAltCount` is `0`.
2. **Verify Canonical Card Links:**
   - On `/collections/all`, hover over any product card and confirm the browser's bottom-left URL preview starts with `/products/...` (not `/collections/all/products/...`).
3. **Verify Lighthouse SEO Score:**
   - Run Incognito Mobile Lighthouse with **SEO** checked and confirm `95–100` on Home, Collection, and PDP.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Many Shopify themes ship with `| within: collection` on product cards and `<h1>` tags on header logos—fixing internal canonical linking, heading hierarchy, and automated `alt` fallbacks cleans up site-wide SEO hygiene in under an hour.
- **3-Question Quick Quiz:**
  1. Why should you remove `| within: collection` from product card links?
  2. How many `<h1>` elements should each page have, and why should the header logo never be one?
  3. How does `product.featured_media.alt | default: product.title | escape` improve accessibility and Image SEO?

<details>
<summary>Check Quiz Answers</summary>

1. `| within: collection` generates collection-scoped URLs (`/collections/.../products/...`), diluting internal link equity across duplicate paths instead of pointing directly to the canonical `/products/...` URL.
2. **Exactly one `<h1>`** per page, representing the main page topic; putting `<h1>` on the navbar logo creates multiple `<h1>`s on every page and weakens heading hierarchy.
3. It uses custom descriptive `alt` text when present and safely falls back to the escaped product title so no product image ever ships with an empty `alt`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (Canonical Links & H1)** | Every page has `h1Count === 1`, header logo uses `<span>`, and product cards link directly to `/products/...` without `within: collection` | Run the Console `h1` + `img[alt]` check and hover product cards on `/collections/all` to confirm `/products/...` URLs |
| **Mobile & Threshold Check** | Mobile Lighthouse SEO score is `95–100` across Home, Collection, and PDP with tap targets `>= 44x44px` | Run Incognito Mobile Lighthouse with **SEO** enabled on all 3 templates |
| **Edge Case (Missing Image Alt Text)** | Images without custom alt metadata render `product.title | escape` via Liquid fallback so `missingAltCount === 0` | Check a product image with blank alt in Admin and verify `img.hasAttribute('alt')` is `true` in DevTools |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 90: Fix canonical card links, H1 hierarchy, and image alt fallbacks"
```

#### 6. End-of-Day Checklist
- [ ] Removed `| within: collection` from product card links so internal links are canonical.
- [ ] Verified single `<h1>` per page and proper `H2`/`H3` hierarchy.
- [ ] All product and section images have meaningful `alt` text with Liquid fallbacks.
- [ ] Lighthouse SEO score is **95–100** across Home, Collection, and PDP.

---

### Day 91 — Review & Verify: Finalize All 3 VELORA Case Studies

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Review all 3 VELORA Case Studies (PDP CRO, Mobile CRO, Speed & SEO) for consistency and honest metric labeling.
- **0:40–1:00 (20m Official Docs):** Double-check Google Rich Results Test and Lighthouse scoring criteria.
- **1:00–2:40 (100m Build):** Run final Incognito Mobile Lighthouse audits on Home, Collection, and PDP; update `docs/case-studies/Speed-Case-Study.md` with exact post-edit numbers; organize `docs/case-studies/`.
- **2:40–3:20 (40m Solo Practice):** Perform a 60-second hiring-manager self-review of all 3 case studies.
- **3:20–3:45 (25m Debug & Test):** Re-run Google Rich Results Test on PDP and check Console for zero errors across all templates.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "docs(portfolio): finalize all 3 VELORA CRO, Speed, and SEO case studies"`).

**Files & Tools Needed Today:**
- **Workspace Files:** `docs/case-studies/CRO-Case-Studies.md`, `docs/case-studies/Speed-Baseline.md`, `docs/case-studies/Speed-Case-Study.md`, and `docs/case-studies/images/`.
- **Testing Tools:** Incognito Chrome **Lighthouse** (Mobile), [Google Rich Results Test](https://search.google.com/test/rich-results), and VS Code Markdown Preview (`Ctrl+Shift+V`).

#### 1. Plain-English Explanation & Key Terms Glossary
You now have **3 complete, real-world portfolio case studies** built on VELORA:
1. **Case Study 1:** PDP Redesign & Trust Signals (CRO)
2. **Case Study 2:** Mobile CRO, Sticky ATC & Cart Drawer Optimization
3. **Case Study 3:** Core Web Vitals, Speed Optimization & Technical SEO

Today is about polishing the numbers, verifying every screenshot was captured *after* your final edit, and ensuring zero broken links or console errors remain.

**Key Terms Glossary:**
- **Regression:** When a later code change accidentally breaks an earlier speed or UX improvement—why final verification always happens *after* the last edit.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Final Code Edit] --> [Incognito Lighthouse + Console Script + Rich Results] --> [3 Verified Case Studies]
```
Think of today like doing a final walkthrough before handing the keys of a newly renovated house to the buyer. You test every light switch, faucet, and door *after* the painters finish so you know nothing was accidentally bumped or broken along the way.

#### 2. Real Example / Code / Exact Clicks
**1. Runnable Final Post-Edit Audit Script (Paste in DevTools Console on Home, Collection, and PDP):**
```javascript
(() => {
  const h1s = [...document.querySelectorAll('h1')];
  const imgs = [...document.querySelectorAll('img')];
  const missingAlt = imgs.filter((img) => !img.hasAttribute('alt'));
  const firstMainImg = document.querySelector('main img');
  const canonical = document.querySelector('link[rel="canonical"]')?.href || 'MISSING';
  const jsonLdResults = [...document.querySelectorAll('script[type="application/ld+json"]')].map(
    (el, idx) => {
      try {
        const parsed = JSON.parse(el.textContent);
        return `#${idx + 1}: ${parsed['@type'] || 'OK'}`;
      } catch (err) {
        return `#${idx + 1}: INVALID (${err.message})`;
      }
    }
  );

  console.log('=== VELORA Final SEO & CWV Check ===', {
    path: location.pathname,
    h1Count: h1s.length,
    missingAltCount: missingAlt.length,
    lcpImgFetchPriority: firstMainImg?.fetchPriority || 'N/A',
    lcpImgLoading: firstMainImg?.loading || 'N/A',
    canonical,
    jsonLdSchemas: jsonLdResults,
  });
})();
```

**2. Complete `docs/case-studies/Speed-Case-Study.md` Final Portfolio Template:**
```markdown
# Case Study 3: VELORA Core Web Vitals, Speed & Technical SEO

**Store:** VELORA (`velora-fashion-dev.myshopify.com`)  
**Environment:** Chrome Incognito · Lighthouse Mobile (Navigation Default)

## 1. Before vs. After Results (Measured Post-Edit)
| Template | Metric | Before (Day 85) | After (Day 91) | Delta |
| :--- | :--- | :--- | :--- | :--- |
| Home (`/`) | Mobile Perf | `00` | `00` | `+00` |
| Home (`/`) | LCP / CLS | `0.0s` / `0.00` | `0.0s` / `0.00` | `-0.0s` |
| Collection | Mobile Perf | `00` | `00` | `+00` |
| PDP | Mobile Perf | `00` | `00` | `+00` |
| PDP | LCP / CLS / SEO | `0.0s` / `0.00` / `00` | `0.0s` / `0.00` / `100` | `Verified` |

## 2. Technical Optimizations Shipped
- **LCP & Images:** `fetchpriority="high"` + `loading="eager"` via `section.index == 1` (`sections/velora-hero.liquid`) and `forloop.first` (`snippets/velora-product-media.liquid`).
- **Zero-CLS Layout:** Explicit `aspect-ratio: 4 / 5` and `16 / 9` media containers plus `.velora-shipping-bar { min-height: 56px; }` in `assets/base.css`.
- **Non-Blocking Assets:** `defer` on theme JS, `font_display: 'swap'`, `preconnect` to `cdn.shopify.com`, and `request.page_type` route gating in `layout/theme.liquid`.
- **Technical SEO & JSON-LD:** Canonical `product.url` links (`snippets/velora-product-card.liquid`), safe `templates/robots.txt.liquid`, and validated `Organization`, `Product` (`Offer` array), and `BreadcrumbList` schemas (`snippets/velora-structured-data.liquid`).

## 3. After Screenshots
- ![Home After](images/lighthouse-home-after.png)
- ![Collection After](images/lighthouse-collection-after.png)
- ![PDP After](images/lighthouse-pdp-after.png)
```

**Line-by-Line Plain-English Walkthrough:**
- `const h1s = [...document.querySelectorAll('h1')];`: Confirms every template has `h1Count: 1` (never `0` and never `2+`).
- `const missingAlt = imgs.filter(...)`: Scans every rendered image on the page to verify `missingAltCount: 0`.
- `lcpImgFetchPriority` & `lcpImgLoading`: Verifies your top main image still has `fetchPriority: "high"` and `loading: "eager"` after all Day 86–90 edits.
- `jsonLdResults`: Parses every `<script type="application/ld+json">` block on the page so you catch any accidental Liquid comma or quote typo immediately.
- **Before vs. After Results Table:** Pairs your Day 85 baseline with your final Day 91 post-edit scores so hiring managers can verify real, non-regressed improvements at a glance.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run one final **Incognito Mobile Lighthouse** audit on Home, Collection, and PDP *after* all Day 86–90 edits, and fill in `docs/case-studies/Speed-Case-Study.md` with your **exact** observed numbers alongside the saved "After" screenshots.
2. Run the Final SEO & CWV Check Console script on Home, Collection, and PDP.
3. Re-run **Google Rich Results Test** on your PDP HTML to confirm `Product`, `Offer` array, and `BreadcrumbList` pass with `0` errors.
4. Organize `docs/case-studies/` so every Markdown file (`CRO-Case-Studies.md`, `Speed-Baseline.md`, `Speed-Case-Study.md`) has working relative image links (`images/...png`).

**Expected Output / How to Verify It Worked:**
- All 3 Case Studies in `docs/case-studies/` have matching Before/After screenshots, exact post-edit Lighthouse metrics, and zero broken image links.

#### 3b. Exact Expected Terminal / Browser Output
Running the Final SEO & CWV Check script in Chrome DevTools **Console** on the PDP outputs:
```javascript
=== VELORA Final SEO & CWV Check === {
  path: "/products/classic-linen-shirt",
  h1Count: 1,
  missingAltCount: 0,
  lcpImgFetchPriority: "high",
  lcpImgLoading: "eager",
  canonical: "https://your-velora-store.myshopify.com/products/classic-linen-shirt",
  jsonLdSchemas: ["#1: Product", "#2: BreadcrumbList"]
}
```
And `git status` in your terminal shows `nothing to commit, working tree clean` once your case studies and screenshots are committed.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Peer-review your own portfolio.
1. Open `docs/case-studies/` and read it as a hiring manager with 60 seconds.
2. Confirm every claim is backed by a screenshot, code snippet, or real Lighthouse/Rich Results output—zero fluff, zero exaggerated numbers.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Run through this **60-Second Portfolio Audit Checklist** on `docs/case-studies/`:
1. **Broken Image Check:** Open `CRO-Case-Studies.md` and `Speed-Case-Study.md` in VS Code Markdown Preview (`Ctrl+Shift+V`). Every `![...](images/...)` screenshot must render cleanly.
2. **Honesty Check:** Scan for any unverified revenue/CR claims (`"+40% sales"`). Ensure all Case Study 1 & 2 claims state **Observed UX Metrics** (`≥ 44×44px`, `0` horizontal overflow, `0` page reloads) separately from **Target Live A/B Test KPIs**.
3. **Post-Edit Timestamp Check:** Confirm your Case Study 3 "After" Lighthouse numbers match the *final* commit after Day 90's SEO edits—not an older mid-week run.
4. **Code Proof Check:** Confirm each case study links or cites the exact VELORA files (`snippets/velora-pdp-trust.liquid`, `assets/velora-sticky-atc.js`, `snippets/velora-structured-data.liquid`).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Editing a theme section *after* taking screenshots and forgetting to re-run Lighthouse.  
  **Fix:** Always run final verification *after* your final code edit.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Final Post-Edit Checks Across All 3 Templates:**
   - Open Incognito Chrome → run **Mobile Lighthouse** on Home, Collection, and PDP, and verify zero **Console** errors on each page.
2. **Verify Markdown Image Links:**
   - Open each `.md` file in `docs/case-studies/` inside VS Code and press `Ctrl+Shift+V` (Markdown Preview) to visually confirm every Before/After screenshot loads with zero broken-image icons.
3. **Verify Clean Git History:**
   - Run `git status` and `git log -n 5 --oneline` in your terminal to confirm all Week 13 theme edits, screenshots, and case studies are cleanly committed.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Running final post-edit Lighthouse and Rich Results checks ensures later SEO or CRO tweaks didn't introduce a speed regression—and a polished, honest 3-case-study portfolio proves you can deliver CRO, Speed, and Technical SEO end-to-end.
- **3-Question Quick Quiz:**
  1. What is a **regression** in web performance, and how do you catch it before handoff?
  2. Why must Case Study 3's "After" screenshots and Lighthouse numbers be captured *after* Day 90's final edit?
  3. Which 3 deliverables make up your complete VELORA Phase 06 portfolio?

<details>
<summary>Check Quiz Answers</summary>

1. When a later code change accidentally re-introduces a speed or UX problem (like adding a render-blocking script or CLS shift); you catch it by running final Lighthouse and Console checks after the last edit.
2. Because any edits made between Day 87 and Day 90 (like adding breadcrumbs or JSON-LD) could change the final score—reports must reflect the actual final code.
3. **Case Study 1** (PDP Redesign & Trust Signals), **Case Study 2** (Mobile CRO, Sticky ATC & Cart Drawer), and **Case Study 3** (Core Web Vitals, Speed & Technical SEO).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Happy Path (All 3 Case Studies)** | `docs/case-studies/` renders all Before/After screenshots cleanly and cites exact VELORA files with honest Observed vs. Target KPIs | Open `CRO-Case-Studies.md` and `Speed-Case-Study.md` in VS Code Markdown Preview (`Ctrl+Shift+V`) |
| **Mobile & Threshold Check** | Post-edit Mobile Lighthouse scores on Home, Collection, and PDP match the final Case Study 3 "After" table with zero regressions | Run Incognito Mobile Lighthouse on all 3 templates after Day 90's final edit |
| **Edge Case (Broken Image / Stale Score)** | Zero broken `![...](images/...)` paths, zero console errors, and `git status` shows all PNGs and Markdown files tracked | Run `git status` and check `git log -n 5 --oneline` before final commit |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 91: Finalize all 3 VELORA CRO, Speed, and SEO case studies"
```

#### 6. End-of-Day Checklist
- [ ] All 3 VELORA Case Studies (PDP CRO, Mobile CRO, Speed & SEO) are documented with real Before/After measurements.
- [ ] Zero console errors, zero CLS layout shifts, and valid JSON-LD across VELORA.
