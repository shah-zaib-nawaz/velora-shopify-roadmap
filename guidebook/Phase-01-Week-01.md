# Phase 01 — E-Commerce & Shopify Fundamentals (Week 1 · Days 1–7)
**Goal:** Understand how online stores make money and launch the **VELORA** development store on Shopify **Horizon**.  
**Service Unlocked:** Shopify Store Setup ($50–$200)  
**Official Docs:** [Shopify Help Center](https://help.shopify.com) · [Shopify Partners](https://www.shopify.com/partners)

---

## Week 1: Store Setup & Core Commerce Concepts

### Day 1 — How E-Commerce Works & Your Shopify Partner Store
#### 1. What You Will Learn (Easy Words)
- **E-commerce:** Buying and selling products over the internet.
- **Business Models:**
  - **DTC (Direct-to-Consumer):** A brand (like VELORA) sells its own clothes directly to shoppers without middlemen.
  - **B2C (Business-to-Consumer):** Any business selling to everyday people (e.g., Amazon, Zara).
  - **B2B (Business-to-Business):** A business selling in bulk to another business (e.g., a factory selling 500 shirts to a store).
- **Customer Journey & Sales Funnel:** The path a visitor takes: *Sees ad/link → Lands on store → Views product → Adds to cart → Starts checkout → Pays*. At each step some people leave, which is why it looks like a funnel.
- **Shopify Partner Account & Development Store:** A free Partner account lets you create unlimited **Development Stores** to build and test without paying a monthly fee.

#### 2. Step-by-Step Build in VELORA
1. Go to `partners.shopify.com` and create a free **Shopify Partner** account.
2. In the Partner Dashboard, click **Stores → Add store → Create development store**.
3. Choose **"Create a store to test and build"**, name it `velora-fashion-dev` (or similar), and pick your country/currency.
4. Log into the **Shopify Admin** (`admin.shopify.com`) and click through every left-sidebar item (Home, Orders, Products, Customers, Content, Analytics, Marketing, Discounts, Online Store) just to see where everything lives.

#### 3. End-of-Day Checklist
- [ ] Created a free Shopify Partner account.
- [ ] Created the `VELORA` development store.
- [ ] Can explain DTC, B2C, B2B, and the 6 steps of the sales funnel in my own words.
- [ ] Explored every main section of the Shopify Admin sidebar.

---

### Day 2 — Metrics, Products, Variants & AI Product Images
#### 1. What You Will Learn (Easy Words)
- **Conversion Rate (CR):** Out of 100 visitors, how many actually buy? Formula: `(Orders ÷ Sessions) × 100`.
- **Average Order Value (AOV):** Average money spent per order. Formula: `Total Revenue ÷ Total Orders`.
- **Customer Lifetime Value (CLV):** Total money one customer spends with your brand over their entire life.
- **Products vs. Variants:** A **Product** is "VELORA Classic Oversized Tee". Its **Variants** are the combinations of **Options** like Size (`S, M, L, XL`) and Color (`Black, Ivory, Olive`). Each variant has its own **SKU** (Stock Keeping Unit) and price.

#### 2. Step-by-Step Build in VELORA
1. Use **Nano Banana** to generate clean, studio-style fashion photos for 15 VELORA products (e.g., hoodies, oversized tees, trench coats, linen shirts, trousers).
2. In Shopify Admin, go to **Products → Add product**.
3. Add 15 products with:
   - Clear title, short benefit-focused description, and product type (e.g., `Tops`, `Outerwear`).
   - Price and Compare-at price (for sale items).
   - Options: **Size** (`S`, `M`, `L`, `XL`) and **Color** (at least 2 colors).
   - Unique SKUs like `VLR-TEE-BLK-M`.

#### 3. End-of-Day Checklist
- [ ] Generated product images for 15 fashion items using Nano Banana.
- [ ] Added 15 products with Size + Color variants and unique SKUs in VELORA.
- [ ] Can calculate Conversion Rate and AOV from sample numbers.

---

### Day 3 — Inventory, Collections & Remaining 15 Products
#### 1. What You Will Learn (Easy Words)
- **Inventory:** How many units of each variant you have in stock. Turning on **Track quantity** stops customers from buying sold-out sizes.
- **Collections:** Groups of products so shoppers can browse easily (like aisles in a store).
  - **Manual Collection:** You pick every product by hand.
  - **Automated (Smart) Collection:** Shopify adds products automatically based on rules (e.g., `Product tag is equal to outerwear` or `Price is less than $50`).

#### 2. Step-by-Step Build in VELORA
1. Generate images and add the remaining **15 VELORA products** (now **30 total products**), making sure every variant has realistic stock quantities (set 1–2 variants to `0` so you can test "Sold Out" later, and a few to `3` for "Low Stock").
2. Go to **Products → Collections → Create collection** and create **5 collections**:
   1. `New Arrivals` (Automated by tag `new`)
   2. `Outerwear` (Automated by product type `Outerwear`)
   3. `Essentials` (Automated by tag `essentials`)
   4. `Footwear` (Manual or type `Footwear`)
   5. `Accessories` (Automated by type `Accessories`)
3. Verify all 30 products appear in the right collections.

#### 3. End-of-Day Checklist
- [ ] VELORA now has 30 products with realistic inventory counts (including 0-stock and low-stock test items).
- [ ] Created 5 collections (mix of Manual and Automated rules).
- [ ] Verified every product shows up in its intended collection.

---

### Day 4 — Navigation, Pages, Blogs, Markets & Store Policies
#### 1. What You Will Learn (Easy Words)
- **Navigation (Menus):** The links in your header (Main menu) and footer (Footer menu) that help shoppers find collections and pages.
- **Pages & Blogs:** Static pages (`About Us`, `Contact`, `Size Guide`) vs. Blog posts (articles for SEO and storytelling).
- **Shopify Markets:** Lets one store sell to multiple countries with local currencies and languages.
- **Store Policies:** Legal pages required for trust and payment gateways (`Refund policy`, `Privacy policy`, `Terms of service`, `Shipping policy`).

#### 2. Step-by-Step Build in VELORA
1. Go to **Content → Menus** (or Online Store → Navigation):
   - Set up **Main menu**: `New Arrivals`, `Outerwear`, `Essentials`, `Footwear`, `Accessories`, `About`.
   - Set up **Footer menu**: `Search`, `About VELORA`, `Contact`, `Shipping Policy`, `Returns & Refunds`.
2. Go to **Online Store → Pages** and create `About VELORA` and `Contact` (using the built-in `contact` page template).
3. Go to **Settings → Policies**, generate/customize **Refund**, **Privacy**, **Terms of service**, and **Shipping** policies.
4. Check **Settings → Markets** to see your primary market and add a secondary test market (e.g., UK or EU).

#### 3. End-of-Day Checklist
- [ ] Main menu and Footer menu are configured and link to the 5 collections and pages.
- [ ] `About VELORA` and `Contact` pages are published.
- [ ] All 4 store policies are saved under Settings → Policies.
- [ ] Checked Markets settings.

---

### Day 5 — Shipping, Payments & Installing Shopify Horizon
#### 1. What You Will Learn (Easy Words)
- **Shipping & Fulfillment:** Shipping zones (where you ship) and shipping rates (e.g., Free shipping over $100, $10 flat rate under $100). Fulfillment is packing and shipping the order with a tracking number.
- **Returns & Refunds:** How you handle sent-back items and return money to the customer.
- **Payment Settings:** How stores accept cards/wallets. On development stores, we use **Bogus Gateway** (test credit card numbers) so no real money moves.
- **Shopify Horizon:** Shopify's modern flagship first-party theme built around reusable **Theme Blocks**.

#### 2. Step-by-Step Build in VELORA
1. Go to **Settings → Shipping and delivery**: set up a General shipping profile with `$10 Standard Shipping` and `Free Shipping over $100`.
2. Go to **Settings → Payments**: activate **Bogus Gateway (for testing)** so you can place test orders.
3. Go to **Online Store → Themes → Visit Theme Store** (or Add theme), find **Horizon**, and install/publish it as your active theme.

#### 3. End-of-Day Checklist
- [ ] Shipping rates configured ($10 flat + Free over $100).
- [ ] Bogus Gateway enabled for test payments.
- [ ] **Shopify Horizon** installed and set as the live theme on VELORA.

---

### Day 6 — Shopify Magic, Sidekick & Your First Test Order
#### 1. What You Will Learn (Easy Words)
- **Themes vs. Apps:** A **Theme** controls how your store looks and works on the storefront. An **App** adds extra backend/admin features or integrations.
- **Shopify Magic & Sidekick:** Shopify's built-in AI tools. Magic helps write product descriptions and emails; **Sidekick** is an AI assistant inside Shopify Admin that can answer questions, create discounts, and even generate Horizon theme blocks.

#### 2. Step-by-Step Build in VELORA
1. Open **Online Store → Themes → Customize** (Theme Editor) on Horizon.
2. Set VELORA's basic brand colors (e.g., `#111111` primary, `#F7F5F2` background), upload/set a clean text/image logo, and link your Main & Footer menus.
3. Try **Shopify Magic** on 1 product description and ask **Sidekick** a question about setting up a discount code (e.g., `WELCOME10` for 10% off).
4. Visit your live storefront preview, add 2 products to the cart, apply `WELCOME10`, go to checkout, and pay using **Bogus Gateway** (`1` for card number, any future date, `111` CVV).
5. In **Shopify Admin → Orders**, open your test order, click **Mark as fulfilled**, and test **Refund** on 1 item.

#### 3. End-of-Day Checklist
- [ ] Customized Horizon's basic colors, typography, and menus.
- [ ] Tested Shopify Magic / Sidekick in Admin.
- [ ] Completed a full test order with a discount code, fulfilled it, and tested a partial refund.

---

### Day 7 — Weekly Review & Store Audit
#### 1. What You Will Review Today
No new features today! Review everything you built in Week 1 and make sure VELORA looks like a real brand.

#### 2. End-of-Day Checklist
- [ ] Opened VELORA on both desktop and mobile phone browser: no broken images or dead links.
- [ ] Confirmed all 30 products, 5 collections, 4 policies, and shipping rules work.
- [ ] Wrote a short 1-page summary note in your own words explaining how Shopify Admin, Products, Collections, Orders, and Horizon fit together.
