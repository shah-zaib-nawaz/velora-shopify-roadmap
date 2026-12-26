# Phase 04 — Professional Shopify Theme Development (Weeks 7–9 · Days 43–63)
**Goal:** Build a complete, agency-grade custom storefront for **VELORA** (Homepage, Navigation, Product Page, Collection Page, Search, and Supporting Pages).  
**Service Unlocked:** Complete Custom Theme Development & Store Redesign ($300–$1,500) — *Start applying for small freelance gigs after Phase 04.*  
**Official Docs:** [Storefront Themes](https://shopify.dev/docs/storefronts/themes) · [Accessibility Best Practices](https://shopify.dev/docs/storefronts/themes/best-practices/accessibility)

---

## Week 7: Homepage & Navigation

### Day 43 — Custom Responsive Header & Mega Menu
#### 1. What You Will Learn (Easy Words)
- **Mega Menu:** A wide dropdown panel under top-level navigation links (e.g., hovering/clicking "Shop" opens columns for Tops, Outerwear, Footwear + a featured collection photo).
- **Sticky Header:** Stays visible when scrolling (or smart-sticky: hides when scrolling down, reappears when scrolling up).
- **Keyboard Accessibility:** Users must be able to open/close menus with `Enter`, `Space`, and `Escape`.

#### 2. Step-by-Step Build in VELORA
1. Extend Horizon's header section/blocks to style the VELORA custom header (logo center or left, clean links, search icon, account icon, cart icon with live count).
2. Add a merchant-configurable **Mega Menu** block supporting up to 3 link columns + 2 promotional collection cards.
3. Enable sticky header toggle in section settings.

#### 3. End-of-Day Checklist
- [ ] Custom VELORA header and mega menu work smoothly with mouse and keyboard (`Tab`, `Enter`, `Escape`).
- [ ] Sticky header behavior is toggleable in Theme Editor.

---

### Day 44 — Mobile Navigation Drawer
#### 1. What You Will Learn (Easy Words)
- **Mobile Drawer UX:** On phones, mega menus don't fit. Use a slide-in drawer with smooth nested sub-menus (tapping "Outerwear >" slides in Outerwear links with a "< Back" button) and minimum `44×44px` tap targets.

#### 2. Step-by-Step Build in VELORA
1. Customize Horizon's mobile navigation drawer with VELORA typography, nested sub-menu transitions, and quick links to New Arrivals and Account.
2. Trap focus inside the drawer while open and return focus to the menu button when closed.

#### 3. End-of-Day Checklist
- [ ] Mobile drawer opens/closes smoothly at 375px width.
- [ ] Nested collection links and `< Back` navigation work cleanly.

---

### Day 45 — Predictive Search in Header
#### 1. What You Will Learn (Easy Words)
- **Predictive Search:** As the shopper types `"black"`, a dropdown immediately shows matching VELORA products, collections, and pages without hitting Enter.

#### 2. Step-by-Step Build in VELORA
1. Configure Horizon's predictive search input inside the header search overlay.
2. Style the results dropdown to show product thumbnail, title, price, and a `"View all results"` link.

#### 3. End-of-Day Checklist
- [ ] Typing in the header search bar shows live product & collection suggestions.
- [ ] Pressing `Escape` or clicking outside closes the search overlay cleanly.

---

### Day 46 — Promotional Banners, Featured Products & Recently Viewed
#### 1. What You Will Learn (Easy Words)
- **Recently Viewed Products:** Saved in the browser's `localStorage` as the shopper visits product pages, then rendered as a row on the homepage or PDP to bring them back to items they liked.

#### 2. Step-by-Step Build in VELORA
1. Add VELORA Promotional Banner and Featured Products sections to `templates/index.json` so the homepage tells a cohesive fashion story.
2. Build a `sections/velora-recently-viewed.liquid` section + small Web Component that records visited product handles in `localStorage` and renders up to 4 cards.

#### 3. End-of-Day Checklist
- [ ] Homepage has Promotional Banners and Featured Products configured cleanly.
- [ ] Visiting 2–3 products populates the Recently Viewed section.

---

### Day 47 — Custom Footer & Country/Currency Selector
#### 1. What You Will Learn (Easy Words)
- **Footer Architecture:** Trust-building bottom section with brand story, navigation columns, newsletter signup, social links, payment icons, and Shopify Markets country/currency selector (`{% form 'localization' %}`).

#### 2. Step-by-Step Build in VELORA
1. Configure `sections/footer-group.json` with VELORA's 4-column footer, newsletter signup, and Markets country/currency selector.

#### 3. End-of-Day Checklist
- [ ] Footer displays cleanly on desktop and stacks into accordions or clean columns on mobile.
- [ ] Switching currency/country via the localization form updates product prices.

---

### Day 48 — Figma-to-Shopify Polish
#### 1. What You Will Learn (Easy Words)
- **Design Fidelity:** Matching spacing rhythm (`8px` grid), font weights, button radius, and hover states so the live Shopify store looks indistinguishable from a Figma mockup.

#### 2. Step-by-Step Build in VELORA
1. Audit VELORA's homepage spacing, typography scale, and button styles across every section.
2. Fix any uneven padding, misaligned text, or low-contrast overlays.

#### 3. End-of-Day Checklist
- [ ] Homepage visual rhythm, fonts, and colors match VELORA's luxury aesthetic.

---

### Day 49 — Week 7 Review & Accessibility Check
#### 1. What You Will Review Today
Test the entire homepage, header, mega menu, mobile drawer, and footer.

#### 2. End-of-Day Checklist
- [ ] Full keyboard navigation test passed (`Tab` order makes sense, no focus traps).
- [ ] `shopify theme check` passes with 0 errors.

---

## Week 8: Product Page (PDP) Development

### Day 50 — Product Gallery, Image Zoom & Product Video
#### 1. What You Will Learn (Easy Words)
- **PDP Gallery:** Fashion shoppers inspect fabric texture and fit. Good PDPs support swipeable mobile galleries, desktop grid/thumbnails, click-to-zoom, and product videos.

#### 2. Step-by-Step Build in VELORA
1. Customize `templates/product.json` and Horizon's product media gallery to support thumbnails, lightbox/zoom on click, and `.mp4`/Shopify-hosted product video playback.

#### 3. End-of-Day Checklist
- [ ] Clicking zoom opens high-res product view; mobile swipe works smoothly.
- [ ] Product video plays cleanly without layout shift.

---

### Day 51 — Color Swatches & Size Selector
#### 1. What You Will Learn (Easy Words)
- **Swatches:** Visual color circles instead of boring `<select>` dropdowns for Colors, and clean pill buttons (`S`, `M`, `L`, `XL`) for Sizes.
- **Availability Visuals:** Crossed-out or dimmed pills when a size is sold out.

#### 2. Step-by-Step Build in VELORA
1. Configure color swatches (using Shopify Category Metafields / color values) and size selector pills on the VELORA PDP.
2. Add clear visual styling for selected state and sold-out/unavailable variants.

#### 3. End-of-Day Checklist
- [ ] Color swatches show real colors and active border ring.
- [ ] Sold-out size pills appear clearly disabled/crossed out.

---

### Day 52 — Variant Selection, Dynamic Pricing & Stock Availability
#### 1. What You Will Learn (Easy Words)
- **Variant Switching:** When a shopper clicks `Black` + `M`, JS finds the matching variant ID, updates the hidden form input `id`, updates the URL (`?variant=...`), updates the price/compare-at price, and updates the stock status ("In Stock", "Only 3 left!", or "Sold Out").

#### 2. Step-by-Step Build in VELORA
1. Verify/extend Horizon's variant picker JS so switching color/size updates price, SKU, stock badge, and switches the gallery to that variant's featured image.

#### 3. End-of-Day Checklist
- [ ] Switching variants updates price, button text ("Add to cart" vs "Sold out"), and gallery image without page reload.

---

### Day 53 — Size Guide Modal, Sticky Add-to-Cart & Shipping Info
#### 1. What You Will Learn (Easy Words)
- **`<dialog>` Element:** Modern native HTML modal with built-in backdrop, `Escape` key closing, and accessibility.
- **Sticky Add-to-Cart:** When the shopper scrolls down to read reviews/details, a slim bar stays at the bottom/top with the selected variant + "Add to Cart" button.

#### 2. Step-by-Step Build in VELORA
1. Build an accessible **Size Guide** `<dialog>` modal triggered from next to the Size label (pulling from a Page or product metafield).
2. Build a **Sticky Add-to-Cart** bar that appears when the main Add-to-Cart button scrolls out of view.
3. Add a **Shipping & Returns** info block below the CTA.

#### 3. End-of-Day Checklist
- [ ] Size Guide modal opens/closes cleanly with `Escape` and close button.
- [ ] Sticky Add-to-Cart appears on scroll and adds the currently selected variant.

---

### Day 54 — Custom Product Metafields & Information Tabs
#### 1. What You Will Learn (Easy Words)
- **Product Metafields:** Storing structured product specs (`custom.fabric`, `custom.care_instructions`, `custom.model_info`) so each product displays unique, accurate details in collapsible tabs.

#### 2. Step-by-Step Build in VELORA
1. Create 3 Product Metafield definitions in Shopify Admin (`Fabric & Fit`, `Care Instructions`, `Shipping & Returns`) and populate 5–10 products.
2. Add collapsible `<details>` tabs on the PDP bound to those metafields via Dynamic Sources.

#### 3. End-of-Day Checklist
- [ ] Collapsible PDP tabs dynamically show each product's metafield content (and hide empty tabs).

---

### Day 55 — Product Recommendations & Frequently Bought Together
#### 1. What You Will Learn (Easy Words)
- **Upsell / Cross-Sell on PDP:** "You May Also Like" (automatic Shopify recommendations) and "Complete the Look / Frequently Bought Together" (curated product metafield list with a multi-add button).

#### 2. Step-by-Step Build in VELORA
1. Add Shopify's **Related Products** section to `templates/product.json`.
2. Build a **Frequently Bought Together** block/section using a `custom.fbt_products` product-list metafield so shoppers can add the outfit together.

#### 3. End-of-Day Checklist
- [ ] PDP shows both "You May Also Like" and "Frequently Bought Together" sections.

---

### Day 56 — Week 8 Review & PDP Edge Cases
#### 1. What You Will Review Today
Test unusual products so nothing breaks in production.

#### 2. End-of-Day Checklist
- [ ] Tested 1-variant product (no swatch/size picker needed, still adds to cart).
- [ ] Tested completely sold-out product and product with missing metafields.

---

## Week 9: Collection, Search & Supporting Pages

### Day 57 — Collection Filtering & Sorting
#### 1. What You Will Learn (Easy Words)
- **Search & Discovery App Filters:** Shopify's native `collection.filters` (Price range, Size, Color, Availability, Product Type) work via URL parameters (`?filter.v.option.size=M&sort_by=price-ascending`).

#### 2. Step-by-Step Build in VELORA
1. Install Shopify's free **Search & Discovery** app on VELORA and enable filters for Price, Size, Color, Availability, and Category.
2. Style the collection filter sidebar (desktop) and filter drawer (mobile) + sort dropdown in Horizon.

#### 3. End-of-Day Checklist
- [ ] Filtering by Size, Color, and Price updates the VELORA collection grid accurately.
- [ ] Active filter pills show and can be cleared individually or all at once.

---

### Day 58 — Pagination, Load More, Quick View & Quick Add
#### 1. What You Will Learn (Easy Words)
- **Quick Add:** Adds a default/selected size straight to cart from the collection grid.
- **Quick View:** Opens a lightweight modal with variant picker without leaving the collection page.

#### 2. Step-by-Step Build in VELORA
1. Implement "Load More" button pagination (or clean numbered pagination) on collection pages.
2. Enable **Quick Add** and **Quick View** modal on VELORA product cards.

#### 3. End-of-Day Checklist
- [ ] "Load More" / Pagination loads next page of products cleanly.
- [ ] Quick View modal lets shoppers pick a size and add to cart from the collection page.

---

### Day 59 — Search Results Page & Product Badges
#### 1. What You Will Learn (Easy Words)
- **Search Template (`templates/search.json`):** Displays full search results with filters, tabs (Products / Articles / Pages), and helpful empty-state suggestions.

#### 2. Step-by-Step Build in VELORA
1. Customize `templates/search.json` with filter support and clean product cards.
2. Refine dynamic product badges (`New`, `Sale -20%`, `Low Stock`, `Sold Out`) across collection and search grids.

#### 3. End-of-Day Checklist
- [ ] Search results page supports filtering and shows helpful message when 0 results match.

---

### Day 60 — Supporting Pages (About, Contact, FAQ & Blog)
#### 1. What You Will Learn (Easy Words)
- **Dedicated JSON Templates:** Creating `templates/page.about.json`, `templates/page.faq.json`, `templates/blog.json`, and `templates/article.json` gives merchants rich, drag-and-drop layouts for every content page.

#### 2. Step-by-Step Build in VELORA
1. Build custom JSON templates for **About VELORA**, **Contact** (with working `{% form 'contact' %}`), and **FAQ** (reusing your FAQ accordion section).
2. Create 2 sample fashion journal blog posts and style `blog.json` and `article.json`.

#### 3. End-of-Day Checklist
- [ ] About, Contact, FAQ, Blog, and Article pages all have cohesive VELORA styling.

---

### Day 61 — Custom 404 Page
#### 1. What You Will Learn (Easy Words)
- **404 Recovery:** Turn dead links into sales by showing a search bar, "Back to Home", and a featured collection on `templates/404.json`.

#### 2. Step-by-Step Build in VELORA
1. Customize `templates/404.json` with a clean fashion message, search input, and "Shop New Arrivals" product grid.

#### 3. End-of-Day Checklist
- [ ] Visiting `/non-existent-page` shows the custom VELORA 404 page with working search & links.

---

### Day 62 — Refactoring, Cross-Browser QA & Upgrade Planning
#### 1. What You Will Learn (Easy Words)
- **Maintainable Themes:** Keep custom CSS/JS in separate clearly named files (`velora-custom.css`, `velora-cart.js`) instead of scattering edits across 40 core Horizon files—this makes future Horizon updates painless!

#### 2. Step-by-Step Build in VELORA
1. Review your Git diff against upstream `Shopify/horizon`, extract any duplicated markup into snippets, and document your customized files in `README.md`.

#### 3. End-of-Day Checklist
- [ ] Theme files are cleanly organized and documented for future Horizon upgrades.

---

### Day 63 — Phase 04 Milestone Verification
#### 1. What You Will Review Today
Complete storefront walkthrough! You now have the skills to offer **Complete Custom Theme Development ($300–$1,500)**.

#### 2. End-of-Day Checklist
- [ ] Tested Home → Collection → Filter → Quick View → PDP → Search → About/Contact → 404 on mobile and desktop.
- [ ] `shopify theme check` passes with 0 errors.
- [ ] Tagged `v2.0-theme` and pushed to GitHub.
