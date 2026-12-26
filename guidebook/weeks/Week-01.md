# Week 01 (Days 1–7): Store Setup, Products, Collections, Horizon & Test Order
**Phase:** Phase 01 — E-Commerce & Shopify Fundamentals  
**Goal:** Understand how online stores make money and launch the **VELORA** development store on Shopify **Horizon**.  
**Service Unlocked:** Shopify Store Setup ($50–$200)  
**Official Docs:** [Shopify Help Center](https://help.shopify.com) · [Shopify Partners](https://www.shopify.com/partners) · [Shopify Horizon Theme](https://github.com/Shopify/horizon)

---

### Day 1 — How E-Commerce Works & Your Shopify Partner Store

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 carefully. Draw the 5-step VELORA sales funnel on paper and explain DTC vs. B2C vs. B2B out loud without looking at your notes.
- **0:40–1:00 (20m) — Official Docs:** Skim [Shopify Partners Overview](https://www.shopify.com/partners) and [Development Stores](https://help.shopify.com/en/partners/dashboard/managing-stores/development-stores) to understand Partner rules and limits.
- **1:00–2:40 (100m) — Build:** Create your free Shopify Partner account, provision `velora-fashion-dev` as an empty development store, tour every Admin sidebar section, and configure Store Details (`VELORA`, currency, timezone).
- **2:40–3:20 (40m) — Solo Practice:** Complete the 1-page mental-map note and Settings exploration challenge in Section 4.
- **3:20–3:45 (25m) — Debug & Test:** Verify your store URL (`*.myshopify.com`), confirm you are NOT on a 3-day paid trial, and locate your storefront password under **Online Store → Preferences**.
- **3:45–4:00 (15m) — Document & Git Commit:** Create a local `velora-notes/` folder, initialize Git (`git init`), save `day-01-notes.md` with your store URL and funnel notes, and commit (`git add . && git commit -m "Day 1: VELORA partner store and funnel notes"`).

**Files & Tools Needed Today:**
- **Web Browser:** Chrome, Edge, or Firefox with access to `https://partners.shopify.com` and `https://admin.shopify.com`.
- **Shopify Admin Pages:** `Partner Dashboard → Stores`, `Settings → Store details`, and `Online Store → Preferences`.
- **Local Folder & Files:** `velora-notes/` folder and `velora-notes/day-01-notes.md`.
- **CLI Tools:** Terminal (PowerShell, Git Bash, or macOS Terminal) with `git` installed.

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is E-Commerce?**  
  E-commerce (electronic commerce) simply means buying and selling products over the internet. Instead of renting a physical shop with glass windows, fitting rooms, and a cash register, your **website** is your shop, your **product pages** are your shelves, your **cart** is your shopping basket, and your **checkout page** is your cash register.
- **Why It Matters for Developers:**  
  Before you write a single line of code, you must understand *how a store makes money*. Clients do not pay Shopify developers for "pretty code" — they pay developers to remove friction so more visitors turn into paying customers.
- **The 3 Main Business Models (Real-World Analogy):**
  - **DTC (Direct-to-Consumer):** Imagine a baker who bakes bread and sells it straight from their own front counter. **VELORA** (our fashion brand) is DTC: VELORA designs its own clothes and sells them directly to shoppers at `velora.com` with no middleman taking a cut.
  - **B2C (Business-to-Consumer):** Any business selling to everyday people — like a department store or Amazon selling multiple brands to shoppers.
  - **B2B (Business-to-Business):** A business selling in bulk to another business — like a fabric mill selling 500 rolls of organic cotton to VELORA, or VELORA selling 100 jackets at wholesale prices to a boutique.
- **The Customer Journey & Sales Funnel:**  
  Think of a kitchen funnel: wide at the top, narrow at the bottom.  
  1. **Traffic:** 1,000 people see an Instagram ad or Google link and land on VELORA.  
  2. **Product View:** 400 click a jacket to inspect photos, price, and sizing.  
  3. **Add to Cart:** 80 click "Add to Cart."  
  4. **Checkout Initiated:** 40 enter their shipping address.  
  5. **Purchase:** 20 actually pay and see the Order Confirmation page.  
  Every time we make a page faster, clearer, or easier to use on mobile, fewer people drop out of the funnel.
- **Shopify Partner Account & Dev Dashboard (2026 Store Types):**  
  Normally, Shopify charges a monthly subscription fee. A **Shopify Partner** account (`partners.shopify.com`) is 100% free for developers and agencies. In Shopify's modern **Dev Dashboard**, stores are organized into three clear types:
  1. **Dev Stores:** Free sandbox stores used exclusively for building and testing themes or apps (cannot be transferred to clients).
  2. **Client Transfer Stores:** Used when building a real store on behalf of a client—you configure it, then transfer ownership via the Dev Dashboard when ready to launch (and retain collaborator access).
  3. **Collaborations:** Existing merchant-owned stores where you were granted collaborator access for maintenance or custom work.

**Key Terms Glossary:**
- **E-Commerce:** Buying and selling goods or services online.
- **DTC (Direct-to-Consumer):** A brand selling its own products directly to end shoppers without retail middlemen.
- **B2C (Business-to-Consumer):** A business selling products to individual consumers.
- **B2B (Business-to-Business):** A business selling bulk/wholesale products or services to another business.
- **Sales Funnel:** The step-by-step path from first store visit to completed purchase, where some visitors drop off at each stage.
- **Shopify Partner Account:** A free developer/agency account at `partners.shopify.com` used to build stores, themes, and apps.
- **Development Store:** A free sandbox Shopify store created inside a Partner account for building and testing.
- **Shopify Admin:** The private back-office dashboard (`admin.shopify.com`) where merchants manage products, orders, customers, and settings.
- **Storefront:** The public-facing website that shoppers see and buy from.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Instagram / Google Ad] --> [VELORA Storefront] --> [Product Page] --> [Cart] --> [Checkout & Order]
  (1,000 visitors)           (Shopper lands)        (400 inspect)      (80)       (20 pay & finish)
```
Imagine opening a physical clothing boutique: your **Shopify Partner** account is your master architect key that lets you build practice shops for free, **Shopify Admin** is your private back-office stockroom, and the **Storefront** is the glass-window showroom shoppers walk into. Just like a kitchen funnel, lots of people walk past the window, fewer try on a jacket, and even fewer reach the cash register—so our job as developers is to keep the doorway wide and the checkout line fast.

#### 2. Real Example / Code / Exact Clicks
Here is the exact click-by-click path inside Shopify Partners and Admin today:
```text
1. Browser -> https://partners.shopify.com -> Click "Join now" (Free)
2. Open the Dev Dashboard from your Partner account
3. Left sidebar -> Click "Stores" -> Click "Create store"
4. Store type: Select "Dev store" (for app/theme testing; choose "Client transfer store" only when building for a real client handoff)
5. Store name: velora-fashion-dev (URL becomes velora-fashion-dev.myshopify.com)
   (If taken, append your initials, e.g., velora-fashion-dev-ak)
6. Data & configuration: Start with an empty store (we will build our own 30-product VELORA catalog)
7. Click "Create store" -> Wait ~15 seconds
8. Inside Shopify Admin -> Left sidebar bottom: "Settings" -> "Store details"
   - Store name: VELORA
   - Store currency: USD ($) (or your target market currency)
   - Time zone: Your local time zone
   - Click "Save"
9. Online Store -> Preferences -> Password protection:
   - Copy your storefront password so you can preview your live site
```

**Line-by-Line Plain-English Walkthrough:**
- **Steps 1–2 (`partners.shopify.com` → Join now):** Creates your free developer/agency account so you never get stuck on a 3-day paid trial.
- **Step 3 (`Stores → Add store → Create development store`):** Opens the store-creation wizard inside your Partner dashboard.
- **Step 4 (`Create a store to test and build`):** Tells Shopify this is a sandbox for learning/development (it stays free with no monthly bill).
- **Step 5 (`Store name: velora-fashion-dev`):** Sets the permanent `.myshopify.com` subdomain used by Shopify's servers and CLI tools later.
- **Step 6 (`Build version: Current release`):** Ensures you use the stable, live version of Shopify rather than an experimental developer preview.
- **Step 7 (`Start with an empty store`):** Skips dummy snowboards/gift cards so your VELORA fashion catalog stays clean.
- **Step 8 (`Create development store`):** Provisions your live Shopify Admin and database in ~15 seconds.
- **Step 9 (`Settings → Store details`):** Sets the human-facing brand name (`VELORA`), default currency (`USD`), and local time zone for order timestamps.
- **Step 10 (`Online Store → Preferences`):** Development stores are password-protected by default so unfinished sites stay private; saving this password lets you preview the storefront in any browser.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your browser and go to `https://partners.shopify.com`. Click **Join now**, sign up for a free **Shopify Partner** account using your real email, and open the **Dev Dashboard**.
2. In the **Dev Dashboard** left sidebar, click **Stores → Create store**, and choose **Dev store** (note: use **Client transfer store** when building a real store to transfer to a client).
3. Enter **Store name**: `velora-fashion-dev` (or `velora-fashion-dev-yourinitials` if taken), select your country/region, and start with an empty store.
4. Click **Create store** and wait ~15 seconds for Shopify to provision your Admin.
6. In the **Shopify Admin** (`admin.shopify.com`), click through every main item in the left sidebar—**Home, Orders, Products, Customers, Content, Analytics, Marketing, Discounts, Online Store, Settings**—to build a mental map of where everything lives.
7. Click **Settings** (bottom-left) → **Store details**:
   - Click the pencil/edit icon next to **Store name** and set it to `VELORA`.
   - Confirm **Store currency** (`USD $`) and **Time zone**, then click **Save**.
8. Close Settings, click **Online Store → Preferences** in the left sidebar, scroll to **Store access / Password protection**, and copy your **Password** into a safe note so you can preview your storefront anytime.
9. Create your local notes folder and initialize Git in your terminal:
   ```bash
   mkdir velora-notes
   cd velora-notes
   git init
   ```

**Expected Output / How to Verify It Worked:**
- Your Partner Dashboard **Stores** list shows `VELORA` (`velora-fashion-dev.myshopify.com`) with status **Development**.
- Top-left of your Shopify Admin displays **VELORA** (not "My Store").
- Hovering **Online Store** in the left sidebar and clicking the eye icon (**View your online store**) opens `https://velora-fashion-dev.myshopify.com` showing a password screen, confirming the store is live and reachable.

#### 3b. Exact Expected Terminal / Browser Output
When you initialize your local notes folder in your terminal and open the live storefront in Chrome, you should see:
```text
# Terminal (inside velora-notes/)
$ git init
Initialized empty Git repository in .../velora-notes/.git/

# Browser (https://velora-fashion-dev.myshopify.com)
Title: VELORA — Opening soon
Heading: "VELORA"
Prompt:  "Enter store using password"  [ Password input ]  [ Enter ]
```

#### 4. 40-Minute Solo Practice Challenge
Without looking at the instructions above, create a **1-page mental-map note** (`velora-notes/day-01-notes.md`) where you:
1. Write out the 5-step VELORA sales funnel from "Instagram Ad" to "Order Confirmation."
2. Write down 2 things a developer can improve at *each* step (for example: faster hero image loading at Step 1, clear size guide at Step 2, sticky Add to Cart at Step 3, free-shipping progress bar at Step 4, express checkout at Step 5).
3. Click into **Settings** in your VELORA Admin and list 5 settings menus you didn't know existed (e.g., Markets, Locations, Taxes and duties, Notifications, Metafields and metaobjects) and 1 sentence on what each controls.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-notes/day-01-notes.md` with the following complete structure:

```markdown
# Day 1 Notes — VELORA E-Commerce Funnel & Admin Map

- **Store URL:** https://velora-fashion-dev.myshopify.com
- **Admin URL:** https://admin.shopify.com/store/velora-fashion-dev
- **Storefront Password:** (your saved password from Online Store -> Preferences)

## 1. The 5-Step VELORA Sales Funnel & Developer Improvements
1. **Traffic (Instagram Ad / Google Search -> Homepage)**
   - Dev improvement 1: Optimize Hero image with `fetchpriority="high"` and responsive `srcset` so Largest Contentful Paint (LCP) loads under 2.5s.
   - Dev improvement 2: Keep the top navigation clean (5–6 clear links) so shoppers immediately find Outerwear or New Arrivals.
2. **Product View (Collection Grid -> Product Detail Page)**
   - Dev improvement 1: Add a clear Size Guide modal and Fabric & Care metafield so shoppers feel confident about fit.
   - Dev improvement 2: Include swipeable multi-angle product photos (`scroll-snap-type: x mandatory`) on mobile.
3. **Add to Cart (Product Page -> Cart Drawer)**
   - Dev improvement 1: Use visual Size pills and Color swatches instead of clunky dropdowns, plus a sticky mobile Add to Cart bar.
   - Dev improvement 2: Open a slide-out AJAX Cart Drawer immediately without forcing a full page reload.
4. **Checkout Initiated (Cart Drawer -> Checkout)**
   - Dev improvement 1: Display a `$100` Free Shipping progress bar inside the Cart Drawer to lift Average Order Value (AOV).
   - Dev improvement 2: Show transparent shipping/return policy links right above the Checkout button to reduce abandonment.
5. **Purchase (Checkout -> Order Confirmation)**
   - Dev improvement 1: Enable express checkout wallets (Shop Pay, Apple Pay) to eliminate manual address typing on phones.
   - Dev improvement 2: Ensure Bogus Gateway / payment provider is tested end-to-end so zero payment errors block buyers.

## 2. Five Shopify Admin Settings Menus Explored
1. **Markets (`Settings -> Markets`):** Controls which countries/regions VELORA sells to, along with local currencies, languages, and domain routing.
2. **Locations (`Settings -> Locations`):** Defines the physical warehouses or retail stockrooms where VELORA tracks and fulfills inventory.
3. **Taxes and duties (`Settings -> Taxes and duties`):** Configures regional sales tax, VAT collection, and international import duties at checkout.
4. **Notifications (`Settings -> Notifications`):** Customizes automated customer emails and SMS (Order Confirmation, Shipping Update) plus webhooks.
5. **Metafields and metaobjects (`Settings -> Metafields and metaobjects`):** Lets developers add custom structured data fields (like `Fabric Care` or `Model Height`) to products, collections, and pages.
```

2. Commit your file in `velora-notes/`:
```bash
git add day-01-notes.md
git commit -m "Day 1: VELORA partner store and funnel notes"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Creating a regular 3-day free trial store on `shopify.com` instead of a **Partner Development Store**.  
  **Fix:** Always create stores from `partners.shopify.com`. Regular trials expire and ask for a credit card; Partner dev stores stay free for building and testing.
- **Mistake:** Choosing "Start with test data" when you want to build a clean brand catalog.  
  **Fix:** If you accidentally loaded dummy snowboard products, either bulk-delete them under **Products** (select all → **Bulk edit** / **Delete products**) or create a fresh empty dev store.
- **Mistake:** Losing the storefront URL or password.  
  **Fix:** Bookmark `https://admin.shopify.com/store/YOUR-HANDLE` and save your storefront password from **Online Store → Preferences**.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Partner Store Status:** In `https://partners.shopify.com`, click **Stores** and confirm your store says **Development** (not "Trial").
2. **Verify Empty Catalog & Brand Name:** In `https://admin.shopify.com`, check that the top-left store switcher says **VELORA** and **Products** shows `0 products`.
3. **Test Storefront Reachability:** Click the eye icon next to **Online Store** in the Admin sidebar. You should land on `https://velora-fashion-dev.myshopify.com/password` (a lock/password screen, not a 404).
4. **Verify Git Repo Before Committing:** Inside `velora-notes/`, run:
   ```bash
   git status
   ```
   You should see `day-01-notes.md` listed under untracked or staged files, with no errors like `not a git repository`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Freelance clients routinely start on a 3-day trial and panic when it expires before launch. Setting up a free Partner Development Store lets you build and test without burning their subscription days, and knowing the 5-step sales funnel lets you pitch revenue-focused improvements instead of just "pretty design."
- **3-Question Quick Quiz:**
  1. What is the difference between a DTC brand like VELORA and a B2B business?
  2. Why should you create a store from `partners.shopify.com` instead of signing up for a regular trial on `shopify.com`?
  3. Where in Shopify Admin do you find the storefront password for a password-protected development store?

<details>
<summary>Check Quiz Answers</summary>

1. **DTC (Direct-to-Consumer)** sells its own products directly to end shoppers (like VELORA selling clothes on `velora.com`), whereas **B2B (Business-to-Business)** sells bulk/wholesale goods or services to another business.
2. A **Partner Development Store** is free for building and testing with no 3-day trial expiration, and it allows you to transfer ownership to a paying client when ready.
3. Under **Online Store → Preferences** in the **Store access / Password protection** section.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Shopify Admin sidebar (`Home`, `Orders`, `Products`, `Customers`, `Online Store`) and `velora-fashion-dev` storefront render cleanly with `VELORA` branding. | Open `partners.shopify.com` → Admin and preview the storefront in an Incognito window at `1280×800`. |
| **Mobile (375px)** | Storefront password gate and default placeholder page stack vertically with no horizontal overflow. | Open DevTools Device Toolbar (`Ctrl+Shift+M`), set `375px` width on the storefront preview, and check for horizontal scroll. |
| **Edge / Error Case** | Unauthenticated visitor cannot bypass the storefront password gate; `git status` inside `velora-notes/` reports tracked/untracked files without repo errors. | Visit the `.myshopify.com` URL in Incognito without entering the password, then run `git status` in `velora-notes/`. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 1: Create VELORA Partner store and funnel notes"
```

#### 6. End-of-Day Checklist
- [ ] Created a free Shopify Partner account at `partners.shopify.com`.
- [ ] Created the `VELORA` development store (`velora-fashion-dev`) with an empty catalog.
- [ ] Set the store name to `VELORA` and verified currency under **Settings → Store details**.
- [ ] Can explain DTC, B2C, B2B, and the 5-step sales funnel in plain English.
- [ ] Explored every main section of the Shopify Admin sidebar and saved Day 1 notes to Git.

---

### Day 2 — Metrics, Products, Variants & AI Product Images

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Study Section 1: Conversion Rate (CR), Average Order Value (AOV), Customer Lifetime Value (CLV), and the hierarchy of Product → Options → Variants → SKUs.
- **0:40–1:00 (20m) — Official Docs:** Read [Shopify Help: Adding and updating products](https://help.shopify.com/en/manual/products/add-update-products) and [Variants](https://help.shopify.com/en/manual/products/variants).
- **1:00–2:40 (100m) — Build:** Generate studio-quality fashion photos for 15 VELORA products with Nano Banana, then create all 15 Active products in Shopify Admin with Size + Color variants, unique SKUs, and Compare-at prices on 4–5 sale items.
- **2:40–3:20 (40m) — Solo Practice:** Complete the Fabric & Care description upgrade and the CR/AOV/CLV math challenge in Section 4.
- **3:20–3:45 (25m) — Debug & Test:** Audit all 15 products in Admin: check that Status is **Active**, **Online Store** sales channel is checked, and no duplicate SKUs exist.
- **3:45–4:00 (15m) — Document & Git Commit:** Save your 15-product catalog spec + metric calculations in `velora-notes/day-02-catalog.md` and commit to Git.

**Files & Tools Needed Today:**
- **AI Image Tool:** Nano Banana (for generating clean `#f5f4f0` studio product photos).
- **Shopify Admin Pages:** `Products → Add product` and `Products → Bulk edit`.
- **Local Folder & Files:** `velora-notes/images/` (for generated photos) and `velora-notes/day-02-catalog.md`.
- **CLI Tools:** Terminal with `git` for committing your catalog notes.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why E-Commerce Metrics Matter:**  
  Store owners speak in numbers, not CSS properties. If you know these three formulas, you immediately sound like a strategic partner instead of a ticket-taker:
  - **Conversion Rate (CR):** Out of 100 visitors, how many actually buy?  
    `CR = (Total Orders ÷ Total Sessions) × 100`  
    *Example:* 30 orders from 1,000 sessions = `(30 ÷ 1000) × 100 = 3.0%`.
  - **Average Order Value (AOV):** How much does the average shopper spend per order?  
    `AOV = Total Revenue ÷ Total Orders`  
    *Example:* `$2,400` revenue from `30` orders = `$80` AOV.
  - **Customer Lifetime Value (CLV):** Total money one customer spends with VELORA over months or years (e.g., buying a tee in January, a trench coat in October, and boots in December).
- **Products vs. Options vs. Variants vs. SKUs:**  
  Imagine a physical t-shirt rack at a clothing store:
  - **Product:** The style name on the sign — `"VELORA Classic Oversized Tee"`.
  - **Options:** The axes of choice a shopper picks from — `Size` and `Color`.
  - **Variants:** Every specific physical combination you can hold in your hand — `Size: M / Color: Black` is one variant; `Size: L / Color: Ivory` is another variant. (4 sizes × 2 colors = 8 variants).
  - **SKU (Stock Keeping Unit):** A unique warehouse barcode code for *one exact variant*, such as `VLR-TEE-BLK-M`. Never reuse the same SKU on two different variants.
  - **Price vs. Compare-at Price:** `Price` is what the customer pays today (`$38`). `Compare-at price` is the crossed-out original price (`$48`) used to display a sale discount.

**Key Terms Glossary:**
- **Conversion Rate (CR):** Percentage of store sessions that result in an order.
- **AOV (Average Order Value):** Average dollar amount spent per order.
- **CLV (Customer Lifetime Value):** Total revenue expected from a single customer over their relationship with the brand.
- **Variant:** A specific combination of product options (e.g., `Black / M`).
- **SKU (Stock Keeping Unit):** Unique alphanumeric identifier for tracking one specific variant in inventory.
- **Compare-at Price:** Original higher price shown crossed out next to a discounted sale price.
- **Product Type / Vendor / Tags:** Organizational fields used to group products into automated collections and filters.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Product: Oversized Tee] --> [Options: Size & Color] --> [Variants: Black/M, Ivory/L] --> [Unique SKU: VLR-TEE-BLK-M]
```
Think of a **Product** as a shoe style on a store shelf, **Options** as the questions you ask a clerk ("What size? What color?"), and a **Variant** as the exact shoe box they hand you (`Black / Size M`). The **SKU** is the unique barcode sticker printed on that one box so the warehouse never accidentally ships a White Small when someone ordered a Black Medium.

#### 2. Real Example / Code / Exact Clicks
Here is a clean product specification template for your first VELORA item:
```text
Title:        VELORA Classic Oversized Tee
Description:  Heavyweight 280gsm organic cotton tee with a relaxed drop-shoulder fit.
Media:        Studio front + back photo generated via Nano Banana (clean neutral backdrop)
Category:     Apparel & Accessories > Clothing > Shirts & Tops
Product type: Tops
Vendor:       VELORA
Tags:         essentials, new, cotton, unisex
Status:       Active (Sales channels: Online Store checked)
Pricing:
  - Price:            $38.00
  - Compare-at price: $48.00  (Compare-at MUST be higher than Price)
Options:
  - Size:  S, M, L, XL
  - Color: Black, Ivory
SKUs (under Variants):
  - Black / S  -> VLR-TEE-BLK-S
  - Black / M  -> VLR-TEE-BLK-M
  - Black / L  -> VLR-TEE-BLK-L
  - Black / XL -> VLR-TEE-BLK-XL
  - Ivory / S  -> VLR-TEE-IVR-S
  - Ivory / M  -> VLR-TEE-IVR-M
  - Ivory / L  -> VLR-TEE-IVR-L
  - Ivory / XL -> VLR-TEE-IVR-XL
```

**Line-by-Line Plain-English Walkthrough:**
- **`Title` & `Description`:** What shoppers read first; clear sizing/fabric info directly improves Conversion Rate.
- **`Media`:** The product photos shown in collection grids and on the product page.
- **`Category` & `Product type`:** Standardized taxonomy (`Category`) plus your own store grouping (`Tops`, `Outerwear`) used for automated collections.
- **`Vendor` & `Tags`:** Brand name (`VELORA`) and searchable labels (`essentials`, `new`) that power smart collections and filters.
- **`Status: Active` + `Online Store`:** Makes the product live; `Draft` hides it from shoppers even if you have the link.
- **`Price` vs. `Compare-at price`:** `$38.00` is the selling price, while `$48.00` shows as crossed out to highlight a `$10` markdown.
- **`Options` (`Size`, `Color`):** The two dropdown/pill axes that Shopify multiplies (`4 × 2 = 8`) to generate all combinations.
- **`SKUs` (`VLR-TEE-BLK-S`, etc.):** Unique warehouse codes (`Brand-Item-Color-Size`) so orders and inventory never mix up sizes or colors.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create a local image folder `velora-notes/images/` and use **Nano Banana** to generate clean studio product photos on a neutral `#f5f4f0` backdrop for **15 VELORA products** (e.g., prompt: `"Minimalist luxury studio fashion product photography of a black wool trench coat on a ghost mannequin, soft neutral #f5f4f0 background, crisp lighting, 3:4 portrait"`):
   - **Tops:** Oversized Tee (`$38`, Compare-at `$48`), Boxy Hoodie (`$85`), Linen Button-Down (`$74`), Ribbed Tank (`$28`), Cashmere Crewneck (`$145`, Compare-at `$175`)
   - **Outerwear:** Wool Trench Coat (`$220`, Compare-at `$260`), Denim Jacket (`$130`), Tailored Blazer (`$185`)
   - **Bottoms:** Pleated Wide Trousers (`$98`), Chino Shorts (`$58`)
   - **Footwear:** Leather Chelsea Boots (`$195`, Compare-at `$230`), Suede Loafers (`$160`)
   - **Accessories:** Canvas Tote (`$45`, Compare-at `$55`), Silk Scarf (`$65`), Merino Beanie (`$40`)
2. In **Shopify Admin**, go to **Products → Add product** and create each of the **15 products**:
   - **Title & Description:** Enter the product name and a 2-sentence fit/fabric description.
   - **Media:** Click **Add** (or drag-and-drop) to upload 1–2 Nano Banana photos.
   - **Pricing:** Enter **Price** and (on 4–5 sale items) a higher **Compare-at price**.
   - **Product organization (right panel):** Set **Product type** (`Tops`, `Outerwear`, `Bottoms`, `Footwear`, or `Accessories`), **Vendor** (`VELORA`), and **Tags** (`new`, `essentials`, `sale` as appropriate).
   - **Variants:** Click **+ Add options like size or color**:
     - Option 1: `Size` (`S`, `M`, `L`, `XL` — or `39`, `40`, `41`, `42`, `43` for footwear). Click **Done**.
     - Option 2: `Color` (at least 2 colors, e.g., `Black`, `Ivory`). Click **Done**.
   - **SKUs:** In the Variants table below, click into each variant's **SKU** column (or select all variants → **Bulk edit**) and assign unique SKUs (`VLR-TEE-BLK-S`, etc.).
3. In the top-right **Status** dropdown, select **Active**. Under **Publishing**, verify **Online Store** is checked. Click **Save** at the top right.

**Expected Output / How to Verify It Worked:**
- **Shopify Admin → Products** lists **15 products**, all showing green **Active** badges, thumbnail images, and `8`–`10` variants each.
- Clicking **Preview** on a sale product (e.g., `VELORA Classic Oversized Tee`) opens the storefront preview showing working Size and Color selectors and `$38.00` next to crossed-out `$48.00`.

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Admin → Products** and on the product preview page, you should literally see:
```text
# Shopify Admin -> Products
Showing 15 of 15 products | Filter: Active
VELORA Classic Oversized Tee   [Active]   8 variants   Tops   VELORA

# Browser Preview (/products/velora-classic-oversized-tee)
VELORA Classic Oversized Tee
$38.00 USD   ~$48.00 USD~   [Sale]
Size:  (S)  (M)  (L)  (XL)
Color: (Black)  (Ivory)
[ Add to cart ]
```

#### 4. 40-Minute Solo Practice Challenge
1. Pick 3 of your 15 products and add a structured 2-bullet **Fabric & Care** section in their descriptions (e.g., `100% Organic Cotton · 280gsm`, `Machine wash cold, lay flat to dry`).
2. Calculate these metrics by hand in `velora-notes/day-02-catalog.md`:  
   *Last month VELORA had 4,500 sessions, 135 orders, and $12,150 in total revenue.*  
   - What is the Conversion Rate?
   - What is the AOV?
   - If the average customer buys 2.5 times a year, what is the 1-year CLV?

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In **Shopify Admin → Products**, open 3 products (for example: `VELORA Classic Oversized Tee`, `VELORA Wool Trench Coat`, `VELORA Pleated Wide Trousers`), click into the **Description** editor, click the **Bulleted list** icon, and paste:
   - **VELORA Classic Oversized Tee:**
     - `100% Organic Ring-Spun Cotton · Heavyweight 280gsm jersey`
     - `Machine wash cold inside-out with like colors; lay flat to dry`
   - **VELORA Wool Trench Coat:**
     - `80% Virgin Wool, 20% Recycled Polyamide · Full cupro lining`
     - `Dry clean only; steam lightly on low heat`
   - **VELORA Pleated Wide Trousers:**
     - `100% Tencel Lyocell Twill · Breathable fluid drape`
     - `Gentle cold wash or dry clean; hang dry`
   Click **Save** on each product.

2. Save the completed metric calculations in `velora-notes/day-02-catalog.md`:
```markdown
# Day 2 Catalog & Metrics — VELORA

## Metric Calculations
Given:
- Sessions = 4,500
- Orders = 135
- Total Revenue = $12,150

1. **Conversion Rate (CR):**
   `CR = (Total Orders / Total Sessions) × 100`
   `CR = (135 / 4,500) × 100 = 0.03 × 100 = 3.0%`

2. **Average Order Value (AOV):**
   `AOV = Total Revenue / Total Orders`
   `AOV = $12,150 / 135 = $90.00`

3. **1-Year Customer Lifetime Value (CLV):**
   `CLV = AOV × Purchase Frequency per Year`
   `CLV = $90.00 × 2.5 = $225.00`
```

3. Commit to Git:
```bash
cd velora-notes
git add day-02-catalog.md
git commit -m "Day 2: 15-product catalog spec and CR/AOV/CLV metrics"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving **Status** as `Draft` instead of `Active`, then wondering why products don't appear on the storefront.  
  **Fix:** Check the top-right **Status** dropdown on the product page, switch it to **Active**, and ensure **Online Store** is checked under **Publishing**.
- **Mistake:** Putting `Price` higher than `Compare-at price`.  
  **Fix:** `Compare-at price` must always be **higher** than `Price` (e.g., Price `$38`, Compare-at `$48`), otherwise Shopify will not treat the item as on sale.
- **Mistake:** Leaving SKUs blank across variants.  
  **Fix:** Always assign unique SKUs (`VLR-TYPE-COLOR-SIZE`)—you will need them for clean inventory and Liquid testing.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Active Count:** Go to **Admin → Products**, click the **Active** tab at the top of the table, and confirm it shows `15` products (zero stuck in **Draft**).
2. **Audit SKUs & Compare-at Prices:** Select all 15 products → click **Bulk edit** → add columns for **SKU**, **Price**, and **Compare-at price**. Scan down to confirm no SKU is blank or duplicated and every sale item has `Compare-at price > Price`.
3. **Preview Live Product Page:** Open `VELORA Classic Oversized Tee` and click **Preview** (top-right). Switch between `Black` and `Ivory` and `S/M/L/XL` to confirm the variant selector updates cleanly without errors.
4. **Check Git Status:** In `velora-notes/`, run `git status` and confirm `day-02-catalog.md` is ready to commit.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Catalog setup and cleanup are among the most common paid Shopify jobs—clients hire developers to structure messy spreadsheets into clean variants, unique SKUs, and sale pricing so warehouse fulfillment and storefront filters actually work. Speaking fluently about CR, AOV, and CLV also positions you as a revenue partner rather than a low-rate data-entry contractor.
- **3-Question Quick Quiz:**
  1. If a store had 2,000 sessions, 50 orders, and $4,000 in revenue, what are its Conversion Rate (CR) and Average Order Value (AOV)?
  2. Why must `Compare-at price` always be higher than `Price`?
  3. What is the difference between an Option (like `Size`) and a Variant (like `Black / M`)?

<details>
<summary>Check Quiz Answers</summary>

1. **CR** = `(50 ÷ 2,000) × 100 = 2.5%`. **AOV** = `$4,000 ÷ 50 = $80.00`.
2. `Compare-at price` represents the original crossed-out price; if it is lower than or equal to `Price`, Shopify will not display the product as being on sale.
3. An **Option** is the axis of choice (`Size` or `Color`), whereas a **Variant** is one specific purchasable combination of options (`Black / M`) with its own price, inventory, and SKU.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | All 15 Active products display studio images, Size/Color variants, unique SKUs, and Compare-at sale badges in Admin and storefront preview. | Open **Products** in Admin and preview a sale product at `1280×800` to verify image clarity and strikethrough pricing. |
| **Mobile (375px)** | Product title, price, Compare-at price, and Size/Color variant selectors wrap cleanly without clipping. | Inspect a multi-variant product page in Chrome DevTools at `375px` and tap through Size/Color options. |
| **Edge / Error Case** | Compare-at price lower than Price does not render a false sale badge, and duplicate SKUs are caught before saving. | Verify in Admin that every variant has a unique SKU and `Compare-at price > Price` on all 4+ sale items. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 2: Add 15 products with variants, SKUs, and AI images"
```

#### 6. End-of-Day Checklist
- [ ] Generated studio product images for 15 fashion items using Nano Banana.
- [ ] Added 15 Active products with Size + Color variants and unique SKUs in VELORA.
- [ ] Added Compare-at prices to at least 4 sale items.
- [ ] Can calculate Conversion Rate, AOV, and CLV from sample numbers.
- [ ] Committed Day 2 notes to Git.

---

### Day 3 — Inventory, Collections & Remaining 15 Products

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Inventory tracking, Locations, and Manual vs. Automated (Smart) Collections.
- **0:40–1:00 (20m) — Official Docs:** Read [Shopify Help: Collections](https://help.shopify.com/en/manual/products/collections) and [Managing inventory](https://help.shopify.com/en/manual/products/inventory).
- **1:00–2:40 (100m) — Build:** Generate Nano Banana photos and add the remaining 15 VELORA products (reaching 30 total). Enable inventory tracking on all 30 products (including intentional `0`-stock and `2–3` low-stock variants), then build all 5 core Collections.
- **2:40–3:20 (40m) — Solo Practice:** Build the 6th automated `Under $60` collection and test live price-rule matching.
- **3:20–3:45 (25m) — Debug & Test:** Open all 5 collections in Admin and verify product counts; confirm 0-stock variants have "Continue selling when out of stock" unchecked.
- **3:45–4:00 (15m) — Document & Git Commit:** Update `velora-notes/day-03-collections.md` with your collection rules and handles, and commit to Git.

**Files & Tools Needed Today:**
- **AI Image Tool:** Nano Banana (for the remaining 15 product photos).
- **Shopify Admin Pages:** `Products`, `Products → Inventory`, and `Products → Collections`.
- **Local Files:** `velora-notes/images/` and `velora-notes/day-03-collections.md`.
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Inventory & Locations:**  
  Inventory is the count of how many physical items sit in your warehouse (called a **Location** in Shopify). Turning on **Track quantity** tells Shopify: *"Subtract 1 every time someone buys Size M, and stop selling Size M when it hits 0."* Without tracking, a store accidentally sells out-of-stock clothes and has to refund frustrated customers.
- **Collections (The Store Aisles):**  
  A **Collection** is a curated group of products—just like aisles or racks in a clothing store ("Outerwear", "Essentials", "Footwear").
  - **Manual Collection:** You hand-pick every product one by one. Great for curated edits like `"Editor's Picks"` or `"Footwear"`.
  - **Automated (Smart) Collection:** You set a condition—like `Product tag is equal to new` or `Product type is equal to Outerwear`. Whenever you add a new jacket tomorrow with type `Outerwear`, Shopify puts it in the collection automatically!

**Key Terms Glossary:**
- **Track Quantity:** Setting that makes Shopify decrement inventory on each order and block purchases at `0`.
- **Location:** Physical warehouse, retail store, or fulfillment center where inventory is stored.
- **Manual Collection:** A collection whose products are added and removed individually by hand.
- **Automated Collection:** A rule-based collection that automatically includes any product matching conditions (tag, type, price, vendor).
- **Collection Handle:** The URL-friendly slug for a collection (e.g., `new-arrivals` in `/collections/new-arrivals`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Product Tagged "new"] --> [Automated Rule: tag == "new"] --> [Appears in /collections/new-arrivals]
[Stock hits 0]         --> [Track Quantity ON]            --> [Button changes to "Sold out"]
```
Think of **Inventory tracking** as a tally counter on a bakery tray: every time someone buys a croissant, the number drops by 1 until it hits 0 and a "Sold Out" sign goes up. A **Manual Collection** is a shelf you stock by hand, while an **Automated Collection** is a smart sorting machine that automatically drops any new shirt tagged `new` onto the "New Arrivals" rack without you lifting a finger.

#### 2. Real Example / Code / Exact Clicks
```text
Collection 1: New Arrivals  -> Type: Automated | Condition: Product tag is equal to "new"
Collection 2: Outerwear     -> Type: Automated | Condition: Product type is equal to "Outerwear"
Collection 3: Essentials    -> Type: Automated | Condition: Product tag is equal to "essentials"
Collection 4: Footwear      -> Type: Manual    | Hand-pick all shoes/boots
Collection 5: Accessories   -> Type: Automated | Condition: Product type is equal to "Accessories"

Inventory Test Cases (across your 30 products):
  - 2 variants set to quantity: 0   (Tests "Sold Out" badge & disabled Add to Cart)
  - 3 variants set to quantity: 2-3 (Tests "Only 3 left!" low-stock urgency)
  - Remaining variants: 5 to 40
```

**Line-by-Line Plain-English Walkthrough:**
- **Collections 1 & 3 (`Product tag is equal to ...`):** Automatically pull in any product carrying the `new` or `essentials` tag—great when a product belongs to multiple collections at once.
- **Collections 2 & 5 (`Product type is equal to ...`):** Automatically group items by their single `Product type` (`Outerwear` or `Accessories`).
- **Collection 4 (`Footwear -> Manual`):** Gives you full human control over which shoes appear and in what order.
- **Inventory `0` test cases:** Intentionally creates 2 out-of-stock variants so you can test `"Sold out"` badges and disabled Add to Cart buttons later.
- **Inventory `2-3` test cases:** Creates realistic low-stock variants so you can build `"Only 3 left!"` urgency messages in Liquid later.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Generate Nano Banana images and add the remaining **15 VELORA products** via **Products → Add product** (reaching **30 total Active products** across Tops, Outerwear, Bottoms, Footwear, and Accessories, with unique SKUs and `Online Store` publishing checked).
2. Enable **Track quantity** on all 30 products:
   - In **Products**, check the top checkbox to select products → click **Bulk edit** (or open each product → **Inventory** section) and ensure **Track quantity** is ON and **Continue selling when out of stock** is UNCHECKED.
   - Set realistic stock counts (`5` to `40`) in the **Available** column.
3. Intentionally set these test edge cases:
   - Set **2 variants** (e.g., `VELORA Wool Trench Coat — Black / XL` and `VELORA Silk Scarf — Ivory`) to quantity `0`.
   - Set **3 variants** (e.g., `VELORA Classic Oversized Tee — Black / M`) to quantity `2` or `3`.
4. Go to **Products → Collections → Create collection** and build all **5 collections**:
   - **Collection 1:** Title `New Arrivals` → Collection type: **Smart (Automated)** → Condition: `Tag` `is equal to` `new` → **Save**.
   - **Collection 2:** Title `Outerwear` → Collection type: **Smart (Automated)** → Condition: `Type` `is equal to` `Outerwear` → **Save**.
   - **Collection 3:** Title `Essentials` → Collection type: **Smart (Automated)** → Condition: `Tag` `is equal to` `essentials` → **Save**.
   - **Collection 4:** Title `Footwear` → Collection type: **Manual** → **Save**, then under **Products** click **Browse**, select all footwear items, and click **Add**.
   - **Collection 5:** Title `Accessories` → Collection type: **Smart (Automated)** → Condition: `Type` `is equal to` `Accessories` → **Save**.
5. Refresh each collection page in Admin and verify the **Products** list at the bottom shows matching items.

**Expected Output / How to Verify It Worked:**
- **Products** shows **30 Active products** with images, variants, and tracked inventory.
- **Products → Collections** shows 5 collections (`New Arrivals`, `Outerwear`, `Essentials`, `Footwear`, `Accessories`), each containing at least 3–6 matching products (zero empty collections).

#### 3b. Exact Expected Terminal / Browser Output
In **Shopify Admin → Products → Collections**, your collection table should show populated counts like:
```text
Title          Products   Product conditions
------------------------------------------------------------
New Arrivals   6          Product tag is equal to new
Outerwear      4          Product type is equal to Outerwear
Essentials     8          Product tag is equal to essentials
Footwear       4          Manual collection
Accessories    5          Product type is equal to Accessories
```

#### 4. 40-Minute Solo Practice Challenge
Create a **6th bonus collection** called `Under $60` using an **Automated** rule (`Price is less than 60`). Verify that only products under `$60` appear, then test what happens when you change one `$65` product's price to `$55`—refresh the collection and watch it automatically enter! (Change the price back after testing if you prefer.)

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In **Shopify Admin**, click **Products → Collections → Create collection**.
2. Set **Title** to `Under $60`.
3. Under **Collection type**, select **Smart** (Automated).
4. Under **Conditions**:
   - First dropdown: `Price`
   - Second dropdown: `is less than`
   - Third input: `60`
5. Click **Save** at the top right. Wait 2–3 seconds and scroll down to **Products**: you will see items priced under `$60` (e.g., `VELORA Classic Oversized Tee $38`, `Ribbed Tank $28`, `Canvas Tote $45`, `Chino Shorts $58`).
6. Now test live rule matching:
   - Open **Products**, click a `$65` product (e.g., `VELORA Silk Scarf`).
   - Change its variant **Price** from `65.00` to `55.00` and click **Save**.
   - Return to **Products → Collections → Under $60** and refresh the page (`F5`): `VELORA Silk Scarf` now appears automatically inside `Under $60`!
   - Change `VELORA Silk Scarf` back to `65.00` and click **Save**; refreshing `Under $60` removes it automatically.
7. Document your 6 collection handles (`new-arrivals`, `outerwear`, `essentials`, `footwear`, `accessories`, `under-60`) in `velora-notes/day-03-collections.md` and commit:
```bash
cd velora-notes
git add day-03-collections.md
git commit -m "Day 3: 30 products, inventory rules, and 6 collections"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Automated collection shows **0 products** because of a typo in a tag or product type (e.g., `outerwear` vs `Outerwear`, or `essential` vs `essentials`).  
  **Fix:** Tags and types must match your rule cleanly. Always pick from the existing dropdown in Shopify when adding tags/types.
- **Mistake:** Checking **"Continue selling when out of stock"** by accident on normal items.  
  **Fix:** Keep that box unchecked unless the item is a pre-order, otherwise `0`-stock variants will still appear purchasable.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify 30 Active Products:** In **Admin → Products**, filter by `Status: Active` and verify the count is `30`.
2. **Verify Collection Populations:** Open **Products → Collections**. Check the **Products** column for each of your collections (`New Arrivals`, `Outerwear`, `Essentials`, `Footwear`, `Accessories`)—every single one must show `3+` products (zero `0`s).
3. **Check 0-Stock & Low-Stock Variants:** Go to **Products → Inventory**, sort by **Available** ascending, and confirm your 2 intentional `0`-stock variants and 3 low-stock (`2–3`) variants appear at the top, with **Continue selling when out of stock** unchecked.
4. **Verify Collection Handles:** Open each collection, scroll to **Search engine listing → Edit**, and note the URL handle (e.g., `new-arrivals`, `outerwear`) so your menus tomorrow link cleanly.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants hate manually updating 10 different category pages every time they drop new inventory. Building Automated (Smart) collections with clean tags and types saves clients hours every week and prevents overselling by enforcing strict inventory tracking.
- **3-Question Quick Quiz:**
  1. When should you choose a **Manual** collection instead of an **Automated** collection?
  2. What happens on the storefront if **Continue selling when out of stock** is accidentally checked on a `0`-stock variant?
  3. If an Automated collection shows `0` products even though you tagged items, what is the first thing to check?

<details>
<summary>Check Quiz Answers</summary>

1. Use a **Manual** collection for hand-curated edits (like `Footwear` or `Editor's Picks`) where you want exact human control over which products appear, and **Automated** when products should enter automatically based on rules like tags, types, or price.
2. Customers can still add the out-of-stock item to their cart and complete checkout, causing overselling and forced refunds.
3. Check for typos or spelling/casing mismatches between the collection condition and the product's tag or `Product type` (e.g., `essential` vs. `essentials`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | All 30 Active products appear in their assigned Automated/Manual collections with accurate stock counts. | Open each of the 5 collections in Admin and click **View** to inspect the collection grid at `1280px`. |
| **Mobile (375px)** | Collection product grid reflows cleanly on narrow viewports with readable product titles and prices. | Preview a collection URL in DevTools at `375px` and scroll through all cards. |
| **Edge / Error Case** | `0`-stock test variants display as Sold Out and cannot be added to cart; low-stock (`2–3`) variants stay purchasable. | Select a `0`-stock variant on the storefront and confirm the **Sold out** state blocks checkout. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 3: Complete 30-product catalog, inventory, and 5 collections"
```

#### 6. End-of-Day Checklist
- [ ] VELORA now has **30 Active products** with Nano Banana images and unique SKUs.
- [ ] Realistic inventory counts set (including `0`-stock and `2–3` low-stock test variants).
- [ ] Created 5 core collections (mix of Automated and Manual) and verified their products.
- [ ] Tested automated price-based collection rules in the solo challenge.
- [ ] Committed Day 3 notes to Git.

---

### Day 4 — Navigation, Pages, Blogs, Markets & Store Policies

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Navigation menus, Pages vs. Blogs, Shopify Markets, and mandatory Store Policies.
- **0:40–1:00 (20m) — Official Docs:** Read [Shopify Help: Menus and links](https://help.shopify.com/en/manual/online-store/menus-and-links) and [Store policies](https://help.shopify.com/en/manual/checkout-settings/refund-privacy-tos).
- **1:00–2:40 (100m) — Build:** Create `About VELORA` and `Contact` (using the `contact` template) pages, configure Main menu and Footer menu, generate all 4 legal Store Policies, and add a secondary test market in **Settings → Markets**.
- **2:40–3:20 (40m) — Solo Practice:** Publish 1 VELORA Journal blog post linking to 2 products, and build a nested dropdown sub-menu under **Essentials** in Main menu.
- **3:20–3:45 (25m) — Debug & Test:** Click every link inside Admin Navigation to confirm zero broken `#` URLs, and verify the Contact page uses the `contact` theme template.
- **3:45–4:00 (15m) — Document & Git Commit:** Save your site map (menus + pages + markets) in `velora-notes/day-04-navigation.md` and commit to Git.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** `Online Store → Pages`, `Content → Menus`, `Content → Blog posts`, `Settings → Policies`, and `Settings → Markets`.
- **Local Files:** `velora-notes/day-04-navigation.md`.
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Navigation (Menus):**  
  Menus are the signposts of your store. The **Main menu** lives in the header at the top of every page; the **Footer menu** lives at the bottom. If shoppers can't find a category in 2 seconds, they leave.
- **Pages vs. Blogs:**  
  - **Pages** are static, timeless info: `About VELORA`, `Contact`, `Size Guide`.  
  - **Blogs** are dated articles (`"How to Style Linen in Summer"`) used to bring free Google search traffic (SEO) and tell brand stories.
- **Shopify Markets:**  
  Markets let one Shopify store sell to multiple countries (e.g., United States in USD, United Kingdom in GBP, Europe in EUR) with local currencies, languages, and shipping rules.
- **Store Policies:**  
  Legal pages (`Refund policy`, `Privacy policy`, `Terms of service`, `Shipping policy`). Payment processors (like Shopify Payments or Stripe) and Google Shopping will **reject** a store that doesn't have clear, accessible policies.

**Key Terms Glossary:**
- **Main Menu:** Primary top navigation bar linking shoppers to key collections and pages.
- **Footer Menu:** Bottom navigation links for support, search, and legal policies.
- **Theme Template:** A layout blueprint assigned to a page (e.g., `contact` template renders a contact form automatically).
- **Shopify Markets:** Built-in cross-border tool for managing international currencies, domains, and languages.
- **Store Policies:** Standardized legal pages managed under **Settings → Policies**.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Header Main Menu] --> [Collections (/collections/...)] & [About Page (/pages/about-velora)]
[Footer Menu]      --> [Contact Form (/pages/contact)] & [Legal Policies (/policies/...)]
```
Think of **Navigation Menus** as the ceiling signs in a department store ("Shoes →", "Jackets →") and **Pages** as the customer service desk and store rules posted near the exit. **Shopify Markets** is like having a currency converter sign at the door so a shopper from London sees prices in Pounds (`£`) while a shopper in New York sees Dollars (`$`).

#### 2. Real Example / Code / Exact Clicks
```text
Pages (Online Store -> Pages):
  1. Title: About VELORA | Visibility: Visible | Template: Default page
  2. Title: Contact      | Visibility: Visible | Template: contact

Main menu (Content -> Menus -> Main menu):
  - New Arrivals  -> Collection: New Arrivals
  - Outerwear     -> Collection: Outerwear
  - Essentials    -> Collection: Essentials
  - Footwear      -> Collection: Footwear
  - Accessories   -> Collection: Accessories
  - About         -> Page: About VELORA

Footer menu (Content -> Menus -> Footer menu):
  - Search        -> Search
  - About VELORA  -> Page: About VELORA
  - Contact       -> Page: Contact
  - Shipping      -> Policy: Shipping policy
  - Returns       -> Policy: Refund policy
```

**Line-by-Line Plain-English Walkthrough:**
- **`Pages` (`Visibility: Visible`):** Publishes the page immediately; `Hidden` keeps it invisible to shoppers.
- **`Template: contact`:** Tells Shopify to render the theme's built-in contact form (Name, Email, Message) instead of plain text only.
- **`Main menu` items:** Uses Shopify's internal object picker (`Collection: Outerwear`, `Page: About VELORA`) rather than hardcoding URLs—so if a handle changes, the link stays intact.
- **`Footer menu` items:** Groups utility and legal links (`Search`, `Shipping`, `Returns`) where shoppers expect to find them at the bottom of every page.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Go to **Online Store → Pages → Add page**:
   - **Page 1:** Title `About VELORA`. Paste a 2-paragraph brand story (*"VELORA crafts minimalist, timeless wardrobe essentials from heavyweight organic cottons, virgin wool, and breathable linen."*). Under **Visibility**, select **Visible**, keep **Theme template** as `Default page`, and click **Save**.
   - **Page 2:** Click **Add page**, Title `Contact`, add a short intro line (*"Questions about sizing or an order? Reach us below."*), set **Visibility** to **Visible**, and in the right-hand **Theme template** dropdown select `contact`. Click **Save**.
2. Go to **Content → Menus**:
   - Click **Main menu**. Remove any default placeholder links, then click **Add menu item** for each of the 6 links (`New Arrivals`, `Outerwear`, `Essentials`, `Footwear`, `Accessories`, `About` → linking to the real Collections and `About VELORA` Page). Click **Save menu**.
   - Go back to **Content → Menus** and click **Footer menu**. Add `Search` (`Search`), `About VELORA` (`Pages → About VELORA`), `Contact` (`Pages → Contact`), `Shipping` (`Policies → Shipping policy`), and `Returns` (`Policies → Refund policy`). Click **Save menu**.
3. Go to **Settings → Policies**:
   - Click into **Return and refund policy**, click **Create from template** (or **Insert template**), review, and save.
   - Repeat **Create from template** for **Privacy policy** and **Terms of service**.
   - In **Shipping policy**, write: `"All VELORA orders ship within 1–2 business days. Standard shipping is $10.00; Express shipping is FREE on orders over $100.00."` Click **Save**.
4. Go to **Settings → Markets**:
   - Inspect your primary market, then click **Create market** (or **Add market**), name it `United Kingdom`, select **United Kingdom**, and click **Save** so you can test multi-currency later.

**Expected Output / How to Verify It Worked:**
- **Online Store → Pages** shows `About VELORA` and `Contact` (both **Visible**, `Contact` assigned to `contact` template).
- **Content → Menus** shows **Main menu** (6 items) and **Footer menu** (5 items) with real collection/page/policy targets (zero `#` placeholders).
- **Settings → Policies** has all 4 policies saved.

#### 3b. Exact Expected Terminal / Browser Output
When you visit `/pages/contact` and `/policies/shipping-policy` on your storefront, the browser renders:
```text
# Browser (/pages/contact)
Contact
Questions about sizing or an order? Reach us below.
[ Name ]  [ Email * ]  [ Phone number ]  [ Comment ]  [ Send ]

# Browser (/policies/shipping-policy)
Shipping policy
All VELORA orders ship within 1–2 business days. Standard shipping is $10.00;
Express shipping is FREE on orders over $100.00.
```

#### 4. 40-Minute Solo Practice Challenge
1. Go to **Content → Blog posts** and publish **1 VELORA Journal post** titled `"The Capsule Wardrobe Guide: 5 Pieces That Work Everywhere"`, linking to 2 of your VELORA products in the article body.
2. Add a nested dropdown item under **Essentials** in the Main menu (drag a sub-link slightly to the right under `Essentials`) so you see how Shopify builds multi-level dropdown menus.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Publish the VELORA Journal Blog Post:**
   - In Shopify Admin, click **Content → Blog posts → Add blog post**.
   - **Title:** `The Capsule Wardrobe Guide: 5 Pieces That Work Everywhere`
   - **Content:** Write 2 short paragraphs and highlight two product names (e.g., `VELORA Classic Oversized Tee` and `VELORA Wool Trench Coat`), click the **Insert link** icon in the toolbar, and paste `/products/velora-classic-oversized-tee` and `/products/velora-wool-trench-coat`.
   - On the right panel under **Visibility**, select **Visible** (not Hidden). Under **Blog**, select `News` (or create a new blog named `Journal`).
   - Click **Save**.

2. **Create a Nested Dropdown under Essentials:**
   - Go to **Content → Menus → Main menu**.
   - Click **Add menu item**: Name `Under $60`, Link → **Collections → Under $60** (or `Search` if you removed `Under $60`), and click **Add**.
   - Grab the 6-dot drag handle (`⋮⋮`) next to `Under $60`, drag it **directly underneath `Essentials`**, and shift it slightly to the **right** until the vertical indent line snaps under `Essentials`.
   - Click **Save menu**. `Essentials` now has a nested dropdown menu item!

3. Save your site map in `velora-notes/day-04-navigation.md` and commit:
```bash
cd velora-notes
git add day-04-navigation.md
git commit -m "Day 4: Pages, menus, policies, markets, and journal post"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Creating a `Contact` page with the `default` template instead of the `contact` template—leaving a blank page with no form.  
  **Fix:** Open the `Contact` page in Admin and change **Theme template** to `contact`.
- **Mistake:** Forgetting to click **Save menu** after adding links.  
  **Fix:** Always click the **Save** button at the top/bottom of the menu editor before leaving the page.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Page Templates & Visibility:** Open **Online Store → Pages** and confirm both `About VELORA` and `Contact` show **Visible** (no "Hidden" badge), and clicking `Contact` shows `Theme template: contact`.
2. **Audit Every Menu Target:** Open **Content → Menus → Main menu** and **Footer menu**. Verify every row points to a real Collection, Page, Search, or Policy (no `#` or empty links).
3. **Verify All 4 Policies:** Open **Settings → Policies** and check that Refund, Privacy, Terms of service, and Shipping policy all have non-empty text and a **Saved** status.
4. **Verify Markets:** Open **Settings → Markets** and confirm both your Primary market and `United Kingdom` appear as **Active**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Payment gateways and Google Merchant Center regularly suspend or reject new stores that lack accessible Refund, Privacy, Terms, and Shipping policies. Setting up clean navigation, a working Contact template, and international Markets makes a client store both legally compliant and ready to convert global traffic.
- **3-Question Quick Quiz:**
  1. Why should you assign the `contact` theme template to your Contact page instead of leaving it on `Default page`?
  2. Why is it better to link Main menu items using Shopify's internal object picker (e.g., `Collection: Outerwear`) rather than pasting hardcoded URLs?
  3. Name the 4 legal Store Policies configured under **Settings → Policies**.

<details>
<summary>Check Quiz Answers</summary>

1. The `contact` template automatically renders the theme's built-in contact form (Name, Email, Message), whereas `Default page` only displays static text.
2. Using Shopify's internal object picker keeps the link intact even if a collection or page URL handle is renamed later.
3. **Return and refund policy**, **Privacy policy**, **Terms of service**, and **Shipping policy**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Main menu and Footer menu render all 5 collections, `About VELORA`, `Contact`, and all 4 policy links without broken URLs. | Click every link in the header and footer on the storefront preview at `1280px`. |
| **Mobile (375px)** | Header navigation collapses into a mobile menu toggle and Footer links stack cleanly without overlapping. | Open the storefront at `375px`, expand the mobile menu, and verify every collection and page link. |
| **Edge / Error Case** | Submitting the `Contact` page (`page.contact` template) with an empty required email shows browser/Shopify validation instead of failing silently. | Open `/pages/contact` and click **Send** with blank fields to verify validation feedback. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 4: Configure navigation, pages, policies, and markets"
```

#### 6. End-of-Day Checklist
- [ ] `About VELORA` and `Contact` (with `contact` template) pages are published.
- [ ] Main menu and Footer menu link to all 5 collections, pages, and policies.
- [ ] All 4 store policies saved under **Settings → Policies**.
- [ ] Secondary market added under **Settings → Markets**.
- [ ] Committed Day 4 notes to Git.

---

### Day 5 — Shipping, Payments & Installing Shopify Horizon

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Shipping Zones, price-based shipping thresholds to boost AOV, Bogus Gateway test mode, and Shopify's **Horizon** theme architecture.
- **0:40–1:00 (20m) — Official Docs:** Read [Shopify Help: Setting up shipping rates](https://help.shopify.com/en/manual/shipping/setting-up-and-managing-your-shipping) and [Testing orders with Bogus Gateway](https://help.shopify.com/en/manual/checkout-settings/test-orders).
- **1:00–2:40 (100m) — Build:** Configure `$10` Standard vs. `$100+` Free Shipping rules, activate **Bogus Gateway**, install and **Publish** **Shopify Horizon**, and open the Theme Editor.
- **2:40–3:20 (40m) — Solo Practice:** Customize Horizon's color scheme (`#FAF9F6` Warm Ivory, `#111111` Charcoal) and connect your Main menu + Footer menu in the Theme Editor.
- **3:20–3:45 (25m) — Debug & Test:** Open the live storefront in a new tab using your storefront password and verify Horizon renders with your header menu, footer menu, and products.
- **3:45–4:00 (15m) — Document & Git Commit:** Save your shipping rules and Horizon color palette in `velora-notes/day-05-horizon.md` and commit to Git.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** `Settings → Shipping and delivery`, `Settings → Payments`, `Online Store → Themes`, and the **Horizon Theme Editor** (`Customize`).
- **Storefront URL:** `https://velora-fashion-dev.myshopify.com` (with your storefront password).
- **Local Files:** `velora-notes/day-05-horizon.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Shipping Zones & Rates:**  
  A **Shipping Zone** is *where* you ship (e.g., Domestic / Rest of World). A **Shipping Rate** is *how much* you charge (e.g., `$10 Standard`, or `Free Shipping over $100`). Setting a free-shipping threshold (`$100`) is a classic e-commerce lever to boost **AOV**—shoppers happily add a `$38` tee to avoid paying `$10` shipping!
- **Payments & Bogus Gateway:**  
  On a live store, you connect **Shopify Payments** or Stripe. On a **Development Store**, real credit cards are blocked so nobody gets charged by accident. Instead, Shopify gives us **Bogus Gateway**—a simulated payment processor that lets us test approved cards, declined cards, and gateway errors safely.
- **Shopify Horizon Theme:**  
  **Horizon** (`Shopify/horizon`) is Shopify's modern flagship first-party theme. Unlike older rigid themes, Horizon is built on modular **Theme Blocks** (`blocks/`) and **Section Groups**, giving merchants and developers massive layout flexibility with clean, modern performance.

**Key Terms Glossary:**
- **Shipping Zone:** Geographic region(s) sharing the same shipping rates.
- **Price-Based Condition:** Rule that unlocks a shipping rate based on order subtotal (e.g., `$100.00 and up`).
- **Bogus Gateway:** Shopify's built-in test payment provider for development stores.
- **Horizon:** Shopify's modern flagship open-source theme built on modular Theme Blocks.
- **Theme Editor (Customizer):** Visual drag-and-drop editor under **Online Store → Themes → Customize**.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Cart < $100]  --> [Standard Shipping: $10.00] --> [Checkout] --> [Bogus Gateway Test Card]
[Cart >= $100] --> [Free Express Shipping: $0.00]
```
Think of **Shipping Rules** as a restaurant delivery minimum: orders under \$100 pay a \$10 delivery fee, while orders at \$100 or more deliver for free—which nudges shoppers to add one more item. **Bogus Gateway** is Monopoly play-money for your cash register so you can practice ringing up orders without charging a real credit card, and **Horizon** is the modern interior-design kit that styles how your entire shop looks.

#### 2. Real Example / Code / Exact Clicks
```text
Shipping Rules (Settings -> Shipping and delivery -> General profile):
  Rate 1: Standard Shipping     -> $10.00 (Condition: Order price $0.00 – $99.99)
  Rate 2: Free Express Shipping -> $0.00  (Condition: Order price $100.00 and up)

Payments (Settings -> Payments):
  Choose a provider -> Search "Bogus" -> "(for testing) Bogus Gateway" -> Activate

Theme (Online Store -> Themes):
  Visit Theme Store / Add theme -> Install "Horizon" -> Click "Publish"
```

**Line-by-Line Plain-English Walkthrough:**
- **`Rate 1: Standard Shipping ($0.00 – $99.99)`:** Charges `$10.00` for smaller carts; ending at `$99.99` prevents overlap with the `$100.00` free tier.
- **`Rate 2: Free Express Shipping ($100.00 and up)`:** Automatically drops shipping to `$0.00` once the cart subtotal hits `$100.00`.
- **`(for testing) Bogus Gateway`:** Replaces real credit card processing with safe test card numbers (`1`, `2`, `3`) on your dev store.
- **`Install "Horizon" -> Publish`:** Adds Shopify's official Horizon theme to your library and makes it the live theme shoppers see.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Go to **Settings → Shipping and delivery**:
   - Under **Shipping**, click **General** (your default shipping profile).
   - Inside your domestic shipping zone, click the `...` next to any existing default rates and **Delete** them so you start clean.
   - Click **Add rate**:
     - Rate name: `Standard Shipping`, Price: `10.00`.
     - Click **Add conditional pricing** → select **Based on order price** → Minimum price: `0.00`, Maximum price: `99.99` → **Done**.
   - Click **Add rate** again:
     - Rate name: `Free Express Shipping`, Price: `0.00`.
     - Click **Add conditional pricing** → **Based on order price** → Minimum price: `100.00`, Maximum price: leave blank → **Done**.
   - Click **Save** at the top right.
2. Go to **Settings → Payments**:
   - Click **Choose a provider**, search `Bogus`, select **(for testing) Bogus Gateway**, and click **Activate (for testing) Bogus Gateway**.
3. Go to **Online Store → Themes**:
   - Scroll to **Theme library** → click **Visit Theme Store** (or **Add theme → Visit Theme Store**), search for **Horizon** (free official Shopify theme), and click **Try theme** to install it into your Theme library.
   - Back in **Online Store → Themes**, find **Horizon** in your Theme library and click **Publish → Publish** so it becomes your **Current theme**.
4. Click **Customize** next to Horizon to open the **Theme Editor**.

**Expected Output / How to Verify It Worked:**
- **Settings → Shipping and delivery → General** shows exactly 2 non-overlapping domestic rates (`$0.00–$99.99` at `$10.00`, `$100.00+` at `$0.00`).
- **Settings → Payments** shows `(for testing) Bogus Gateway` as Active.
- **Online Store → Themes** shows **Horizon** at the top under **Current theme**.

#### 3b. Exact Expected Terminal / Browser Output
In **Online Store → Themes** and Chrome DevTools Console (`F12`) on your live storefront, you should see:
```text
# Shopify Admin -> Online Store -> Themes
Current theme: Horizon (Just published)  [ Customize ]

# Browser (https://velora-fashion-dev.myshopify.com)
Header: VELORA   |   New Arrivals  Outerwear  Essentials  Footwear  Accessories  About
Footer: Search   About VELORA   Contact   Shipping   Returns
DevTools Console: 0 errors
```

#### 4. 40-Minute Solo Practice Challenge
Inside the **Horizon Theme Editor** (`Online Store → Themes → Customize`), spend 40 minutes customizing without touching code yet:
1. Click **Theme settings** (gear/paintbrush icon on the left) and set VELORA's color scheme (Warm Ivory `#FAF9F6` background, Charcoal `#111111` text).
2. Connect your **Main menu** in the Header section and **Footer menu** in the Footer section.
3. Click **Save** and preview the storefront in a new tab (using your storefront password from **Online Store → Preferences**).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In **Online Store → Themes**, click **Customize** on **Horizon**.
2. Click the **Theme settings** icon (paintbrush/sliders on the far-left rail) → **Colors**:
   - Click **Scheme 1** (default background scheme):
     - Set **Background** to `#FAF9F6`
     - Set **Text** to `#111111`
     - Set **Primary button** background to `#111111` and button label to `#FAF9F6`
3. Click the **Sections** icon (top-left rail) → click **Header**:
   - In the right/left inspector under **Menu**, click **Change** (or **Select menu**) → pick **Main menu** → **Select**.
4. Scroll down in the Sections panel to **Footer** → click the **Menu** block inside Footer:
   - Select **Footer menu** so your `Search`, `About VELORA`, `Contact`, `Shipping`, and `Returns` links appear in the footer.
5. Click **Save** in the top-right corner of the Theme Editor.
6. Click the `...` menu in the top-left of the Theme Editor → **View** (or open `https://velora-fashion-dev.myshopify.com` in a new tab), enter your storefront password, and verify the Warm Ivory `#FAF9F6` background, Charcoal `#111111` text, Header Main menu, and Footer links all appear.
7. Save your palette and steps in `velora-notes/day-05-horizon.md` and commit:
```bash
cd velora-notes
git add day-05-horizon.md
git commit -m "Day 5: Shipping rules, Bogus Gateway, and Horizon Theme Editor setup"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Overlapping shipping price conditions (e.g., `$0–$100` and `$100+`), causing both Free and `$10` rates to appear at `$100.00`.  
  **Fix:** End Standard Shipping at `$99.99` and start Free Shipping at `$100.00`.
- **Mistake:** Installing Horizon but forgetting to **Publish** it (still previewing Dawn or an old theme).  
  **Fix:** Click **Publish** next to Horizon in **Online Store → Themes**.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Active Theme:** In **Online Store → Themes**, confirm **Horizon** is at the very top under **Current theme** (not sitting in **Theme library**).
2. **Verify Shipping Boundaries:** In **Settings → Shipping and delivery → General**, double-check there are no leftover default rates and that `Standard Shipping` stops at `$99.99` while `Free Express Shipping` starts at `$100.00`.
3. **Verify Bogus Gateway:** In **Settings → Payments**, confirm `(for testing) Bogus Gateway` shows a green **Active** badge.
4. **Live Storefront Check:** Open `https://velora-fashion-dev.myshopify.com` in a new tab, enter your password, and open Chrome DevTools (`F12` → **Console** tab) to confirm there are zero red console errors and your `#FAF9F6` background + Main/Footer menus render.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Misconfigured shipping rates can silently bankrupt a store's margins or make checkout show "Shipping not available." Clients also pay for clean Horizon theme setup—applying their brand palette and connecting navigation menus—before any custom code is even needed.
- **3-Question Quick Quiz:**
  1. Why should Standard Shipping end at `$99.99` if Free Shipping starts at `$100.00`?
  2. Why do we activate **Bogus Gateway** on a Partner development store?
  3. After installing **Horizon** into your Theme library, what extra step is required so shoppers see it live?

<details>
<summary>Check Quiz Answers</summary>

1. Ending Standard Shipping at `$99.99` prevents overlapping price ranges at `$100.00`, which would otherwise display both the `$10` rate and the `$0` free rate at checkout.
2. Development stores cannot process real credit cards; **Bogus Gateway** simulates approved, declined, and error transactions safely without charging anyone.
3. You must click **Publish** on Horizon in **Online Store → Themes** so it moves from the Theme library to **Current theme**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Shopify Horizon renders the connected Header/Footer menus and hero layout cleanly at full desktop width. | Open the published Horizon storefront at `1280×800` and verify header, footer, and collection links. |
| **Mobile (375px)** | Horizon mobile header, menu drawer, and checkout shipping summary fit within `375px` with zero horizontal scroll. | Preview the storefront and checkout summary in DevTools at `375px`. |
| **Edge / Error Case** | Cart subtotal `$99.99` applies `$10` shipping while `$100.00+` applies Free shipping, and Bogus Gateway is active for test mode. | Test checkout shipping calculation just below and at `$100` in **Settings → Shipping** / storefront checkout. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 5: Set shipping rates, Bogus Gateway, and Horizon theme"
```

#### 6. End-of-Day Checklist
- [ ] Shipping rates configured (`$10` under `$100`, Free at `$100+`).
- [ ] **Bogus Gateway** activated under **Settings → Payments**.
- [ ] **Shopify Horizon** installed and published as the active theme.
- [ ] Header and Footer menus connected inside the Horizon Theme Editor.
- [ ] Committed Day 5 notes to Git.

---

### Day 6 — Shopify Magic, Sidekick & Your First Test Order

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Shopify Magic, Sidekick, and why end-to-end test orders are mandatory before any launch.
- **0:40–1:00 (20m) — Official Docs:** Read [Shopify Magic & Sidekick](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/sidekick) and [Bogus Gateway Test Cards](https://help.shopify.com/en/manual/checkout-settings/test-orders).
- **1:00–2:40 (100m) — Build:** Use Sidekick to create `WELCOME10` (10% off), test Shopify Magic on a product description, place Test Order #1 (under `$100` → `$10` shipping) and Test Order #2 (over `$100` + `WELCOME10` → Free shipping), and fulfill Test Order #1.
- **2:40–3:20 (40m) — Solo Practice:** Run the declined payment test (`Card 2`) and partial refund/restock test in Section 4.
- **3:20–3:45 (25m) — Debug & Test:** Check **Admin → Products** to confirm inventory decremented by `1` on purchase and incremented by `1` on restock/refund.
- **3:45–4:00 (15m) — Document & Git Commit:** Save your Bogus Gateway cheat sheet and test-order results in `velora-notes/day-06-orders.md` and commit to Git.

**Files & Tools Needed Today:**
- **Shopify Admin Pages:** `Sidekick` (top-right sparkle icon), `Discounts`, `Products`, and `Orders`.
- **Storefront URL:** `https://velora-fashion-dev.myshopify.com` (checkout flow).
- **Local Files:** `velora-notes/day-06-orders.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Shopify Magic & Sidekick:**  
  **Shopify Magic** is Shopify's built-in AI helper for writing product descriptions and editing product images. **Sidekick** is Shopify's conversational AI assistant right inside the Admin—you can ask it to create discount codes, explain store analytics, or guide you through settings.
- **Why Placing a Test Order is Mandatory:**  
  Never hand a store to a client without placing a real end-to-end test order! A test order proves 4 critical things:
  1. Add to Cart works on the live theme.  
  2. Shipping rates calculate properly (`$10` vs Free over `$100`).  
  3. Checkout completes and creates an order in **Admin → Orders**.  
  4. Inventory automatically drops by `1`!

**Key Terms Glossary:**
- **Shopify Magic:** Built-in AI features across Admin (product copywriting, image background tools).
- **Sidekick:** Conversational AI assistant in Shopify Admin that answers questions and helps configure tasks.
- **Discount Code:** Promotional code entered at checkout (e.g., `WELCOME10` for 10% off).
- **Fulfillment:** Marking an order as packed/shipped (often with a tracking number).
- **Restock:** Returning refunded items back into available inventory count.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Add $38 Tee] --> [Apply WELCOME10] --> [Standard $10 Shipping] --> [Card "1" (Approved)] --> [Order #1001 + Stock -1]
```
**Sidekick** and **Shopify Magic** are like having an experienced store assistant standing beside you who drafts product descriptions and walks you through setting up a `WELCOME10` coupon. Placing a **Test Order** with Bogus Gateway card `1` is a dress rehearsal before opening night: it proves the cash register rings, the coupon subtracts 10%, and the stockroom count drops by 1.

#### 2. Real Example / Code / Exact Clicks
**Bogus Gateway Test Card Numbers (memorize these!):**
```text
Card Number: 1  -> Simulates an APPROVED transaction (Success)
Card Number: 2  -> Simulates a DECLINED transaction (Failure)
Card Number: 3  -> Simulates a GATEWAY ERROR (Exception)
Name on card:      Bogus Gateway (or any name)
Expiry date:       Any future date (e.g., 12/28)
CVV / Security:    Any 3 digits (e.g., 123)
```

**Line-by-Line Plain-English Walkthrough:**
- **`Card Number: 1`:** Tells Bogus Gateway to pretend the bank approved the card and create a real order in **Admin → Orders**.
- **`Card Number: 2`:** Tells Bogus Gateway to reject the card so you can see the exact error message shoppers get on a failed payment.
- **`Card Number: 3`:** Simulates a payment processor outage/timeout.
- **`Name / Expiry / CVV`:** Required form fields; any non-expired date (`12/28`) and 3-digit code (`123`) pass validation.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open **Sidekick** (the sparkle/assistant icon in the top-right bar of Shopify Admin) and ask:  
   `"How do I create a 10% off discount code for new customers?"`  
   Then go to **Discounts → Create discount → Amount off order**:
   - Method: **Discount code** → Code: `WELCOME10`
   - Discount value: **Percentage** `10`%
   - Applies to: **All products** → **Save discount**.
2. Open one product in **Products**, click the **Shopify Magic** sparkle icon in the Description toolbar, generate a polished minimalist fashion description, and click **Keep → Save**.
3. Place **Test Order #1 (Under $100)**:
   - Open your live VELORA storefront (`velora-fashion-dev.myshopify.com`, enter your password).
   - Open `VELORA Classic Oversized Tee` (`$38`), pick `Black / M`, click **Add to cart**, then **Check out**.
   - Enter a test email and shipping address, and verify **Shipping method** shows **Standard Shipping — $10.00**.
   - Under Payment, enter Card Number `1`, Name `Bogus Gateway`, Expiry `12/28`, Security code `123`, and click **Pay now**.
4. Place **Test Order #2 (Over $100 + Discount)**:
   - Add `VELORA Wool Trench Coat` (`$220`) to cart, go to **Check out**, type `WELCOME10` in the **Discount code** box and click **Apply** (`-$22.00`), and verify **Free Express Shipping ($0.00)** applies since the discounted subtotal (`$198.00`) is `$100+`. Complete checkout with Card `1`.
5. Go to **Admin → Orders**, click Test Order `#1001`, click **Fulfill items**, enter tracking number `1Z999AA10123456784`, and click **Fulfill items**. Check **Products → VELORA Classic Oversized Tee** to confirm `Black / M` inventory decreased by `1`.

**Expected Output / How to Verify It Worked:**
- **Admin → Discounts** lists `WELCOME10` as Active (`1` used).
- **Admin → Orders** shows 2 paid test orders (`#1001`, `#1002`), with `#1001` marked **Fulfilled**.
- **Products** inventory for `Black / M` dropped by `1`.

#### 3b. Exact Expected Terminal / Browser Output
After completing both test orders and fulfilling `#1001`, **Shopify Admin → Orders** displays:
```text
Order   Date    Customer       Total     Payment status   Fulfillment status
----------------------------------------------------------------------------
#1002   Today   Test Shopper   $198.00   Paid             Unfulfilled
#1001   Today   Test Shopper   $48.00    Paid             Fulfilled

# Products -> VELORA Classic Oversized Tee -> Black / M -> Inventory history:
Order #1001 placed: -1 (Available: 9)
```

#### 4. 40-Minute Solo Practice Challenge
Test a **failed payment** and a **refund**:
1. Go through checkout again, but enter Bogus Gateway Card Number `2` (Declined) and observe the exact error banner a shopper sees.
2. Go to **Admin → Orders**, open Test Order #1, and click **Refund** to refund 1 item with **Restock item** checked. Watch inventory go back up by `1`!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. **Test Declined Payment (Card `2`):**
   - On your storefront, add any item to cart and proceed to **Check out**.
   - Enter a test email and address, then in Payment enter:
     - Card number: `2`
     - Name: `Bogus Gateway`
     - Expiry: `12/28`
     - Security code: `123`
   - Click **Pay now**.
   - **Observed result:** Checkout blocks completion and displays a red error banner: *"Your payment details couldn’t be verified. Check your card details and try again."* (or *"Card declined"*). No order is created in **Admin → Orders**.

2. **Test Refund + Inventory Restock:**
   - Note the current inventory count of `VELORA Classic Oversized Tee — Black / M` in **Admin → Products** (for example, `9`).
   - Go to **Admin → Orders → #1001**.
   - Click **Refund** in the top action bar.
   - Set quantity to `1` next to `VELORA Classic Oversized Tee — Black / M`.
   - Confirm the **Restock item** checkbox is **checked** (and optionally enter Reason: `Customer test refund`).
   - Click **Refund $XX.XX**.
   - Return to **Admin → Products → VELORA Classic Oversized Tee**: `Black / M` inventory automatically incremented back by `1` (e.g., from `9` back to `10`).

3. Save your Bogus Gateway cheat sheet and observed results in `velora-notes/day-06-orders.md` and commit:
```bash
cd velora-notes
git add day-06-orders.md
git commit -m "Day 6: WELCOME10 discount, test orders, decline test, and refund restock"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Typing a real Visa/Mastercard number into Bogus Gateway.  
  **Fix:** Bogus Gateway only accepts `1` (Approve), `2` (Decline), or `3` (Error).
- **Mistake:** Storefront shows "Opening Soon" password page and you don't know the password.  
  **Fix:** Go to **Online Store → Preferences → Store access** to view or change the storefront password.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Discount Usage:** Open **Admin → Discounts → WELCOME10** and confirm it shows **Active** and **1 used** (from Test Order `#1002`).
2. **Verify Orders & Fulfillment:** Open **Admin → Orders** and confirm `#1001` shows **Paid** + **Fulfilled** (or **Refunded** after the solo challenge) and `#1002` shows **Paid** with `$0.00` shipping.
3. **Verify Inventory Math:** Open **Products → VELORA Classic Oversized Tee**, check `Black / M`'s **Inventory history** (click the quantity number), and confirm you see `-1` for the order and `+1` for the refund restock.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Launching a store without running an end-to-end test order is how agencies accidentally break checkout or shipping rules on launch day. Verifying discounts, shipping tiers, fulfillment, and inventory restock proves the entire revenue pipeline works before real customers arrive.
- **3-Question Quick Quiz:**
  1. What do Bogus Gateway test card numbers `1`, `2`, and `3` simulate?
  2. What happens to a variant's inventory when you refund an order with **Restock item** checked?
  3. What is the difference between **Shopify Magic** and **Sidekick**?

<details>
<summary>Check Quiz Answers</summary>

1. `1` simulates an **approved** transaction, `2` simulates a **declined** card, and `3` simulates a **gateway error**.
2. The refunded quantity is automatically added back to the variant's available inventory count.
3. **Shopify Magic** is Shopify's built-in AI for generating product copy and editing images, while **Sidekick** is the conversational AI assistant in Admin that helps you configure tasks and understand store data.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Checkout accepts `WELCOME10` (10% off), applies `$10` or Free shipping accurately, and completes Bogus Gateway (`1`) orders. | Place an under-`$100` and over-`$100` test order on desktop and verify totals + Admin **Orders**. |
| **Mobile (375px)** | Discount code input, order summary toggle, and Bogus Gateway payment fields are usable on a `375px` screen. | Walk through checkout on `375px` mobile emulation and apply `WELCOME10`. |
| **Edge / Error Case** | Bogus card `2` triggers a declined payment error without creating an order, and refunding/restocking restores variant inventory. | Submit card number `2` to confirm failure handling, then refund a test order and check product stock. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 6: Test Sidekick, WELCOME10 discount, and Bogus orders"
```

#### 6. End-of-Day Checklist
- [ ] Tested **Sidekick** and **Shopify Magic** inside Admin.
- [ ] Created discount code `WELCOME10` (10% off).
- [ ] Placed successful test orders under `$100` (`$10` shipping) and over `$100` (Free shipping) using Bogus Gateway (`1`).
- [ ] Fulfilled a test order, tested declined card (`2`), and verified inventory restock on refund.
- [ ] Committed Day 6 notes to Git.

---

### Day 7 — Weekly Review & Store Audit

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on QA audits and what separates a hobby store from a client-ready `$150+` Shopify Store Setup.
- **0:40–1:00 (20m) — Official Docs:** Review [Shopify Launch Checklist](https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/setup-getting-ready) to see what live merchants verify before launch.
- **1:00–2:40 (100m) — Build:** Audit the entire VELORA storefront in an Incognito browser window: every Main & Footer menu link, all 5 Collections, 0-stock Sold Out behavior, Contact form, and Analytics dashboard. Fix any gaps immediately.
- **2:40–3:20 (40m) — Solo Practice:** Write/record the 3-minute Upwork client walkthrough script in Section 4.
- **3:20–3:45 (25m) — Debug & Test:** Re-verify every fixed item in Incognito and confirm zero dead `#` links or draft products remain.
- **3:45–4:00 (15m) — Document & Git Commit:** Write `velora-notes/week-01-summary.md` and commit your Week 1 milestone to Git.

**Files & Tools Needed Today:**
- **Browser Mode:** Chrome/Edge **Incognito / Private Window** (`Ctrl+Shift+N`) on `https://velora-fashion-dev.myshopify.com`.
- **Shopify Admin Pages:** `Analytics`, `Products`, `Content → Menus`, and `Online Store → Themes`.
- **Local Files:** `velora-notes/week-01-summary.md`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Weekly Audits Matter:**  
  Professional developers never rush straight to the next week without verifying the foundation. A single broken menu link, missing policy, or untracked variant will cause confusion when we start writing HTML/CSS/JS in Week 2 and Liquid in Week 4.
- **What Makes a Store "Client-Ready":**  
  Every product has clean imagery, variants have unique SKUs, collections populate accurately, menus don't dead-end, shipping & discounts calculate cleanly, and test orders flow from cart to fulfillment.

**Key Terms Glossary:**
- **Store Audit:** Systematic inspection of every page, link, product, and checkout rule from a shopper's perspective.
- **Incognito / Private Window:** Browser mode with no saved admin cookies, letting you experience the store like a brand-new visitor.
- **Analytics Dashboard:** Shopify Admin section showing Total Sales, Sessions, Conversion Rate, and AOV.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Incognito Browser] --> [Test All Menus & Policies] --> [Test 0-Stock "Sold out"] --> [Check Admin Analytics]
```
Opening your store in an **Incognito** browser window is like putting on a disguise and walking into your own shop as a first-time stranger. You test every door, check that out-of-stock racks actually say `"Sold out"`, and verify the cash register stats appear on your **Analytics** clipboard before inviting real customers inside.

#### 2. Real Example / Code / Exact Clicks
**VELORA Week 1 Store Audit Scorecard:**
```text
[x] Brand Identity:   VELORA name, currency, clean Horizon theme published
[x] Catalog:          30 Active products, Nano Banana images, Size+Color variants, SKUs
[x] Inventory:        Track quantity ON, 0-stock & low-stock test items present
[x] Collections:      5 core collections (Automated + Manual) all populated
[x] Navigation:       Main menu (6 links) + Footer menu (5 links) working
[x] Legal & Pages:    About, Contact (contact template), 4 Store Policies saved
[x] Commerce Flow:    Shipping ($10 / Free $100+), Bogus Gateway, WELCOME10, 2+ test orders
```

**Line-by-Line Plain-English Walkthrough:**
- **`Brand Identity`:** Confirms shoppers see **VELORA** and the modern **Horizon** theme instead of "My Store" or an older theme.
- **`Catalog` & `Inventory`:** Confirms all 30 items are Active, have photos, unique SKUs, and real stock limits.
- **`Collections` & `Navigation`:** Confirms every menu link leads to a populated collection, page, or policy with zero dead ends.
- **`Commerce Flow`:** Proves a shopper can add to cart, apply `WELCOME10`, get `$10` or Free shipping, and complete checkout.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your VELORA storefront (`https://velora-fashion-dev.myshopify.com`) in an **Incognito / Private browser window** (`Ctrl+Shift+N` in Chrome) and enter your storefront password:
   - Click every single link in the **Main menu** (`New Arrivals`, `Outerwear`, `Essentials`, `Footwear`, `Accessories`, `About`) and **Footer menu** (`Search`, `About VELORA`, `Contact`, `Shipping`, `Returns`).
   - Open all 5 **Collections** and confirm products load with crisp Nano Banana images and prices.
   - Open one of your **0-stock variants** (e.g., `VELORA Wool Trench Coat — Black / XL`) and confirm the button displays **`Sold out`** and cannot be added to cart.
   - Open `/pages/contact` and verify the working Contact form appears.
2. In **Shopify Admin → Analytics**, inspect your **Total sales**, **Orders**, and **Average order value** cards to see your test orders reflected.
3. Create `velora-notes/week-01-summary.md` documenting your store URL, 5 collection handles, and audit results, and commit to Git.

**Expected Output / How to Verify It Worked:**
- Every Main menu and Footer menu link loads a real page, collection, or policy (zero 404s or `#` dead links).
- `0`-stock test variants show a disabled `"Sold out"` state.
- **Admin → Analytics** reflects your test orders.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Network** tab (Incognito) and your `velora-notes/` terminal, you should observe:
```text
# Chrome DevTools -> Network (clicking all Main & Footer menu links)
GET /collections/new-arrivals   200 OK
GET /collections/outerwear      200 OK
GET /pages/contact              200 OK
GET /policies/shipping-policy   200 OK

# Terminal (inside velora-notes/)
$ git log --oneline
a1b2c3d Complete Week 1: VELORA store audit and client walkthrough
...
```

#### 4. 40-Minute Solo Practice Challenge
Pretend a client hired you on Upwork for a **$150 Shopify Store Setup** and asked for a 3-minute walkthrough. Record a quick Loom/screen video (or write a 10-bullet walkthrough script in `week-01-summary.md`) explaining:
- How VELORA's 5 collections work (Automated vs. Manual).
- How shipping increases AOV (`$10` vs. Free over `$100`).
- Proof that checkout, discounts, and inventory tracking work end-to-end.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this complete 10-bullet walkthrough script to `velora-notes/week-01-summary.md`:

```markdown
# Week 1 Summary & Client Walkthrough Script — VELORA

## 3-Minute Client Walkthrough Script (Upwork Store Setup Deliverable)
1. **Intro & Theme:** "Hi! Your VELORA store is live on Shopify's modern Horizon theme with your brand palette (`#FAF9F6` / `#111111`), custom header/footer navigation, and legal policies configured."
2. **Catalog & Variants:** "All 30 fashion products are Active with studio photography, Size/Color variants, unique warehouse SKUs (`VLR-...`), and Compare-at pricing on sale items."
3. **Automated vs. Manual Collections:** "Four of your five collections (`New Arrivals`, `Outerwear`, `Essentials`, `Accessories`) are Automated—any new product you tag `new` or set as `Outerwear` enters the collection automatically. `Footwear` is Manual so you can hand-curate seasonal shoe drops."
4. **Inventory Protection:** "Inventory tracking is active across all variants, so out-of-stock sizes automatically switch to `Sold out` and prevent overselling."
5. **AOV Shipping Strategy:** "Shipping is set to `$10` Standard under `$100` and Free Express Shipping at `$100+`—encouraging shoppers to add a second item to unlock free shipping."
6. **Navigation & Trust Pages:** "Shoppers can reach every collection from the Main menu, and your `About`, `Contact` form, `Shipping`, and `Refund` policies are linked in the Footer."
7. **Promotions:** "Your `WELCOME10` 10%-off discount code is active and verified at checkout."
8. **End-to-End Test Orders:** "I placed test orders using Shopify's Bogus Gateway—one under `$100` verifying `$10` shipping, and one over `$100` with `WELCOME10` verifying Free Shipping."
9. **Fulfillment & Restock Proof:** "Order `#1001` was fulfilled with tracking and tested with a refund/restock, confirming inventory increments back automatically."
10. **Next Steps:** "Once you're ready to accept live payments, simply swap Bogus Gateway for Shopify Payments and remove the storefront password under Online Store -> Preferences."
```

Commit your Week 1 milestone:
```bash
cd velora-notes
git add week-01-summary.md
git commit -m "Complete Week 1: VELORA store audit and client walkthrough"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving broken `#` placeholder links in the Main or Footer menu.  
  **Fix:** Click every link on the live storefront and replace any dead link with its real collection, page, or policy.
- **Mistake:** Skipping the Week 1 review and jumping straight to HTML/CSS.  
  **Fix:** Having 30 real products and 5 real collections ready now will make Week 4–6 Liquid development 10× faster and more realistic.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Incognito Link Crawl:** In an Incognito window (`Ctrl+Shift+N`), click all 6 Main menu links and 5 Footer menu links. Open DevTools (`F12` → **Network** tab) and verify every navigation returns HTTP `200` (no `404 Not Found`).
2. **0-Stock UI Check:** Visit `VELORA Wool Trench Coat`, select `Black` + `XL` (your `0`-stock variant), and confirm the button text changes to **Sold out** and is disabled.
3. **Contact Form Check:** Visit `/pages/contact` and confirm the Name, Email, Phone, and Comment inputs render cleanly.
4. **Git Log Check:** In `velora-notes/`, run:
   ```bash
   git log --oneline
   ```
   Confirm you see clean daily commits from Day 1 through Week 1.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** A structured pre-launch QA audit in an Incognito window—combined with a clear 3-minute client walkthrough—separates a $150+ professional Shopify setup from an amateur handoff that breaks on day one.
- **3-Question Quick Quiz:**
  1. Why should you test the storefront in an **Incognito / Private** browser window instead of your normal Admin browser session?
  2. What HTTP status code should every Main menu and Footer menu link return in the DevTools Network tab?
  3. What two steps must a merchant take before accepting real live customer orders on a store tested with Bogus Gateway?

<details>
<summary>Check Quiz Answers</summary>

1. An Incognito window has no saved Admin cookies or cached session state, letting you experience the store exactly as a brand-new visitor sees it.
2. HTTP `200` (not `404 Not Found`).
3. Replace **Bogus Gateway** with a live payment provider (like **Shopify Payments**) under **Settings → Payments**, and remove the storefront password under **Online Store → Preferences**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Full storefront audit in Incognito confirms 30 products, 5 collections, 4 policies, and Contact page work end-to-end. | Open the live `.myshopify.com` store in Incognito at `1280px` and click through every menu item. |
| **Mobile (375px)** | Storefront home, collection, product, and policy pages render without clipped text or horizontal overflow at `375px`. | Audit Home, Collection, Product, and Contact pages in DevTools at `375px`. |
| **Edge / Error Case** | `0`-stock variants remain unpurchasable and no placeholder Lorem Ipsum or broken `404` links exist in navigation. | Check DevTools **Network** tab for any `404` responses while browsing and verify a Sold Out variant. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 7: Complete Week 1 storefront audit and walkthrough"
```

#### 6. End-of-Day Checklist
- [ ] Audited every Main menu and Footer menu link on the live storefront in Incognito.
- [ ] Verified all 30 products, 5 collections, 4 policies, and Contact form.
- [ ] Confirmed `0`-stock variants show as Sold Out.
- [ ] Completed Week 1 walkthrough summary, committed to Git, and ready for **Phase 02: Web Development Fundamentals**.
