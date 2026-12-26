# Week 02 (Days 8–14): Semantic HTML, Box Model, Flexbox, Grid, Container Queries & Mobile Menu
**Phase:** Phase 02 — Web Development Fundamentals  
**Goal:** Build a pixel-clean, responsive **VELORA** static storefront from scratch using modern **Semantic HTML5** and **CSS3** (no frameworks).  
**Official Docs:** [MDN HTML](https://developer.mozilla.org/en-US/docs/Web/HTML) · [MDN CSS](https://developer.mozilla.org/en-US/docs/Web/CSS) · [Web.dev Accessibility](https://web.dev/learn/accessibility)

---

### Day 8 — Semantic HTML, Accessibility & Project Setup

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Semantic HTML5 vs. `<div>` soup, SEO benefits, screen readers, and keyboard accessibility.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN HTML Elements Reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Element) (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) and [Web.dev Semantic HTML](https://web.dev/learn/html/semantic-html).
- **1:00–2:40 (100m) — Build:** Create `velora-frontend/` folder structure (`index.html`, `css/styles.css`, `assets/images/`), copy 6–8 Nano Banana VELORA photos, and write the complete Semantic HTML homepage.
- **2:40–3:20 (40m) — Solo Practice:** Build `velora-frontend/product.html` with Breadcrumb `<nav>`, `<figure>/<figcaption>`, and `<fieldset>/<legend>` size radio buttons.
- **3:20–3:45 (25m) — Debug & Test:** Serve `index.html` with VS Code **Live Server**, press `Tab` through every interactive element, and validate HTML with the [W3C Validator](https://validator.w3.org/).
- **3:45–4:00 (15m) — Document & Git Commit:** Initialize Git in `velora-frontend/` (`git init`) and commit (`git add . && git commit -m "Day 8: Semantic HTML structure for VELORA"`).

**Files & Tools Needed Today:**
- **Code Editor:** VS Code with the **Live Server** extension installed.
- **Local Folder & Files:** `velora-frontend/index.html`, `velora-frontend/product.html`, `velora-frontend/css/styles.css`, and `velora-frontend/assets/images/`.
- **Browser & Validation Tools:** Chrome DevTools (`F12`) and [W3C Markup Validation Service](https://validator.w3.org/).
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is HTML?**  
  HTML (HyperText Markup Language) is the **skeleton** of a website. Just like a house needs walls, doors, and a roof before you paint it, a webpage needs HTML before you style it with CSS.
- **Semantic HTML (Why `<div>` Soup is Bad):**  
  You *could* build a whole website out of generic `<div>` boxes, just like you could label every moving box in your house `"Stuff"`. **Semantic HTML** uses meaningful tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`, `<button>`) so:
  1. **Google (SEO)** understands what your page is about and ranks it higher.
  2. **Screen Readers (Accessibility)** can announce landmarks ("Navigation", "Main content") to visually impaired shoppers.
  3. **Keyboard Users** can press `Tab` and `Enter` to shop without touching a mouse.
- **Core Accessibility Rules:**  
  - Every `<img>` must have a descriptive `alt` attribute (e.g., `alt="VELORA Black Wool Trench Coat"`).
  - Interactive actions must be `<button>`, never `<div onclick="...">`.
  - Form inputs must have a `<label>` (or `aria-label`).

**Key Terms Glossary:**
- **HTML5:** The modern standard markup language for structuring web pages.
- **Semantic Tag:** An HTML tag whose name describes its meaning (`<nav>`, `<article>`, `<main>`) rather than just a generic box (`<div>`).
- **Accessibility (a11y):** Designing websites so everyone—including screen-reader and keyboard-only users—can shop easily.
- **`alt` Attribute:** Text description of an image read by screen readers and shown if the image fails to load.
- **Viewport Meta Tag:** `<meta name="viewport" content="width=device-width, initial-scale=1.0" />` that tells mobile browsers not to shrink desktop layouts.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[<html>] --> [<header> + <nav>] --> [<main> (<section> + <article>)] --> [<footer>]
```
Think of **Semantic HTML** like building a house and labeling every room on the blueprint (`Kitchen`, `Bedroom`, `Front Door`) instead of labeling every room `Room`. Even before you paint the walls with CSS, Google and screen readers immediately know where the navigation bar, main clothing racks, and footer live.

#### 2. Real Example / Code / Exact Clicks
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VELORA — Timeless Wardrobe Essentials</title>
  <link rel="stylesheet" href="./css/styles.css" />
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <a href="/" class="brand-logo">VELORA</a>
    <nav aria-label="Primary Navigation">
      <ul class="nav-list">
        <li><a href="#new-arrivals">New Arrivals</a></li>
        <li><a href="#outerwear">Outerwear</a></li>
        <li><a href="#essentials">Essentials</a></li>
      </ul>
    </nav>
    <button type="button" class="cart-toggle" aria-label="Open shopping cart">
      Cart (<span>0</span>)
    </button>
  </header>

  <main id="main-content">
    <section aria-labelledby="hero-heading">
      <h1 id="hero-heading">Effortless Everyday Tailoring</h1>
      <p>Organic cottons, structured wool, and timeless silhouettes.</p>
      <a href="#catalog" class="btn-primary">Shop New Arrivals</a>
    </section>
  </main>

  <footer class="site-footer">
    <p>&copy; 2026 VELORA. All rights reserved.</p>
  </footer>
</body>
</html>
```

**Line-by-Line Plain-English Walkthrough:**
- **`<!DOCTYPE html>` & `<html lang="en">`:** Tells the browser this is modern HTML5 in English (helps screen readers pick the right voice).
- **`<meta charset="UTF-8" />` & `<meta name="viewport" ...>`:** Ensures special symbols (like `&copy;` or `$`) render properly and prevents mobile phones from zooming out to a tiny desktop view.
- **`<title>` & `<link rel="stylesheet" href="./css/styles.css" />`:** Sets the browser tab title and connects your external CSS file to style the page.
- **`<a class="skip-link" href="#main-content">`:** Lets keyboard-only shoppers jump straight past the header menu to the main products.
- **`<header>`, `<nav aria-label="...">`, `<main>`, `<section>`, `<footer>`:** Semantic landmarks so Google and assistive tech understand the page structure.
- **`<ul class="nav-list">`:** Groups navigation links inside an unordered list—the standard accessible pattern for menus.
- **`<button type="button">`:** Used for interactive actions (like opening the cart) instead of `<div>` or `<a>`, so `Enter`/`Space` and screen readers work automatically.
- **`<h1 id="hero-heading">` & `<section aria-labelledby="hero-heading">`:** Gives the page one clear main heading (`<h1>`) and links the `<section>` landmark to it for screen readers.
- **`<a href="#catalog" class="btn-primary">`:** Uses a real anchor link `<a>` (styled like a button) because it navigates to `#catalog`, whereas actions on the page use `<button>`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Install **VS Code** (and the **Live Server** extension by Ritwick Dey) if not already installed.
2. In your terminal, create the `velora-frontend/` project structure and initialize Git:
   ```bash
   mkdir -p velora-frontend/css velora-frontend/assets/images
   cd velora-frontend
   git init
   ```
3. Copy 6–8 of your Nano Banana VELORA product images into `velora-frontend/assets/images/` (e.g., `trench-coat.jpg`, `oversized-tee.jpg`, `boxy-hoodie.jpg`, `linen-shirt.jpg`, `wide-trousers.jpg`, `chelsea-boots.jpg`).
4. Create `velora-frontend/css/styles.css` (leave it empty for today; we style it on Day 9) and write the complete Semantic HTML structure in `velora-frontend/index.html`:
   ```html
   <!DOCTYPE html>
   <html lang="en">
   <head>
     <meta charset="UTF-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
     <title>VELORA — Timeless Wardrobe Essentials</title>
     <link rel="stylesheet" href="./css/styles.css" />
   </head>
   <body>
     <a class="skip-link" href="#main-content">Skip to main content</a>

     <header class="site-header">
       <a href="./index.html" class="brand-logo">VELORA</a>
       <nav aria-label="Primary Navigation">
         <ul class="nav-list">
           <li><a href="#new-arrivals">New Arrivals</a></li>
           <li><a href="#outerwear">Outerwear</a></li>
           <li><a href="#essentials">Essentials</a></li>
         </ul>
       </nav>
       <button type="button" class="cart-toggle" aria-label="Open shopping cart">
         Cart (<span>0</span>)
       </button>
     </header>

     <main id="main-content">
       <section class="hero" aria-labelledby="hero-heading">
         <div class="hero__content">
           <h1 id="hero-heading" class="hero-title">Effortless Everyday Tailoring</h1>
           <p>Organic cottons, structured wool, and timeless silhouettes.</p>
           <a href="#catalog" class="btn-primary">Shop New Arrivals</a>
         </div>
         <div class="hero__media">
           <img src="./assets/images/trench-coat.jpg" alt="VELORA Black Wool Trench Coat editorial look" />
         </div>
       </section>

       <section id="new-arrivals" aria-labelledby="collections-heading">
         <h2 id="collections-heading">Featured Collections</h2>
         <ul>
           <li><a href="#catalog">New Arrivals</a></li>
           <li><a href="#outerwear">Outerwear</a></li>
           <li><a href="#essentials">Essentials</a></li>
         </ul>
       </section>

       <section id="catalog" aria-labelledby="catalog-heading">
         <h2 id="catalog-heading">Curated Pieces</h2>
         <div class="product-grid">
           <article class="product-card">
             <div class="product-card__media">
               <img class="product-card__img" src="./assets/images/trench-coat.jpg" alt="VELORA Wool Trench Coat in Black" />
             </div>
             <h3 class="product-card__title">VELORA Wool Trench Coat</h3>
             <p class="product-card__price">$220.00</p>
             <button type="button" class="btn-primary">Add to Cart</button>
           </article>

           <article class="product-card">
             <div class="product-card__media">
               <img class="product-card__img" src="./assets/images/oversized-tee.jpg" alt="VELORA Classic Oversized Tee in Ivory" />
             </div>
             <h3 class="product-card__title">VELORA Classic Oversized Tee</h3>
             <p class="product-card__price">$38.00</p>
             <button type="button" class="btn-primary">Add to Cart</button>
           </article>

           <article class="product-card">
             <div class="product-card__media">
               <img class="product-card__img" src="./assets/images/boxy-hoodie.jpg" alt="VELORA Heavyweight Boxy Hoodie in Olive" />
             </div>
             <h3 class="product-card__title">VELORA Boxy Hoodie</h3>
             <p class="product-card__price">$85.00</p>
             <button type="button" class="btn-primary">Add to Cart</button>
           </article>

           <article class="product-card">
             <div class="product-card__media">
               <img class="product-card__img" src="./assets/images/wide-trousers.jpg" alt="VELORA Pleated Wide Trousers in Charcoal" />
             </div>
             <h3 class="product-card__title">VELORA Pleated Wide Trousers</h3>
             <p class="product-card__price">$98.00</p>
             <button type="button" class="btn-primary">Add to Cart</button>
           </article>
         </div>
       </section>
     </main>

     <footer class="site-footer">
       <p>&copy; 2026 VELORA. All rights reserved.</p>
     </footer>
   </body>
   </html>
   ```
5. Right-click `velora-frontend/index.html` in VS Code → **Open with Live Server**, then press the `Tab` key repeatedly to confirm you can keyboard-focus every link and button.

**Expected Output / How to Verify It Worked:**
- Browser renders unstyled (plain black-and-white) text, images, and buttons in clean top-to-bottom reading order.
- Zero broken image icons (`404`s) in Chrome DevTools **Network** or **Console**.
- Pressing `Tab` highlights every link and button sequentially.

#### 3b. Exact Expected Terminal / Browser Output
In your terminal and Live Server browser (`http://127.0.0.1:5500/index.html`), you should see:
```text
# Terminal (inside velora-frontend/)
$ git init
Initialized empty Git repository in .../velora-frontend/.git/

# Browser (unstyled Semantic HTML)
VELORA
  • New Arrivals   • Outerwear   • Essentials   [Cart (0)]
Effortless Everyday Tailoring
Organic cottons, structured wool, and timeless silhouettes.
Shop New Arrivals
[Trench Coat Image]
DevTools Network: 0 failed requests (all images 200 OK)
```

#### 4. 40-Minute Solo Practice Challenge
Build a second semantic HTML page `velora-frontend/product.html` for a single VELORA product (e.g., **VELORA Wool Trench Coat**) using:
- `<nav aria-label="Breadcrumb">` for `Home > Outerwear > Wool Trench Coat`
- `<figure>` and `<figcaption>` for the main product image
- `<form>` with `<fieldset>` and `<legend>` for Size (`S, M, L, XL`) radio buttons and an `Add to Cart` `<button type="submit">`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `velora-frontend/product.html` with this complete semantic HTML:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VELORA Wool Trench Coat — VELORA</title>
  <link rel="stylesheet" href="./css/styles.css" />
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <a href="./index.html" class="brand-logo">VELORA</a>
    <nav aria-label="Primary Navigation">
      <ul class="nav-list">
        <li><a href="./index.html#new-arrivals">New Arrivals</a></li>
        <li><a href="./index.html#outerwear">Outerwear</a></li>
        <li><a href="./index.html#essentials">Essentials</a></li>
      </ul>
    </nav>
    <button type="button" class="cart-toggle" aria-label="Open shopping cart">
      Cart (<span>0</span>)
    </button>
  </header>

  <main id="main-content">
    <nav aria-label="Breadcrumb">
      <ol>
        <li><a href="./index.html">Home</a></li>
        <li><a href="./index.html#outerwear">Outerwear</a></li>
        <li aria-current="page">VELORA Wool Trench Coat</li>
      </ol>
    </nav>

    <section aria-labelledby="pdp-title">
      <figure>
        <img
          src="./assets/images/trench-coat.jpg"
          alt="VELORA Wool Trench Coat in Black, front studio view"
        />
        <figcaption>80% Virgin Wool, 20% Recycled Polyamide · Relaxed Tailored Fit</figcaption>
      </figure>

      <div>
        <h1 id="pdp-title">VELORA Wool Trench Coat</h1>
        <p>$220.00</p>
        <p>Double-breasted storm-flap trench coat designed for effortless layering.</p>

        <form id="pdp-add-form">
          <fieldset>
            <legend>Select Size</legend>
            <label><input type="radio" name="size" value="S" required /> S</label>
            <label><input type="radio" name="size" value="M" checked /> M</label>
            <label><input type="radio" name="size" value="L" /> L</label>
            <label><input type="radio" name="size" value="XL" /> XL</label>
          </fieldset>

          <button type="submit" class="btn-primary">Add to Cart</button>
        </form>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <p>&copy; 2026 VELORA. All rights reserved.</p>
  </footer>
</body>
</html>
```

Commit your Day 8 files:
```bash
cd velora-frontend
git add .
git commit -m "Day 8: Semantic HTML structure for VELORA"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Missing `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`.  
  **Fix:** Without this tag, mobile phones zoom out and show a tiny desktop page. Always include it in `<head>`.
- **Mistake:** Using `<a href="#">` for actions that don't navigate to a URL (like opening a cart drawer).  
  **Fix:** Links (`<a>`) go to URLs; buttons (`<button type="button">`) trigger actions on the current page.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Check Image Paths in DevTools:** Open `index.html` with Live Server, press `F12` → **Network** tab → reload (`Ctrl+R`). Confirm every image in `assets/images/` returns status `200` (if any show `404`, check exact filename spelling/casing).
2. **Keyboard Navigation Test:** Click the browser address bar and press `Tab` repeatedly. Confirm the focus outline moves in logical order through `Skip to main content` → logo → nav links → Cart button → product buttons.
3. **HTML Validation:** Copy the contents of `index.html` and `product.html` into [W3C Validator → Validate by Direct Input](https://validator.w3.org/#validate_by_input) and fix any unclosed tags or missing `alt` attributes.
4. **Verify Git Repo:** Run `git status` inside `velora-frontend/` before committing.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies regularly get hired to fix broken accessibility (ADA/WCAG compliance) and poor organic Google rankings caused by `<div>` soup. Writing clean semantic HTML (`<nav>`, `<main>`, `<button>`, descriptive `alt` text) prevents legal accessibility complaints and helps client product pages rank higher in search.
- **3-Question Quick Quiz:**
  1. Why should an action like opening a Cart Drawer use `<button type="button">` instead of `<a href="#">` or `<div onclick="...">`?
  2. What happens on mobile phones if you forget `<meta name="viewport" content="width=device-width, initial-scale=1.0" />`?
  3. Name three semantic landmark tags that replace generic `<div>` wrappers on an e-commerce page.

<details>
<summary>Check Quiz Answers</summary>

1. `<button type="button">` works automatically with keyboard `Tab`/`Enter`/`Space` and announces as a button to screen readers, whereas `<div>` is inaccessible and `<a>` is meant for URL navigation.
2. Mobile browsers zoom out and render a tiny shrunken desktop layout instead of fitting the page to the phone's screen width.
3. Any three of `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, or `<footer>`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `index.html` and `product.html` render semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`) with crisp layout and images. | Open both pages via Live Server at `1280px` and inspect the DOM landmark structure in DevTools. |
| **Mobile (375px)** | Unstyled/base semantic structure remains readable and images scale within the `375px` viewport. | Toggle DevTools to `375px` on `index.html` and `product.html` and verify no broken image icons. |
| **Edge / Error Case** | Keyboard-only `Tab` navigation reaches every link and `<button>` in logical order with zero missing `alt` attributes. | Press `Tab` from top to bottom on both pages and run a quick DevTools Console check for `img:not([alt])`. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 8: Scaffold velora-frontend semantic HTML and product page"
```

#### 6. End-of-Day Checklist
- [ ] Created `velora-frontend/` project with `index.html`, `css/styles.css`, and `assets/images/`.
- [ ] Used semantic tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`).
- [ ] Every image has descriptive `alt` text and every button uses `<button>`.
- [ ] Built `product.html` and tested keyboard `Tab` navigation in the browser.
- [ ] Initialized Git and committed Day 8 work.

---

### Day 9 — CSS Box Model, Variables & Typography

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on the CSS Box Model, `box-sizing: border-box`, `:root` CSS Custom Properties, `rem`, and `clamp()`.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Box Model](https://developer.mozilla.org/en-US/docs/Learn/CSS/Building_blocks/The_box_model) and [MDN CSS Custom Properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Using_CSS_custom_properties).
- **1:00–2:40 (100m) — Build:** Write VELORA's `:root` design tokens, global reset, typography scale (`clamp()`), button styles, and `.product-card` styling (`aspect-ratio: 3 / 4; object-fit: cover;`) in `css/styles.css`.
- **2:40–3:20 (40m) — Solo Practice:** Build `.badge--sale` and `.badge--sold-out` components using CSS variables and apply them to two cards in `index.html`.
- **3:20–3:45 (25m) — Debug & Test:** Open Chrome DevTools → Inspect a `.product-card`, inspect the Box Model diagram, and verify images crop cleanly with zero distortion.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit `css/styles.css` and `index.html` updates (`git commit -m "Day 9: VELORA CSS design tokens, box model, and typography"`).

**Files & Tools Needed Today:**
- **Local Files:** `velora-frontend/css/styles.css` and `velora-frontend/index.html`.
- **Browser Tools:** VS Code Live Server + Chrome DevTools (`F12` → **Elements → Styles / Computed** Box Model diagram).
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is CSS?**  
  If HTML is the skeleton, CSS (Cascading Style Sheets) is the **clothing, paint, spacing, and typography**.
- **The CSS Box Model (Picture Frame Analogy):**  
  Every single HTML element is a rectangular box made of 4 layers from inside out:
  1. **Content:** The text or image itself.
  2. **Padding:** The cushion/breathing room *inside* the border (like matting inside a picture frame).
  3. **Border:** The frame itself (`1px solid #e6e4de`).
  4. **Margin:** The empty space *outside* the frame pushing other frames away.
  *Pro Rule:* Always set `box-sizing: border-box;` so padding and borders don't unexpectedly make your boxes wider than their set width!
- **CSS Custom Properties (Variables):**  
  Instead of typing `#141414` fifty times, you save it once as `--color-ink: #141414;` in `:root`. When VELORA rebrands from black to espresso brown, you change **one line** and the entire site updates.
- **Responsive Units (`rem` & `clamp()`):**  
  `px` is fixed. `rem` scales with the user's browser font size (`1rem = 16px` by default). `clamp(1.75rem, 4vw, 3.5rem)` smoothly scales headings between mobile and desktop without media queries!

**Key Terms Glossary:**
- **Box Model:** Content + Padding + Border + Margin around every HTML element.
- **`box-sizing: border-box`:** Makes `width` include padding and border, preventing surprise overflow.
- **CSS Custom Property (`--var`):** Reusable variable defined in `:root` and read via `var(--name)`.
- **`rem`:** Font-relative unit based on the root `<html>` font size (accessibility-friendly).
- **`clamp(min, preferred, max)`:** CSS function that scales a value fluidly between a minimum and maximum bound.
- **`object-fit: cover`:** Crops an image cleanly to fill its `aspect-ratio` box without stretching.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Outside: Margin] --> [Border Frame] --> [Inside Cushion: Padding] --> [Content: Text / Photo]
```
Think of the **CSS Box Model** like hanging a framed photo on a wall: the photo is the **Content**, the cardboard mat inside the frame is **Padding**, the wooden frame is the **Border**, and the empty wall space between two frames is **Margin**. **CSS Variables** (`--color-ink`) are like saving a paint color name on a sticky note—change the sticky note once, and every wall repaints automatically.

#### 2. Real Example / Code / Exact Clicks
```css
/* velora-frontend/css/styles.css */
*, *::before, *::after {
  box-sizing: border-box;
}

:root {
  --color-bg: #faf9f6;
  --color-surface: #ffffff;
  --color-ink: #141414;
  --color-muted: #666666;
  --color-border: #e6e4de;
  --color-accent: #2c3e2d;

  --font-sans: "Inter", system-ui, -apple-system, sans-serif;
  --font-serif: "Cormorant Garamond", Georgia, serif;

  --space-xs: 0.375rem;
  --space-sm: 0.75rem;
  --space-md: 1.5rem;
  --space-lg: 3rem;
  --radius-sm: 4px;
}

body {
  margin: 0;
  background-color: var(--color-bg);
  color: var(--color-ink);
  font-family: var(--font-sans);
  line-height: 1.6;
}

h1, h2, h3 {
  font-family: var(--font-serif);
  line-height: 1.15;
  margin-top: 0;
}

.hero-title {
  font-size: clamp(2rem, 5vw, 4rem);
}

.product-card__img {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  object-fit: cover;
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`*, *::before, *::after { box-sizing: border-box; }`:** Forces every element (and pseudo-element) to include padding and border inside its declared `width`, preventing layout math surprises.
- **`:root { --color-...; --space-...; }`:** Defines VELORA's global design tokens once so you can reuse `var(--color-ink)` everywhere.
- **`body { margin: 0; ... }`:** Removes the browser's default `8px` page margin and sets VELORA's Warm Ivory background and readable `1.6` line height.
- **`h1, h2, h3 { font-family: var(--font-serif); line-height: 1.15; margin-top: 0; }`:** Applies VELORA's editorial serif font to headings, tightens line spacing for large display text, and removes unexpected top margins.
- **`.hero-title { font-size: clamp(2rem, 5vw, 4rem); }`:** Fluidly scales the hero headline from `32px` on small phones up to `64px` on wide monitors.
- **`.product-card__img { display: block; width: 100%; aspect-ratio: 3 / 4; object-fit: cover; }`:** Removes the tiny inline-image gap below photos (`display: block`), fills the card width, and forces every product photo into a uniform `3:4` fashion portrait frame without squishing faces or garments.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `velora-frontend/css/styles.css` and write the reset, `:root` design tokens, typography, button styles, and `.product-card` rules:
   ```css
   *, *::before, *::after {
     box-sizing: border-box;
   }

   :root {
     --color-bg: #faf9f6;
     --color-surface: #ffffff;
     --color-ink: #141414;
     --color-muted: #666666;
     --color-border: #e6e4de;
     --color-accent: #2c3e2d;

     --font-sans: "Inter", system-ui, -apple-system, sans-serif;
     --font-serif: "Cormorant Garamond", Georgia, serif;

     --space-xs: 0.375rem;
     --space-sm: 0.75rem;
     --space-md: 1.5rem;
     --space-lg: 3rem;
     --radius-sm: 4px;
   }

   body {
     margin: 0;
     background-color: var(--color-bg);
     color: var(--color-ink);
     font-family: var(--font-sans);
     line-height: 1.6;
   }

   img {
     max-width: 100%;
     display: block;
   }

   a {
     color: inherit;
     text-decoration: none;
   }

   h1, h2, h3 {
     font-family: var(--font-serif);
     line-height: 1.15;
     margin-top: 0;
   }

   .hero-title {
     font-size: clamp(2rem, 5vw, 4rem);
   }

   .skip-link {
     position: absolute;
     left: -9999px;
   }
   .skip-link:focus {
     left: var(--space-sm);
     top: var(--space-sm);
     background: var(--color-ink);
     color: var(--color-surface);
     padding: var(--space-xs) var(--space-sm);
     z-index: 100;
   }

   .btn-primary {
     display: inline-block;
     padding: 0.75rem 1.25rem;
     background-color: var(--color-ink);
     color: var(--color-surface);
     border: 1px solid var(--color-ink);
     border-radius: var(--radius-sm);
     font-size: 0.875rem;
     letter-spacing: 0.04em;
     cursor: pointer;
   }
   .btn-primary:hover {
     background-color: var(--color-accent);
     border-color: var(--color-accent);
   }

   .product-card {
     background-color: var(--color-surface);
     border: 1px solid var(--color-border);
     border-radius: var(--radius-sm);
     padding: var(--space-sm);
   }

   .product-card__img {
     width: 100%;
     aspect-ratio: 3 / 4;
     object-fit: cover;
     border-radius: var(--radius-sm);
   }

   .product-card__title {
     font-size: 1.125rem;
     margin: var(--space-sm) 0 var(--space-xs);
   }

   .product-card__price {
     color: var(--color-muted);
     margin: 0 0 var(--space-sm);
   }
   ```
2. Open Chrome DevTools (`F12` or Right-Click → **Inspect**), select a `.product-card`, and inspect the **Box Model diagram** in the **Styles** panel to see its margin, border, padding, and content dimensions in real time.

**Expected Output / How to Verify It Worked:**
- Page background is Warm Ivory (`#faf9f6`) with crisp dark typography (`#141414`).
- Product images all share an identical `3:4` fashion portrait aspect ratio with zero stretching.
- Computed Styles in DevTools show `box-sizing: border-box` active.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools (`F12` → **Elements → Computed** tab) on a `.product-card`, you should see:
```text
# Browser Appearance
Background: Warm Ivory (#faf9f6) | Text: Charcoal (#141414)
All product photos cropped cleanly to 3:4 portrait ratio

# DevTools -> Computed Styles (.product-card)
box-sizing: border-box
background-color: rgb(255, 255, 255)
border: 1px solid rgb(230, 228, 222)
padding: 12px
```

#### 4. 40-Minute Solo Practice Challenge
Create a `.badge` component in `styles.css` with two variants:
- `.badge--sale` (dark accent background `var(--color-accent)`, white uppercase text, `0.75rem`, `letter-spacing: 0.06em`)
- `.badge--sold-out` (muted gray background `var(--color-muted)`, white text)  
Apply them to two product cards in `index.html` and adjust their padding/margin using only your CSS variables.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add these badge rules to `velora-frontend/css/styles.css`:
```css
.badge {
  display: inline-block;
  padding: var(--space-xs) var(--space-sm);
  margin-top: var(--space-xs);
  border-radius: var(--radius-sm);
  color: var(--color-surface);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  line-height: 1;
}

.badge--sale {
  background-color: var(--color-accent);
}

.badge--sold-out {
  background-color: var(--color-muted);
}
```

2. Apply them inside two `.product-card` elements in `velora-frontend/index.html`:
```html
<article class="product-card">
  <div class="product-card__media">
    <img class="product-card__img" src="./assets/images/trench-coat.jpg" alt="VELORA Wool Trench Coat in Black" />
    <span class="badge badge--sale">Sale</span>
  </div>
  <h3 class="product-card__title">VELORA Wool Trench Coat</h3>
  <p class="product-card__price">$220.00</p>
  <button type="button" class="btn-primary">Add to Cart</button>
</article>

<article class="product-card">
  <div class="product-card__media">
    <img class="product-card__img" src="./assets/images/boxy-hoodie.jpg" alt="VELORA Heavyweight Boxy Hoodie in Olive" />
    <span class="badge badge--sold-out">Sold Out</span>
  </div>
  <h3 class="product-card__title">VELORA Boxy Hoodie</h3>
  <p class="product-card__price">$85.00</p>
  <button type="button" class="btn-primary" disabled>Sold Out</button>
</article>
```

3. Commit your Day 9 changes:
```bash
cd velora-frontend
git add index.html css/styles.css
git commit -m "Day 9: VELORA CSS design tokens, box model, and typography"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Forgetting `box-sizing: border-box;`, causing two `50%` width cards with `20px` padding to overflow and wrap onto the next line.  
  **Fix:** Always put `*, *::before, *::after { box-sizing: border-box; }` at line 1 of your stylesheet.
- **Mistake:** Distorted/squished product photos.  
  **Fix:** Use `aspect-ratio: 3 / 4; object-fit: cover;` on product images so every photo crops cleanly to the same fashion portrait ratio.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Stylesheet Loaded:** Press `F12` → **Network** tab → reload. Confirm `styles.css` shows `200` (if `404`, check `<link rel="stylesheet" href="./css/styles.css" />`).
2. **Inspect `:root` Tokens & Box Model:** In **Elements → Computed**, click a `.product-card` and verify `box-sizing: border-box`, `padding: 12px` (`0.75rem`), and `border: 1px`.
3. **Check `clamp()` Scaling:** Drag the browser window narrower and wider while inspecting `.hero-title` in **Computed** → `font-size` to watch it smoothly scale between `32px` (`2rem`) and `64px` (`4rem`).
4. **Verify Badges:** Confirm `.badge--sale` (`#2c3e2d`) and `.badge--sold-out` (`#666666`) render with crisp white uppercase text.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchants often upload inconsistent product photos (square, wide, tall) that break collection grids into jagged rows. Using `:root` design tokens, `box-sizing: border-box`, and `aspect-ratio: 3 / 4; object-fit: cover;` makes any catalog look like a cohesive luxury brand and lets you rebrand colors in one line.
- **3-Question Quick Quiz:**
  1. Why should `*, *::before, *::after { box-sizing: border-box; }` be at the top of your stylesheet?
  2. What do `aspect-ratio: 3 / 4;` and `object-fit: cover;` do together on a product image?
  3. How does `clamp(2rem, 5vw, 4rem)` help with responsive typography?

<details>
<summary>Check Quiz Answers</summary>

1. It makes `width` include padding and borders, preventing cards or columns from unexpectedly overflowing their containers.
2. They force every product image into a uniform `3:4` portrait frame and crop excess edges cleanly without stretching or squishing the photo.
3. It scales the font size fluidly with viewport width (`5vw`) while clamping it between a `2rem` minimum and `4rem` maximum, reducing the need for extra media queries.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `:root` design tokens, `box-sizing: border-box`, and `clamp()` typography render `.product-card` and `.badge` with consistent spacing. | Inspect `.product-card` in DevTools **Computed** / Box Model panel at `1280px`. |
| **Mobile (375px)** | `clamp()` headings scale down smoothly and card padding/borders never push total width past `375px`. | Resize DevTools to `375px` and check computed `font-size` and card width. |
| **Edge / Error Case** | Long product titles or multi-word badges wrap cleanly without breaking card borders or overflowing `.product-card`. | Temporarily test a 60-character title in DevTools to verify text wrapping and `border-box` containment. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 9: Add CSS reset, design tokens, and product card styles"
```

#### 6. End-of-Day Checklist
- [ ] Added `box-sizing: border-box;` reset in `velora-frontend/css/styles.css`.
- [ ] Created `:root` CSS variables for VELORA colors, fonts, and spacing.
- [ ] Used `rem` and `clamp()` for responsive typography.
- [ ] Styled `.product-card` and `.badge` variants, and inspected the Box Model in Chrome DevTools.
- [ ] Committed Day 9 work to Git.

---

### Day 10 — Flexbox, CSS Grid & Responsive Hero + Product Cards

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Flexbox (1D) vs. CSS Grid (2D), mobile-first `@media (min-width: ...)`, and `repeat(auto-fit, minmax(240px, 1fr))`.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Flexbox](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout/Basic_concepts_of_flexbox) and [MDN CSS Grid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Basic_concepts_of_grid_layout).
- **1:00–2:40 (100m) — Build:** Style `.site-header` with Flexbox, build a responsive `.hero` banner, style `.product-grid` with CSS Grid, and expand `index.html` to 8 product cards.
- **2:40–3:20 (40m) — Solo Practice:** Build the 3-Column Value Proposition Bar above the footer using CSS Grid (`1` col mobile → `3` cols desktop).
- **3:20–3:45 (25m) — Debug & Test:** Resize Chrome DevTools Device Toolbar through `375px`, `768px`, and `1440px` to verify zero horizontal overflow.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 10 responsive layout to Git (`git commit -m "Day 10: Flexbox header, Hero, and CSS Grid product catalog"`).

**Files & Tools Needed Today:**
- **Local Files:** `velora-frontend/index.html` and `velora-frontend/css/styles.css`.
- **Browser Tools:** Chrome DevTools **Toggle device toolbar** (`Ctrl+Shift+M`) at `375px`, `768px`, and `1440px`.
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Flexbox vs. CSS Grid (Simple Rule):**  
  - **Flexbox** is **1-dimensional** (a single row *or* a single column). Think of a necklace of beads: great for a navbar (`logo` on left, `links` in center, `cart` on right) or a row of size buttons.
  - **CSS Grid** is **2-dimensional** (rows *and* columns at the same time). Think of a tiled floor or a spreadsheet: great for product grids (1 column on phone, 2 on tablet, 4 on desktop).
- **Mobile-First Design:**  
  Write your base CSS for a narrow phone screen first, then use `@media (min-width: 768px)` and `@media (min-width: 1024px)` to expand the layout for larger screens.
- **Auto-Responsive Grid Magic:**  
  `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));` tells the browser: *"Fit as many cards per row as possible, as long as each card is at least 240px wide."*

**Key Terms Glossary:**
- **Flexbox (`display: flex`):** 1D layout system for aligning items along a row or column.
- **CSS Grid (`display: grid`):** 2D layout system for rows and columns simultaneously.
- **`1fr` (Fraction Unit):** Represents one equal share of available space in a CSS Grid track.
- **`minmax(240px, 1fr)`:** Prevents grid columns from shrinking below `240px` while letting them grow equally.
- **Mobile-First Media Query:** `@media (min-width: 768px)` applies styles only on tablet widths and larger.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
Flexbox (1D): [Logo] <---- space ----> [Nav Links] <---- space ----> [Cart]
Grid    (2D): [Card 1] [Card 2] [Card 3] [Card 4]
              [Card 5] [Card 6] [Card 7] [Card 8]
```
Think of **Flexbox** as beads on a single string—great for lining up your logo, links, and cart button in one neat row. Think of **CSS Grid** as a muffin tin or tiled floor—it controls rows *and* columns together so 8 product cards automatically reflow from 1 column on a phone to 4 columns on a wide monitor.

#### 2. Real Example / Code / Exact Clicks
```css
/* Header with Flexbox (1D row) */
.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-md);
  padding: var(--space-sm) var(--space-md);
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.nav-list {
  display: flex;
  list-style: none;
  gap: var(--space-md);
  margin: 0;
  padding: 0;
}

/* Mobile-first Hero: 1 column on phone, 2 columns on tablet+ */
.hero {
  display: grid;
  gap: var(--space-md);
  padding: var(--space-lg) var(--space-md);
  max-width: 1280px;
  margin-inline: auto;
  align-items: center;
}

@media (min-width: 768px) {
  .hero {
    grid-template-columns: 1.1fr 0.9fr;
  }
}

/* Product Grid with CSS Grid (2D) */
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-md);
  padding: var(--space-lg) var(--space-md);
  max-width: 1280px;
  margin-inline: auto;
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`.site-header { display: flex; align-items: center; justify-content: space-between; gap: var(--space-md); }`:** Places the brand logo on the left, nav in the middle, and Cart button on the right in one vertically centered horizontal row with breathing room between them.
- **`.nav-list { display: flex; list-style: none; gap: var(--space-md); margin: 0; padding: 0; }`:** Strips browser bullet dots and default list indentation, then arranges the navigation links side-by-side.
- **`.hero { display: grid; }` + `@media (min-width: 768px)`:** Stacks text above the image on phones by default, then splits into `55% / 45%` (`1.1fr 0.9fr`) columns on tablets and desktops.
- **`margin-inline: auto; max-width: 1280px;`:** Centers the page container on wide monitors with equal left/right margins (`margin-inline` sets both `margin-left` and `margin-right`).
- **`.product-grid { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }`:** Automatically fits 1, 2, 3, or 4 equal-width cards per row depending on screen size.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Append the Flexbox header, responsive Hero, and CSS Grid `.product-grid` rules from Section 2 to `velora-frontend/css/styles.css`, plus a centered container rule for section headings:
   ```css
   .catalog-section {
     max-width: 1280px;
     margin-inline: auto;
     padding: var(--space-lg) var(--space-md);
   }
   ```
2. In `velora-frontend/index.html`, replace `<section id="catalog" ...>...</section>` with this complete 8-product `.catalog-section` markup (using your Nano Banana images in `assets/images/`):
   ```html
   <section id="catalog" class="catalog-section" aria-labelledby="catalog-heading">
     <h2 id="catalog-heading">Curated Pieces</h2>
     <div class="product-grid">
       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/trench-coat.jpg" alt="VELORA Wool Trench Coat in Black" />
           <span class="badge badge--sale">Sale</span>
         </div>
         <h3 class="product-card__title">VELORA Wool Trench Coat</h3>
         <p class="product-card__price">$220.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/oversized-tee.jpg" alt="VELORA Classic Oversized Tee in Ivory" />
         </div>
         <h3 class="product-card__title">VELORA Classic Oversized Tee</h3>
         <p class="product-card__price">$38.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/boxy-hoodie.jpg" alt="VELORA Heavyweight Boxy Hoodie in Olive" />
           <span class="badge badge--sold-out">Sold Out</span>
         </div>
         <h3 class="product-card__title">VELORA Boxy Hoodie</h3>
         <p class="product-card__price">$85.00</p>
         <button type="button" class="btn-primary" disabled>Sold Out</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/wide-trousers.jpg" alt="VELORA Pleated Wide Trousers in Charcoal" />
         </div>
         <h3 class="product-card__title">VELORA Pleated Wide Trousers</h3>
         <p class="product-card__price">$98.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/linen-shirt.jpg" alt="VELORA Linen Button-Down in Sand" />
         </div>
         <h3 class="product-card__title">VELORA Linen Button-Down</h3>
         <p class="product-card__price">$74.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/chelsea-boots.jpg" alt="VELORA Leather Chelsea Boots in Espresso" />
           <span class="badge badge--sale">Sale</span>
         </div>
         <h3 class="product-card__title">VELORA Leather Chelsea Boots</h3>
         <p class="product-card__price">$195.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/trench-coat.jpg" alt="VELORA Tailored Blazer in Charcoal" />
         </div>
         <h3 class="product-card__title">VELORA Tailored Blazer</h3>
         <p class="product-card__price">$185.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>

       <article class="product-card">
         <div class="product-card__media">
           <img class="product-card__img" src="./assets/images/oversized-tee.jpg" alt="VELORA Canvas Everyday Tote in Natural" />
           <span class="badge badge--sale">Sale</span>
         </div>
         <h3 class="product-card__title">VELORA Canvas Tote</h3>
         <p class="product-card__price">$45.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </article>
     </div>
   </section>
   ```
3. Open `index.html` with Live Server, press `F12` → click **Toggle device toolbar** (`Ctrl+Shift+M`), and resize through `375px` (iPhone) → `768px` (iPad) → `1440px` (Desktop).

**Expected Output / How to Verify It Worked:**
- At `1440px`, `.product-grid` displays 4 balanced cards per row inside a centered `1280px` container.
- At `768px`, `.product-grid` adapts to 2–3 columns and `.hero` sits side-by-side (`1.1fr 0.9fr`).
- At `375px`, cards stack cleanly in 1 column with zero horizontal scrollbar.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Device Toolbar** (`Ctrl+Shift+M`), resizing the viewport produces:
```text
# Viewport 375px (Mobile)
.hero         -> 1 column (headline stacked over image)
.product-grid -> 1 column (8 cards stacked vertically, 0px horizontal overflow)

# Viewport 768px (Tablet)
.hero         -> 2 columns (1.1fr text | 0.9fr image)
.product-grid -> 2–3 columns

# Viewport 1440px (Desktop)
.product-grid -> 4 columns centered inside max-width: 1280px
```

#### 4. 40-Minute Solo Practice Challenge
Build a **3-Column Value Proposition Bar** above the footer (`Free Shipping Over $100`, `30-Day Easy Returns`, `100% Organic Fabrics`) using CSS Grid:
- 1 column on mobile (`< 768px`)
- 3 equal columns (`repeat(3, 1fr)`) on tablet/desktop (`>= 768px`), centered with Flexbox inside each item.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add this `<section>` inside `<main>` right before `</main>` in `velora-frontend/index.html`:
```html
<section class="value-props" aria-label="VELORA Store Guarantees">
  <div class="value-props__item">
    <h3>Free Shipping Over $100</h3>
    <p>Complimentary express delivery on qualifying orders.</p>
  </div>
  <div class="value-props__item">
    <h3>30-Day Easy Returns</h3>
    <p>Hassle-free exchanges and returns on unworn pieces.</p>
  </div>
  <div class="value-props__item">
    <h3>100% Organic Fabrics</h3>
    <p>Ethically sourced cotton, virgin wool, and linen.</p>
  </div>
</section>
```

2. Add this mobile-first CSS to `velora-frontend/css/styles.css`:
```css
.value-props {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-md);
  max-width: 1280px;
  margin-inline: auto;
  padding: var(--space-lg) var(--space-md);
  border-top: 1px solid var(--color-border);
}

.value-props__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: var(--space-md);
  background-color: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.value-props__item h3 {
  margin-bottom: var(--space-xs);
  font-size: 1.125rem;
}

.value-props__item p {
  margin: 0;
  color: var(--color-muted);
  font-size: 0.9rem;
}

@media (min-width: 768px) {
  .value-props {
    grid-template-columns: repeat(3, 1fr);
  }
}
```

3. Commit your Day 10 work:
```bash
cd velora-frontend
git add index.html css/styles.css
git commit -m "Day 10: Flexbox header, Hero, and CSS Grid product catalog"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `float: left;` or `position: absolute;` to build page layouts.  
  **Fix:** Never use floats for layout in 2026. Use **Flexbox** for 1D rows/columns and **CSS Grid** for 2D grids.
- **Mistake:** Fixed widths like `width: 300px;` on product cards inside a grid, causing horizontal scrollbars on phones.  
  **Fix:** Let CSS Grid `1fr` or `minmax(240px, 1fr)` control card width, and set `max-width: 100%;` on images.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Test Zero Horizontal Overflow:** In Chrome DevTools (`Ctrl+Shift+M`) at `375px` width, open the **Console** tab and run:
   ```js
   document.documentElement.scrollWidth <= window.innerWidth
   ```
   It must return `true`. If `false`, inspect which element is wider than `375px`.
2. **Inspect Grid Overlay:** In **Elements**, click the `grid` badge next to `<div class="product-grid">` to visualize the Grid tracks and gaps at `375px`, `768px`, and `1440px`.
3. **Verify 8 Product Cards:** Count that all 8 `.product-card` items render with valid images and aligned titles/prices.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Most Shopify theme customization tickets boil down to fixing broken mobile layouts, building custom collection grids, or aligning header bars. Mastering Flexbox and CSS Grid lets you build responsive sections cleanly without importing bloated CSS frameworks that slow down the store.
- **3-Question Quick Quiz:**
  1. When should you reach for **Flexbox** versus **CSS Grid**?
  2. What does `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));` do as the browser width changes?
  3. In mobile-first CSS, what does `@media (min-width: 768px)` target?

<details>
<summary>Check Quiz Answers</summary>

1. Use **Flexbox** for 1-dimensional layouts (a single row or column, like a header bar or button group) and **CSS Grid** for 2-dimensional layouts (rows and columns together, like a product catalog).
2. It automatically fits as many columns per row as possible while ensuring no card shrinks narrower than `240px` and all cards share equal remaining space (`1fr`).
3. It applies those styles only on screens `768px` wide and larger (tablets and desktops), keeping the base styles tailored for mobile phones.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Flexbox header aligns logo/nav/actions, Hero sits side-by-side, `.product-grid` shows 4 columns, and Value Prop Bar shows 3 columns. | Inspect `index.html` at `1280px` and `1440px` using DevTools Grid/Flex overlays. |
| **Mobile (375px)** | Hero stacks vertically, `.product-grid` collapses to 1 column, and `document.documentElement.scrollWidth <= window.innerWidth`. | Set DevTools to `375px` and run `document.documentElement.scrollWidth <= window.innerWidth` in Console. |
| **Edge / Error Case** | Grid items with unequal title lengths or missing images keep uniform row alignment without stretching columns. | Inspect `.product-grid` when one card has a 2-line title and another has a 1-line title. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 10: Build Flexbox header, responsive Hero, and CSS Grid"
```

#### 6. End-of-Day Checklist
- [ ] Header uses Flexbox with clean alignment and spacing.
- [ ] Hero section stacks on mobile and sits side-by-side on desktop.
- [ ] `.product-grid` uses CSS Grid and adapts from 1 to 4 columns smoothly.
- [ ] Built 3-column Value Proposition Bar and confirmed zero horizontal overflow at `375px`.
- [ ] Committed Day 10 work to Git.

---

### Day 11 — Container Queries, Transitions & Animations

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `@container` queries vs. `@media` queries, GPU-friendly `transform`/`opacity` transitions, and `prefers-reduced-motion`.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN CSS Container Queries](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries).
- **1:00–2:40 (100m) — Build:** Wrap cards in `.card-slot` (`container-type: inline-size`), add `@container product-card (min-width: 420px)` horizontal layout, add hover image zoom (`overflow: hidden`) and button transitions, and add `prefers-reduced-motion: reduce`.
- **2:40–3:20 (40m) — Solo Practice:** Build the Featured Spotlight section (`max-width: 700px`) and drop a standard `.product-card` inside to watch it morph horizontally automatically.
- **3:20–3:45 (25m) — Debug & Test:** Hover every card and button; test `Emulate CSS media feature prefers-reduced-motion: reduce` in DevTools Rendering tab.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 11 Container Queries and transitions to Git.

**Files & Tools Needed Today:**
- **Local Files:** `velora-frontend/index.html` and `velora-frontend/css/styles.css`.
- **Browser Tools:** Chrome DevTools (`F12` → **More tools → Rendering** for `prefers-reduced-motion` emulation).
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **What are Container Queries (`@container`)?**  
  Normal `@media` queries ask: *"How wide is the whole browser screen?"*  
  **Container Queries** ask: *"How wide is the box this component is sitting inside?"*  
  *Analogy:* Think of a chameleon. A VELORA product card might sit in a wide featured spotlight *or* inside a narrow 300px cart upsell sidebar. With `@container`, the card adapts to **its own parent container**, so you can reuse the exact same card anywhere in Shopify!
- **CSS Transitions & Micro-Interactions:**  
  A `transition` smoothly animates a property change (like hovering over a button or zooming a product photo slightly on hover) over `250ms`–`350ms` instead of snapping abruptly.
- **Performance Rule:**  
  Only animate `transform` and `opacity` (GPU-accelerated). Animating `width`, `height`, or `margin` forces the browser to recalculate layout every frame, causing jank.

**Key Terms Glossary:**
- **Container Query (`@container`):** CSS rule that styles a child based on its parent container's width rather than the viewport.
- **`container-type: inline-size`:** CSS property placed on the parent wrapper so children can query its width.
- **`transition`:** Smoothly interpolates CSS property changes over a duration and timing curve (`cubic-bezier`).
- **`prefers-reduced-motion`:** Accessibility media query detecting users who disabled animations in their OS settings.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[.card-slot < 420px]  --> [Vertical Card: Image on top, text below]
[.card-slot >= 420px] --> [Horizontal Card: Image 45% left | Body 55% right]
```
If `@media` queries ask *"How big is the whole house?"*, **Container Queries** (`@container`) ask *"How wide is the room I'm standing in?"* Just like a folding table that opens wide in a dining room and folds compactly in a hallway, one `.product-card` automatically switches between vertical and horizontal depending on the `.card-slot` it lives in.

#### 2. Real Example / Code / Exact Clicks
```css
/* 1. Mark the wrapper as a query container */
.card-slot {
  container-type: inline-size;
  container-name: product-card;
}

.product-card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

/* 2. When the card's container is >= 420px wide, switch to horizontal layout! */
@container product-card (min-width: 420px) {
  .product-card {
    flex-direction: row;
    align-items: center;
  }
  .product-card__media {
    width: 45%;
    flex-shrink: 0;
  }
}

/* Smooth GPU-friendly hover zoom */
.product-card__media {
  overflow: hidden;
}
.product-card__img {
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}
.product-card:hover .product-card__img {
  transform: scale(1.04);
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
  }
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`.card-slot { container-type: inline-size; container-name: product-card; }`:** Turns `.card-slot` into a measurable container named `product-card` so its child card can react to its width.
- **`.product-card { display: flex; flex-direction: column; gap: 0.75rem; }`:** Stacks the photo and text vertically by default with clean `0.75rem` spacing between them.
- **`@container product-card (min-width: 420px)`:** Switches `.product-card` from vertical (`column`) to horizontal (`row`) whenever its parent `.card-slot` is `420px` or wider, and pins `.product-card__media` to `45%` width (`flex-shrink: 0` prevents it from squishing).
- **`overflow: hidden` + `transform: scale(1.04)` + `cubic-bezier(0.22, 1, 0.36, 1)`:** Gently zooms the product photo by 4% on hover with a smooth luxury ease-out curve while clipping the edges inside the card frame.
- **`@media (prefers-reduced-motion: reduce)`:** Respects users who get motion sickness by shrinking transition and animation durations to `0.01ms`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `velora-frontend/index.html`, wrap each `<article class="product-card">` inside `<div class="card-slot"> ... </div>` and group the title, price, and button in a `<div class="product-card__body">` so the horizontal row layout has two clean columns (`__media` and `__body`):
   ```html
   <div class="card-slot">
     <article class="product-card">
       <div class="product-card__media">
         <img class="product-card__img" src="./assets/images/trench-coat.jpg" alt="VELORA Wool Trench Coat" />
         <span class="badge badge--sale">Sale</span>
       </div>
       <div class="product-card__body">
         <h3 class="product-card__title">VELORA Wool Trench Coat</h3>
         <p class="product-card__price">$220.00</p>
         <button type="button" class="btn-primary">Add to Cart</button>
       </div>
     </article>
   </div>
   ```
2. Add the `@container`, hover image zoom, button transition, and `prefers-reduced-motion` rules from Section 2 into `velora-frontend/css/styles.css`, plus smooth button transitions:
   ```css
   .btn-primary {
     transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
   }
   .btn-primary:hover {
     transform: translateY(-1px);
   }
   ```
3. In Chrome DevTools, open **More tools → Rendering**, toggle **Emulate CSS media feature `prefers-reduced-motion: reduce`**, and hover a card to confirm animations respect the OS setting.

**Expected Output / How to Verify It Worked:**
- Hovering any product card smoothly zooms the photo inside its frame without overflowing the card border.
- Cards inside narrow grid columns stay vertical; a card inside a `420px+` container automatically switches to horizontal layout.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Elements** panel when inspecting `.card-slot` and hovering a card:
```text
# DevTools Elements badge next to <div class="card-slot">
[ container ]  (inline-size)

# Hovering .product-card (with reduced motion OFF)
.product-card__img -> computed transform smoothly interpolates to matrix(1.04, 0, 0, 1.04, 0, 0)

# Rendering -> Emulate prefers-reduced-motion: reduce
transition-duration: 0.01ms (instant snap, zero motion)
```

#### 4. 40-Minute Solo Practice Challenge
Create a **Featured Spotlight** section in `index.html` with a single `.card-slot` spanning `max-width: 700px; margin-inline: auto;`. Drop a standard `.product-card` inside it—without writing any extra modifier classes—and watch `@container` automatically turn it into a horizontal split card on desktop and back to vertical on a `375px` phone!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add this **Featured Spotlight** section inside `<main>` in `velora-frontend/index.html` (for example right above `#catalog`):
```html
<section class="spotlight" aria-labelledby="spotlight-heading">
  <h2 id="spotlight-heading">Editor’s Spotlight</h2>
  <div class="spotlight__slot card-slot">
    <article class="product-card">
      <div class="product-card__media">
        <img
          class="product-card__img"
          src="./assets/images/trench-coat.jpg"
          alt="VELORA Wool Trench Coat in Black"
        />
        <span class="badge badge--sale">Sale</span>
      </div>
      <div class="product-card__body">
        <h3 class="product-card__title">VELORA Wool Trench Coat</h3>
        <p class="product-card__price">$220.00</p>
        <button type="button" class="btn-primary">Add to Cart</button>
      </div>
    </article>
  </div>
</section>
```

2. Add this layout CSS to `velora-frontend/css/styles.css`:
```css
.spotlight {
  max-width: 1280px;
  margin-inline: auto;
  padding: var(--space-lg) var(--space-md) 0;
}

.spotlight__slot {
  max-width: 700px;
  margin-inline: auto;
}
```

3. Verify in Chrome DevTools:
   - At `1440px`, `.spotlight__slot` is `700px` wide (`>= 420px`), so `@container product-card (min-width: 420px)` turns the spotlight card horizontal automatically, while the 4-column grid cards below stay vertical!
   - At `375px`, `.spotlight__slot` shrinks below `420px` and the spotlight card snaps back to vertical automatically.

4. Commit your Day 11 changes:
```bash
cd velora-frontend
git add index.html css/styles.css
git commit -m "Day 11: Container queries, hover transitions, and reduced motion"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Writing `@container` rules without setting `container-type: inline-size;` on a parent element.  
  **Fix:** A component cannot query itself; the *parent* wrapper (`.card-slot`) must have `container-type: inline-size;`.
- **Mistake:** Image overflows outside the card border when `transform: scale(1.04)` runs.  
  **Fix:** Put `overflow: hidden;` on the image wrapper `.product-card__media`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify `@container` Morphing:** In Chrome DevTools (`F12`), inspect `.spotlight__slot` at `1440px` (confirm `flex-direction: row` is active in Styles) and at `375px` (confirm it reverts to `flex-direction: column`).
2. **Test Hover Zoom Clipping:** Hover over a product card and confirm the zoomed image stays cleanly clipped inside `.product-card__media` without overlapping the title.
3. **Test Reduced Motion:** In DevTools → **More tools → Rendering**, set **Emulate CSS media feature `prefers-reduced-motion`** to `reduce` and hover a card—the zoom should happen instantly without a slow animation.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Modern Shopify themes (including Horizon) place the same product card snippet inside wide featured sections, 4-column grids, and narrow cart drawers. Using `@container` queries lets one reusable card adapt automatically to any slot without duplicate CSS classes, while GPU-friendly `transform` transitions keep mobile scrolling silky smooth.
- **3-Question Quick Quiz:**
  1. Why must `container-type: inline-size;` be placed on `.card-slot` rather than on `.product-card` itself?
  2. Which two CSS properties are GPU-accelerated and safe to animate without causing layout jank?
  3. Why should you include `@media (prefers-reduced-motion: reduce)` in your stylesheet?

<details>
<summary>Check Quiz Answers</summary>

1. A component cannot query its own size; the *parent* container (`.card-slot`) must declare `container-type: inline-size` so its child `.product-card` can respond to that parent's width.
2. `transform` and `opacity`.
3. It respects users who have disabled animations in their operating system (for example due to vestibular/motion sensitivity).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `.product-card` adapts via `@container` queries and hover zoom stays clipped inside `overflow: hidden` with smooth `transform`/`opacity`. | Hover over product cards at `1280px` and inspect container query breakpoints in DevTools. |
| **Mobile (375px)** | Narrow container triggers the compact `@container` card layout without awkward whitespace or clipped buttons. | Test at `375px` and verify `.product-card` switches to its narrow container layout. |
| **Edge / Error Case** | Users with `prefers-reduced-motion: reduce` experience zero jarring zoom/slide animations. | Enable **Emulate CSS media feature prefers-reduced-motion: reduce** in DevTools Rendering tab and hover cards. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 11: Add container queries, hover transitions, and reduced motion"
```

#### 6. End-of-Day Checklist
- [ ] Implemented `@container` query on `.product-card` so it adapts to container width.
- [ ] Added smooth `transform` & `opacity` hover transitions.
- [ ] Wrapped image in `overflow: hidden` so hover zoom stays crisp.
- [ ] Added `prefers-reduced-motion: reduce` accessibility support.
- [ ] Committed Day 11 work to Git.

---

### Day 12 — Mobile Menu Drawer, Positioning & Footer

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on CSS Positioning (`relative`, `absolute`, `fixed`, `sticky`), stacking contexts (`z-index`), and GPU-accelerated slide-out drawers.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN CSS position](https://developer.mozilla.org/en-US/docs/Web/CSS/position).
- **1:00–2:40 (100m) — Build:** Make `.site-header` sticky, anchor `.badge` with `position: absolute` inside `position: relative` card media, build the slide-out `#mobile-drawer` + backdrop + toggle script, and build the 4-column responsive Footer.
- **2:40–3:20 (40m) — Solo Practice:** Position a **"Quick Add +"** button in the bottom-right corner of `.product-card__media` that fades in on desktop hover and stays visible on mobile.
- **3:20–3:45 (25m) — Debug & Test:** Test mobile drawer open/close at `375px`, verify sticky header stays above cards while scrolling, and check footer columns on mobile & desktop.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 12 positioning, mobile drawer, and footer to Git.

**Files & Tools Needed Today:**
- **Local Files:** `velora-frontend/index.html` and `velora-frontend/css/styles.css`.
- **Browser Tools:** Chrome DevTools (`F12` → **Toggle device toolbar** at `375px` and `1440px`, plus **Console**).
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **CSS Positioning (`relative`, `absolute`, `fixed`, `sticky`):**
  - `relative`: Normal position, plus acts as an **anchor** for `absolute` children.
  - `absolute`: Floats inside its nearest `relative` parent (great for a `"SALE"` badge in the top-left corner of a product photo).
  - `fixed`: Glued to the **browser screen** even when you scroll (great for slide-out mobile drawers and cart drawers).
  - `sticky`: Scrolls normally until it hits the top of the screen, then sticks (`position: sticky; top: 0;` for the header).
- **Mobile Menu Drawer:**  
  On phones, 6 nav links don't fit in one row. Instead, we show a hamburger button (`☰`) that slides a `<nav>` drawer smoothly from the left using `transform: translateX(-100%)` → `translateX(0)`.

**Key Terms Glossary:**
- **`position: relative`:** Keeps element in flow and creates a positioning anchor for `absolute` descendants.
- **`position: absolute`:** Removes element from flow and positions it relative to its nearest positioned ancestor.
- **`position: fixed`:** Positions element relative to the browser viewport (stays put during scroll).
- **`position: sticky`:** Toggles between relative and fixed when scrolling past a threshold (`top: 0`).
- **`z-index`:** Controls vertical stacking order of positioned elements.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[relative: Photo Box] --> [absolute: "Sale" Badge pinned top-left]
[sticky: Header]      --> [stays at top: 0 while scrolling]
[fixed: Mobile Drawer]--> [slides in from off-screen (-100% -> 0)]
```
Think of `position: relative` as pinning a corkboard to the wall so `position: absolute` sticky notes (`Sale` badge) stay inside its corners. `position: sticky` is a header that rides along until it touches the ceiling, while `position: fixed` is a slide-out drawer glued to the glass of your screen even when you scroll.

#### 2. Real Example / Code / Exact Clicks
```css
/* Sticky Header */
.site-header {
  position: sticky;
  top: 0;
  z-index: 20;
}

/* Sale Badge anchored to product media */
.product-card__media {
  position: relative;
  overflow: hidden;
}
.product-card__badge {
  position: absolute;
  top: 0.75rem;
  left: 0.75rem;
  z-index: 2;
}

/* Slide-out Mobile Drawer */
.mobile-drawer {
  position: fixed;
  inset: 0 auto 0 0;
  width: min(85vw, 340px);
  background: var(--color-surface);
  z-index: 50;
  transform: translateX(-100%);
  transition: transform 0.3s ease;
  padding: var(--space-md);
}
.mobile-drawer.is-open {
  transform: translateX(0);
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`.site-header { position: sticky; top: 0; z-index: 20; }`:** Pins the header to the top edge once you scroll down, with `z-index: 20` keeping it above product cards.
- **`.product-card__media { position: relative; overflow: hidden; }`:** Creates the coordinate box so `.product-card__badge` (`position: absolute; top: 0.75rem; left: 0.75rem; z-index: 2;`) pins cleanly to the top-left corner of the photo above the image.
- **`.mobile-drawer { position: fixed; inset: 0 auto 0 0; }`:** Anchors the drawer to top, bottom, and left edges of the viewport (`right: auto`) with a responsive `min(85vw, 340px)` width, `z-index: 50` above the header/backdrop, and `padding: var(--space-md)`.
- **`transform: translateX(-100%)` → `.is-open { transform: translateX(0); }` + `transition: transform 0.3s ease;`:** Parks the drawer off-screen to the left until `.is-open` slides it smoothly into view on the GPU.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In `velora-frontend/index.html`:
   - Add `<button type="button" class="menu-toggle" aria-label="Open menu" aria-expanded="false">&#9776;</button>` inside `<header class="site-header">` before `.brand-logo`.
   - Add `.product-card__badge` class to your card badges (`class="badge badge--sale product-card__badge"`).
   - Add the mobile drawer + backdrop right after `</header>`:
     ```html
     <div id="drawer-backdrop" class="drawer-backdrop" hidden></div>
     <aside id="mobile-drawer" class="mobile-drawer" aria-hidden="true">
       <button type="button" id="close-mobile-drawer" aria-label="Close menu">&times;</button>
       <nav aria-label="Mobile Navigation">
         <ul class="mobile-nav-list">
           <li><a href="#new-arrivals">New Arrivals</a></li>
           <li><a href="#outerwear">Outerwear</a></li>
           <li><a href="#essentials">Essentials</a></li>
           <li><a href="#catalog">All Pieces</a></li>
         </ul>
       </nav>
     </aside>
     ```
   - Upgrade `<footer class="site-footer">` to a 4-column layout:
     ```html
     <footer class="site-footer">
       <div class="site-footer__grid">
         <div>
           <h3>VELORA</h3>
           <p>Minimalist wardrobe essentials crafted from organic fabrics.</p>
         </div>
         <div>
           <h4>Shop</h4>
           <ul>
             <li><a href="#new-arrivals">New Arrivals</a></li>
             <li><a href="#outerwear">Outerwear</a></li>
             <li><a href="#essentials">Essentials</a></li>
           </ul>
         </div>
         <div>
           <h4>Support</h4>
           <ul>
             <li><a href="#shipping">Shipping &amp; Returns</a></li>
             <li><a href="#contact">Contact Us</a></li>
           </ul>
         </div>
         <div>
           <h4>Newsletter</h4>
           <form>
             <label for="footer-email" class="skip-link">Email</label>
             <input id="footer-email" type="email" placeholder="you@example.com" required />
             <button type="submit" class="btn-primary">Join</button>
           </form>
         </div>
       </div>
       <p class="site-footer__copy">&copy; 2026 VELORA. All rights reserved.</p>
     </footer>
     ```
   - Add a small inline `<script>` before `</body>` to toggle `.is-open` on `#mobile-drawer` and `hidden` on `#drawer-backdrop`:
     ```html
     <script>
       const menuBtn = document.querySelector(".menu-toggle");
       const drawer = document.querySelector("#mobile-drawer");
       const closeBtn = document.querySelector("#close-mobile-drawer");
       const backdrop = document.querySelector("#drawer-backdrop");

       function setDrawer(open) {
         drawer.classList.toggle("is-open", open);
         drawer.setAttribute("aria-hidden", String(!open));
         menuBtn.setAttribute("aria-expanded", String(open));
         backdrop.hidden = !open;
       }

       menuBtn?.addEventListener("click", () => setDrawer(true));
       closeBtn?.addEventListener("click", () => setDrawer(false));
       backdrop?.addEventListener("click", () => setDrawer(false));
     </script>
     ```
2. Add the positioning, responsive nav toggle, backdrop, and 4-column footer CSS to `velora-frontend/css/styles.css`:
   ```css
   .site-header { position: sticky; top: 0; z-index: 20; }
   .product-card__media { position: relative; overflow: hidden; }
   .product-card__badge { position: absolute; top: 0.75rem; left: 0.75rem; z-index: 2; margin-top: 0; }

   .nav-list { display: none; }
   .menu-toggle { background: none; border: 1px solid var(--color-border); padding: 0.35rem 0.65rem; font-size: 1.25rem; cursor: pointer; }
   @media (min-width: 768px) {
     .nav-list { display: flex; }
     .menu-toggle { display: none; }
   }

   .drawer-backdrop { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.45); z-index: 40; }
   .mobile-drawer { position: fixed; inset: 0 auto 0 0; width: min(85vw, 340px); background: var(--color-surface); z-index: 50; transform: translateX(-100%); transition: transform 0.3s ease; padding: var(--space-md); }
   .mobile-drawer.is-open { transform: translateX(0); }

   .site-footer { background: var(--color-surface); border-top: 1px solid var(--color-border); padding: var(--space-lg) var(--space-md); }
   .site-footer__grid { display: grid; grid-template-columns: 1fr; gap: var(--space-md); max-width: 1280px; margin-inline: auto; }
   .site-footer__grid ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.4rem; }
   .site-footer__copy { max-width: 1280px; margin: var(--space-md) auto 0; color: var(--color-muted); font-size: 0.875rem; }
   @media (min-width: 768px) {
     .site-footer__grid { grid-template-columns: repeat(4, 1fr); }
   }
   ```

**Expected Output / How to Verify It Worked:**
- Scrolling down keeps `.site-header` pinned to the top of the screen over scrolling cards.
- Sale/Sold-Out badges sit crisply in the top-left corner of product images.
- At `375px`, clicking `☰` slides out the mobile drawer from the left; clicking `×` or the dark backdrop slides it shut.

#### 3b. Exact Expected Terminal / Browser Output
At `375px` in Chrome DevTools when clicking `☰` and inspecting `#mobile-drawer`:
```text
# Before clicking ☰
<button class="menu-toggle" aria-expanded="false">☰</button>
<aside id="mobile-drawer" class="mobile-drawer" aria-hidden="true">  (off-screen: translateX(-100%))
<div id="drawer-backdrop" class="drawer-backdrop" hidden></div>

# After clicking ☰
<button class="menu-toggle" aria-expanded="true">☰</button>
<aside id="mobile-drawer" class="mobile-drawer is-open" aria-hidden="false">  (visible: translateX(0))
<div id="drawer-backdrop" class="drawer-backdrop"></div>
```

#### 4. 40-Minute Solo Practice Challenge
Position a **"Quick Add +"** button in the bottom-right corner of `.product-card__media` using `position: absolute; bottom: 0.75rem; right: 0.75rem;`. Make it fade in smoothly (`opacity: 0` → `opacity: 1`) on desktop hover (`@media (hover: hover)`), while staying always visible on touch/mobile screens.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add the `<button type="button" class="quick-add-btn">Quick Add +</button>` inside `.product-card__media` in `velora-frontend/index.html`:
```html
<div class="product-card__media">
  <img class="product-card__img" src="./assets/images/trench-coat.jpg" alt="VELORA Wool Trench Coat" />
  <span class="badge badge--sale product-card__badge">Sale</span>
  <button type="button" class="quick-add-btn">Quick Add +</button>
</div>
```

2. Add this CSS to `velora-frontend/css/styles.css`:
```css
.quick-add-btn {
  position: absolute;
  bottom: 0.75rem;
  right: 0.75rem;
  z-index: 2;
  padding: 0.45rem 0.75rem;
  background-color: var(--color-surface);
  color: var(--color-ink);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 600;
  cursor: pointer;
  opacity: 1;
  transition: opacity 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.quick-add-btn:hover {
  background-color: var(--color-ink);
  color: var(--color-surface);
}

@media (hover: hover) {
  .quick-add-btn {
    opacity: 0;
  }
  .product-card:hover .quick-add-btn,
  .product-card:focus-within .quick-add-btn {
    opacity: 1;
  }
}
```

3. Commit your Day 12 changes:
```bash
cd velora-frontend
git add index.html css/styles.css
git commit -m "Day 12: Sticky header, mobile drawer, 4-column footer, and Quick Add"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** `z-index` doesn't seem to work.  
  **Fix:** `z-index` only works on positioned elements (`relative`, `absolute`, `fixed`, `sticky`) or flex/grid children.
- **Mistake:** Animating `left: -340px` to `left: 0` instead of `transform: translateX(-100%)`.  
  **Fix:** Always use `transform: translateX()` for drawers—it runs on the GPU at 60fps.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Sticky Header Overlap Check:** Scroll down the page and confirm `.site-header` stays above `.product-card__badge` (`z-index: 20 > 2`).
2. **Mobile Drawer Toggle Test:** Set DevTools Device Toolbar to `375px`, click `☰`, and confirm `#mobile-drawer` gets `.is-open` and `aria-hidden="false"`. Click `#drawer-backdrop` and confirm it closes cleanly.
3. **Footer Grid Check:** Verify `.site-footer__grid` shows 1 stacked column at `375px` and 4 equal columns at `1440px`.
4. **Console Check:** Confirm zero JavaScript errors in DevTools **Console**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Slide-out mobile menus, sticky headers, and corner "Sale" or "Quick Add" badges are standard features in almost every custom Shopify storefront build. Understanding `relative` vs. `absolute` vs. `fixed` vs. `sticky` and `z-index` prevents overlapping UI bugs on mobile.
- **3-Question Quick Quiz:**
  1. Why must `.product-card__media` have `position: relative;` for `.product-card__badge` (`position: absolute;`) to sit in the card's top-left corner?
  2. What is the difference between `position: sticky` and `position: fixed`?
  3. Why should a slide-out drawer animate `transform: translateX(-100%)` → `translateX(0)` instead of `left: -340px` → `left: 0`?

<details>
<summary>Check Quiz Answers</summary>

1. An `absolute` element positions itself relative to its nearest positioned (`relative`/`absolute`/`fixed`/`sticky`) ancestor; without `position: relative` on `.product-card__media`, the badge would anchor to the whole page instead of the card image.
2. `position: fixed` is always pinned to the viewport, whereas `position: sticky` scrolls normally until it reaches a threshold (such as `top: 0`) and then sticks.
3. `transform: translateX()` runs on the GPU without triggering layout recalculations, keeping animations smooth at 60fps.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Sticky header stays anchored on scroll, desktop nav links are visible, and the 4-column Footer aligns cleanly. | Scroll `index.html` at `1280px` and verify sticky header + 4-column footer layout. |
| **Mobile (375px)** | Mobile menu drawer slides open/closed cleanly, Footer collapses to a single stack, and background scroll/layout stays intact. | Open and close the mobile drawer at `375px` and scroll to the footer. |
| **Edge / Error Case** | Rapidly toggling the drawer or opening it on mobile never leaves the backdrop stuck or obscures focus. | Open the drawer, resize viewport or press toggle twice, and verify clean close state. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 12: Implement sticky header, mobile drawer, and responsive footer"
```

#### 6. End-of-Day Checklist
- [ ] Header is `position: sticky; top: 0;`.
- [ ] Sale/Sold-Out badges are `position: absolute` inside `position: relative` media containers.
- [ ] Mobile menu drawer slides in/out smoothly with `transform: translateX()`.
- [ ] 4-column Footer collapses cleanly on mobile.
- [ ] Committed Day 12 work to Git.

---

### Day 13 — Product Gallery Component

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on why Product Galleries drive fashion conversions and how CSS `scroll-snap-type: x mandatory` delivers native mobile swiping.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN CSS Scroll Snap](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll_snap/Basic_concepts).
- **1:00–2:40 (100m) — Build:** Expand `velora-frontend/product.html` into a 2-column PDP with `.gallery-track` (4 images), `.gallery-thumbs`, Size buttons, Color swatches, and thumbnail-click scroll script.
- **2:40–3:20 (40m) — Solo Practice:** Style circular `32px × 32px` Color Swatches (`Black`, `Ivory`, `Olive`) with an outer focus/active ring (`outline: 2px solid var(--color-ink); outline-offset: 2px;`).
- **3:20–3:45 (25m) — Debug & Test:** Test horizontal swipe at `375px` in Chrome DevTools and thumbnail clicking on desktop.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 13 Product Gallery and PDP layout to Git.

**Files & Tools Needed Today:**
- **Local Files:** `velora-frontend/product.html` and `velora-frontend/css/styles.css`.
- **Browser Tools:** Chrome DevTools (`F12` → **Toggle device toolbar** at `375px` for touch swiping).
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why the Product Gallery is Critical:**  
  Online shoppers cannot touch or try on clothes—photos are their only way to judge fabric, drape, and stitching. A clean **Product Gallery** shows one large main image plus clickable thumbnails below (or beside) it.
- **Scroll Snap (`scroll-snap-type`):**  
  On mobile phones, shoppers love swiping horizontally through photos. CSS `scroll-snap-type: x mandatory;` gives you native app-like photo swiping that snaps cleanly to each image with **zero JavaScript**!

**Key Terms Glossary:**
- **PDP (Product Detail Page):** Dedicated page for a single product (`product.html`) with gallery, variants, and Add to Cart.
- **`scroll-snap-type: x mandatory`:** Forces horizontal scroll containers to snap cleanly onto each slide edge.
- **`scroll-snap-align: start`:** Marks each slide as a snap point.
- **Thumbnail Strip:** Row of small preview buttons below the main gallery image.
- **Color Swatch:** Visual circular/square color chip replacing plain text color labels.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Thumbnail #2] --> [scrollIntoView({ inline: "start" })] --> [.gallery-track snaps to Slide #2]
```
Think of **CSS Scroll Snap** like a magnetic photo album on a phone: when you flick your finger sideways, the album doesn't stop halfway between two pictures—it magnetically clicks onto the next full photo. Below it, the **Thumbnail Strip** acts like numbered bookmarks that jump straight to any photo you tap.

#### 2. Real Example / Code / Exact Clicks
```css
/* Mobile horizontal swipe gallery using CSS Scroll Snap */
.gallery-track {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  gap: 0.5rem;
  scrollbar-width: none;
}
.gallery-track::-webkit-scrollbar {
  display: none;
}
.gallery-slide {
  flex: 0 0 100%;
  scroll-snap-align: start;
}

/* Thumbnail strip */
.gallery-thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
  margin-top: 0.75rem;
}
.gallery-thumb {
  border: 2px solid transparent;
  padding: 0;
  cursor: pointer;
  background: none;
}
.gallery-thumb.is-active {
  border-color: var(--color-ink);
}
```

**Line-by-Line Plain-English Walkthrough:**
- **`.gallery-track { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 0.5rem; }`:** Turns the photo list into a horizontally swipeable strip that always snaps cleanly to a slide with a subtle `0.5rem` gap between slides.
- **`scrollbar-width: none;` & `::-webkit-scrollbar { display: none; }`:** Hides the clunky desktop scrollbar while keeping swipe/scroll working across Firefox, Chrome, and Safari.
- **`.gallery-slide { flex: 0 0 100%; scroll-snap-align: start; }`:** Forces each photo to take 100% of the gallery width (`flex-shrink: 0`) and snap to its left edge.
- **`.gallery-thumbs { grid-template-columns: repeat(4, 1fr); }` & `.gallery-thumb`:** Places 4 equal thumbnail buttons in a clean row below the main photo with a `2px solid transparent` border (preventing layout shift) that turns dark (`var(--color-ink)`) when `.is-active` is applied.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Update `velora-frontend/product.html` to a 2-column **Product Detail Page (PDP)** layout inside `<main>`:
   ```html
   <section class="pdp-layout" aria-labelledby="pdp-title">
     <div class="product-gallery">
       <div class="gallery-track" id="gallery-track">
         <div class="gallery-slide"><img src="./assets/images/trench-coat.jpg" alt="VELORA Wool Trench Coat front" /></div>
         <div class="gallery-slide"><img src="./assets/images/oversized-tee.jpg" alt="VELORA Wool Trench Coat fabric detail" /></div>
         <div class="gallery-slide"><img src="./assets/images/boxy-hoodie.jpg" alt="VELORA Wool Trench Coat side view" /></div>
         <div class="gallery-slide"><img src="./assets/images/wide-trousers.jpg" alt="VELORA Wool Trench Coat styled look" /></div>
       </div>
       <div class="gallery-thumbs">
         <button type="button" class="gallery-thumb is-active" data-slide="0" aria-label="View image 1">
           <img src="./assets/images/trench-coat.jpg" alt="" />
         </button>
         <button type="button" class="gallery-thumb" data-slide="1" aria-label="View image 2">
           <img src="./assets/images/oversized-tee.jpg" alt="" />
         </button>
         <button type="button" class="gallery-thumb" data-slide="2" aria-label="View image 3">
           <img src="./assets/images/boxy-hoodie.jpg" alt="" />
         </button>
         <button type="button" class="gallery-thumb" data-slide="3" aria-label="View image 4">
           <img src="./assets/images/wide-trousers.jpg" alt="" />
         </button>
       </div>
     </div>

     <div class="pdp-info">
       <h1 id="pdp-title">VELORA Wool Trench Coat</h1>
       <p class="pdp-price">$220.00 <s>$260.00</s></p>
       <form id="pdp-add-form">
         <div class="color-swatches" role="group" aria-label="Select color">
           <button type="button" class="swatch is-active" data-color="Black" aria-label="Black"></button>
           <button type="button" class="swatch" data-color="Ivory" aria-label="Ivory"></button>
           <button type="button" class="swatch" data-color="Olive" aria-label="Olive"></button>
         </div>
         <button type="submit" class="btn-primary">Add to Cart</button>
       </form>
     </div>
   </section>
   ```
2. Add the 2-column `.pdp-layout` + Scroll Snap CSS from Section 2 to `velora-frontend/css/styles.css`:
   ```css
   .pdp-layout {
     display: grid;
     gap: var(--space-lg);
     max-width: 1280px;
     margin-inline: auto;
     padding: var(--space-lg) var(--space-md);
   }
   @media (min-width: 768px) {
     .pdp-layout { grid-template-columns: 1.1fr 0.9fr; align-items: start; }
   }
   .gallery-slide img, .gallery-thumb img {
     width: 100%;
     aspect-ratio: 3 / 4;
     object-fit: cover;
   }
   ```
3. Add a small inline `<script>` before `</body>` in `product.html` so clicking any `.gallery-thumb` scrolls `.gallery-track` to that slide and updates `.is-active`:
   ```html
   <script>
     const slides = document.querySelectorAll(".gallery-slide");
     const thumbs = document.querySelectorAll(".gallery-thumb");
     thumbs.forEach((btn) => {
       btn.addEventListener("click", () => {
         const idx = Number(btn.dataset.slide);
         slides[idx]?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
         thumbs.forEach((t) => t.classList.remove("is-active"));
         btn.classList.add("is-active");
       });
     });
   </script>
   ```

**Expected Output / How to Verify It Worked:**
- Desktop displays a balanced 2-column PDP (gallery left, buy box right).
- Clicking any thumbnail smoothly scrolls the main image to that slide and highlights the active thumbnail border.
- Mobile (`375px`) stacks the gallery above the buy box and swipes cleanly from slide to slide.

#### 3b. Exact Expected Terminal / Browser Output
On `product.html` when clicking the 2nd thumbnail button (`data-slide="1"`):
```text
# DevTools Elements -> .gallery-thumbs
<button class="gallery-thumb" data-slide="0">...</button>
<button class="gallery-thumb is-active" data-slide="1">...</button>  <-- dark border active

# Browser Viewport
Main gallery smoothly snaps to Slide 2 (fabric detail photo)
Desktop (>=768px): 2-column grid (1.1fr gallery | 0.9fr buy box)
Mobile (375px):     1-column stack (gallery on top, title & Add to Cart below)
```

#### 4. 40-Minute Solo Practice Challenge
Make the **Color Swatch** buttons (`Black`, `Ivory`, `Olive`) visually match real fabric colors using CSS (`background-color: #141414`, `#f5f2eb`, `#4b5338`) inside circular `32px × 32px` buttons (`border-radius: 50%`) with an outer ring (`outline: 2px solid var(--color-ink); outline-offset: 2px;`) on the active swatch.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add this CSS to `velora-frontend/css/styles.css`:
```css
.color-swatches {
  display: flex;
  gap: 0.75rem;
  margin: var(--space-md) 0;
}

.swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid var(--color-border);
  padding: 0;
  cursor: pointer;
}

.swatch[data-color="Black"] { background-color: #141414; }
.swatch[data-color="Ivory"] { background-color: #f5f2eb; }
.swatch[data-color="Olive"] { background-color: #4b5338; }

.swatch.is-active,
.swatch:focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 2px;
}
```

2. Add swatch click-selection JS inside `velora-frontend/product.html`:
```html
<script>
  const swatches = document.querySelectorAll(".swatch");
  swatches.forEach((swatch) => {
    swatch.addEventListener("click", () => {
      swatches.forEach((s) => s.classList.remove("is-active"));
      swatch.classList.add("is-active");
    });
  });
</script>
```

3. Commit your Day 13 work:
```bash
cd velora-frontend
git add product.html css/styles.css
git commit -m "Day 13: Product gallery scroll-snap and circular color swatches"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Flex slides shrinking so all 4 images cram side-by-side on one screen.  
  **Fix:** Use `flex: 0 0 100%;` on `.gallery-slide` so each image takes 100% of the track width.
- **Mistake:** Thumbnail buttons missing `aria-label` (e.g., `"View image 2"`).  
  **Fix:** Always label image-only buttons for screen readers.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Desktop Thumbnail Test:** Open `product.html` via Live Server, click thumbnails 2, 3, and 4, and confirm the main image slides smoothly and the dark border moves to the clicked thumbnail.
2. **Mobile Touch-Swipe Test:** Switch DevTools to `375px` (`Ctrl+Shift+M`), drag horizontally across the main image, and confirm it snaps cleanly onto each slide edge.
3. **Color Swatch Test:** Click `Ivory` and `Olive` swatches and confirm the `2px` outer ring moves to the selected color with zero console errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Fashion and apparel merchants lose mobile conversions when shoppers have to tap tiny arrows to browse product photos. Building a native `scroll-snap-type: x mandatory` gallery with circular color swatches gives clients an app-like mobile experience with zero heavy carousel libraries.
- **3-Question Quick Quiz:**
  1. Why do we set `flex: 0 0 100%;` on `.gallery-slide` inside `.gallery-track`?
  2. What does `scroll-snap-type: x mandatory;` achieve on mobile touchscreens?
  3. Why should image-only thumbnail buttons include an `aria-label` like `"View image 2"`?

<details>
<summary>Check Quiz Answers</summary>

1. It prevents flex items from shrinking (`flex-shrink: 0`) and forces each slide to occupy 100% of the gallery track width so one photo fills the frame at a time.
2. It makes horizontal swiping snap cleanly to each slide edge without stopping halfway between two photos.
3. Screen readers cannot read an empty image button; `aria-label` tells visually impaired shoppers what clicking the thumbnail does.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `product.html` displays a 2-column layout; clicking thumbnails switches the active main image and highlights the active thumbnail. | Open `product.html` at `1280px` and click every gallery thumbnail + size/color swatch. |
| **Mobile (375px)** | Gallery switches to horizontal swipe with `scroll-snap-type: x mandatory` and stacks above product details. | Swipe the gallery horizontally in DevTools at `375px` and check snap alignment. |
| **Edge / Error Case** | Non-square or varying aspect-ratio product photos fit cleanly inside `aspect-ratio` containers via `object-fit: cover`. | Verify gallery slides maintain uniform height without stretching or layout shift. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 13: Build 2-column product page and swipeable gallery"
```

#### 6. End-of-Day Checklist
- [ ] Built 2-column Product Detail Page (`velora-frontend/product.html`).
- [ ] Mobile swipe gallery works smoothly with `scroll-snap-type: x mandatory`.
- [ ] Clicking thumbnails switches the active slide and highlights the active thumbnail.
- [ ] Size and color swatch selectors styled cleanly.
- [ ] Committed Day 13 work to Git.

---

### Day 14 — Week 2 Review & Responsive QA

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on QA testing across breakpoints and using Chrome DevTools Device Toolbar & Lighthouse.
- **0:40–1:00 (20m) — Official Docs:** Skim [Chrome DevTools Lighthouse](https://developer.chrome.com/docs/lighthouse/overview/) and [Keyboard Focus Styles](https://web.dev/learn/accessibility/focus).
- **1:00–2:40 (100m) — Build:** Test `index.html` and `product.html` across `375px`, `768px`, `1280px`, `1440px`, fix all spacing/overflow issues, add `:focus-visible` outlines, and run Lighthouse Accessibility + Best Practices.
- **2:40–3:20 (40m) — Solo Practice:** Find and polish 3 subtle visual flaws on your own `index.html` or `product.html` until both look like a luxury fashion brand.
- **3:20–3:45 (25m) — Debug & Test:** Re-run Lighthouse after fixes to confirm Accessibility 95+ and zero console errors.
- **3:45–4:00 (15m) — Document & Git Commit:** Save `velora-frontend/week-02-qa.md` and commit your clean Week 2 milestone to Git.

**Files & Tools Needed Today:**
- **Local Files:** `velora-frontend/index.html`, `velora-frontend/product.html`, `velora-frontend/css/styles.css`, and `velora-frontend/week-02-qa.md`.
- **Browser Tools:** Chrome DevTools **Device Toolbar** (`Ctrl+Shift+M`) + **Lighthouse** tab.
- **CLI Tools:** Terminal with `git`.

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is QA (Quality Assurance)?**  
  QA means testing your site like a picky customer trying to break it—on tiny phones (`320px`–`375px`), tablets (`768px`), and wide monitors (`1440px`), plus keyboard-only navigation.
- **Chrome DevTools Device Toolbar:**  
  Press `F12` → click the phone/tablet icon (`Toggle device toolbar` or `Ctrl+Shift+M`) to simulate iPhone SE, iPhone 14 Pro, iPad, and desktop sizes instantly.

**Key Terms Glossary:**
- **QA (Quality Assurance):** Systematic testing across devices, browsers, and accessibility criteria before shipping.
- **Breakpoint:** Screen width (`768px`, `1024px`) where layout rules adapt.
- **Lighthouse:** Built-in Chrome DevTools auditing tool scoring Performance, Accessibility, Best Practices, and SEO.
- **`:focus-visible`:** CSS pseudo-class that shows focus rings for keyboard `Tab` users without showing ugly rings on mouse clicks.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Test 375px / 768px / 1440px] --> [Check 0 Horizontal Overflow] --> [Tab Key Audit] --> [Lighthouse 95+]
```
**QA (Quality Assurance)** is like test-driving a car on bumpy gravel, narrow alleys, and wide highways before handing the keys to a buyer. Checking `375px`, `768px`, and `1440px` plus pressing `Tab` and running **Lighthouse** proves your storefront looks luxury-grade on every screen and works for keyboard shoppers too.

#### 2. Real Example / Code / Exact Clicks
```text
QA Viewport Checklist:
  1. 375px  (Mobile)  -> No horizontal scroll? Mobile menu opens? Gallery swipes?
  2. 768px  (Tablet)  -> 2-column grid looks balanced? Header links don't wrap awkwardly?
  3. 1440px (Desktop) -> Max-width container centered? Hover states smooth?
  4. Tab Key Only     -> Can you reach every link, button, and form input with visible focus?
```

```css
/* Accessible focus ring for keyboard users */
:focus-visible {
  outline: 2px solid var(--color-ink);
  outline-offset: 2px;
}
```

**Line-by-Line Plain-English Walkthrough:**
- **QA Viewport Checklist:** Tests the 3 real-world screen widths (`375px`, `768px`, `1440px`) plus keyboard-only navigation (`Tab`).
- **`:focus-visible { outline: 2px solid var(--color-ink); outline-offset: 2px; }`:** Draws a crisp, offset outline *only* when a user navigates with the keyboard (`Tab`), keeping mouse clicks clean while keeping accessibility intact.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `velora-frontend/index.html` and `velora-frontend/product.html` via Live Server, press `F12` → **Toggle device toolbar** (`Ctrl+Shift+M`), and test `375px`, `768px`, `1280px`, and `1440px`.
2. In DevTools Console, run `document.documentElement.scrollWidth <= window.innerWidth` at `375px` to confirm zero horizontal overflow (`true`).
3. Add `:focus-visible { outline: 2px solid var(--color-ink); outline-offset: 2px; }` to `velora-frontend/css/styles.css`.
4. Open DevTools → **Lighthouse** tab → check **Accessibility** and **Best Practices** → click **Analyze page load**, and fix any flagged warnings (e.g., color contrast or missing `aria-label`).
5. Save your QA results in `velora-frontend/week-02-qa.md` and commit:
   ```bash
   cd velora-frontend
   git add .
   git commit -m "Complete Week 2 static VELORA HTML & CSS"
   ```

**Expected Output / How to Verify It Worked:**
- Lighthouse Accessibility score is **95+** on both `index.html` and `product.html`.
- `document.documentElement.scrollWidth <= window.innerWidth` returns `true` at `375px`.
- `git status` is clean after committing.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools Console, Lighthouse, and your terminal:
```text
# Chrome DevTools Console (at 375px viewport)
> document.documentElement.scrollWidth <= window.innerWidth
< true

# Chrome DevTools -> Lighthouse
Accessibility: 95–100   |   Best Practices: 95–100

# Terminal (inside velora-frontend/)
$ git status
On branch main
nothing to commit, working tree clean
```

#### 4. 40-Minute Solo Practice Challenge
Find **3 visual flaws** on your own `index.html` or `product.html` at `375px` or `768px` (e.g., uneven card button alignment, cramped hero padding on mobile, or footer link spacing) and polish them until both pages look like a real luxury fashion brand.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Here are the 3 most common visual flaws and their exact CSS fixes in `velora-frontend/css/styles.css`:

1. **Flaw 1 — Uneven "Add to Cart" button vertical alignment when titles wrap to 2 lines:**
```css
.product-card {
  height: 100%;
}
.product-card__body {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.product-card__body .btn-primary {
  margin-top: auto;
  width: 100%;
}
```

2. **Flaw 2 — Hero padding feels too tall on `375px` mobile screens:**
```css
.hero {
  padding: var(--space-md);
}
@media (min-width: 768px) {
  .hero {
    padding: var(--space-lg) var(--space-md);
  }
}
```

3. **Flaw 3 — Footer newsletter input and button sit cramped together:**
```css
.site-footer form {
  display: flex;
  gap: var(--space-xs);
  flex-wrap: wrap;
}
.site-footer input[type="email"] {
  flex: 1;
  min-width: 160px;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}
```

Save `velora-frontend/week-02-qa.md` summarizing your Lighthouse scores (`95+`) and commit:
```bash
cd velora-frontend
git add css/styles.css week-02-qa.md
git commit -m "Day 14: Polish card alignment, mobile hero spacing, and footer form"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Only testing on your own laptop screen at 100% width.  
  **Fix:** Over 70% of fashion e-commerce traffic is on mobile phones—always test `375px` first!
- **Mistake:** Removing `:focus` outlines (`outline: none;`) because they look blue on click.  
  **Fix:** Never delete focus outlines—use `:focus-visible` so keyboard users stay unblocked.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Overflow Check at `375px`:** Open both `index.html` and `product.html` at `375px` in DevTools and run `document.documentElement.scrollWidth <= window.innerWidth` in Console—both must return `true`.
2. **Run Lighthouse Audit:** In DevTools → **Lighthouse**, run **Accessibility** and **Best Practices** on both pages; confirm Accessibility is **95+** and fix any contrast or missing-label warnings.
3. **Check Clean Git History:** Run `git status` and `git log --oneline` in `velora-frontend/` to verify a clean working tree and commits for Days 8–14.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Most clients review their store on a desktop laptop while 70%+ of their paying shoppers browse on phones. Running a disciplined breakpoint QA (`375px`, `768px`, `1440px`) and Lighthouse audit catches horizontal scrollbars and contrast bugs before launch.
- **3-Question Quick Quiz:**
  1. Why is `:focus-visible` preferred over removing focus outlines (`outline: none`) or using `:focus`?
  2. What JavaScript expression in Chrome DevTools Console verifies there is zero horizontal overflow at `375px`?
  3. Which three viewport widths should you always test in DevTools before handing off a responsive page?

<details>
<summary>Check Quiz Answers</summary>

1. `:focus-visible` shows focus rings only for keyboard (`Tab`) users while keeping mouse clicks clean, whereas `outline: none` breaks keyboard accessibility.
2. `document.documentElement.scrollWidth <= window.innerWidth` (it should return `true`).
3. `375px` (Mobile), `768px` (Tablet), and `1440px` (Desktop).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Both `index.html` and `product.html` pass visual QA at `1280px` and `1440px` with Lighthouse Accessibility 95+. | Run Lighthouse Accessibility audit in Chrome DevTools on both pages at `1280px`+. |
| **Mobile (375px)** | Zero horizontal scrollbars at `375px` and `768px` across every section of `index.html` and `product.html`. | Test `375px` and `768px` in DevTools Device Toolbar and check `scrollWidth <= innerWidth`. |
| **Edge / Error Case** | Broken/slow images or keyboard-only navigation never trap focus or drop accessibility score below 95. | Tab through all interactive controls on both pages and confirm visible focus rings. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 14: Complete Week 2 responsive QA and accessibility audit"
```

#### 6. End-of-Day Checklist
- [ ] Tested `index.html` and `product.html` at `375px`, `768px`, `1280px`, and `1440px`.
- [ ] Zero horizontal scrollbars on mobile.
- [ ] Lighthouse Accessibility score is 95+.
- [ ] Committed Week 2 static storefront to Git.
