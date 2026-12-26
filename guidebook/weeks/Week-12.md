# Week 12 — Conversion Rate Optimization (CRO) (Days 78–84)

**Phase 06:** CRO, Performance & Technical SEO · **Level:** Shopify Optimization Developer  
**Weekly Goal:** Understand buyer psychology, master the 4 core CRO formulas, audit VELORA's sales funnel, execute **Case Study 1 (PDP Redesign)** and **Case Study 2 (Mobile CRO)**, build a dedicated paid-traffic landing page, install **Microsoft Clarity** for heatmaps/recordings, and document honest, data-backed case studies.

**Official Docs:** [Shopify CRO Guide](https://www.shopify.com/blog/conversion-rate-optimization) · [Microsoft Clarity](https://clarity.microsoft.com/)

---

### Day 78 — Customer Psychology, Sales Funnels & the 4 CRO Formulas

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Study buyer psychology (clarity, trust, urgency, friction) and the 4 core CRO formulas: **CR**, **AOV**, **RPS**, and **Cart Abandonment Rate**.
- **0:40–1:00 (20m Official Docs):** Read [Shopify's Conversion Rate Optimization Guide](https://www.shopify.com/blog/conversion-rate-optimization) and review how Shopify Analytics reports Conversion Rate vs. AOV.
- **1:00–2:40 (100m Build):** Walk through VELORA's entire funnel on `375×812` mobile, create `docs/velora-funnel-audit.md`, and score your top 5 friction points by **Impact (1–5)** and **Ease (1–5)**.
- **2:40–3:20 (40m Solo Practice):** Solve the 12,000-session client CRO math challenge by hand.
- **3:20–3:45 (25m Debug & Test):** Cross-check your math formulas and review VELORA's mobile funnel on a real phone (or DevTools Touch simulation) for tap/scroll friction.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git add docs/velora-funnel-audit.md && git commit -m "docs(cro): complete VELORA mobile funnel audit"`).

**Files & Tools Needed Today:**
- **Docs File:** `docs/velora-funnel-audit.md` (new)
- **Admin Pages:** **Shopify Admin → Analytics** (for reviewing how Shopify reports Sessions, Orders, CR, and AOV)
- **Browser Tools:** Chrome DevTools (**Device Toolbar `375×812`**, **Console**), Calculator / Scratchpad
- **Storefront Funnel:** Home (`/`), Collection (`/collections/all`), Product (`/products/...`), Cart Drawer, `/checkout`

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine you own a physical clothing boutique. Today, **1,000 people** walk through your front door, **20 people** buy something, and each buyer spends **$80**.
- Beginners think: *"I need to pay for more ads to get 2,000 people through the door!"*
- A **CRO (Conversion Rate Optimization) Developer** thinks: *"What if we fix the messy shelves, unclear price tags, and slow cash register so **40** of the same 1,000 people buy, and they spend **$95** instead of $80?"* You just doubled revenue without spending an extra dollar on ads!

To measure this like a pro, you only need **4 formulas**:
1. **Conversion Rate (CR):** `(Orders ÷ Sessions) × 100`
2. **Average Order Value (AOV):** `Total Revenue ÷ Total Orders`
3. **Revenue Per Session (RPS):** `Total Revenue ÷ Total Sessions` *(or `CR × AOV`)* — this is the **king metric** because if AOV goes up while CR dips slightly, RPS tells you whether you actually made more money!
4. **Cart Abandonment Rate:** `(1 − (Completed Checkouts ÷ Carts Created)) × 100`

Every shopper moves through a **Sales Funnel**: `Ad / Google` → `Landing / Home Page` → `Collection Page` → `Product Page (PDP)` → `Cart Drawer` → `Checkout` → `Thank You`. Anywhere people drop off is called **friction**.

**Key Terms Glossary:**
- **CRO (Conversion Rate Optimization):** The systematic practice of increasing the percentage of store visitors who complete a purchase (and increasing how much they spend).
- **CR (Conversion Rate):** Percentage of sessions that result in an order.
- **AOV (Average Order Value):** Average dollar amount spent per order.
- **RPS (Revenue Per Session):** Average revenue generated per store visit (`CR × AOV`); prevents optimizing CR at the expense of profit.
- **Friction:** Any UX obstacle (slow load, hidden price, tiny buttons, surprise shipping fee) that causes a shopper to hesitate or leave.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Ad / Search] --> [Home / Landing] --> [Collection] --> [PDP] --> [Cart Drawer] --> [Checkout]
                        │                   │            │              │
                        ▼                   ▼            ▼              ▼
             [Audit 375px Friction] --> [Score Impact (1-5) + Ease (1-5)] --> [Fix Top 5!]
```
Think of a sales funnel like a leaky garden hose: pouring more water in (buying more ads) just wastes water if there are holes in the hose! **CRO** patches the biggest holes first, and **RPS (Revenue Per Session)** tells you how much water actually reaches the bucket for every drop that enters.

#### 2. Real Example / Code / Exact Clicks
Let's calculate the 4 formulas for a sample store with **5,000 sessions**, **125 orders**, **$10,000 revenue**, and **500 carts created**:
- **CR** = `(125 ÷ 5,000) × 100` = **`2.5%`**
- **AOV** = `$10,000 ÷ 125` = **`$80.00`**
- **RPS** = `$10,000 ÷ 5,000` = **`$2.00` per visitor**
- **Cart Abandonment** = `(1 − (125 ÷ 500)) × 100` = **`75%`**

Now suppose we improve the Cart Drawer (Week 11) and PDP so **CR rises from 2.5% to 3.0%** (150 orders) and **AOV rises from $80 to $90**:
- New Revenue = `150 × $90` = **`$13,500`** (+35% revenue from the exact same traffic!).
- New RPS = `$13,500 ÷ 5,000` = **`$2.70` per visitor**.

**Line-by-Line Plain-English Walkthrough:**
- `CR = (125 ÷ 5,000) × 100 = 2.5%`: Out of every 100 store visits, 2.5 visits turn into a paid order.
- `AOV = $10,000 ÷ 125 = $80.00`: On average, each buyer spends `$80.00` per checkout.
- `RPS = $10,000 ÷ 5,000 = $2.00`: Every single visitor (even the 97.5% who don't buy) is worth `$2.00` on average—note that `2.5% × $80.00 = $2.00`, proving `RPS = CR × AOV`.
- `Cart Abandonment = (1 − (125 ÷ 500)) × 100 = 75%`: `125 ÷ 500` (`0.25`) is the 25% of carts that *finished* buying, so subtracting from `1` gives the 75% who left items in their cart.
- `New Revenue = 150 × $90 = $13,500`: Raising CR by just `0.5%` and AOV by `$10` grows revenue by `35%` without buying a single extra ad click!

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open VELORA in Chrome DevTools (`F12`) → click **Toggle device toolbar** (`Ctrl+Shift+M`) → select **iPhone 13 / 375×812** and walk through the entire funnel as a first-time stranger.
2. Create `docs/velora-funnel-audit.md` and record friction points at each of the 5 stages:
   - **Home / Landing:** Is the value proposition clear in 3 seconds?
   - **Collection:** Are prices, swatches, and filters easy to tap (`≥ 44×44px`)?
   - **PDP:** Are product title, price, reviews, variant selector, and **Add to Cart** visible without excessive scrolling?
   - **Cart Drawer:** Are shipping costs and delivery expectations clear?
   - **Checkout:** Are express wallets (Shop Pay, Apple Pay) enabled?
3. Add this scored Priority Table at the bottom of `docs/velora-funnel-audit.md` and fill in your top 5 findings:
   ```markdown
   | Rank | Funnel Stage | Friction Point | Impact (1-5) | Ease (1-5) | Total (I+E) |
   | :--- | :--- | :--- | :--- | :--- | :--- |
   | 1 | PDP | Long description pushes Add to Cart below fold on 375px | 5 | 5 | 10 |
   ```

**Expected Output / How to Verify It Worked:**
- `docs/velora-funnel-audit.md` exists with all 5 funnel stages audited and a scored Top 5 Priority Table ready for Days 79–82.

#### 3b. Exact Expected Terminal / Browser Output
**`docs/velora-funnel-audit.md` (Saved Priority Table):**
```markdown
| Rank | Funnel Stage | Friction Point | Impact (1-5) | Ease (1-5) | Total (I+E) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | PDP | Long description pushes Add to Cart below fold on 375px | 5 | 5 | 10 |
| 2 | PDP | Swatch buttons < 44px on mobile thumb zone | 4 | 5 | 9 |
| 3 | PDP | No sticky CTA when scrolled down to reviews | 4 | 4 | 8 |
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Master CRO math and funnel diagnosis.
1. Take these numbers for a client store: `12,000` sessions, `1,200` carts created, `240` orders, `$16,800` revenue.
2. Calculate **CR** (`2.0%`), **AOV** (`$70.00`), **RPS** (`$1.40`), and **Cart Abandonment Rate** (`80%`) by hand.
3. If the client's goal is `$25,000` revenue with the same `12,000` sessions (`$2.08` target RPS), write down two ways to reach `$25,000`: one by raising CR (keeping AOV at `$70`), and one by raising AOV (keeping CR at `2.0%`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Baseline Metrics:**
   - **CR** = `(240 ÷ 12,000) × 100` = **`2.0%`**
   - **AOV** = `$16,800 ÷ 240` = **`$70.00`**
   - **RPS** = `$16,800 ÷ 12,000` = **`$1.40`** *(Check: `0.02 × $70 = $1.40` ✓)*
   - **Cart Abandonment Rate** = `(1 − (240 ÷ 1,200)) × 100` = `(1 − 0.20) × 100` = **`80.0%`**
2. **Target RPS for `$25,000` Revenue:**
   - `Target RPS = $25,000 ÷ 12,000 = $2.0833` (~`$2.08` per session).
3. **Path A — Raise CR (keep AOV at `$70.00`):**
   - `Required Orders = $25,000 ÷ $70.00 = 357.14 → 358 orders`
   - `Required CR = (358 ÷ 12,000) × 100 = 2.98%` (up from `2.0%`, achieved by fixing PDP above-the-fold hierarchy, sticky mobile ATC, and guest checkout).
4. **Path B — Raise AOV (keep CR at `2.0%` = `240` orders):**
   - `Required AOV = $25,000 ÷ 240 = $104.17` (up from `$70.00`, achieved via a `$100` Free Shipping Bar, 1-click Cart Drawer upsells, and 3-item Bundles).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Optimizing Conversion Rate alone while ignoring AOV (e.g., offering a 50% discount raises CR, but destroys profit).  
  **Fix:** Always track **RPS (Revenue Per Session)** and **Profit Margin** together.
- **Mistake:** Auditing on desktop when 75%+ of shoppers are on mobile.  
  **Fix:** Always audit mobile (`375px`) **first**.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Your CRO Math in Console:** Run this quick check in DevTools Console to confirm your hand calculations:
   ```javascript
   const s = 12000, o = 240, rev = 16800, carts = 1200;
   console.log({ CR: (o / s) * 100 + '%', AOV: rev / o, RPS: rev / s, Abandonment: (1 - o / carts) * 100 + '%' });
   ```
2. **Simulate Mobile Touch Funnel:** In Chrome DevTools (`F12`), press `Ctrl+Shift+M`, pick `375×812`, and click **More options (`⋮`) → Show device frame** or **Capture screenshot** as you walk from `/` → `/collections/all` → `/products/...` → Cart Drawer → `/checkout`.
3. **Audit File Check:** Confirm `docs/velora-funnel-audit.md` has all 5 funnel stages and a numeric `Impact + Ease` total column for ranking Days 79–82.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Store owners don't want random design tweaks—they pay CRO developers to diagnose *where* shoppers drop off and prioritize fixes that raise **Revenue Per Session (RPS)** without extra ad spend.
- **3-Question Quick Quiz:**
  1. Write the formulas for **Conversion Rate (CR)**, **Average Order Value (AOV)**, and **Revenue Per Session (RPS)**.
  2. Why is **RPS** considered the "king metric" over CR alone?
  3. If a store has `10,000` sessions, `200` orders, and `$15,000` revenue, what is its RPS?

<details>
<summary>Check Quiz Answers</summary>

1. `CR = (Orders ÷ Sessions) × 100`, `AOV = Total Revenue ÷ Total Orders`, `RPS = Total Revenue ÷ Total Sessions` (or `CR × AOV`).
2. Optimizing CR alone (e.g., via deep discounts) can shrink AOV and profit; RPS measures whether each visitor is actually generating more revenue.
3. `$15,000 ÷ 10,000` = **`$1.50` per session**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | All 5 funnel stages (`/`, `/collections/all`, `/products/...`, Cart Drawer, `/checkout`) are audited with baseline CRO math verified. | Run the CRO math check in DevTools Console and verify `docs/velora-funnel-audit.md` is complete. |
| Mobile (`375px`) | Walking the full touch funnel at `375×812` surfaces mobile-first friction points ranked by `Impact + Ease`. | Enable DevTools `375×812` device frame, walk the 5-stage funnel, and log friction scores. |
| Edge / Error Case | Ranking uses numeric `Impact + Ease` totals so high-AOV/RPS fixes (not margin-destroying discounts) top the backlog. | Review `docs/velora-funnel-audit.md` and confirm all 5 stages have numeric `Impact + Ease` totals. |

```bash
git status
git add .
git commit -m "Day 78: Complete mobile funnel CRO audit and prioritization matrix"
```

#### 6. End-of-Day Checklist
- [ ] Memorized and practiced all 4 CRO formulas (CR, AOV, RPS, Cart Abandonment).
- [ ] Completed `docs/velora-funnel-audit.md` on `375px` mobile and ranked top 5 friction points.

---

### Day 79 — Case Study 1 (PDP Redesign): Hierarchy, Trust Signals & Thumb Zone

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Learn Above-the-Fold hierarchy, mobile Thumb Zone ergonomics (`44×44px` tap targets), and honest Trust Signals vs. fake urgency.
- **0:40–1:00 (20m Official Docs):** Read Shopify Liquid docs for [`shop.enabled_payment_types`](https://shopify.dev/docs/api/liquid/objects/shop#shop-enabled_payment_types) and `payment_type_svg_tag`.
- **1:00–2:40 (100m Build):** Capture "Before" screenshots of VELORA's PDP, reorder PDP blocks in Theme Customizer / `main-product.liquid`, build `snippets/velora-pdp-trust.liquid`, convert long descriptions into collapsible accordions, and capture "After" screenshots.
- **2:40–3:20 (40m Solo Practice):** Audit every PDP tap target at `375px` (`≥ 44×44px`) and add a live `"In Stock — Ready to Ship"` indicator.
- **3:20–3:45 (25m Debug & Test):** Test variant switching, accordion keyboard accessibility (`<details>`/`<summary>`), and payment SVG rendering.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(pdp): redesign hierarchy, add trust signals and accordions"`).

**Files & Tools Needed Today:**
- **Theme Files:** `sections/main-product.liquid`, `snippets/velora-pdp-trust.liquid` (new), `assets/base.css`
- **Docs/Images:** `docs/case-studies/images/pdp-before-mobile.png`, `pdp-before-desktop.png`, `pdp-after-mobile.png`, `pdp-after-desktop.png`
- **Admin Pages:** **Shopify Admin → Online Store → Themes → Customize → Default product** and **Settings → Payments**
- **Browser Tools:** Chrome DevTools (**Device Toolbar `375×812`**, **Console**, **Elements**)

#### 1. Plain-English Explanation & Key Terms Glossary
When a shopper lands on a **Product Detail Page (PDP)** from an Instagram ad, they make a gut decision in **3 seconds**: *"Is this legit, what does it cost, and how do I buy it?"*

Look at how you hold your phone with one hand: your thumb naturally reaches the bottom-center of the screen (**the Thumb Zone**).
- **Above the Fold** (what you see before scrolling) must clearly show: Product Photo, Star Rating/Reviews, Title, Price, Variant Swatches, and the **Add to Cart** button.
- **Trust Signals** answer the buyer's silent fears:
  - *"Will this fit?"* → Size Guide link right next to the Size selector.
  - *"What if I hate it?"* → *"30-Day Free Returns"* icon below Add to Cart.
  - *"Is my credit card safe?"* → Real payment badges via `shop.enabled_payment_types`.

**Key Terms Glossary:**
- **PDP (Product Detail Page):** The `/products/...` page where shoppers pick variants and click Add to Cart.
- **Above the Fold:** The portion of a webpage visible immediately on load without scrolling.
- **Thumb Zone:** The comfortable arc on a mobile screen reachable by a user's thumb during one-handed use.
- **`shop.enabled_payment_types`:** A Liquid array outputting the exact payment methods (Visa, Mastercard, Shop Pay, Apple Pay) enabled in the store's Shopify Payments settings.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[375px Mobile PDP]
   ├──► Above Fold: [Photo] -> [Title + Price] -> [44px Swatches] -> [Add to Cart]
   └──► Below CTA:  [velora-pdp-trust (Shipping/Returns/Pay SVGs)] -> [<details> Accordions]
```
Imagine walking up to a lemonade stand: if you have to read a 3-page essay before you can even see the price or the cup, you walk away! Putting the photo, price, size buttons, and **Add to Cart** right in the thumb zone—with a neat *"30-Day Returns"* sign underneath—lets shoppers decide in 3 seconds.

#### 2. Real Example / Code / Exact Clicks
**Trust Signals Snippet (`snippets/velora-pdp-trust.liquid`):**
```liquid
<div class="velora-pdp-trust">
  <div class="velora-trust-item">
    <span aria-hidden="true">🚚</span>
    <span>Free shipping over $75 · Ships in 24h</span>
  </div>
  <div class="velora-trust-item">
    <span aria-hidden="true">↩️</span>
    <span>30-day hassle-free returns</span>
  </div>
  <div class="velora-trust-item">
    <span aria-hidden="true">🔒</span>
    <span>Secure checkout with Shop Pay &amp; Apple Pay</span>
  </div>
</div>

<div class="velora-payment-icons" aria-label="Accepted payment methods">
  {% for type in shop.enabled_payment_types %}
    {{ type | payment_type_svg_tag: class: 'velora-payment-icon' }}
  {% endfor %}
</div>
```

**Accessible Collapsible Accordion (zero JS needed using native HTML `<details>`):**
```liquid
<details class="velora-accordion">
  <summary class="velora-accordion__trigger">Materials &amp; Care</summary>
  <div class="velora-accordion__content">
    100% European Flax Linen. Machine wash cold, line dry.
  </div>
</details>
```

**Line-by-Line Plain-English Walkthrough:**
- `<span aria-hidden="true">🚚</span>`: Hides decorative emojis from screen readers so visually impaired shoppers hear `"Free shipping over $75"` instead of `"delivery truck emoji"`.
- `{% for type in shop.enabled_payment_types %}`: Loops through the real payment methods active in your Shopify Payments settings (so you never display a fake Apple Pay badge if Apple Pay isn't enabled).
- `{{ type | payment_type_svg_tag: class: 'velora-payment-icon' }}`: Built-in Shopify filter that outputs crisp, vector `<svg>` icons for each payment method automatically.
- `<details>` + `<summary>`: Native HTML elements that open and close when clicked or pressed with `Enter`/`Space`—giving you a fast, accessible accordion with **zero JavaScript**.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Take "Before" screenshots** of VELORA's PDP on mobile (`375px`) and desktop (`1440px`) and save them in `docs/case-studies/images/pdp-before-mobile.png` and `pdp-before-desktop.png`.
2. Create `snippets/velora-pdp-trust.liquid` with the code above and add styles to `assets/base.css`:
   ```css
   .velora-pdp-trust {
     display: grid;
     gap: 0.5rem;
     margin: 1rem 0;
     padding: 0.75rem;
     background: #f9fafb;
     border-radius: 0.5rem;
     font-size: 0.875rem;
   }
   .velora-trust-item {
     display: flex;
     align-items: center;
     gap: 0.5rem;
   }
   .velora-payment-icons {
     display: flex;
     flex-wrap: wrap;
     gap: 0.4rem;
     margin-bottom: 1rem;
   }
   .velora-payment-icon {
     height: 24px;
     width: auto;
   }
   ```
3. In **Shopify Admin → Online Store → Themes → Customize → Default product** (or `sections/main-product.liquid`), reorder the blocks so the top-to-bottom order is:
   - Rating summary (`★ 4.9 (128 reviews)`)
   - Product Title & Price
   - Variant Swatches (ensure `min-width: 44px; min-height: 44px;`)
   - Full-width **Add to Cart** button (`min-height: 48px`)
   - Custom Liquid block / `{% render 'velora-pdp-trust' %}`
   - Collapsible `<details>` accordions below (Details, Materials & Care, Shipping & Returns).
4. **Take "After" screenshots** (`docs/case-studies/images/pdp-after-mobile.png` and `pdp-after-desktop.png`).

**Expected Output / How to Verify It Worked:**
- On `375×812` mobile, the Product Photo, Title, Price, Swatches, and Add to Cart button are all reachable without scrolling past a wall of text.
- Payment icons render crisp SVGs matching Shopify's enabled payment methods.

#### 3b. Exact Expected Terminal / Browser Output
**Browser Screen (`375×812` Mobile PDP Above-the-Fold & Trust Block):**
```text
★ 4.9 (128 reviews)
Classic Linen Shirt — $68.00
Size: [ S ] [ M ] [ L ]   (all >= 44x44px)
[         Add to Cart         ]
🚚 Free shipping over $75 · Ships in 24h
↩️ 30-day hassle-free returns
🔒 Secure checkout with Shop Pay & Apple Pay
[VISA] [MC] [AMEX] [Shop Pay]
▸ Materials & Care
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Improve mobile thumb-zone ergonomics on VELORA's PDP.
1. Inspect every swatch, quantity button, accordion header, and Add to Cart button at `375px` width.
2. Verify every interactive target is at least **`44×44px`** with at least `8px` spacing between buttons.
3. Add an **"In Stock — Ready to Ship"** green dot indicator above the Add to Cart button when `product.selected_or_first_available_variant.available` is `true`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Audit Tap Targets at `375px` in DevTools Console:**
   ```javascript
   document.querySelectorAll('.product-form button, .product-form label, .velora-accordion__trigger').forEach((el) => {
     const r = el.getBoundingClientRect();
     if (r.width < 44 || r.height < 44) {
       console.warn('Tap target < 44px:', el, Math.round(r.width), 'x', Math.round(r.height));
     }
   });
   ```
   Fix any flagged elements in `assets/base.css`:
   ```css
   .velora-swatch-label,
   .velora-accordion__trigger,
   .product-form__buttons button {
     min-width: 44px;
     min-height: 44px;
   }
   .velora-swatch-group {
     display: flex;
     flex-wrap: wrap;
     gap: 8px;
   }
   ```
2. **Add the `"In Stock — Ready to Ship"` Indicator (`sections/main-product.liquid` right above the Buy Buttons block):**
   ```liquid
   {%- assign current_variant = product.selected_or_first_available_variant -%}
   <p
     class="velora-stock-indicator{% unless current_variant.available %} is-sold-out{% endunless %}"
     data-velora-stock
   >
     <span class="velora-stock-dot" aria-hidden="true"></span>
     <span class="velora-stock-text">
       {%- if current_variant.available -%}
         In Stock — Ready to Ship
       {%- else -%}
         Currently Sold Out
       {%- endif -%}
     </span>
   </p>
   ```
   With CSS:
   ```css
   .velora-stock-indicator {
     display: inline-flex;
     align-items: center;
     gap: 0.45rem;
     font-size: 0.875rem;
     font-weight: 600;
     color: #15803d;
     margin: 0.5rem 0;
   }
   .velora-stock-dot {
     width: 8px;
     height: 8px;
     border-radius: 50%;
     background: currentColor;
   }
   .velora-stock-indicator.is-sold-out {
     color: #b91c1c;
   }
   ```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Putting fake flashing "HURRY! ONLY 1 LEFT! 47 PEOPLE VIEWING!" popups on the PDP.  
  **Fix:** Fake urgency destroys brand trust. Use **honest, calm trust signals** (delivery estimate, return policy, real reviews).
- **Mistake:** Writing a 500-word description above the Add to Cart button, pushing the CTA 3 screens down on mobile.  
  **Fix:** Put a 1–2 sentence hook above the button, and move specs into **collapsible accordions** below it.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run the `44×44px` Tap-Target Audit:** At `375×812` in DevTools **Console**, run the `getBoundingClientRect()` loop from the Solo Practice solution and confirm **0 warnings** appear.
2. **Test `<details>` Accordion Keyboard Support:** Click an accordion summary, then press `Tab` and `Enter` or `Space`—confirm it expands/collapses cleanly without any JavaScript errors.
3. **Verify Payment SVGs:** In DevTools **Elements**, inspect `.velora-payment-icons` and confirm `<svg>` elements rendered. If `.velora-payment-icons` is empty on a dev store, verify **Bogus Gateway** or **Shopify Payments test mode** is enabled in **Settings → Payments**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** A cluttered Product Page where long descriptions push the **Add to Cart** button below the mobile fold is one of the most common conversion leaks on Shopify; fixing hierarchy and adding authentic trust signals is a high-ticket CRO deliverable.
- **3-Question Quick Quiz:**
  1. What minimum tap-target size (`px × px`) should mobile swatches and buttons meet in the Thumb Zone?
  2. Why should you use `shop.enabled_payment_types` with `payment_type_svg_tag` instead of hardcoding payment icon images?
  3. How do `<details>` and `<summary>` create accessible accordions without JavaScript?

<details>
<summary>Check Quiz Answers</summary>

1. At least **`44×44px`** (with at least `8px` spacing between adjacent targets).
2. It dynamically outputs crisp SVG icons only for the payment methods actually enabled in the merchant's Shopify Payments settings—no fake or outdated badges.
3. `<details>` and `<summary>` are native HTML disclosure elements that toggle open/closed on click and support `Enter`/`Space` keyboard navigation built in.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Above-the-fold PDP hierarchy, `velora-pdp-trust.liquid`, `shop.enabled_payment_types` SVGs, and `<details>` accordions render cleanly. | Inspect `.velora-payment-icons` for `<svg>` elements and toggle accordions with `Tab` + `Enter`/`Space`. |
| Mobile (`375px`) | Every interactive PDP tap target meets `>= 44×44px` at `375×812`, and Before/After mobile screenshots are saved. | Run the `getBoundingClientRect()` tap-target audit loop in Console at `375×812` (`0` warnings). |
| Edge / Error Case | If `.velora-payment-icons` renders empty on a dev store, enabling Bogus Gateway or Shopify Payments test mode restores icons cleanly. | Check **Settings → Payments** if `<svg>` icons are missing, then reload PDP and verify. |

```bash
git status
git add .
git commit -m "Day 79: Redesign PDP hierarchy, trust signals, and accessible accordions"
```

#### 6. End-of-Day Checklist
- [ ] Captured "Before" and "After" screenshots of VELORA PDP (Mobile & Desktop).
- [ ] Reordered PDP blocks with clear visual hierarchy above the fold.
- [ ] Added `velora-pdp-trust.liquid` and dynamic `shop.enabled_payment_types` icons.
- [ ] Converted long descriptions into accessible collapsible accordions.

---

### Day 80 — Upsells, Cross-Sells, Bundles & Paid-Traffic Landing Pages

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand the difference between **Upsell**, **Cross-sell**, and **Bundle**, and why paid ads convert better on a focused Landing Page than a cluttered Homepage.
- **0:40–1:00 (20m Official Docs):** Review Shopify's [Search & Discovery App](https://help.shopify.com/en/manual/online-store/search-and-discovery) complementary products feature and multi-item `/cart/add.js` payloads.
- **1:00–2:40 (100m Build):** Create `templates/page.campaign-bundle.json` and `sections/velora-bundle-hero.liquid` with a 5-block CRO structure and 1-click `addVeloraBundle()` JS.
- **2:40–3:20 (40m Solo Practice):** Configure complementary products in Shopify Search & Discovery and verify they appear in VELORA's PDP cross-sell block.
- **3:20–3:45 (25m Debug & Test):** Test clicking "Add Bundle to Bag" and confirm all 3 variants appear in the Cart Drawer in a single network request.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(cro): add campaign bundle landing page and 1-click bundle add"`).

**Files & Tools Needed Today:**
- **Theme Files:** `templates/page.campaign-bundle.json` (new), `sections/velora-bundle-hero.liquid` (new), `assets/velora-bundle.js` (new), `sections/velora-pdp-cross-sell.liquid` & `assets/velora-pdp-cross-sell.js` (Solo Practice)
- **Admin Pages:** **Shopify Admin → Online Store → Pages → Add page**, **Themes → Customize**, and **Apps → Search & Discovery → Recommendations**
- **Storefront Pages & Endpoints:** `/pages/travel-kit-offer`, `/cart/add.js`, `/recommendations/products`

#### 1. Plain-English Explanation & Key Terms Glossary
Let's clear up three words people often mix up:
- **Upsell:** Buying a *better/larger* version of the same item (*"Upgrade to the 3-Pack and Save 15%"*).
- **Cross-sell:** Buying a *related* item (*"Complete the look with our Leather Belt"*).
- **Bundle:** Packaging 2–3 items together so **one click** adds the entire set to the cart!

Why do brands build a **Dedicated Landing Page** for Facebook/TikTok ads instead of sending ad traffic to the Homepage? Because a Homepage has 15 links and 6 collections—people get distracted and leave. A **Landing Page** tells **one focused story** around **one offer**.

**Key Terms Glossary:**
- **Paid-Traffic Landing Page:** A distraction-free page tailored to a specific ad campaign's promise and offer.
- **Multi-Item `/cart/add.js`:** Passing an array `items: [{ id: 111, quantity: 1 }, { id: 222, quantity: 1 }]` to add multiple products in one atomic request.
- **Complementary Products:** Curated cross-sell pairings configured via Shopify's Search & Discovery app or metafields.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Paid Ad] --> [/pages/travel-kit-offer (Hero + Benefits + Reviews)]
                        │
                        ▼ (Click "Add Bundle to Bag")
[POST /cart/add.js { items: [id1, id2, id3] }] --> [Opens Cart Drawer with all 3 items]
```
Sending a paid ad click to your normal Homepage is like inviting a friend over for pizza and handing them a 40-page restaurant menu—they get overwhelmed and leave. A **Bundle Landing Page** puts that exact 3-item pizza deal front and center with one button that drops all 3 items into the cart at once!

#### 2. Real Example / Code / Exact Clicks
**1-Click Multi-Item Bundle Add-to-Cart JS (`assets/velora-bundle.js`):**
```javascript
async function addVeloraBundle(bundleItems, buttonEl) {
  // bundleItems = [{ id: 111111, quantity: 1 }, { id: 222222, quantity: 1 }]
  const root = window.Shopify?.routes?.root || '/';
  const originalText = buttonEl.textContent;
  buttonEl.disabled = true;
  buttonEl.textContent = 'Adding Bundle...';

  try {
    const res = await fetch(`${root}cart/add.js`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        items: bundleItems,
        sections: ['cart-drawer', 'cart-icon-bubble'],
        sections_url: window.location.pathname,
      }),
    });
    if (!res.ok) throw new Error('Could not add bundle.');
    const data = await res.json();
    renderCartSections(data.sections);
    openCartDrawer();
  } finally {
    buttonEl.disabled = false;
    buttonEl.textContent = originalText;
  }
}
```

**Line-by-Line Plain-English Walkthrough:**
- `buttonEl.disabled = true; buttonEl.textContent = 'Adding Bundle...';`: Locks the button and shows feedback immediately so an impatient shopper doesn't add the 3-item bundle twice.
- `items: bundleItems`: Sends an array of `{ id, quantity }` objects so Shopify adds all 3 products in **one** atomic request instead of 3 separate `fetch` calls.
- `sections: ['cart-drawer', 'cart-icon-bubble']`: Asks Shopify to return the updated Cart Drawer and header badge HTML right away.
- `renderCartSections(data.sections); openCartDrawer();`: Updates the drawer with all 3 bundle items and slides it open automatically.
- `finally { buttonEl.disabled = false; buttonEl.textContent = originalText; }`: Always re-enables the button and restores `"Add Bundle to Bag"` whether the request succeeded or failed.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `assets/velora-bundle.js` with `addVeloraBundle()` plus a click listener:
   ```javascript
   document.addEventListener('click', (event) => {
     const btn = event.target.closest('[data-velora-bundle]');
     if (!btn) return;
     const items = JSON.parse(btn.dataset.veloraBundle || '[]');
     if (items.length) addVeloraBundle(items, btn);
   });
   ```
2. Create `sections/velora-bundle-hero.liquid` with the 5 CRO blocks (Hero, 3-Benefit Bar, Bundle Offer Box, Social Proof, Mini FAQ) and `product_list` schema:
   ```liquid
   <section class="velora-bundle-page">
     <div class="velora-bundle-hero">
       <h1>{{ section.settings.heading }}</h1>
       <p>{{ section.settings.subheading }}</p>
     </div>

     <div class="velora-benefit-bar">
       <span>✓ Lightweight</span>
       <span>✓ Water-Resistant</span>
       <span>✓ Lifetime Stitch Guarantee</span>
     </div>

     {%- assign total_cents = 0 -%}
     {%- capture items_json -%}[
       {%- for prod in section.settings.bundle_products -%}
         {%- assign total_cents = total_cents | plus: prod.selected_or_first_available_variant.price -%}
         {"id": {{ prod.selected_or_first_available_variant.id }}, "quantity": 1}{% unless forloop.last %},{% endunless %}
       {%- endfor -%}
     ]{%- endcapture -%}
     {%- assign bundle_cents = total_cents | times: 85 | divided_by: 100 -%}

     <div class="velora-bundle-offer">
       <div class="velora-bundle-items">
         {%- for prod in section.settings.bundle_products -%}
           <div class="velora-bundle-item">
             <img src="{{ prod.featured_image | image_url: width: 200 }}" alt="{{ prod.title | escape }}" width="80" height="80" loading="lazy">
             <span>{{ prod.title }}</span>
             <span>{{ prod.price | money }}</span>
           </div>
         {%- endfor -%}
       </div>
       <p class="velora-bundle-pricing">
         <s>{{ total_cents | money }}</s> <strong>{{ bundle_cents | money }}</strong> (Save 15%)
       </p>
       <button type="button" class="velora-bundle-btn" data-velora-bundle='{{ items_json | strip }}'>
         Add Bundle to Bag
       </button>
     </div>

     <div class="velora-bundle-reviews">
       <blockquote>"Best travel kit I've owned." — Maya R. ★★★★★</blockquote>
       <blockquote>"Fits carry-on easily." — Jordan K. ★★★★★</blockquote>
       <blockquote>"Worth every penny." — Elena T. ★★★★★</blockquote>
     </div>

     <details class="velora-accordion">
       <summary>Shipping &amp; 30-Day Returns</summary>
       <p>Free shipping over $75 and 30-day hassle-free returns on all bundle items.</p>
     </details>
   </section>

   <script src="{{ 'velora-bundle.js' | asset_url }}" defer></script>

   {% stylesheet %}
     .velora-bundle-page { max-width: 56rem; margin-inline: auto; padding: 2.5rem 1rem 4rem; display: grid; gap: 1.75rem; }
     .velora-bundle-hero { text-align: center; }
     .velora-bundle-hero h1 { margin-bottom: 0.5rem; font-size: clamp(1.75rem, 4vw, 2.5rem); }
     .velora-benefit-bar { display: flex; flex-wrap: wrap; justify-content: center; gap: 1rem 2rem; padding: 0.85rem 1rem; background: #f9fafb; border-radius: 6px; font-weight: 500; font-size: 0.9rem; }
     .velora-bundle-offer { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1.5rem; display: grid; gap: 1.25rem; }
     .velora-bundle-items { display: grid; gap: 0.75rem; }
     .velora-bundle-item { display: grid; grid-template-columns: 64px 1fr auto; gap: 0.85rem; align-items: center; }
     .velora-bundle-item img { width: 64px; height: 64px; object-fit: cover; border-radius: 4px; }
     .velora-bundle-pricing { margin: 0; font-size: 1.15rem; }
     .velora-bundle-btn { min-height: 48px; padding: 0.85rem 1.5rem; background: #111827; color: #ffffff; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; }
     .velora-bundle-btn:disabled { opacity: 0.6; cursor: not-allowed; }
     .velora-bundle-reviews { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
     .velora-bundle-reviews blockquote { margin: 0; padding: 1rem; background: #f9fafb; border-radius: 6px; font-size: 0.9rem; }
     @media (max-width: 767px) { .velora-bundle-reviews { grid-template-columns: 1fr; } }
   {% endstylesheet %}

   {% schema %}
   {
     "name": "VELORA Bundle Hero",
     "settings": [
       { "type": "text", "id": "heading", "label": "Heading", "default": "Pack Smarter. Save 15%." },
       { "type": "text", "id": "subheading", "label": "Subheading", "default": "Three travel essentials in one effortless kit." },
       { "type": "product_list", "id": "bundle_products", "label": "Bundle Products", "limit": 3 }
     ],
     "presets": [{ "name": "VELORA Bundle Hero" }]
   }
   {% endschema %}
   ```
3. Create `templates/page.campaign-bundle.json`:
   ```json
   {
     "sections": {
       "bundle_hero": { "type": "velora-bundle-hero", "settings": {} }
     },
     "order": ["bundle_hero"]
   }
   ```
4. In **Shopify Admin → Online Store → Pages → Add page**, title it `Travel Kit Offer`, set **Theme template** to `campaign-bundle`, click **Save**, then open **Theme Customizer** to select 3 products in **Bundle Products** and save.

**Expected Output / How to Verify It Worked:**
- Visiting `/pages/travel-kit-offer` shows the 5-block landing page.
- Clicking **Add Bundle to Bag** fires one `POST /cart/add.js` request containing all 3 variant IDs and opens the Cart Drawer showing all 3 items.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network (`POST /cart/add.js` Payload on clicking `Add Bundle to Bag`):**
```json
{
  "items": [
    { "id": 44912345678901, "quantity": 1 },
    { "id": 44912345678902, "quantity": 1 },
    { "id": 44912345678903, "quantity": 1 }
  ],
  "sections": ["cart-drawer", "cart-icon-bubble"],
  "sections_url": "/pages/travel-kit-offer"
}
```
**Browser:** Cart Drawer slides open showing all 3 bundle items (`item_count: 3`).

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Add a "Complete the Look" cross-sell block on the PDP using **Shopify Search & Discovery**.
1. Open the free **Shopify Search & Discovery** app in your dev store and assign 2 complementary products to a VELORA product.
2. Verify those complementary products appear on your PDP cross-sell section (or via `/recommendations/products?intent=complementary`) with a working 1-click `+ Add` button.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Assign Complementary Products in Shopify Admin:**
   - Go to **Shopify Admin → Apps → Search & Discovery → Recommendations → Add recommendations**.
   - Select a VELORA product (e.g., *Classic Linen Shirt*), under **Complementary products** pick 2 matching products (e.g., *Leather Belt* and *Linen Tote*), and click **Save**.
2. **Create `sections/velora-pdp-cross-sell.liquid`:**
   ```liquid
   <div class="velora-pdp-cross-sell" data-url="{{ routes.product_recommendations_url }}?section_id={{ section.id }}&product_id={{ product.id }}&limit=2&intent=complementary">
     {%- if recommendations.performed and recommendations.products_count > 0 -%}
       <h3>Complete the Look</h3>
       <div class="velora-cross-sell-grid">
         {%- for rec in recommendations.products -%}
           <div class="velora-rec-card">
             <img src="{{ rec.featured_image | image_url: width: 160 }}" alt="{{ rec.title | escape }}" width="72" height="72" loading="lazy">
             <div>
               <a href="{{ rec.url }}">{{ rec.title }}</a>
               <span>{{ rec.price | money }}</span>
             </div>
             <button type="button" data-action="quick-add" data-variant-id="{{ rec.selected_or_first_available_variant.id }}">+ Add</button>
           </div>
         {%- endfor -%}
       </div>
     {%- endif -%}
   </div>

   {% schema %}
   {
     "name": "VELORA PDP Cross-Sell",
     "settings": [],
     "presets": [{ "name": "VELORA PDP Cross-Sell" }]
   }
   {% endschema %}
   ```
3. **Fetch & Inject on PDP Load (`assets/velora-pdp-cross-sell.js`):**
   ```javascript
   document.addEventListener('DOMContentLoaded', async () => {
     const box = document.querySelector('.velora-pdp-cross-sell');
     if (!box?.dataset.url) return;
     const res = await fetch(box.dataset.url);
     if (!res.ok) return;
     const html = await res.text();
     const doc = new DOMParser().parseFromString(html, 'text/html');
     const fresh = doc.querySelector('.velora-pdp-cross-sell');
     if (fresh) box.innerHTML = fresh.innerHTML;
   });
   ```
   Wire `[data-action="quick-add"]` to `quickAddVariant()` (from Day 74) and confirm clicking `+ Add` adds the complementary item directly to the Cart Drawer.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Sending paid ad traffic to `/collections/all` with zero context.  
  **Fix:** Match the landing page headline and photo to the exact promise made in the ad.
- **Mistake:** Hardcoding bundle variant IDs in JavaScript.  
  **Fix:** Store the bundle products in `section.settings` (`product_list`) so the merchant can swap items in Theme Customizer.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Inspect `data-velora-bundle` JSON in Elements:** Right-click **Add Bundle to Bag** → **Inspect**. Confirm `data-velora-bundle` holds valid JSON (`[{"id": 123, "quantity": 1}, ...]`). If it is `[]`, open **Theme Customizer** and select 3 products in **Bundle Products**.
2. **Verify Single Atomic Request in Network Tab:** Open DevTools → **Network** (`Fetch/XHR`), click **Add Bundle to Bag**, and confirm **one** `POST /cart/add.js` request fires with `items.length === 3` and returns `200 OK`.
3. **Check Complementary Products Endpoint:** On the PDP, check Network for `recommendations/products?...&intent=complementary` and confirm it returns `200 OK` with 2 product cards.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** DTC brands running Meta and TikTok ads hire Shopify developers to build focused, distraction-free bundle landing pages and 1-click multi-item carts because sending paid clicks to a generic homepage wastes ad budget.
- **3-Question Quick Quiz:**
  1. What is the difference between an **Upsell**, a **Cross-sell**, and a **Bundle**?
  2. How do you add 3 different bundle products to the cart in a single `/cart/add.js` request?
  3. Why should bundle products be configured via `section.settings` (`product_list`) rather than hardcoded in JavaScript?

<details>
<summary>Check Quiz Answers</summary>

1. An **Upsell** upgrades to a better/larger version of the same item; a **Cross-sell** suggests a related item; a **Bundle** packages multiple items together for a single-click add.
2. Pass an `items` array containing all 3 `{ id: variantId, quantity: 1 }` objects in the `POST /cart/add.js` JSON body.
3. Storing them in `product_list` lets the merchant swap bundle products or change stock in Theme Customizer without editing code.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `/pages/travel-kit-offer` adds all 3 bundle items in **one** `POST /cart/add.js` (`200 OK`) request; PDP cross-sell loads complementary items. | Click **Add Bundle to Bag** and verify `items.length === 3` in Network, plus `intent=complementary` on PDP. |
| Mobile (`375px`) | Bundle hero, 3-item summary, and PDP cross-sell cards stack cleanly at `375×812` with tappable CTAs. | Test `/pages/travel-kit-offer` and PDP cross-sell at `375×812` in DevTools. |
| Edge / Error Case | If `data-velora-bundle` is `[]` (no products picked in Theme Customizer), the button does not fire an invalid empty `add.js` payload. | Inspect `data-velora-bundle` JSON in **Elements** and test with empty vs. 3-product selection. |

```bash
git status
git add .
git commit -m "Day 80: Add bundle landing page and PDP complementary cross-sell"
```

#### 6. End-of-Day Checklist
- [ ] Created `templates/page.campaign-bundle.json` and `sections/velora-bundle-hero.liquid`.
- [ ] 1-click multi-item bundle button adds all items to the cart drawer simultaneously.
- [ ] Cross-sell section is active on VELORA PDP.

---

### Day 81 — A/B Testing Methodology, Heatmaps & Microsoft Clarity

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand Click Heatmaps, Scroll Depth, Rage/Dead Clicks, and why true A/B tests (50/50 simultaneous split) beat naive Before/After comparisons.
- **0:40–1:00 (20m Official Docs):** Read [Microsoft Clarity Setup Docs](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-setup).
- **1:00–2:40 (100m Build):** Create a free Microsoft Clarity project, add `clarity_project_id` to `config/settings_schema.json`, wire the conditional script in `layout/theme.liquid`, and browse VELORA to record your first session.
- **2:40–3:20 (40m Solo Practice):** Write 3 structured A/B test hypotheses and inspect your Clarity dashboard for Dead Clicks.
- **3:20–3:45 (25m Debug & Test):** Verify Clarity loads asynchronously (`t.async=1`) without console errors and respects blank `clarity_project_id`.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(analytics): add configurable Microsoft Clarity setting"`).

**Files & Tools Needed Today:**
- **Theme Files:** `config/settings_schema.json`, `layout/theme.liquid`
- **Docs File:** `docs/velora-ab-hypotheses.md` (Solo Practice)
- **External Tools:** [Microsoft Clarity](https://clarity.microsoft.com/) (free account + Project ID)
- **Admin Pages:** **Shopify Admin → Online Store → Themes → Customize → Theme settings → Analytics & Heatmaps**
- **Browser Tools:** Incognito Chrome window (ad blockers paused), Chrome DevTools (**Network**, **Console**)

#### 1. Plain-English Explanation & Key Terms Glossary
How do you *know* whether a green button beats a black button, or whether shoppers ever scroll down to your reviews? You don't guess—you measure with two tools:
1. **Heatmaps & Session Recordings (Microsoft Clarity — 100% Free!):**
   - **Click Heatmap:** Shows where people tap (including **Rage Clicks** and **Dead Clicks** where users tap a non-clickable element expecting it to do something!).
   - **Scroll Heatmap:** Shows how far down the page people actually read.
   - **Session Recordings:** Anonymous video-like replays of mouse movements, scrolls, and taps.
2. **A/B Testing:** Splitting traffic 50/50 between **Version A (Control)** and **Version B (Variant)** at the *exact same time*. Comparing "Last Month vs This Month" is unreliable because seasonality (holidays, paydays, ad changes) skews the data.

**Key Terms Glossary:**
- **Heatmap:** A visual color overlay showing where users click, move, or stop scrolling.
- **Dead Click / Rage Click:** A click on a static element that does nothing (Dead Click), or rapid frustrated clicking (Rage Click).
- **A/B Test:** A controlled experiment splitting concurrent visitors randomly between Control (A) and Variant (B).
- **Statistical Significance:** Mathematical confidence (usually ≥ 95%) that a test result isn't just random luck.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Paste Clarity ID in Theme Settings] --> [Async script loads in <head>]
                                                    │
                                                    ▼
[Shoppers browse VELORA] --> [Clarity records Heatmaps, Scroll Depth & Dead Clicks]
                                                    │
                                                    ▼
                         [Write 50/50 A/B Hypothesis from real evidence]
```
Think of **Microsoft Clarity** like a security camera (without faces) over your store aisles: it shows where shoppers stop, what signs they tap expecting a door to open (**Dead Clicks**), and how far down the aisle they walk (**Scroll Depth**) so your A/B tests fix real problems instead of guesses!

#### 2. Real Example / Code / Exact Clicks
**In `config/settings_schema.json`:**
```json
{
  "name": "Analytics & Heatmaps",
  "settings": [
    {
      "type": "text",
      "id": "clarity_project_id",
      "label": "Microsoft Clarity Project ID",
      "info": "Paste your Clarity ID (e.g. abc123xyz) to enable heatmaps and session recordings."
    }
  ]
}
```

**In `layout/theme.liquid` (inside `<head>`):**
```liquid
{%- if settings.clarity_project_id != blank -%}
  <script type="text/javascript">
    (function(c,l,a,r,i,t,y){
      c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
      t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
      y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "{{ settings.clarity_project_id | escape }}");
  </script>
{%- endif -%}
```

**Line-by-Line Plain-English Walkthrough:**
- `{%- if settings.clarity_project_id != blank -%}`: Only outputs the Clarity script if the merchant pasted a Project ID in Theme Customizer—if blank, zero extra bytes load.
- `c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)}`: Creates a temporary queue (`window.clarity.q`) so any Clarity calls work even before the external script finishes downloading.
- `t=l.createElement(r); t.async=1;`: Creates a `<script>` tag and marks it `async` so it downloads in the background without blocking page rendering.
- `t.src="https://www.clarity.ms/tag/"+i;`: Points to Microsoft Clarity's script URL using your escaped Project ID (`{{ settings.clarity_project_id | escape }}`).
- `y.parentNode.insertBefore(t,y);`: Inserts the new `<script>` right before the first existing `<script>` tag in the document.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Go to [clarity.microsoft.com](https://clarity.microsoft.com/) → **+ New project** → Name: `VELORA Dev Store`, Website URL: your `.myshopify.com` URL → copy your **Project ID** (found under **Settings → Overview**).
2. Open `config/settings_schema.json` and append the `"Analytics & Heatmaps"` JSON block before the closing `]` of the root array.
3. Open `layout/theme.liquid` and paste the conditional `{%- if settings.clarity_project_id != blank -%}` script right before `</head>`.
4. In **Shopify Admin → Online Store → Themes → Customize → Theme settings (gear icon) → Analytics & Heatmaps**, paste your Project ID and click **Save**.
5. Browse VELORA in an Incognito window (with ad blockers paused) for 2 minutes—scroll, click swatches, add to cart.

**Expected Output / How to Verify It Worked:**
- Within 10–30 minutes, the **Microsoft Clarity Dashboard** shows `1+` active session with a playable Session Recording and Click Heatmap.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network & Console (Incognito, ad blockers paused):**
```text
Network: GET https://www.clarity.ms/tag/abc123xyz   200 OK   script   (async)
Console: > typeof window.clarity
         < "function"
```
**Clarity Dashboard:** `Live Users / Sessions: 1+` with playable recording and Click Heatmap.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Write 3 structured A/B test hypotheses for VELORA.
1. Draft 3 hypotheses using: `Because [evidence] -> If we [change] -> Then [primary metric] will improve, measured by [secondary guardrail metric]`:
   - Hypothesis 1: PDP Above-the-Fold
   - Hypothesis 2: Cart Drawer Free Shipping Bar
   - Hypothesis 3: Collection Page Quick-Add
2. Check your Clarity dashboard for any **Dead Clicks** recorded during your test session.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

**1. Three Structured A/B Test Hypotheses (`docs/velora-ab-hypotheses.md`):**
- **Hypothesis 1 (PDP Above-the-Fold):**  
  *Because* mobile Clarity scroll maps show 40% of visitors bounce before reaching the Add to Cart button when long descriptions sit above it, *if we* move product specs into collapsed `<details>` accordions below the CTA, *then* Mobile Add-to-Cart Rate will increase, *measured by* ATC clicks per PDP session (guardrail: Cart-to-Checkout rate).
- **Hypothesis 2 (Cart Drawer Free Shipping Bar):**  
  *Because* average cart value is `$62` while shipping costs `$8` under `$75`, *if we* display a dynamic Free Shipping Progress Bar inside the Cart Drawer, *then* Average Order Value (AOV) will increase, *measured by* Revenue Per Session (guardrail: Cart Abandonment Rate).
- **Hypothesis 3 (Collection Page Quick-Add):**  
  *Because* Clarity click heatmaps show shoppers tapping collection card images expecting a fast purchase option, *if we* add a 1-click `+ Quick Add` button on single-variant cards, *then* Collection-to-Cart conversion will increase, *measured by* Sessions with Cart Addition (guardrail: Page LCP/INP).

**2. Inspecting Dead Clicks in Clarity:**
- Open [clarity.microsoft.com](https://clarity.microsoft.com/) → select `VELORA Dev Store` → **Dashboard** → click the **Dead clicks** card (or **Filters → User actions → Dead clicks**).
- Watch the filtered recording/heatmap: common dead clicks on Shopify include non-clickable trust badges, static hero text, or product gallery thumbnails that look like buttons.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Ending an A/B test after 50 visitors because Version B has 2 orders and Version A has 1.  
  **Fix:** Wait for **statistical significance** (hundreds of conversions over 2–4 weeks). On low-traffic stores, fix UX bugs via Clarity recordings first.
- **Mistake:** Hardcoding a personal Clarity ID in `theme.liquid` without a theme setting.  
  **Fix:** Always use `settings.clarity_project_id`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Clarity Script Loaded in Network Tab:** Open an Incognito window (ad blockers off), press `F12` → **Network**, filter by `clarity.ms`, and reload VELORA. Confirm `tag/<YOUR_ID>` returns HTTP `200`.
2. **Verify `window.clarity` in Console:** Type `typeof window.clarity` in DevTools **Console**—confirm it logs `'function'`.
3. **Test Blank-ID Guard:** Temporarily clear `clarity_project_id` in Theme Customizer, reload, and view page source (`Ctrl+U`) to confirm `clarity.ms` is completely absent from `<head>`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Clients respect developers who validate UX hypotheses with real heatmaps, session recordings, and structured A/B tests rather than guessing—and keeping Clarity configurable via `settings_schema.json` makes handoff effortless.
- **3-Question Quick Quiz:**
  1. What is the difference between a **Dead Click** and a **Rage Click** in Microsoft Clarity?
  2. Why is a simultaneous 50/50 A/B test more reliable than comparing "Last Month vs. This Month"?
  3. What are the 3 parts of a structured A/B test hypothesis?

<details>
<summary>Check Quiz Answers</summary>

1. A **Dead Click** is tapping a static element that does nothing; a **Rage Click** is rapid, repeated clicking out of frustration.
2. Before/After comparisons are skewed by seasonality, holidays, paydays, and ad-spend changes; simultaneous 50/50 splits isolate the UI change.
3. **Evidence** (*Because...*), **Change** (*If we...*), and **Primary + Guardrail Metrics** (*Then... measured by...*).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `clarity.ms/tag/<ID>` returns `200 OK` when `settings.clarity_project_id` is set, and `typeof window.clarity === 'function'`. | Open Incognito (ad blockers off), check **Network** (`clarity.ms`) and `typeof window.clarity` in Console. |
| Mobile (`375px`) | Clarity tracking script loads asynchronously without blocking mobile rendering or causing layout shift. | Load storefront at `375×812` in Incognito and confirm `0` Console errors. |
| Edge / Error Case | Clearing `settings.clarity_project_id` in Theme Customizer omits the `clarity.ms` snippet completely from `<head>`. | Clear `clarity_project_id`, reload, and view page source (`Ctrl+U`) to confirm `clarity.ms` is absent. |

```bash
git status
git add .
git commit -m "Day 81: Integrate Microsoft Clarity setting and document A/B hypotheses"
```

#### 6. End-of-Day Checklist
- [ ] Microsoft Clarity is connected via `settings.clarity_project_id` in `theme.liquid`.
- [ ] Verified live session recording and click tracking in Clarity dashboard.
- [ ] Written 3 data-backed A/B test hypotheses.

---

### Day 82 — Case Study 2 (Mobile CRO): Sticky Bar & Checkout Friction Reduction

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Understand `IntersectionObserver` vs. laggy `scroll` listeners, sticky mobile CTA ergonomics, and checkout friction reduction (Guest Checkout + Express Wallets).
- **0:40–1:00 (20m Official Docs):** Read MDN [IntersectionObserver API](https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API) and Shopify's [Checkout Settings](https://help.shopify.com/en/manual/checkout-settings).
- **1:00–2:40 (100m Build):** Capture "Before" mobile PDP screenshot, build `snippets/velora-sticky-atc.liquid` and `assets/velora-sticky-atc.js`, sync variant selection, verify Express/Guest Checkout settings, and capture "After" screenshot.
- **2:40–3:20 (40m Solo Practice):** Test `z-index` layering so the Cart Drawer always opens *over* the sticky bar, and add `padding-bottom: 72px` to mobile `<footer>`.
- **3:20–3:45 (25m Debug & Test):** Switch variants (`Size: M → L`) and confirm the sticky bar updates its title/price and adds the **newly selected** variant.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "feat(pdp): add IntersectionObserver sticky mobile add-to-cart bar"`).

**Files & Tools Needed Today:**
- **Theme Files:** `snippets/velora-sticky-atc.liquid` (new), `assets/velora-sticky-atc.js` (new), `sections/main-product.liquid`, `layout/theme.liquid`, `assets/base.css`
- **Docs/Images:** `docs/case-studies/images/mobile-sticky-before.png`, `mobile-sticky-after.png`
- **Admin Pages:** **Shopify Admin → Settings → Checkout** (Guest Checkout & Express Wallets)
- **Browser Tools:** Chrome DevTools (**Device Toolbar `375×812`**, **Elements**, **Console**)

#### 1. Plain-English Explanation & Key Terms Glossary
On a mobile PDP, as soon as the shopper scrolls past the main **Add to Cart** button to read reviews or look at photos, a **Sticky Mobile Add-to-Cart Bar** slides smoothly into view at the bottom of the screen—right under their thumb!

And what is **Checkout Friction**? Every extra field, surprise shipping fee, or forced "Create an Account" screen causes shoppers to quit at the finish line. Enabling **Guest Checkout** and **Express Wallets** (Shop Pay, Apple Pay, Google Pay) removes those roadblocks.

**Key Terms Glossary:**
- **`IntersectionObserver`:** A high-performance browser API that notifies your code only when an element enters or leaves the screen (zero scroll lag).
- **Sticky CTA Bar:** A fixed bottom bar on mobile (`< 768px`) that appears only after the main Add to Cart button scrolls out of view.
- **Checkout Friction:** Unnecessary steps at checkout (forced account creation, hidden fees, slow forms) that cause cart abandonment.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[IntersectionObserver watches .velora-main-atc-btn]
        │
        ├──► (On screen / below fold) --> [#velora-sticky-atc hidden]
        └──► (Scrolled past above top) -> [#velora-sticky-atc slides up (z-index: 20)]
                                                    │
                                                    ▼ (Click Sticky Button)
                                          [mainAtcBtn.click()] --> [Adds active variant!]
```
Imagine reading the nutrition label on the back of a cereal box while the "Buy" button stays floating right under your thumb at the bottom of your phone! `IntersectionObserver` is like a smart motion sensor that only turns on that bottom bar after you've scrolled past the main button—with zero scroll lag.

#### 2. Real Example / Code / Exact Clicks
**IntersectionObserver JS (`assets/velora-sticky-atc.js`):**
```javascript
document.addEventListener('DOMContentLoaded', () => {
  const mainAtcBtn = document.querySelector('.velora-main-atc-btn');
  const stickyBar = document.getElementById('velora-sticky-atc');
  const stickyBtn = stickyBar?.querySelector('.velora-sticky-atc__btn');
  if (!mainAtcBtn || !stickyBar) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      const isScrolledPast = !entry.isIntersecting && entry.boundingClientRect.top < 0;
      stickyBar.classList.toggle('is-visible', isScrolledPast);
      stickyBar.setAttribute('aria-hidden', String(!isScrolledPast));
    },
    { threshold: 0 }
  );

  observer.observe(mainAtcBtn);

  // Trigger the main form's submit button so active variant & properties are used
  stickyBtn?.addEventListener('click', () => {
    mainAtcBtn.click();
  });
});
```

**Line-by-Line Plain-English Walkthrough:**
- `if (!mainAtcBtn || !stickyBar) return;`: Exits safely if either element is missing (for example, on a non-product page) so no JS error occurs.
- `new IntersectionObserver(([entry]) => { ... }, { threshold: 0 })`: Watches `mainAtcBtn` without running code on every scroll pixel—the browser only wakes this function up when `mainAtcBtn` enters or leaves the screen.
- `!entry.isIntersecting && entry.boundingClientRect.top < 0`: Checks **both** that the main button is off-screen (`!isIntersecting`) **and** that it is *above* the screen (`top < 0`), so the sticky bar doesn't show up when the button is still *below* the fold!
- `stickyBar.classList.toggle('is-visible', isScrolledPast)`: Adds `.is-visible` (sliding the bar up) when scrolled past, and removes it when scrolled back up.
- `mainAtcBtn.click()`: Simulates clicking the real product form button, so whatever size, color, or monogram the shopper picked is automatically submitted.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. **Take a "Before" screenshot** of your mobile PDP (`375px`) scrolled halfway down (`docs/case-studies/images/mobile-sticky-before.png`).
2. Create `snippets/velora-sticky-atc.liquid`:
   ```liquid
   <div id="velora-sticky-atc" class="velora-sticky-atc" aria-hidden="true">
     <div class="velora-sticky-atc__meta">
       <strong class="velora-sticky-atc__title">{{ product.title }}</strong>
       <span class="velora-sticky-atc__price">{{ product.selected_or_first_available_variant.price | money }}</span>
     </div>
     <button type="button" class="velora-sticky-atc__btn">
       Add to Cart
     </button>
   </div>
   ```
   And add CSS in `assets/base.css`:
   ```css
   .velora-sticky-atc {
     position: fixed;
     left: 0;
     right: 0;
     bottom: 0;
     z-index: 20;
     background: #ffffff;
     border-top: 1px solid #e5e7eb;
     padding: 0.75rem 1rem;
     display: flex;
     align-items: center;
     justify-content: space-between;
     gap: 0.75rem;
     transform: translateY(100%);
     transition: transform 0.25s ease;
   }
   .velora-sticky-atc.is-visible {
     transform: translateY(0);
   }
   .velora-sticky-atc__btn {
     min-height: 44px;
     padding: 0 1.25rem;
     background: #111827;
     color: #ffffff;
     border: none;
     border-radius: 0.375rem;
     font-weight: 600;
   }
   @media (min-width: 768px) {
     .velora-sticky-atc { display: none; }
   }
   ```
3. In `sections/main-product.liquid`, add class `velora-main-atc-btn` to the primary Add to Cart `<button>`, render `{% render 'velora-sticky-atc', product: product %}` at the bottom of the section, and load `assets/velora-sticky-atc.js` in `layout/theme.liquid`:
   ```liquid
   {%- if request.page_type == 'product' -%}
     <script src="{{ 'velora-sticky-atc.js' | asset_url }}" defer></script>
   {%- endif -%}
   ```
4. In **Shopify Admin → Settings → Checkout**, confirm **Customer contact method** allows Guest Checkout (not requiring sign-in before checkout) and Express Checkouts (Shop Pay / Apple Pay / Google Pay) are active.
5. **Take an "After" screenshot** (`docs/case-studies/images/mobile-sticky-after.png`).

**Expected Output / How to Verify It Worked:**
- Scrolling past the main Add to Cart button on `375px` mobile smoothly reveals `#velora-sticky-atc` at the bottom (`z-index: 20`, below the Cart Drawer's `z-index: 50`).
- Scrolling back up hides the sticky bar immediately.
- Clicking the sticky button submits the currently selected variant into the Cart Drawer.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Elements (when scrolled past `.velora-main-atc-btn` at `375px`):**
```html
<div id="velora-sticky-atc" class="velora-sticky-atc is-visible" aria-hidden="false">
  <div class="velora-sticky-atc__meta">
    <strong class="velora-sticky-atc__title">Classic Linen Shirt</strong>
    <span class="velora-sticky-atc__price">$68.00</span>
  </div>
  <button type="button" class="velora-sticky-atc__btn">Add to Cart</button>
</div>
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Make sure the sticky bar never covers the Cart Drawer or Footer.
1. Scroll to the bottom of the PDP on `375px` mobile.
2. Open the Cart Drawer while the sticky bar is visible—confirm the drawer sits cleanly *above* the sticky bar.
3. Add `padding-bottom: 72px` to the mobile `<footer>` on product pages so copyright/legal links aren't hidden behind the bar.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Enforce `z-index` Layering in `assets/base.css`:**
   ```css
   #velora-sticky-atc {
     z-index: 20;
   }
   #velora-cart-drawer {
     z-index: 50;
   }
   ```
2. **Prevent Sticky Bar from Covering Footer Links (`assets/base.css`):**
   Use `@media (max-width: 767px)` scoped to product pages (or check `body` class `template-product`):
   ```css
   @media (max-width: 767px) {
     body.template-product footer,
     body:has(#velora-sticky-atc) footer {
       padding-bottom: 72px;
     }
   }
   ```
3. **Verify at `375×812`:**
   - Scroll all the way to the bottom of a VELORA PDP: the footer copyright and policy links remain fully visible above `#velora-sticky-atc`.
   - Tap **Add to Cart** on the sticky bar: `#velora-cart-drawer` (`z-index: 50`) slides over the sticky bar (`z-index: 20`) cleanly with zero overlap.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `window.addEventListener('scroll', ...)` on every pixel scrolled—hurting scroll smoothness and INP.  
  **Fix:** Always use `IntersectionObserver`.
- **Mistake:** Having the sticky bar add the *initial* variant instead of the variant the user just picked.  
  **Fix:** Delegate the click to `mainAtcBtn.click()` (or read the active `input[name="id"].value`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `IntersectionObserver` Trigger in Elements:** Open DevTools (`375×812`), inspect `#velora-sticky-atc`, and scroll down past `.velora-main-atc-btn`. Confirm `class="velora-sticky-atc is-visible"` and `aria-hidden="false"` appear; scroll back up and confirm `is-visible` disappears.
2. **Test Variant Sync:** Pick a different size/color, scroll down, click the sticky **Add to Cart** button, and check DevTools → **Network** (`add.js`) to confirm the **newly selected** `variant_id` was submitted.
3. **Desktop Hiding Check:** Resize viewport to `1024px+` and confirm `display: none` hides `#velora-sticky-atc` on desktop.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** With 70%+ of e-commerce traffic on mobile, a smooth `IntersectionObserver` sticky Add-to-Cart bar keeps the buy button in the thumb zone while shoppers read reviews—without the scroll lag of old-school `scroll` event listeners.
- **3-Question Quick Quiz:**
  1. Why is `IntersectionObserver` preferred over `window.addEventListener('scroll', ...)` for triggering a sticky mobile ATC bar?
  2. How does `stickyBtn` ensure it adds the shopper's *currently selected* size/color instead of the default initial variant?
  3. Why should `#velora-sticky-atc` have a lower `z-index` (`20`) than `#velora-cart-drawer` (`50`), and why add `padding-bottom: 72px` to the mobile footer?

<details>
<summary>Check Quiz Answers</summary>

1. `IntersectionObserver` runs asynchronously only when the main button enters or leaves the viewport, avoiding per-pixel scroll-listener work that hurts INP and scroll smoothness.
2. Calling `mainAtcBtn.click()` delegates submission to the main product form, which already holds the active selected variant ID and line item properties.
3. A lower `z-index` ensures the Cart Drawer always opens *over* the sticky bar, and `padding-bottom: 72px` prevents the sticky bar from hiding footer copyright and policy links at the bottom of the page.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `#velora-sticky-atc` is hidden (`display: none`) at `1024px+` so desktop PDP layout stays uncluttered. | Resize viewport to `1024px+` in DevTools and verify `#velora-sticky-atc` stays hidden. |
| Mobile (`375px`) | Scrolling past `.velora-main-atc-btn` adds `.is-visible` (`aria-hidden="false"`), syncs the selected variant, and Cart Drawer opens above it. | Scroll past main CTA at `375×812`, switch variant, click sticky ATC, and inspect `add.js` `variant_id`. |
| Edge / Error Case | Scrolling back up removes `.is-visible` (`aria-hidden="true"`), and footer links remain accessible with `padding-bottom: 72px`. | Scroll back to top and down to footer at `375×812` to confirm clean toggle and no covered links. |

```bash
git status
git add .
git commit -m "Day 82: Add mobile sticky Add-to-Cart bar with variant sync"
```

#### 6. End-of-Day Checklist
- [ ] Sticky mobile Add-to-Cart bar appears smoothly via `IntersectionObserver` when scrolled past main CTA.
- [ ] Sticky bar submits the active selected variant.
- [ ] Checkout settings verified for guest checkout & express wallets.
- [ ] Captured "Before" and "After" screenshots for Case Study 2.

---

### Day 83 — Writing Honest, Data-Backed CRO Case Studies

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Learn the 4-part Case Study framework (**Problem → Solution → Visual Proof → Measurable Outcomes**) and the Golden Rule of Portfolio Integrity (never fake conversion numbers).
- **0:40–1:00 (20m Official Docs):** Review how real UX/CRO metrics (tap target size, clicks-to-checkout, above-the-fold visibility, Lighthouse) are reported.
- **1:00–2:40 (100m Build):** Create `docs/case-studies/CRO-Case-Studies.md` and write **Case Study 1 (PDP Redesign)** and **Case Study 2 (Mobile CRO & Cart Drawer)** with Before/After screenshots.
- **2:40–3:20 (40m Solo Practice):** Write a sharp, honest 3-sentence "Elevator Pitch" for Case Studies 1 & 2.
- **3:20–3:45 (25m Debug & Test):** Audit every number and image link in your Markdown to verify 100% accuracy and working image paths.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "docs(portfolio): add CRO Case Studies 1 and 2"`).

**Files & Tools Needed Today:**
- **Docs Files:** `docs/case-studies/CRO-Case-Studies.md` (new), `docs/case-studies/images/pdp-before-mobile.png`, `pdp-after-mobile.png`, `mobile-sticky-before.png`, `mobile-sticky-after.png`
- **Editor Tools:** VS Code Markdown Preview (`Ctrl+Shift+V`)

#### 1. Plain-English Explanation & Key Terms Glossary
When you apply for a Shopify Developer job or pitch a `$1,000` CRO project, clients don't want to hear *"I know HTML and Liquid."* They want to see **proof**: *"Here is a problem I found, here is what I changed, and here is the result."*

**Golden Rule of Integrity:** Since VELORA is a development store without live paid traffic yet, **NEVER fake conversion rate numbers!** Senior developers spot fake `"+42% Conversion Rate!"` claims immediately. Always separate:
- **Observed Measurements:** Mobile tap-target compliance (`≥ 44×44px`), above-the-fold CTA visibility, clicks-to-checkout, zero horizontal overflow, Lighthouse scores.
- **Target Hypotheses (for Live A/B Test):** Clearly labeled as expected KPIs to test once live traffic arrives.

**Key Terms Glossary:**
- **Observed Metrics:** Real, verifiable measurements taken directly from your dev store, DevTools, or Lighthouse.
- **Hypothesis KPI:** The business metric (e.g., Mobile Add-to-Cart Rate) a change is designed to improve in a future live A/B test.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[1. Problem (Audit)] --> [2. Solution (Liquid/JS)] --> [3. Before/After PNGs]
                                                                │
                                                                ▼
                  [4. Observed UX Metrics (Facts) + Target KPIs (Future A/B Test)]
```
Writing a CRO case study is like a science fair poster: you show what was broken (**Problem**), what you built (**Solution**), side-by-side photos (**Visual Proof**), and only the measurements you *actually* tested on your ruler (**Observed Metrics**)—never making up pretend sales numbers!

#### 2. Real Example / Code / Exact Clicks
**Case Study Template (`docs/case-studies/CRO-Case-Studies.md`):**
```markdown
## Case Study 1: VELORA Product Page (PDP) Hierarchy Redesign
- **Store:** VELORA (Development Demo Store)
- **Role:** Shopify CRO & Theme Developer
- **Environment:** Horizon Theme · Mobile-First (375px)

### 1. The Problem (Audit Findings)
- Long product descriptions pushed the Add to Cart button below the fold on mobile.
- Missing trust signals (returns, shipping threshold, accepted payment badges).
- Small variant buttons (< 36px) caused mis-taps on mobile.

### 2. The Solution (What I Built)
- Reordered PDP blocks so Title, Rating, Price, Swatches, and ATC fit above the fold.
- Added `snippets/velora-pdp-trust.liquid` with dynamic `shop.enabled_payment_types`.
- Moved long specs into accessible collapsible `<details>` accordions.

### 3. Visual Proof
- ![Before PDP](images/pdp-before-mobile.png) vs. ![After PDP](images/pdp-after-mobile.png)

### 4. Measurable Outcomes (Honest Labeling)
- **Observed UX Improvement:** Above-the-fold CTA visibility achieved at 375×812; 100% of tap targets ≥ 44×44px; 0 horizontal overflow.
- **Target KPIs (for Live Traffic A/B Test):** Designed to improve Mobile Add-to-Cart Rate and reduce PDP bounce rate.
```

**Line-by-Line Plain-English Walkthrough:**
- **Section 1 (The Problem):** States the exact UX friction you found during Day 78's `375px` audit—never generic fluff.
- **Section 2 (The Solution):** Names the exact Liquid snippets and HTML features you built so a technical reviewer can inspect your code.
- **Section 3 (Visual Proof):** Embeds your real Before/After screenshots using relative paths (`images/...png`).
- **Section 4 (Measurable Outcomes):** Splits **Observed UX Improvement** (facts you verified in DevTools) from **Target KPIs** (what a live A/B test would measure), keeping your portfolio 100% honest.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `docs/case-studies/CRO-Case-Studies.md`.
2. Add **Case Study 1 (PDP Redesign)** using the template above, linking `images/pdp-before-mobile.png` and `images/pdp-after-mobile.png`.
3. Below Case Study 1, add **Case Study 2 (Mobile CRO & Cart Drawer)** using the exact same 4-part structure:
   - **Problem:** Scrolling down to read reviews hid the Add to Cart button; traditional cart reloads slowed multi-item edits.
   - **Solution:** Built `IntersectionObserver` sticky mobile ATC bar (`snippets/velora-sticky-atc.liquid`) and zero-reload AJAX Cart Drawer (`velora-cart-drawer.js`) with Free Shipping Bar & 1-click upsells.
   - **Visual Proof:** Link `images/mobile-sticky-before.png` and `images/mobile-sticky-after.png`.
   - **Measurable Outcomes:** Observed UX (`0` scroll listeners, `0` page reloads on cart updates, `z-index` verified, footer clearance `72px`) vs. Target KPIs (Mobile ATC Rate & AOV).

**Expected Output / How to Verify It Worked:**
- `docs/case-studies/CRO-Case-Studies.md` renders cleanly in Markdown preview with working Before/After images and zero fabricated revenue/CR claims.

#### 3b. Exact Expected Terminal / Browser Output
**Terminal (`git status --short` & image file check):**
```text
docs/case-studies/CRO-Case-Studies.md
docs/case-studies/images/pdp-before-mobile.png
docs/case-studies/images/pdp-after-mobile.png
docs/case-studies/images/mobile-sticky-before.png
docs/case-studies/images/mobile-sticky-after.png
```
**VS Code Markdown Preview (`Ctrl+Shift+V`):** Both Case Study 1 and Case Study 2 display crisp side-by-side screenshots with zero broken image icons.

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Write a 3-sentence "Elevator Pitch" for Case Studies 1 & 2.
1. Imagine a client asks: *"Can you show me an example of CRO work you've done?"*
2. Write a 3-sentence summary explaining the problem, your technical fix in Liquid/JS, and the observed UX improvement—without exaggerating numbers.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

**Sample 3-Sentence Elevator Pitch:**
> "On my VELORA Shopify build, my mobile funnel audit showed that long product descriptions pushed the Add to Cart button below the fold on 375px screens and scrolling to reviews left shoppers without a purchase CTA. I restructured the PDP hierarchy in Liquid with native `<details>` accordions and dynamic `shop.enabled_payment_types` trust badges, and added an `IntersectionObserver`-powered sticky mobile Add-to-Cart bar paired with a zero-reload AJAX Cart Drawer. This achieved 100% `≥ 44×44px` tap-target compliance, zero horizontal overflow, and sub-500ms cart updates—ready for live A/B testing on Mobile Add-to-Cart Rate and AOV."

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Inventing fake revenue numbers like *"Made the client $50,000 in 2 weeks"* on a demo store.  
  **Fix:** Always separate **Observed Measurements** from **Target Test KPIs**. Honesty builds massive credibility.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Image Links in VS Code:** Open `docs/case-studies/CRO-Case-Studies.md` and press `Ctrl+Shift+V` (Markdown Preview). Confirm all 4 images (`pdp-before-mobile.png`, `pdp-after-mobile.png`, `mobile-sticky-before.png`, `mobile-sticky-after.png`) render instead of broken image icons.
2. **File Path & Integrity Check:** Confirm every file path cited in your Markdown (`snippets/velora-pdp-trust.liquid`, `snippets/velora-sticky-atc.liquid`, `assets/velora-cart-drawer.js`) matches the exact spelling in your workspace.
3. **Zero-Exaggeration Scan:** Re-read Section 4 of both case studies to confirm no unverified `%` sales or conversion lift is claimed as an observed result.

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** Hiring managers and agency clients hire based on clear, honest proof—well-structured Before/After case studies that separate verified UX measurements from live-traffic A/B hypotheses immediately set you apart from developers who fabricate fake numbers.
- **3-Question Quick Quiz:**
  1. What are the 4 sections of an effective CRO case study?
  2. Why should you never claim `"+40% Conversion Rate"` on a development store without live paid traffic?
  3. Give two examples of **Observed Measurements** you *can* honestly report from a dev store.

<details>
<summary>Check Quiz Answers</summary>

1. **The Problem (Audit Findings)** → **The Solution (What You Built)** → **Visual Proof (Before/After Screenshots)** → **Measurable Outcomes**.
2. Senior developers and clients spot fabricated conversion claims immediately; honesty builds trust and credibility.
3. Examples: `100%` of interactive targets `>= 44×44px`, above-the-fold CTA visibility at `375×812`, `0` horizontal overflow, `0` page reloads on cart edits, or verified Lighthouse scores.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `docs/case-studies/CRO-Case-Studies.md` renders cleanly in VS Code Markdown Preview with all 4 Before/After screenshots intact. | Press `Ctrl+Shift+V` on `CRO-Case-Studies.md` and confirm all 4 PNGs render without broken icons. |
| Mobile (`375px`) | Case Study 1 & 2 mobile screenshots accurately show `375×812` before/after hierarchy and sticky ATC improvements. | Visually inspect `pdp-before-mobile.png`, `pdp-after-mobile.png`, `mobile-sticky-before.png`, and `mobile-sticky-after.png`. |
| Edge / Error Case | Every cited file path matches the workspace exactly and no unverified `%` revenue/conversion lift is claimed as observed data. | Cross-check cited paths (`velora-pdp-trust.liquid`, `velora-sticky-atc.liquid`, `velora-cart-drawer.js`) and scan Section 4. |

```bash
git status
git add .
git commit -m "Day 83: Document honest data-backed CRO Case Studies 1 and 2"
```

#### 6. End-of-Day Checklist
- [ ] Documented Case Study 1 (PDP Redesign) with Before/After screenshots.
- [ ] Documented Case Study 2 (Mobile CRO) with Before/After screenshots.
- [ ] Clearly labeled all observed UX metrics vs. live-traffic test hypotheses.

---

### Day 84 — Review & Verify: Mobile Usability & CRO Audit

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m Learn):** Review the 4-point Mobile CRO Verification Checklist (horizontal overflow, `44×44px` tap targets, `4.5:1` contrast, sticky bar layering).
- **0:40–1:00 (20m Official Docs):** Review [WCAG 2.2 Contrast & Target Size Guidelines](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).
- **1:00–2:40 (100m Build):** Run the DevTools horizontal overflow script across Home, Collection, PDP, and Campaign Landing pages, and fix every overflowing element.
- **2:40–3:20 (40m Solo Practice):** Conduct the 5-Second Test on VELORA's PDP and Campaign Landing page.
- **3:20–3:45 (25m Debug & Test):** Verify Microsoft Clarity loads with zero console errors across all templates.
- **3:45–4:00 (15m Document & Git Commit):** Commit (`git commit -m "chore(cro): complete Week 12 mobile usability and overflow audit"`).

**Files & Tools Needed Today:**
- **Theme Files:** `assets/base.css` (plus any template/section with horizontal overflow)
- **Browser Tools:** Chrome DevTools (**Device Toolbar `375×812`**, **Console**, **Elements Inspect Tooltip** for `4.5:1` contrast)
- **Storefront Pages:** Home (`/`), Collection (`/collections/all`), PDP (`/products/...`), Campaign Landing (`/pages/travel-kit-offer`)

#### 1. Plain-English Explanation & Key Terms Glossary
Today we put on our "Strict QA Reviewer" hat and verify every single template on VELORA—Home, Collection, PDP, Campaign Landing Page, and Cart Drawer—to make sure nothing looks broken, cramped, or confusing on mobile (`375px`) or desktop.

**Key Terms Glossary:**
- **Horizontal Overflow:** When an element is wider than `375px`, causing an ugly sideways scrollbar on mobile.
- **5-Second Test:** Showing a page for 5 seconds to see if a stranger immediately understands what is sold, the price, and the value proposition.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Open 375x812 Mobile on Home, Collection, PDP, /pages/travel-kit-offer]
        │
        ├──► [Overflow JS Check]  --> [0 elements > window.innerWidth]
        ├──► [Contrast Inspect]   --> [>= 4.5:1 green checkmark]
        └──► [5-Second Test]      --> [Product, Price & Returns clear in 5s]
```
Think of this final audit like a pilot's pre-flight walkaround: you check that no wingtip sticks out past the runway (`scrollWidth <= innerWidth`), every label is bright enough to read (`4.5:1` contrast), and a stranger can tell what the plane does in 5 seconds!

#### 2. Real Example / Code / Exact Clicks
**DevTools Horizontal Overflow Finder (run in Console at `375px` width):**
```javascript
document.querySelectorAll('*').forEach(el => {
  if (el.getBoundingClientRect().right > window.innerWidth) {
    console.log('Overflowing element:', el);
  }
});
```

**Line-by-Line Plain-English Walkthrough:**
- `document.querySelectorAll('*')`: Grabs every single HTML element currently on the page.
- `el.getBoundingClientRect().right`: Measures the exact pixel position of that element's right edge.
- `> window.innerWidth`: Checks if its right edge sticks out past the `375px` mobile screen width.
- `console.log('Overflowing element:', el)`: Prints the exact culprit element in Console so you can click it and fix its CSS width immediately.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open Chrome DevTools at `375×812` mobile and run the overflow snippet above in Console on **Home**, **Collection**, **PDP**, and `/pages/travel-kit-offer`, plus check `document.documentElement.scrollWidth <= window.innerWidth`.
2. Fix any overflowing elements in `assets/base.css` (e.g., replace `width: 100vw` with `width: 100%; max-width: 100%;`, and wrap wide tables in `overflow-x: auto;`).
3. Inspect body text and button labels with DevTools **Inspect** tooltip to confirm color contrast is `≥ 4.5:1` and interactive targets are `≥ 44×44px`.

**Expected Output / How to Verify It Worked:**
- Running the DevTools snippet logs **0 overflowing elements** on every template (`document.documentElement.scrollWidth <= window.innerWidth` returns `true`).

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Console (at `375×812` across Home, Collection, PDP, `/pages/travel-kit-offer`):**
```text
> document.querySelectorAll('*').forEach(el => { if (el.getBoundingClientRect().right > window.innerWidth) console.log('Overflow:', el); });
< undefined   (0 overflowing elements logged)

> document.documentElement.scrollWidth <= window.innerWidth
< true
```

#### 4. 40-Minute Solo Practice Challenge
**Goal:** Conduct a 5-second test with a friend or fresh eyes.
1. Open your VELORA PDP and Campaign Landing page for 5 seconds, then close it.
2. Ask: *"What does this store sell, how much does it cost, and what happens if I don't like it?"*
3. Tweak headline, price contrast, or trust line until all 3 answers are unmistakable in 5 seconds.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Run the 5-Second Test Checklist on `/pages/travel-kit-offer` and a PDP:**
   - **Question 1 ("What does this store sell?"):** Hero `<h1>` and primary product photo must be visible above the fold without scrolling (e.g., *"Pack Smarter. Save 15%."* + clear 3-piece travel kit photo).
   - **Question 2 ("How much does it cost?"):** Price must be bold (`font-size >= 1.125rem`, high contrast `#111827` on `#ffffff`) right next to the title—never hidden below a 5-line paragraph.
   - **Question 3 ("What happens if I don't like it?"):** `"30-day hassle-free returns"` in `snippets/velora-pdp-trust.liquid` (or below the bundle CTA) must sit immediately beneath the primary button.
2. **Concrete Fix if any answer took > 5 seconds:**
   - Increase price font-weight to `700`, tighten Hero padding on mobile (`padding: 1.5rem 1rem`), and move the trust line directly below `.velora-bundle-btn` / `.velora-main-atc-btn`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Ignoring horizontal overflow on mobile caused by a wide table or `100vw` element.  
  **Fix:** Run the DevTools overflow snippet on every template.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Overflow Check Across All 4 Templates:** At `375×812` in DevTools **Console**, run:
   ```javascript
   console.log('No horizontal overflow:', document.documentElement.scrollWidth <= window.innerWidth);
   ```
   Confirm `true` on Home, Collection, PDP, and `/pages/travel-kit-offer`.
2. **Check Contrast Ratio:** Click the DevTools **Inspect** arrow (`Ctrl+Shift+C`), hover over your price, trust text, and Add to Cart button label, and confirm the **Contrast** badge shows a green checkmark (`>= 4.5:1`).
3. **Console Error Sweep:** Switch to **Console** on each of the 4 pages and confirm `0` red JavaScript errors (including from Clarity and sticky ATC).

#### 5c. Quick Self-Test Quiz & Real-World Client Context

- **Why Clients Pay For This:** A single `100vw` element causing sideways mobile scrolling or low-contrast button text silently tanks mobile conversions; running a systematic QA sweep across every template is what separates production-ready agency work from amateur builds.
- **3-Question Quick Quiz:**
  1. What CSS mistake commonly causes horizontal overflow on `375px` mobile screens?
  2. What are the 3 questions a stranger should be able to answer within a **5-Second Test** of your PDP or landing page?
  3. What minimum WCAG contrast ratio should body text and button labels meet?

<details>
<summary>Check Quiz Answers</summary>

1. Using `width: 100vw` (which ignores scrollbar width) or uncontained wide tables/elements that exceed `window.innerWidth`.
2. *"What does this store sell?"*, *"How much does it cost?"*, and *"What happens if I don't like it (returns/guarantee)?"*
3. At least **`4.5:1`**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Home, Collection, PDP, and `/pages/travel-kit-offer` pass contrast (`>= 4.5:1`) with `0` Console errors. | Inspect price, trust text, and CTA contrast badges in DevTools and sweep Console across all 4 pages. |
| Mobile (`375px`) | `document.documentElement.scrollWidth <= window.innerWidth` is `true` across all 4 templates at `375×812`, with targets `>= 44×44px`. | Run the `scrollWidth <= innerWidth` check in Console at `375×812` on Home, Collection, PDP, and landing page. |
| Edge / Error Case | Clarity, sticky ATC, and bundle scripts produce `0` uncaught errors even when navigating rapidly between templates. | Navigate across all 4 templates in DevTools with **Preserve log** enabled and confirm `0` red errors. |

```bash
git status
git add .
git commit -m "Day 84: Complete Week 12 mobile usability and CRO audit"
```

#### 6. End-of-Day Checklist
- [ ] Zero horizontal overflow on `375px` mobile across all templates.
- [ ] All interactive targets ≥ `44×44px` with readable contrast (`≥ 4.5:1`).
- [ ] Case Studies 1 & 2 polished and saved.
