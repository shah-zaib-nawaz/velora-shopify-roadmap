# Phase 02 — Web Development Fundamentals (Weeks 2–3 · Days 8–21)
**Goal:** Fill any HTML, CSS, JavaScript, and Web Component gaps by building a standalone **VELORA** frontend prototype before touching Liquid.  
**Service Unlocked:** Responsive Frontend Development  
**Official Docs:** [MDN Web Docs](https://developer.mozilla.org) · [JavaScript.info](https://javascript.info)

---

## Week 2: Semantic HTML, Modern CSS & Developer Tooling

### Day 8 — Semantic HTML, Accessibility & Project Setup
#### 1. What You Will Learn (Easy Words)
- **Semantic HTML:** Using tags that describe *what* the content is (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) instead of putting `<div>` everywhere. This helps Google (SEO) and screen readers (Accessibility).
- **Forms, Inputs, Buttons, Tables:** Using `<label for="...">` with every `<input>`, `<button type="button">` vs `<a href="...">` (buttons *do* things; links *go* places).
- **Accessibility (a11y):** Keyboard users navigate with `Tab` and `Enter`. Always include `alt="..."` on images and `aria-label` on icon-only buttons.

#### 2. Step-by-Step Build in VELORA
1. Create a new folder `velora-frontend`, run `git init` and `npm init -y`, and open it in Google Antigravity.
2. Create `index.html` with clean semantic landmarks: `<header>`, `<nav>`, `<main>`, and `<footer>`.
3. Add a top **Announcement Bar** and a **Header** containing the VELORA logo, navigation links, search button, and cart button (with `aria-label`).

#### 3. End-of-Day Checklist
- [ ] `velora-frontend` repo initialized with Git and connected to GitHub.
- [ ] `index.html` uses semantic tags (`<header>`, `<nav>`, `<main>`, `<footer>`).
- [ ] Every icon button has an `aria-label` and every image has an `alt` attribute.
- [ ] First commit pushed to GitHub.

---

### Day 9 — CSS Box Model, Variables & Typography
#### 1. What You Will Learn (Easy Words)
- **Box Model:** Every element is a box made of `content → padding → border → margin`. Always set `box-sizing: border-box;` so padding doesn't break your widths.
- **CSS Variables (`--name`):** Reusable values stored in `:root` (like `--color-bg`, `--color-text`, `--space-md`) so you can change the whole site's theme from one place.
- **Typography & Figma:** Reading font sizes, line heights, and spacing from Figma designs.

#### 2. Step-by-Step Build in VELORA
1. Create `styles/tokens.css` and `styles/main.css`.
2. Define VELORA design tokens in `:root` (colors, font families, spacing scale, border radius).
3. Style the **Announcement Bar** and **Desktop Header** cleanly using your CSS variables.

#### 3. End-of-Day Checklist
- [ ] `box-sizing: border-box` applied globally.
- [ ] Design tokens defined in `:root` CSS variables.
- [ ] Announcement bar and header styled cleanly with good contrast.

---

### Day 10 — Flexbox, CSS Grid & Responsive Hero + Product Cards
#### 1. What You Will Learn (Easy Words)
- **Flexbox:** Best for **1-dimensional** layouts (a row or a column, like a navbar or button group).
- **CSS Grid:** Best for **2-dimensional** layouts (rows AND columns, like a product grid).
- **Mobile-First Responsive Design:** Write CSS for mobile phones first, then use `@media (min-width: 768px)` and `@media (min-width: 1024px)` to expand for tablets and desktops.

#### 2. Step-by-Step Build in VELORA
1. Build the **VELORA Hero Banner** with a full-bleed fashion image, overlay gradient, headline, and CTA button.
2. Build the **Product Card Grid** using CSS Grid: 2 columns on mobile, 3 on tablet, 4 on desktop (`grid-template-columns: repeat(auto-fill, minmax(240px, 1fr))` or media queries).
3. Each product card shows: image, title, price, and quick-add button.

#### 3. End-of-Day Checklist
- [ ] Hero banner looks sharp on mobile (375px) and desktop (1440px).
- [ ] Product grid adapts smoothly from 2 columns (mobile) to 4 columns (desktop).
- [ ] No horizontal scrollbar appears at any screen width.

---

### Day 11 — Container Queries, Transitions & Animations
#### 1. What You Will Learn (Easy Words)
- **Container Queries (`@container`):** Media queries check the *whole browser window* size. Container queries check the *parent box* size! This means a Product Card can look great whether it's in a wide grid or a narrow sidebar.
- **Transitions & Animations:** Smooth changes on hover (`transition: transform 0.25s ease`) without hurting performance (stick to `transform` and `opacity`).

#### 2. Step-by-Step Build in VELORA
1. Add `container-type: inline-size;` to your product card wrapper and use `@container` to adjust card padding and font size when the card is narrow vs. wide.
2. Add a smooth hover zoom (`transform: scale(1.03)`) and secondary image fade-in on VELORA product cards.

#### 3. End-of-Day Checklist
- [ ] Used `@container` on the VELORA product card component.
- [ ] Added smooth hover image transition using `transform` and `opacity`.
- [ ] Tested card inside both a wide 4-col grid and a narrow container.

---

### Day 12 — Mobile Menu Drawer, Positioning & Footer
#### 1. What You Will Learn (Easy Words)
- **CSS Positioning:** `relative` (anchor), `absolute` (pinned inside anchor, like a "Sale" badge on an image), `fixed` (pinned to screen, like a slide-out drawer), `sticky` (sticks while scrolling, like a header).
- **DevTools Debugging:** Using Chrome DevTools (Elements, Computed, Box Model, Device Toolbar) to inspect spacing and mobile views.

#### 2. Step-by-Step Build in VELORA
1. Build a fixed slide-out **Mobile Menu Drawer** with backdrop overlay and close (`X`) button.
2. Add `position: absolute` sale/new badges on top-left of product card images.
3. Build a 4-column **Footer** (Brand bio, Shop links, Support links, Newsletter form) that stacks cleanly on mobile.

#### 3. End-of-Day Checklist
- [ ] Mobile menu drawer slides in/out smoothly with backdrop.
- [ ] Product badges positioned cleanly on top of product images.
- [ ] Footer stacks neatly on mobile and spreads into columns on desktop.

---

### Day 13 — Product Gallery Component
#### 1. What You Will Learn (Easy Words)
- **Aspect Ratio (`aspect-ratio: 3 / 4`):** Locks image boxes to a consistent shape before images finish loading so the page doesn't jump around.
- **Object-fit (`object-fit: cover`):** Fills the box cleanly without stretching or squishing fashion photos.

#### 2. Step-by-Step Build in VELORA
1. Create a **Product Detail Section** in `velora-frontend` with a large main image and clickable thumbnail strip below/beside it.
2. Use `aspect-ratio: 3 / 4` and `object-fit: cover` on all gallery images.

#### 3. End-of-Day Checklist
- [ ] Product gallery displays a main image + clickable thumbnails.
- [ ] Images keep a consistent `3 / 4` fashion aspect ratio without distortion.

---

### Day 14 — Week 2 Review & Responsive QA
#### 1. What You Will Review Today
Check every HTML & CSS file with Chrome DevTools Device Toolbar.

#### 2. End-of-Day Checklist
- [ ] Tested 375px (mobile), 768px (tablet), and 1440px (desktop) — zero overflow.
- [ ] All interactive buttons/links have visible `:focus-visible` outlines for keyboard users.
- [ ] Committed and pushed Week 2 work to GitHub.

---

## Week 3: Modern JavaScript, Web Components & Async Patterns

### Day 15 — ES Modules, Arrays, Objects & Mock Product Data
#### 1. What You Will Learn (Easy Words)
- **ES Modules (`import` / `export`):** Splitting JS into small, clean files instead of one giant 1,000-line script.
- **Arrays & Objects:** `.map()` (transform items), `.filter()` (keep matching items), `.find()` (get first match), `.reduce()` (calculate totals like cart price).

#### 2. Step-by-Step Build in VELORA
1. Create `data/products.json` with 12 sample VELORA fashion products (id, title, price, category, sizes, colors, images).
2. Create `js/main.js` (`type="module"`) and render product cards dynamically from data instead of hardcoding HTML.

#### 3. End-of-Day Checklist
- [ ] `js/main.js` loads via `<script type="module">`.
- [ ] Product cards render dynamically from JSON data using `.map()`.

---

### Day 16 — DOM Manipulation, Event Delegation & Product Filters
#### 1. What You Will Learn (Easy Words)
- **DOM Manipulation:** Selecting elements (`querySelector`), updating text/HTML, and toggling classes (`classList.toggle`).
- **Event Delegation:** Instead of adding 50 click listeners to 50 buttons, put **one** click listener on the parent container and check `event.target.closest('button')`. This is faster and works for newly added HTML too!

#### 2. Step-by-Step Build in VELORA
1. Add filter buttons/dropdowns above the VELORA product grid: **Category** (`All`, `Tops`, `Outerwear`), **Size** (`S`, `M`, `L`), and **Sort** (`Price: Low to High`, `High to Low`).
2. Use event delegation to filter and re-render the product grid instantly.

#### 3. End-of-Day Checklist
- [ ] Category, size, and sort filters work together cleanly.
- [ ] Used event delegation instead of attaching listeners in a loop.

---

### Day 17 — Fetch API, Async/Await & Error Handling
#### 1. What You Will Learn (Easy Words)
- **Promises & `async/await`:** Network requests take time. `await fetch(url)` pauses that function cleanly until data arrives without freezing the browser.
- **Error Handling (`try / catch`):** Always check `if (!response.ok) throw new Error(...)` because `fetch` does not throw on 404 or 500 errors!

#### 2. Step-by-Step Build in VELORA
1. Fetch `data/products.json` using `async/await` inside a `try/catch` block.
2. Show a loading skeleton while fetching and a friendly retry message if the fetch fails.

#### 3. End-of-Day Checklist
- [ ] Products load asynchronously via `fetch()` + `async/await`.
- [ ] Tested simulating an error (wrong URL) and verified the error UI appears cleanly.

---

### Day 18 — Web Components (`customElements`)
#### 1. What You Will Learn (Easy Words)
- **Web Components:** Browser-native custom HTML tags (like `<velora-product-card>` or `<velora-drawer>`). **Shopify Horizon uses Web Components everywhere**, so learning them now makes Phase 3–5 much easier!
- **Lifecycle:** `connectedCallback()` runs when the element is added to the page; `disconnectedCallback()` runs when removed.

#### 2. Step-by-Step Build in VELORA
1. Refactor your **Mobile Menu Drawer** into a `<velora-drawer>` custom element (`class VeloraDrawer extends HTMLElement`).
2. Refactor your **Product Gallery** into `<velora-gallery>` so clicking a thumbnail swaps the main image inside that component.

#### 3. End-of-Day Checklist
- [ ] Built `<velora-drawer>` and `<velora-gallery>` using `customElements.define`.
- [ ] Gallery thumbnail clicks swap the main image smoothly.

---

### Day 19 — Interactive Shopping Cart & `localStorage`
#### 1. What You Will Learn (Easy Words)
- **`localStorage`:** Small browser storage that remembers data even if the user refreshes the page (`JSON.stringify` to save, `JSON.parse` to read).

#### 2. Step-by-Step Build in VELORA
1. Build a `js/cart.js` module + `<velora-cart-drawer>` component.
2. Support **Add to Cart**, **Increase/Decrease Quantity**, **Remove Item**, live **Subtotal**, and **Header Cart Count** badge.
3. Save cart items to `localStorage` so refreshing the page keeps the cart intact.

#### 3. End-of-Day Checklist
- [ ] Adding, updating quantity, and removing items updates subtotal and header badge live.
- [ ] Refreshing the page preserves the cart via `localStorage`.

---

### Day 20 — Connecting Everything & Code Cleanup
#### 1. What You Will Learn (Easy Words)
- **Clean Module Boundaries:** Separating `api.js`, `cart.js`, `filters.js`, and `components/` makes code easy to read and debug.

#### 2. Step-by-Step Build in VELORA
1. Connect the Product Grid, Product Gallery, Filters, Mobile Menu, and Cart Drawer into one complete interactive frontend experience.
2. Clean up any `console.log` statements and add brief comments explaining *why* non-obvious logic exists.

#### 3. End-of-Day Checklist
- [ ] Zero console errors when clicking through every feature.
- [ ] Clean folder structure (`styles/`, `js/`, `data/`).

---

### Day 21 — Week 3 Review & Frontend Milestone
#### 1. What You Will Review Today
Test the entire standalone VELORA frontend across Chrome and Edge/Firefox.

#### 2. End-of-Day Checklist
- [ ] Tested full user flow: filter products → view gallery → add to cart → change quantity → refresh page.
- [ ] Tagged `v1.0-frontend` in Git and pushed to GitHub.
