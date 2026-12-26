# Week 03 (Days 15–21): Modern JS, ES Modules, Fetch, Web Components & LocalStorage Cart
**Phase:** Phase 02 — Web Development Fundamentals  
**Goal:** Bring the static **VELORA** storefront to life with modern **ES2024+ JavaScript**, **ES Modules**, **Async/Await**, **Web Components (`customElements`)**, and a persistent **`localStorage` Cart Drawer**.  
**Official Docs:** [MDN JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) · [MDN Web Components](https://developer.mozilla.org/en-US/docs/Web/API/Web_components) · [MDN Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)

---

### Day 15 — ES Modules, Arrays, Objects & Mock Product Data

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on ES Modules (`import`/`export`), Objects vs. Arrays, and `.map()`, `.filter()`, `.find()`, `.reduce()`.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN JavaScript Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) and [MDN Array.prototype.map()](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map).
- **1:00–2:40 (100m) — Build:** Create `velora-frontend/js/data/products.js` with 12+ VELORA products and `formatMoney()`, create `js/app.js`, and wire `<script type="module" src="./js/app.js"></script>` in `index.html`.
- **2:40–3:20 (40m) — Solo Practice:** Write `getOnSaleProducts()`, `getCatalogTotalValue()`, and `findProductById()` in `app.js` and test them in the Console.
- **3:20–3:45 (25m) — Debug & Test:** Serve via VS Code **Live Server** (never `file://`), open Chrome DevTools Console, and verify all module imports and logs run with zero errors.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 15 ES Modules and mock product catalog (`git commit -m "Day 15: ES Modules and 12-product VELORA JS catalog"`).

**Files & Tools Needed Today:**
- **Project Folder:** `velora-frontend/` (creating `velora-frontend/js/data/products.js` and `velora-frontend/js/app.js`, editing `velora-frontend/index.html`)
- **Editor & Extension:** VS Code with **Live Server** extension (`ritwickdey.LiveServer`)
- **Browser & DevTools:** Google Chrome → `http://127.0.0.1:5500/index.html` → DevTools **Console** (`F12` or `Ctrl+Shift+J`)
- **Docs:** [MDN JavaScript Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is JavaScript (JS)?**  
  HTML is the skeleton, CSS is the clothing, and **JavaScript** is the **brain and muscles**—it lets the page react when a shopper clicks "Filter by Outerwear", picks Size M, or adds an item to their cart without reloading the page.
- **ES Modules (`import` / `export`):**  
  Instead of dumping 2,000 lines of JS into one giant messy file, **ES Modules** let you split code into clean, focused files (`js/data/products.js`, `js/cart.js`, `js/app.js`) and share functions between them using `export` and `import`. In HTML, you load the entry file with `<script type="module" src="./js/app.js"></script>`.
- **Objects & Arrays (Real-World Analogy):**  
  - An **Object `{}`** is a single product tag with labeled facts: `{ title: "Oversized Tee", price: 38, category: "Tops" }`.
  - An **Array `[]`** is a numbered shelf holding a list of those product objects: `[product1, product2, product3]`.
- **Must-Know Array Methods:**  
  - `.map()`: Transforms every item into something new (e.g., turning product objects into HTML cards).
  - `.filter()`: Keeps only items that match a rule (e.g., `p.category === "Outerwear"`).
  - `.find()`: Grabs the **first** item matching an `id` (e.g., finding the exact product a user clicked).
  - `.reduce()`: Combines an array into one number (e.g., adding up total cart price).

**Key Terms Glossary:**
- **ES Module:** A JS file using `export` and `import` loaded via `<script type="module">`.
- **Object `{}`:** Collection of key-value pairs representing one entity (like a product).
- **Array `[]`:** Ordered list of items indexed starting at `0`.
- **Pure Function:** A function that takes inputs and returns a result without mutating external data.
- **CORS (`file://` error):** Browser security rule blocking ES Modules when opened directly from disk instead of a local HTTP server (`Live Server`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[js/data/products.js] --(export PRODUCTS)--> [js/app.js] --(filter / map)--> [DevTools Console / Page]
```
Think of **ES Modules** like kitchen prep stations: instead of chopping onions, baking bread, and plating dishes in one giant crowded bowl, you keep `PRODUCTS` neatly in `products.js` (`export`) and bring it into `app.js` (`import`) when you need it. Inside `products.js`, an **Array `[]`** is a numbered shelf of items, and each **Object `{}`** is a product label listing `{ title, price, category }`.

#### 2. Real Example / Code / Exact Clicks
```javascript
// velora-frontend/js/data/products.js
export const PRODUCTS = [
  {
    id: "vlr-001",
    title: "VELORA Wool Trench Coat",
    category: "Outerwear",
    price: 220,
    compareAtPrice: 260,
    inStock: true,
    image: "./assets/images/trench-coat.jpg",
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: "vlr-002",
    title: "VELORA Classic Oversized Tee",
    category: "Tops",
    price: 38,
    compareAtPrice: null,
    inStock: true,
    image: "./assets/images/oversized-tee.jpg",
    sizes: ["S", "M", "L"]
  }
];

export const formatMoney = (amount) => `$${Number(amount).toFixed(2)}`;
```

```javascript
// velora-frontend/js/app.js
import { PRODUCTS, formatMoney } from "./data/products.js";

const outerwear = PRODUCTS.filter((item) => item.category === "Outerwear");
console.log("Outerwear count:", outerwear.length);
console.log("First price:", formatMoney(outerwear[0].price));
```

**Line-by-Line Plain-English Walkthrough:**
- `export const PRODUCTS = [ ... ];`: Creates a constant array of product objects and marks it with `export` so other JS files can borrow it.
- `{ id: "vlr-001", title: "...", price: 220, ... }`: One product object holding labeled properties (strings, numbers, booleans `true`/`false`, and a nested `sizes` array).
- `compareAtPrice: null`: Explicitly marks that this item is not on sale (`null` means "no value").
- ``export const formatMoney = (amount) => `$${Number(amount).toFixed(2)}`;``: A tiny arrow function that converts a number like `38` into `"$38.00"` with exactly 2 decimal places.
- `import { PRODUCTS, formatMoney } from "./data/products.js";`: Pulls those two exports into `app.js`. Notice the `./` and `.js` extension—browser ES Modules require both!
- `PRODUCTS.filter((item) => item.category === "Outerwear")`: Loops through `PRODUCTS` and keeps only the items whose `category` strictly equals `"Outerwear"`.
- `console.log("First price:", formatMoney(outerwear[0].price))`: Grabs the first matching outerwear item (`[0]`), formats its price, and prints it to DevTools Console.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create the JS folder structure inside `velora-frontend/`:
   ```bash
   mkdir -p velora-frontend/js/data velora-frontend/js/components
   ```
2. Create `velora-frontend/js/data/products.js` with 12 VELORA products across `Outerwear`, `Tops`, `Bottoms`, `Footwear`, and `Accessories`, plus `formatMoney`:
   ```javascript
   export const PRODUCTS = [
     { id: "vlr-001", title: "VELORA Wool Trench Coat", category: "Outerwear", price: 220, compareAtPrice: 260, inStock: true, image: "./assets/images/trench-coat.jpg", sizes: ["S", "M", "L", "XL"] },
     { id: "vlr-002", title: "VELORA Classic Oversized Tee", category: "Tops", price: 38, compareAtPrice: 48, inStock: true, image: "./assets/images/oversized-tee.jpg", sizes: ["S", "M", "L", "XL"] },
     { id: "vlr-003", title: "VELORA Boxy Hoodie", category: "Tops", price: 85, compareAtPrice: null, inStock: true, image: "./assets/images/boxy-hoodie.jpg", sizes: ["S", "M", "L"] },
     { id: "vlr-004", title: "VELORA Linen Button-Down", category: "Tops", price: 74, compareAtPrice: null, inStock: true, image: "./assets/images/linen-shirt.jpg", sizes: ["S", "M", "L", "XL"] },
     { id: "vlr-005", title: "VELORA Pleated Wide Trousers", category: "Bottoms", price: 98, compareAtPrice: null, inStock: true, image: "./assets/images/wide-trousers.jpg", sizes: ["S", "M", "L"] },
     { id: "vlr-006", title: "VELORA Leather Chelsea Boots", category: "Footwear", price: 195, compareAtPrice: 230, inStock: true, image: "./assets/images/chelsea-boots.jpg", sizes: ["39", "40", "41", "42"] },
     { id: "vlr-007", title: "VELORA Tailored Blazer", category: "Outerwear", price: 185, compareAtPrice: null, inStock: true, image: "./assets/images/trench-coat.jpg", sizes: ["S", "M", "L"] },
     { id: "vlr-008", title: "VELORA Cashmere Crewneck", category: "Tops", price: 145, compareAtPrice: 175, inStock: true, image: "./assets/images/boxy-hoodie.jpg", sizes: ["S", "M", "L"] },
     { id: "vlr-009", title: "VELORA Chino Shorts", category: "Bottoms", price: 58, compareAtPrice: null, inStock: true, image: "./assets/images/wide-trousers.jpg", sizes: ["S", "M", "L"] },
     { id: "vlr-010", title: "VELORA Suede Loafers", category: "Footwear", price: 160, compareAtPrice: null, inStock: true, image: "./assets/images/chelsea-boots.jpg", sizes: ["39", "40", "41", "42"] },
     { id: "vlr-011", title: "VELORA Canvas Tote", category: "Accessories", price: 45, compareAtPrice: 55, inStock: true, image: "./assets/images/oversized-tee.jpg", sizes: ["One Size"] },
     { id: "vlr-012", title: "VELORA Silk Scarf", category: "Accessories", price: 65, compareAtPrice: null, inStock: false, image: "./assets/images/linen-shirt.jpg", sizes: ["One Size"] }
   ];

   export const formatMoney = (amount) => `$${Number(amount).toFixed(2)}`;
   ```
3. Create `velora-frontend/js/app.js`, import `PRODUCTS` and `formatMoney`, and log the Outerwear count and first price (as in Section 2).
4. In `velora-frontend/index.html`, add `<script type="module" src="./js/app.js"></script>` right before `</body>`.
5. Serve via VS Code **Live Server** (`http://127.0.0.1:5500/...`), open Chrome DevTools **Console** (`F12`), and verify the logs print cleanly.

**Expected Output / How to Verify It Worked:**
- Chrome DevTools Console prints `Outerwear count: 2` and `First price: $220.00`.
- Zero red `CORS` or `404 Failed to load module` errors in Console.

#### 3b. Exact Expected Terminal / Browser Output
When serving `index.html` through Live Server (`http://127.0.0.1:5500`), Chrome DevTools **Console** prints:
```text
Outerwear count: 2
First price: $220.00
```

#### 4. 40-Minute Solo Practice Challenge
In `app.js`, write three pure helper functions (and test them in the Console):
1. `getOnSaleProducts(list)` — uses `.filter()` to return only products where `compareAtPrice !== null`.
2. `getCatalogTotalValue(list)` — uses `.reduce()` to sum the prices of all products.
3. `findProductById(list, id)` — uses `.find()` to return one product or `null` if not found.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add these three pure functions and test logs to `velora-frontend/js/app.js`:

```javascript
export function getOnSaleProducts(list) {
  return list.filter((item) => item.compareAtPrice !== null);
}

export function getCatalogTotalValue(list) {
  return list.reduce((sum, item) => sum + item.price, 0);
}

export function findProductById(list, id) {
  return list.find((item) => item.id === id) ?? null;
}

console.log("On sale count:", getOnSaleProducts(PRODUCTS).length);
console.log("Total catalog value:", formatMoney(getCatalogTotalValue(PRODUCTS)));
console.log("Find vlr-002:", findProductById(PRODUCTS, "vlr-002"));
console.log("Find missing:", findProductById(PRODUCTS, "vlr-999"));
```

Expected Console output:
- `On sale count: 5`
- `Total catalog value: $1368.00`
- `Find vlr-002: {id: 'vlr-002', title: 'VELORA Classic Oversized Tee', ...}`
- `Find missing: null`

Commit to Git:
```bash
cd velora-frontend
git add .
git commit -m "Day 15: ES Modules and 12-product VELORA JS catalog"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Opening `index.html` by double-clicking it (`file:///...`) and getting a CORS error on `<script type="module">`.  
  **Fix:** Always serve the folder with VS Code **Live Server** (`http://127.0.0.1:5500/...`).
- **Mistake:** Forgetting `.js` at the end of `import { PRODUCTS } from "./data/products.js";`.  
  **Fix:** Browser ES Modules require the exact `.js` file extension.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Live Server URL:** Check your Chrome address bar—it MUST start with `http://127.0.0.1:5500` (or `http://localhost:...`), never `file:///`.
2. **Check Network Tab for Modules:** Open Chrome DevTools (`F12`) → **Network** tab → filter by **JS** → reload (`Ctrl+R`). Confirm both `app.js` and `products.js` show status `200`. If one says `404`, check your spelling or `.js` extension in the `import` path.
3. **Check Console Output:** Switch to DevTools **Console** tab. Confirm `Outerwear count: 2`, `First price: $220.00`, `On sale count: 5`, and `Total catalog value: $1368.00` appear with zero red errors.
4. **Git Check:** Run `git status` inside `velora-frontend/` before committing to verify only `index.html`, `js/data/products.js`, and `js/app.js` are staged.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Modern Shopify themes (including Horizon) split JavaScript into modular ES files instead of one giant legacy `theme.js` script. Mastering `import`/`export` and `.map()`/`.filter()`/`.reduce()` lets you build fast, maintainable storefront features and transform Shopify's JSON product data cleanly.
- **3-Question Quick Quiz:**
  1. Why do browser ES Modules throw a CORS error if you open `index.html` via `file://` instead of a local server like Live Server?
  2. Which array method would you use to: (a) keep only products on sale, (b) find one product by `id`, and (c) sum all cart item prices?
  3. Why must browser ES Module `import` paths include the `.js` extension (e.g., `"./data/products.js"`)?

<details>
<summary>Check Quiz Answers</summary>

1. Browsers enforce strict CORS security rules on `<script type="module">`, blocking module fetches from `file://` disk paths; serving over `http://127.0.0.1` via Live Server satisfies HTTP origin rules.
2. (a) `.filter()`, (b) `.find()`, (c) `.reduce()`.
3. Unlike Node/bundlers, native browser ES Modules do not auto-resolve file extensions—they request the exact URL path, so omitting `.js` causes a `404`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `js/app.js` loads via `<script type="module">` and imports `PRODUCTS` (12+ items) from `js/data/products.js` with zero errors. | Serve via Live Server at `1280px` and inspect DevTools Console for loaded `PRODUCTS` array. |
| **Mobile (375px)** | Page shell remains responsive at `375px` while ES module scripts execute cleanly. | Reload `index.html` in `375px` device mode with Console open. |
| **Edge / Error Case** | Opening via `http://` (Live Server) succeeds without CORS errors, and `.filter()` / `.find()` handle missing IDs safely (`undefined`). | Run `PRODUCTS.find(p => p.id === 'nonexistent')` in Console and confirm no uncaught exception. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 15: Add ES module mock product data and array helpers"
```

#### 6. End-of-Day Checklist
- [ ] Created `velora-frontend/js/data/products.js` with 12+ structured VELORA products.
- [ ] Loaded `velora-frontend/js/app.js` with `<script type="module">`.
- [ ] Practiced `.map()`, `.filter()`, `.find()`, and `.reduce()` in the Console.
- [ ] Zero CORS or module import errors in DevTools.
- [ ] Committed Day 15 work to Git.

---

### Day 16 — DOM Manipulation, Event Delegation & Product Filters

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on the DOM, `document.querySelector()`, template literals, and why **Event Delegation** (`event.target.closest()`) beats attaching 30 listeners.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Event Delegation](https://developer.mozilla.org/en-US/docs/Learn/JavaScript/Building_blocks/Event_bubbling) and [MDN Element.closest()](https://developer.mozilla.org/en-US/docs/Web/API/Element/closest).
- **1:00–2:40 (100m) — Build:** Create `js/render.js`, replace hardcoded HTML cards in `index.html` with `#product-grid` + Category Filter Bar + Sort Dropdown + Search Input, and wire `updateCatalog()` + Event Delegation in `app.js`.
- **2:40–3:20 (40m) — Solo Practice:** Add the Live Results Counter (`"Showing X of 12 pieces"`) and conditional **"Clear Filters"** button in Section 4.
- **3:20–3:45 (25m) — Debug & Test:** Test every combination of Category + Search + Sort + Clear Filters, plus clicking an empty search query (`"zzz"`) to verify the empty state renders cleanly.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 16 dynamic rendering and filters to Git.

**Files & Tools Needed Today:**
- **Files Edited/Created:** `velora-frontend/js/render.js` (new), `velora-frontend/index.html`, `velora-frontend/js/app.js`
- **Browser & DevTools:** Chrome via Live Server (`http://127.0.0.1:5500/index.html`) → DevTools **Elements** & **Console** tabs
- **Docs:** [MDN Element.closest()](https://developer.mozilla.org/en-US/docs/Web/API/Element/closest)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is the DOM?**  
  The **DOM (Document Object Model)** is the live tree of HTML elements inside the browser. JavaScript uses `document.querySelector()` to grab elements and `.innerHTML` or `.textContent` to update them without reloading the page.
- **Why Event Delegation is a Superpower:**  
  Imagine a store with 30 product cards, each having an "Add to Cart" button. Instead of attaching 30 separate click listeners (and having to re-attach them every time you filter the grid!), you attach **ONE listener** to the parent `.product-grid` and check `event.target.closest("[data-add-to-cart]")`.  
  *Analogy:* Instead of putting a security guard at every apartment door, you put one receptionist at the building entrance who checks which apartment the visitor is going to.

**Key Terms Glossary:**
- **DOM (Document Object Model):** Live, programmable representation of the HTML document in browser memory.
- **Event Delegation:** Attaching one event listener to a parent container to handle clicks on current and future child elements.
- **`event.target.closest(selector)`:** Walks up the DOM from the clicked element to find the matching ancestor (handles clicks on icons inside buttons).
- **`data-*` Attributes:** Custom HTML attributes (e.g., `data-add-to-cart="vlr-001"`) read in JS via `el.dataset.addToCart`.
- **State:** Current UI values (active category, search string, sort mode) stored in a JS object.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click "Outerwear"] --> [Update state.category] --> [Filter & Sort Array] --> [Re-render #product-grid]
```
Think of **State** as a scoreboard keeping track of the current category, search word, and sort order. Whenever you click a filter button or type a letter, JavaScript updates the scoreboard, filters the product list, and redraws `#product-grid`—while **Event Delegation** puts one smart listener on the parent `#product-grid` so even brand-new filtered cards still respond to clicks.

#### 2. Real Example / Code / Exact Clicks
```javascript
// velora-frontend/js/render.js
import { formatMoney } from "./data/products.js";

export function renderProductGrid(container, products) {
  if (!products.length) {
    container.innerHTML = `<p class="empty-state">No VELORA pieces match that filter.</p>`;
    return;
  }

  container.innerHTML = products
    .map(
      (p) => `
      <div class="card-slot">
        <article class="product-card" data-product-id="${p.id}">
          <div class="product-card__media">
            <img class="product-card__img" src="${p.image}" alt="${p.title}" loading="lazy" />
            ${p.compareAtPrice ? `<span class="badge badge--sale product-card__badge">Sale</span>` : ""}
          </div>
          <div class="product-card__body">
            <h3 class="product-card__title">${p.title}</h3>
            <p class="product-card__price">${formatMoney(p.price)}</p>
            <button type="button" class="btn-primary" data-add-to-cart="${p.id}">
              Add to Cart
            </button>
          </div>
        </article>
      </div>`
    )
    .join("");
}
```

```javascript
// Event delegation on parent grid
gridEl.addEventListener("click", (event) => {
  const addBtn = event.target.closest("[data-add-to-cart]");
  if (!addBtn) return;
  const productId = addBtn.dataset.addToCart;
  console.log("Clicked Add to Cart for:", productId);
});
```

**Line-by-Line Plain-English Walkthrough:**
- `if (!products.length) { container.innerHTML = ...; return; }`: Guard clause—if the filtered array has 0 items, show a friendly empty-state message and exit early.
- `products.map((p) => \`...\`).join("")`: Converts each product object into an HTML card string, then `.join("")` glues all the strings together without commas.
- `${p.compareAtPrice ? \`<span ...>Sale</span>\` : ""}`: Ternary operator—if `compareAtPrice` exists, inject a Sale badge; otherwise inject nothing (`""`).
- `data-add-to-cart="${p.id}"`: Stamps the product's ID onto the button so JS knows *which* product was clicked.
- `gridEl.addEventListener("click", ...)`: Attaches a single click listener to the parent `#product-grid` instead of 12 separate button listeners.
- `const addBtn = event.target.closest("[data-add-to-cart]");`: Checks if the click happened on (or inside) an Add to Cart button. If the user clicked blank space, `addBtn` is `null` and `if (!addBtn) return;` exits safely.
- `addBtn.dataset.addToCart`: Reads the `data-add-to-cart` attribute value (note how kebab-case becomes camelCase `addToCart`).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-frontend/js/render.js` with the `renderProductGrid(container, products)` function from Section 2.
2. In `velora-frontend/index.html`, replace the hardcoded product cards inside `#catalog` with the filter toolbar and empty `#product-grid`:
   ```html
   <div class="catalog-controls">
     <div id="category-filters" role="group" aria-label="Filter by category">
       <button type="button" class="btn-primary" data-category="All">All</button>
       <button type="button" class="btn-primary" data-category="Outerwear">Outerwear</button>
       <button type="button" class="btn-primary" data-category="Tops">Tops</button>
       <button type="button" class="btn-primary" data-category="Bottoms">Bottoms</button>
       <button type="button" class="btn-primary" data-category="Footwear">Footwear</button>
       <button type="button" class="btn-primary" data-category="Accessories">Accessories</button>
     </div>
     <input id="search-input" type="search" placeholder="Search VELORA..." aria-label="Search products" />
     <select id="sort-select" aria-label="Sort products">
       <option value="featured">Featured</option>
       <option value="price-asc">Price: Low to High</option>
       <option value="price-desc">Price: High to Low</option>
     </select>
   </div>
   <div id="product-grid" class="product-grid"></div>
   ```
3. In `velora-frontend/js/app.js`, wire up `state`, `updateCatalog()`, and Event Delegation:
   ```javascript
   import { PRODUCTS } from "./data/products.js";
   import { renderProductGrid } from "./render.js";

   const gridEl = document.querySelector("#product-grid");
   const filterBar = document.querySelector("#category-filters");
   const searchInput = document.querySelector("#search-input");
   const sortSelect = document.querySelector("#sort-select");

   const state = { products: PRODUCTS, category: "All", query: "", sort: "featured" };

   function updateCatalog() {
     if (!gridEl) return;
     const q = state.query.trim().toLowerCase();
     const filtered = state.products.filter((p) => {
       const matchCat = state.category === "All" || p.category === state.category;
       const matchQuery = !q || p.title.toLowerCase().includes(q);
       return matchCat && matchQuery;
     });

     const sorted = [...filtered].sort((a, b) => {
       if (state.sort === "price-asc") return a.price - b.price;
       if (state.sort === "price-desc") return b.price - a.price;
       return 0;
     });

     renderProductGrid(gridEl, sorted);
   }

   filterBar?.addEventListener("click", (e) => {
     const btn = e.target.closest("[data-category]");
     if (!btn) return;
     state.category = btn.dataset.category;
     updateCatalog();
   });

   searchInput?.addEventListener("input", (e) => {
     state.query = e.target.value;
     updateCatalog();
   });

   sortSelect?.addEventListener("change", (e) => {
     state.sort = e.target.value;
     updateCatalog();
   });

   gridEl?.addEventListener("click", (e) => {
     const addBtn = e.target.closest("[data-add-to-cart]");
     if (!addBtn) return;
     console.log("Clicked Add to Cart for:", addBtn.dataset.addToCart);
   });

   updateCatalog();
   ```

**Expected Output / How to Verify It Worked:**
- Clicking `Outerwear` immediately filters the grid to only Outerwear items without a page reload.
- Typing `"Trench"` in search narrows to matching titles; sorting `Low to High` reorders prices ascending.
- Clicking `Add to Cart` on any dynamically rendered card logs its `productId` in Console.

#### 3b. Exact Expected Terminal / Browser Output
In the browser and DevTools **Console** after clicking **Outerwear**, typing `"Trench"`, and clicking **Add to Cart**:
```text
# Browser (#product-grid)
Renders 1 card: VELORA Wool Trench Coat ($220.00)

# Chrome DevTools Console
Clicked Add to Cart for: vlr-001
```

#### 4. 40-Minute Solo Practice Challenge
Add a **Live Results Counter** above the product grid (e.g., `"Showing 4 of 12 pieces"`) and a **"Clear Filters"** button that appears *only* when a search query or non-`All` category is active. Clicking it resets search, category, and sort back to defaults and re-renders.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add the counter and Clear Filters button in `velora-frontend/index.html` right above `#product-grid`:
```html
<div class="catalog-meta">
  <p id="results-count" aria-live="polite"></p>
  <button type="button" id="clear-filters-btn" class="btn-primary" hidden>
    Clear Filters
  </button>
</div>
```

2. Update `velora-frontend/js/app.js`:
```javascript
const resultsCountEl = document.querySelector("#results-count");
const clearBtn = document.querySelector("#clear-filters-btn");

// Inside updateCatalog(), right before renderProductGrid(gridEl, sorted):
if (resultsCountEl) {
  resultsCountEl.textContent = `Showing ${sorted.length} of ${state.products.length} pieces`;
}
if (clearBtn) {
  const isFiltered = state.category !== "All" || state.query.trim() !== "" || state.sort !== "featured";
  clearBtn.hidden = !isFiltered;
}

// Add click handler for Clear Filters:
clearBtn?.addEventListener("click", () => {
  state.category = "All";
  state.query = "";
  state.sort = "featured";
  if (searchInput) searchInput.value = "";
  if (sortSelect) sortSelect.value = "featured";
  updateCatalog();
});
```

3. Commit your Day 16 changes:
```bash
cd velora-frontend
git add index.html js/render.js js/app.js
git commit -m "Day 16: Dynamic product grid, filters, search, sort, and live counter"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `.sort()` directly on `PRODUCTS`, mutating the original array order forever.  
  **Fix:** Always clone first with spread syntax: `[...filtered].sort(...)`.
- **Mistake:** Checking `event.target.matches(...)` when the button has a `<span>` or `<svg>` inside it.  
  **Fix:** Always use `event.target.closest("[data-add-to-cart]")` so clicking an icon inside the button still finds the button!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Filter + Sort Matrix:** Click **Tops**, verify `"Showing 4 of 12 pieces"` appears, then switch Sort to `Price: Low to High` and confirm `$38.00` appears before `$145.00`.
2. **Empty State Check:** Type `zzz` into `#search-input`. Confirm `No VELORA pieces match that filter.` renders and `"Clear Filters"` button becomes visible. Click **Clear Filters** and confirm all 12 products return.
3. **Delegation Check:** Open DevTools **Console**, click **Add to Cart** on any card, and verify `Clicked Add to Cart for: vlr-...` logs cleanly.
4. **Elements Inspection:** Right-click a card → **Inspect** in DevTools **Elements** tab to confirm there are no stray `undefined` strings or broken `src` image paths.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Live collection filtering, instant search, and dynamic sorting without full-page reloads directly increase conversion rates on large catalogs. Using Event Delegation (`closest()`) ensures buttons still work after AJAX filtering or infinite scroll updates the DOM.
- **3-Question Quick Quiz:**
  1. Why is `event.target.closest("[data-add-to-cart]")` safer than `event.target.matches("[data-add-to-cart]")`?
  2. Why do we write `[...filtered].sort(...)` instead of `filtered.sort(...)`?
  3. How do you read `data-add-to-cart="vlr-001"` in JavaScript via `dataset`?

<details>
<summary>Check Quiz Answers</summary>

1. If a button contains an inner `<span>` or `<svg>` icon, `event.target` may be that inner element; `closest()` walks up the DOM to find the button itself.
2. `.sort()` mutates the array in place; cloning with `[...filtered]` keeps the original array order intact.
3. `addBtn.dataset.addToCart` (kebab-case `data-*` attributes automatically convert to camelCase on `dataset`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Category filter buttons, search input, price sort, and live results counter update `#product-grid` dynamically. | Combine a category filter, search term, and price sort at `1280px` and verify card order + count. |
| **Mobile (375px)** | Filter controls wrap cleanly at `375px` and dynamically rendered cards maintain 1-column alignment. | Test filter buttons, search input, and sort dropdown in DevTools at `375px`. |
| **Edge / Error Case** | Search/filter yielding `0` matches displays a clean empty state, and **Clear Filters** restores all products. | Type `zzzzzz` in search to verify empty-state handling, then click **Clear Filters**. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 16: Implement dynamic DOM rendering, filters, and search"
```

#### 6. End-of-Day Checklist
- [ ] Product grid renders dynamically from `PRODUCTS` data.
- [ ] Category filter buttons, search input, and price sort all work together smoothly.
- [ ] Event delegation handles clicks on dynamically rendered cards.
- [ ] Added live results counter and Clear Filters reset in the solo challenge.
- [ ] Committed Day 16 work to Git.

---

### Day 17 — Fetch API, Async/Await & Error Handling

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on asynchronous JS, Promises, `async / await`, `response.ok`, and `try / catch`.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch).
- **1:00–2:40 (100m) — Build:** Create `velora-frontend/data/products.json`, create `js/api.js` with `fetchProducts()`, and update `app.js` to fetch asynchronously with Loading, Error + Retry, and Loaded UI states.
- **2:40–3:20 (40m) — Solo Practice:** Build a pulsing CSS **Skeleton Loader** (3–4 gray placeholder cards) that displays while `fetchProducts()` is in flight.
- **3:20–3:45 (25m) — Debug & Test:** Test **Slow 3G** in Chrome DevTools Network tab to watch the skeleton loader, then temporarily point `url` to `./data/missing.json` to test the Error + Retry button.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 17 Fetch API & async error handling to Git.

**Files & Tools Needed Today:**
- **Files Edited/Created:** `velora-frontend/data/products.json` (new), `velora-frontend/js/api.js` (new), `velora-frontend/js/app.js`, `velora-frontend/css/styles.css`
- **Browser & DevTools:** Chrome DevTools → **Network** tab (Throttling dropdown: `Slow 3G`) + **Console** tab
- **Docs:** [MDN Using the Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Asynchronous Code Exists:**  
  Loading data over the internet (from Shopify's API or a JSON file) takes time—maybe 200ms, maybe 2 seconds. JavaScript can't freeze the entire browser while waiting! **Promises** and **`async / await`** let JS wait cleanly for data in the background while keeping buttons and scrolling responsive.
- **`fetch()` + `try / catch`:**  
  - `fetch(url)` asks a server for data and returns a Promise.
  - `if (!response.ok) throw new Error(...)` catches 404/500 server errors (critical: `fetch` does NOT reject on 404 automatically!).
  - `try { ... } catch (err) { ... }` prevents your app from crashing if the user's Wi-Fi drops—instead, you show a friendly `"Couldn't load products. Try Again"` UI.

**Key Terms Glossary:**
- **Promise:** An object representing a future value (pending, fulfilled, or rejected).
- **`async / await`:** Clean syntax for waiting on Promises without messy `.then()` chains.
- **`fetch(url)`:** Browser API for making HTTP requests.
- **`response.ok`:** Boolean that is `true` for HTTP `200–299` statuses and `false` for `404`/`500`.
- **JSON (JavaScript Object Notation):** Strict text format for data exchange requiring double quotes and no trailing commas.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Show Loading UI] --> [await fetch("./data/products.json")] --(200 OK)--> [Render Cards]
                                                            --(404/Err)--> [Show "Try Again" Button]
```
Think of **`async / await` + `fetch()`** like ordering takeout: you place the order (`fetch`), keep doing other things around the kitchen instead of freezing in place, and either receive your food (`response.ok`) or handle a missed delivery (`catch (error)`) with a backup plan. Checking `if (!response.ok)` is crucial because `fetch()` won't complain on a `404` unless you check it yourself!

#### 2. Real Example / Code / Exact Clicks
```javascript
// velora-frontend/js/api.js
export async function fetchProducts(url = "./data/products.json") {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: Failed to load VELORA catalog`);
  }
  return response.json();
}
```

```javascript
// Inside velora-frontend/js/app.js
import { fetchProducts } from "./api.js";

async function initStorefront() {
  gridEl.innerHTML = `<p class="loading-state">Loading VELORA collection...</p>`;
  try {
    state.products = await fetchProducts();
    updateCatalog();
  } catch (error) {
    console.error(error);
    gridEl.innerHTML = `
      <div class="error-state">
        <p>Unable to load products right now.</p>
        <button type="button" id="retry-load" class="btn-primary">Try Again</button>
      </div>`;
    document.querySelector("#retry-load")?.addEventListener("click", initStorefront);
  }
}
```

**Line-by-Line Plain-English Walkthrough:**
- `export async function fetchProducts(url = "./data/products.json")`: Declares an asynchronous function with a default file path if no `url` is passed.
- `const response = await fetch(url);`: Requests the JSON file and pauses *only this function* until the server responds.
- `if (!response.ok) { throw new Error(...); }`: Manually triggers an error on 404/500 responses because `fetch()` only auto-fails on total network loss.
- `return response.json();`: Parses the raw text response into a live JavaScript array.
- `gridEl.innerHTML = \`<p class="loading-state">...\`;`: Immediately shows a loading indicator *before* `await fetchProducts()` starts so shoppers never stare at a blank screen.
- `try { ... } catch (error) { console.error(error); ... }`: Safety net—if anything inside `try` throws an error, `console.error(error)` logs the technical details for developers while `gridEl.innerHTML` shows a friendly Retry UI instead of crashing the page.
- `document.querySelector("#retry-load")?.addEventListener("click", initStorefront);`: Wires the **Try Again** button to re-run `initStorefront()` if loading failed.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-frontend/data/products.json` (`mkdir -p velora-frontend/data`) containing all 12 VELORA products in strict JSON (double-quoted keys and strings, no trailing commas):
   ```json
   [
     { "id": "vlr-001", "title": "VELORA Wool Trench Coat", "category": "Outerwear", "price": 220, "compareAtPrice": 260, "inStock": true, "image": "./assets/images/trench-coat.jpg", "sizes": ["S", "M", "L", "XL"] },
     { "id": "vlr-002", "title": "VELORA Classic Oversized Tee", "category": "Tops", "price": 38, "compareAtPrice": 48, "inStock": true, "image": "./assets/images/oversized-tee.jpg", "sizes": ["S", "M", "L", "XL"] },
     { "id": "vlr-003", "title": "VELORA Boxy Hoodie", "category": "Tops", "price": 85, "compareAtPrice": null, "inStock": true, "image": "./assets/images/boxy-hoodie.jpg", "sizes": ["S", "M", "L"] },
     { "id": "vlr-004", "title": "VELORA Linen Button-Down", "category": "Tops", "price": 74, "compareAtPrice": null, "inStock": true, "image": "./assets/images/linen-shirt.jpg", "sizes": ["S", "M", "L", "XL"] },
     { "id": "vlr-005", "title": "VELORA Pleated Wide Trousers", "category": "Bottoms", "price": 98, "compareAtPrice": null, "inStock": true, "image": "./assets/images/wide-trousers.jpg", "sizes": ["S", "M", "L"] },
     { "id": "vlr-006", "title": "VELORA Leather Chelsea Boots", "category": "Footwear", "price": 195, "compareAtPrice": 230, "inStock": true, "image": "./assets/images/chelsea-boots.jpg", "sizes": ["39", "40", "41", "42"] },
     { "id": "vlr-007", "title": "VELORA Tailored Blazer", "category": "Outerwear", "price": 185, "compareAtPrice": null, "inStock": true, "image": "./assets/images/trench-coat.jpg", "sizes": ["S", "M", "L"] },
     { "id": "vlr-008", "title": "VELORA Cashmere Crewneck", "category": "Tops", "price": 145, "compareAtPrice": 175, "inStock": true, "image": "./assets/images/boxy-hoodie.jpg", "sizes": ["S", "M", "L"] },
     { "id": "vlr-009", "title": "VELORA Chino Shorts", "category": "Bottoms", "price": 58, "compareAtPrice": null, "inStock": true, "image": "./assets/images/wide-trousers.jpg", "sizes": ["S", "M", "L"] },
     { "id": "vlr-010", "title": "VELORA Suede Loafers", "category": "Footwear", "price": 160, "compareAtPrice": null, "inStock": true, "image": "./assets/images/chelsea-boots.jpg", "sizes": ["39", "40", "41", "42"] },
     { "id": "vlr-011", "title": "VELORA Canvas Tote", "category": "Accessories", "price": 45, "compareAtPrice": 55, "inStock": true, "image": "./assets/images/oversized-tee.jpg", "sizes": ["One Size"] },
     { "id": "vlr-012", "title": "VELORA Silk Scarf", "category": "Accessories", "price": 65, "compareAtPrice": null, "inStock": false, "image": "./assets/images/linen-shirt.jpg", "sizes": ["One Size"] }
   ]
   ```
2. Create `velora-frontend/js/api.js` with `fetchProducts()` from Section 2.
3. Update `velora-frontend/js/app.js`: import `fetchProducts` from `./api.js`, set `state.products = []`, and replace the direct `updateCatalog()` call with `initStorefront()`:
   ```javascript
   import { fetchProducts } from "./api.js";

   // Inside state:
   const state = { products: [], category: "All", query: "", sort: "featured" };

   async function initStorefront() {
     if (!gridEl) return;
     gridEl.innerHTML = `<p class="loading-state">Loading VELORA collection...</p>`;
     try {
       state.products = await fetchProducts();
       updateCatalog();
     } catch (error) {
       console.error(error);
       gridEl.innerHTML = `
         <div class="error-state">
           <p>Unable to load products right now.</p>
           <button type="button" id="retry-load" class="btn-primary">Try Again</button>
         </div>`;
       document.querySelector("#retry-load")?.addEventListener("click", initStorefront);
     }
   }

   initStorefront();
   ```
4. Test the error state by temporarily calling `fetchProducts("./data/missing.json")`, clicking **Try Again**, and confirming the error UI works cleanly without crashing. Then restore `./data/products.json`.

**Expected Output / How to Verify It Worked:**
- Network tab shows `products.json` returning `200 OK` and rendering all 12+ cards.
- Under **Slow 3G**, the loading/skeleton state is clearly visible before cards appear.
- When `missing.json` is tested, the error message + **Try Again** button appear cleanly with zero uncaught Promise rejections.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Network** and **Console** tabs during normal load vs. missing-file error test:
```text
# Normal load (DevTools -> Network)
GET http://127.0.0.1:5500/data/products.json   200 OK   (12 items rendered)

# Error test (calling fetchProducts("./data/missing.json"))
Console: Error: HTTP 404: Failed to load VELORA catalog
Browser: "Unable to load products right now."  [ Try Again ]
```

#### 4. 40-Minute Solo Practice Challenge
Build a **Skeleton Loader** CSS effect (4 gray pulsing placeholder cards using `@keyframes pulse`) that displays inside `#product-grid` while `fetchProducts()` is loading. Simulate **Slow 3G** in DevTools Network tab to verify it!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add these Skeleton Loader styles to `velora-frontend/css/styles.css`:
```css
@keyframes pulse {
  0%, 100% { opacity: 0.45; }
  50% { opacity: 0.9; }
}

.skeleton-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: var(--space-sm);
}

.skeleton-box {
  background: #e3e1db;
  border-radius: var(--radius-sm);
  animation: pulse 1.4s ease-in-out infinite;
}

.skeleton-box--img {
  width: 100%;
  aspect-ratio: 3 / 4;
  margin-bottom: var(--space-sm);
}

.skeleton-box--title {
  height: 1.1rem;
  width: 75%;
  margin-bottom: var(--space-xs);
}

.skeleton-box--price {
  height: 1rem;
  width: 40%;
}
```

2. Update the loading state in `initStorefront()` inside `velora-frontend/js/app.js`:
```javascript
const skeletonCard = `
  <div class="skeleton-card" aria-hidden="true">
    <div class="skeleton-box skeleton-box--img"></div>
    <div class="skeleton-box skeleton-box--title"></div>
    <div class="skeleton-box skeleton-box--price"></div>
  </div>`;
gridEl.innerHTML = skeletonCard.repeat(4);
```

3. In Chrome DevTools → **Network** tab → change **No throttling** to **Slow 3G** and reload: 4 pulsing gray skeleton cards appear until `products.json` finishes downloading.

4. Commit your Day 17 changes:
```bash
cd velora-frontend
git add data/products.json js/api.js js/app.js css/styles.css
git commit -m "Day 17: Async Fetch API, error retry UI, and skeleton loader"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Forgetting `await` before `response.json()`, logging `Promise {<pending>}` instead of your array.  
  **Fix:** Both `fetch()` and `response.json()` return Promises—`await` both!
- **Mistake:** Invalid JSON (single quotes `'title'` or trailing comma `,` after the last item).  
  **Fix:** JSON requires double quotes `"title"` and no trailing commas.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Network 200 Check:** Open DevTools → **Network** tab → filter by **Fetch/XHR** → reload. Confirm `products.json` shows `200` and clicking it → **Preview** shows all 12 product objects.
2. **Slow 3G Skeleton Test:** In **Network** tab, change **No throttling** to **Slow 3G**, reload, and confirm the 4 gray pulsing skeleton cards appear before the real cards swap in. Then switch back to **No throttling**.
3. **404 Retry Test:** Temporarily pass `"./data/missing.json"` to `fetchProducts()`, reload, confirm `"Unable to load products right now."` + **Try Again** appear, then restore `"./data/products.json"`.
4. **JSON Validation:** If `response.json()` throws `SyntaxError`, open `data/products.json` in VS Code and check the bottom-right **Problems** panel (`Ctrl+Shift+M`) for red squiggles (trailing commas or single quotes).

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Every Shopify AJAX cart update (`/cart/add.js`), predictive search, and external inventory integration uses `fetch()` with `async/await`. Checking `response.ok` and wrapping requests in `try/catch` with a Retry UI prevents silent checkout or cart failures when a shopper's mobile connection drops.
- **3-Question Quick Quiz:**
  1. Why must you explicitly write `if (!response.ok) throw new Error(...)` when using `fetch()`?
  2. Why do we need `await` on both `fetch(url)` and `response.json()`?
  3. What two syntax rules make JSON stricter than a normal JavaScript object?

<details>
<summary>Check Quiz Answers</summary>

1. `fetch()` only rejects on total network failure—it does NOT reject on HTTP `404` or `500` responses, so checking `response.ok` is required to catch server errors.
2. Both `fetch(url)` and `response.json()` return Promises; omitting `await` on `response.json()` gives you a pending Promise instead of the parsed data.
3. JSON requires double quotes (`"..."`) around all keys and string values, and forbids trailing commas after the last property or array item.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `fetchProducts()` renders skeleton loaders first, then replaces them with products from `data/products.json`. | Open `index.html` at `1280px` with Network throttled to **Slow 3G** to observe skeleton → loaded transition. |
| **Mobile (375px)** | Skeleton cards and error/retry UI match the `375px` mobile grid without layout shift. | Simulate **Slow 3G** at `375px` and verify skeleton card sizing. |
| **Edge / Error Case** | Network failure or non-OK (`404`/`500`) response catches cleanly, shows an Error + Retry UI, and recovers when **Retry** is clicked. | Set DevTools Network to **Offline**, reload to trigger the Error UI, switch back Online, and click **Retry**. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 17: Fetch products.json with loading skeletons and retry UI"
```

#### 6. End-of-Day Checklist
- [ ] Created `velora-frontend/data/products.json` with valid JSON.
- [ ] Built `fetchProducts()` using `async / await`, `response.ok` check, and `try / catch`.
- [ ] Added Loading (Skeleton), Error + Retry, and Loaded states to `#product-grid`.
- [ ] Tested on simulated Slow 3G in Chrome DevTools.
- [ ] Committed Day 17 work to Git.

---

### Day 18 — Web Components (`customElements`)

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on Web Components (`customElements.define`), `connectedCallback()`, why Shopify Horizon uses them, and `CustomEvent` communication.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Using Custom Elements](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements).
- **1:00–2:40 (100m) — Build:** Create `js/components/variant-picker.js` (`<velora-variant-picker>`) and `js/components/quantity-selector.js` (`<velora-quantity-selector>`), import them, and mount both inside `product.html`.
- **2:40–3:20 (40m) — Solo Practice:** Build a third Web Component: `<velora-announcement-bar>` in `js/components/announcement-bar.js` with 3 rotating store messages and a Next button.
- **3:20–3:45 (25m) — Debug & Test:** Listen for `variant:change` and `quantity:change` in `product.html` Console to verify `bubbles: true` and `detail` payloads arrive cleanly.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 18 Web Components to Git.

**Files & Tools Needed Today:**
- **Files Created/Edited:** `velora-frontend/js/components/variant-picker.js`, `velora-frontend/js/components/quantity-selector.js`, `velora-frontend/js/components/announcement-bar.js`, `velora-frontend/js/app.js`, `velora-frontend/product.html`, `velora-frontend/index.html`, `velora-frontend/css/styles.css`
- **Browser & DevTools:** Chrome via Live Server (`http://127.0.0.1:5500/product.html` and `index.html`) → DevTools **Elements** & **Console**
- **Docs:** [MDN Using Custom Elements](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What are Web Components?**  
  Normally HTML only gives you built-in tags like `<button>` and `<select>`. **Web Components (`customElements.define`)** let you invent your **own official HTML tags** like `<velora-variant-picker>` or `<velora-quantity-selector>`!
- **Why Shopify Loves Web Components:**  
  Modern Shopify themes—especially **Horizon**—use custom elements everywhere (`<cart-drawer>`, `<product-form>`, `<quantity-input>`). They are native to the browser (zero React/Vue bundle bloat), self-contained, and automatically wake up when added to the page via `connectedCallback()`.
- **Rule:** Every custom element tag name **must** contain a hyphen (`-`), like `velora-variant-picker`.

**Key Terms Glossary:**
- **Custom Element:** A user-defined HTML tag (`<velora-variant-picker>`) backed by a JavaScript class extending `HTMLElement`.
- **`connectedCallback()`:** Lifecycle method that runs automatically when the custom element is inserted into the DOM.
- **`CustomEvent`:** Browser event carrying custom data in `event.detail` (with `bubbles: true` so ancestors can listen).
- **`aria-pressed`:** Accessibility attribute telling screen readers which toggle pill is currently selected.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[<velora-variant-picker>] --> [User clicks "L"] --> [Updates aria-pressed="true"] --> [Emits "variant:change" { size: "L" }]
```
Think of a **Web Component** like a LEGO smart-brick you invented yourself: you drop `<velora-variant-picker sizes="S,M,L,XL">` onto any page, its `connectedCallback()` automatically builds the buttons inside it, and when a shopper picks `L`, it rings a doorbell (`CustomEvent`) to tell the rest of the page what size was chosen.

#### 2. Real Example / Code / Exact Clicks
```javascript
// velora-frontend/js/components/variant-picker.js
class VeloraVariantPicker extends HTMLElement {
  connectedCallback() {
    const sizes = (this.getAttribute("sizes") || "S,M,L").split(",");
    this.innerHTML = `
      <div class="variant-picker" role="group" aria-label="Select size">
        ${sizes
          .map(
            (size, idx) => `
            <button
              type="button"
              class="size-pill ${idx === 0 ? "is-selected" : ""}"
              data-size="${size.trim()}"
              aria-pressed="${idx === 0}"
            >
              ${size.trim()}
            </button>`
          )
          .join("")}
      </div>
    `;

    this.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-size]");
      if (!btn) return;
      this.querySelectorAll("[data-size]").forEach((b) => {
        b.classList.remove("is-selected");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");

      // Notify parent components using a CustomEvent
      this.dispatchEvent(
        new CustomEvent("variant:change", {
          bubbles: true,
          detail: { size: btn.dataset.size }
        })
      );
    });
  }
}

customElements.define("velora-variant-picker", VeloraVariantPicker);
```

**Line-by-Line Plain-English Walkthrough:**
- `class VeloraVariantPicker extends HTMLElement`: Creates a blueprint for a brand-new HTML element that inherits all standard browser element powers.
- `connectedCallback()`: Runs automatically the moment the browser sees `<velora-variant-picker>` on the page.
- `(this.getAttribute("sizes") || "S,M,L").split(",")`: Reads `sizes="S,M,L,XL"` from the HTML tag (or defaults to `"S,M,L"`) and splits it into an array.
- `idx === 0 ? "is-selected" : ""`: Automatically highlights the first size pill (`idx === 0`) when the component loads.
- `this.addEventListener("click", ...)`: Listens for clicks anywhere inside `<velora-variant-picker>`, resets all pills to unselected, and marks the clicked pill active.
- `this.dispatchEvent(new CustomEvent("variant:change", { bubbles: true, detail: { size: ... } }))`: Broadcasts a custom signal upward (`bubbles: true`) carrying the newly chosen size in `event.detail.size`.
- `customElements.define("velora-variant-picker", VeloraVariantPicker)`: Registers the tag name with the browser (must include a hyphen `-`).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-frontend/js/components/variant-picker.js` using the code in Section 2.
2. Create `velora-frontend/js/components/quantity-selector.js`:
   ```javascript
   class VeloraQuantitySelector extends HTMLElement {
     connectedCallback() {
       this.innerHTML = `
         <div class="qty-selector">
           <button type="button" data-qty-step="-1" aria-label="Decrease quantity">-</button>
           <input type="number" min="1" max="10" value="1" aria-label="Quantity" readonly />
           <button type="button" data-qty-step="1" aria-label="Increase quantity">+</button>
         </div>
       `;

       const input = this.querySelector("input");
       this.addEventListener("click", (e) => {
         const btn = e.target.closest("[data-qty-step]");
         if (!btn) return;
         const next = Math.min(10, Math.max(1, Number(input.value) + Number(btn.dataset.qtyStep)));
         input.value = String(next);
         this.dispatchEvent(
           new CustomEvent("quantity:change", {
             bubbles: true,
             detail: { quantity: next }
           })
         );
       });
     }
   }

   customElements.define("velora-quantity-selector", VeloraQuantitySelector);
   ```
3. Import both components at the top of `velora-frontend/js/app.js`:
   ```javascript
   import "./components/variant-picker.js";
   import "./components/quantity-selector.js";
   ```
   And load `<script type="module" src="./js/app.js"></script>` before `</body>` in `velora-frontend/product.html`.
4. Add `<velora-variant-picker sizes="S,M,L,XL"></velora-variant-picker>` and `<velora-quantity-selector></velora-quantity-selector>` inside `#pdp-add-form` in `velora-frontend/product.html`, and add quick event listeners in Console (or `app.js`) to verify `variant:change` and `quantity:change`.

**Expected Output / How to Verify It Worked:**
- `product.html` renders interactive `S / M / L / XL` size pills and `- 1 +` quantity controls.
- Clicking `L` updates `.is-selected` and fires `variant:change` with `{ size: "L" }`.
- Clicking `-` at `1` never goes below `1`; clicking `+` stops at `10`.

#### 3b. Exact Expected Terminal / Browser Output
On `product.html` when clicking size `L` and `+` once, DevTools **Elements** & **Console** show:
```text
# DevTools -> Elements
<button type="button" class="size-pill is-selected" data-size="L" aria-pressed="true">L</button>
<input type="number" min="1" max="10" value="2" aria-label="Quantity" readonly>

# DevTools -> Console (with event listeners attached)
variant:change  { size: "L" }
quantity:change { quantity: 2 }
```

#### 4. 40-Minute Solo Practice Challenge
Build a third Web Component: `<velora-announcement-bar>` in `js/components/announcement-bar.js`. Give it an array of 3 messages (`"Free Shipping Over $100"`, `"New Autumn Collection Live"`, `"30-Day Easy Returns"`) and a `Next` button (plus optional 5-second auto-rotate) that cycles through them smoothly on `index.html`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `velora-frontend/js/components/announcement-bar.js`:
```javascript
class VeloraAnnouncementBar extends HTMLElement {
  connectedCallback() {
    const messages = [
      "Free Shipping Over $100",
      "New Autumn Collection Live",
      "30-Day Easy Returns"
    ];
    let index = 0;

    this.innerHTML = `
      <div class="announcement-bar" role="region" aria-label="Store announcements">
        <span class="announcement-bar__text">${messages[0]}</span>
        <button type="button" class="announcement-bar__next" aria-label="Next announcement">Next &rarr;</button>
      </div>
    `;

    const textEl = this.querySelector(".announcement-bar__text");
    const advance = () => {
      index = (index + 1) % messages.length;
      textEl.textContent = messages[index];
    };

    this.querySelector(".announcement-bar__next").addEventListener("click", advance);
    this._timer = setInterval(advance, 5000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }
}

customElements.define("velora-announcement-bar", VeloraAnnouncementBar);
```

2. Import it in `velora-frontend/js/app.js`:
```javascript
import "./components/announcement-bar.js";
```

3. Place `<velora-announcement-bar></velora-announcement-bar>` right above `<header class="site-header">` in `velora-frontend/index.html`, and style `.announcement-bar` in `css/styles.css`:
```css
.announcement-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-sm);
  padding: 0.45rem var(--space-md);
  background: var(--color-ink);
  color: var(--color-surface);
  font-size: 0.8rem;
}
.announcement-bar__next {
  background: transparent;
  color: var(--color-surface);
  border: 1px solid rgba(255, 255, 255, 0.35);
  padding: 0.15rem 0.5rem;
  cursor: pointer;
}
```

4. Commit your Day 18 changes:
```bash
cd velora-frontend
git add index.html product.html css/styles.css js/app.js js/components/
git commit -m "Day 18: Web Components for variant picker, quantity, and announcement bar"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Naming a tag `<productcard>` without a hyphen, causing `DOMException: NotSupportedError`.  
  **Fix:** Custom elements must always have a hyphen: `<velora-product-card>`.
- **Mistake:** Forgetting `bubbles: true` on `new CustomEvent(...)`, so parent listeners never hear it.  
  **Fix:** Always set `{ bubbles: true, detail: { ... } }`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Custom Elements Registered:** Open `http://127.0.0.1:5500/product.html` → DevTools **Console** → run `Boolean(customElements.get("velora-variant-picker"))` and `Boolean(customElements.get("velora-quantity-selector"))`. Both must return `true`.
2. **Test `CustomEvent` Bubbling:** In Console on `product.html`, run:
   ```javascript
   document.addEventListener("variant:change", (e) => console.log("Size:", e.detail));
   document.addEventListener("quantity:change", (e) => console.log("Qty:", e.detail));
   ```
   Click `L` and `+` on the page and confirm `{ size: "L" }` and `{ quantity: 2 }` log in Console.
3. **Boundary Check:** Click `-` when quantity is `1` (must stay `1`), and click `+` repeatedly past `10` (must cap at `10`).
4. **Announcement Bar Check:** Open `index.html`, click **Next →** on `<velora-announcement-bar>`, and confirm all 3 messages cycle cleanly without errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Shopify's official Horizon and Dawn themes are built on native Web Components (`<cart-drawer>`, `<product-form>`, `<variant-selects>`) instead of heavy frameworks like React. Knowing `customElements.define`, `connectedCallback()`, and `CustomEvent` means you can read, debug, and extend real Shopify theme JavaScript right away.
- **3-Question Quick Quiz:**
  1. Why does `customElements.define("productcard", ...)` throw a `DOMException`?
  2. When does `connectedCallback()` run on a custom element?
  3. Why should `bubbles: true` be included when dispatching a `CustomEvent` inside a Web Component?

<details>
<summary>Check Quiz Answers</summary>

1. Every custom element tag name must contain a hyphen (`-`), such as `velora-variant-picker`, to distinguish it from built-in HTML tags.
2. It runs automatically whenever the custom element is inserted into the live DOM.
3. Without `bubbles: true`, the event stays trapped on the custom element itself and parent forms or document listeners will never hear it.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | `<velora-variant-picker>`, `<velora-quantity-selector>`, and `<velora-announcement-bar>` render and emit bubbling `CustomEvent`s. | Click variants and quantity `-`/`+` at `1280px` and log `CustomEvent` payloads in Console. |
| **Mobile (375px)** | Variant pills and quantity `+`/`-` buttons meet touch-friendly sizing and wrap cleanly at `375px`. | Tap variant and quantity controls in DevTools at `375px`. |
| **Edge / Error Case** | Quantity selector prevents decrementing below `1` (or stock max) and unavailable variants cannot be selected. | Click `-` when quantity is `1` and verify it clamps at `1` without negative numbers. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 18: Build variant, quantity, and announcement Web Components"
```

#### 6. End-of-Day Checklist
- [ ] Created and registered `<velora-variant-picker>` Web Component.
- [ ] Created and registered `<velora-quantity-selector>` Web Component.
- [ ] Built `<velora-announcement-bar>` in the solo challenge.
- [ ] Used `CustomEvent` with `bubbles: true` to communicate state changes.
- [ ] Committed Day 18 work to Git.

---

### Day 19 — Interactive Shopping Cart & `localStorage`

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on `localStorage`, JSON serialization (`JSON.stringify` / `JSON.parse`), and Cart Drawer UX.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage).
- **1:00–2:40 (100m) — Build:** Create `js/cart.js` (load, save, add, updateQty, remove, totals), add `#cart-drawer` HTML + slide-out CSS, and wire `Add to Cart` + drawer `-`/`+`/`Remove` delegation in `app.js`.
- **2:40–3:20 (40m) — Solo Practice:** Add the **Free Shipping Progress Bar** (`$100` threshold) inside `#cart-drawer`.
- **3:20–3:45 (25m) — Debug & Test:** Add items, adjust quantities, refresh the page (`F5`), and inspect **DevTools → Application → Local Storage** to verify `velora_cart_v1` persists.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit Day 19 Cart Drawer & `localStorage` persistence to Git.

**Files & Tools Needed Today:**
- **Files Created/Edited:** `velora-frontend/js/cart.js` (new), `velora-frontend/index.html`, `velora-frontend/css/styles.css`, `velora-frontend/js/app.js`
- **Browser & DevTools:** Chrome via Live Server → DevTools **Application → Local Storage → `http://127.0.0.1:5500`**
- **Docs:** [MDN Window.localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

#### 1. Plain-English Explanation & Key Terms Glossary
- **What is `localStorage`?**  
  Normally, if you add a jacket to your cart in JavaScript and refresh the page (`F5`), all JS variables reset to zero! **`localStorage`** is a tiny built-in browser notepad (`key → string`) that remembers data even after refreshing or closing the tab.
- **JSON Serialization:**  
  `localStorage` only stores **strings** (text), not arrays or objects. So we convert our cart array to text with `JSON.stringify(cart)` when saving, and turn it back into a live JS array with `JSON.parse(raw)` when loading.
- **Cart Drawer UX:**  
  A slide-out drawer from the right side showing items, quantities (`-` / `+` / `Remove`), live subtotal, and a **Free Shipping Progress Bar** (`"Add $22.00 more for Free Shipping"`).

**Key Terms Glossary:**
- **`localStorage`:** Persistent key-value browser storage that survives page reloads and tab closes.
- **`JSON.stringify()` / `JSON.parse()`:** Converts JS objects/arrays to JSON strings and back.
- **Line Item:** One unique product + variant (e.g., `Oversized Tee — Size M`) inside the cart.
- **Free Shipping Progress Bar:** Visual bar showing how close the cart subtotal is to the `$100` free-shipping threshold.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Add to Cart] --> [Update cart array] --> [JSON.stringify -> localStorage] --> [Render Cart Drawer]
[Refresh Page (F5)] --> [localStorage.getItem -> JSON.parse] --> [Cart Drawer Restored!]
```
Think of **`localStorage`** like a locker with a padlock in the user's browser: JavaScript can't store raw JS arrays in a locker, so `JSON.stringify()` folds the cart into a neat text note before locking it away, and `JSON.parse()` unfolds it back into a live cart when the shopper returns or refreshes the page.

#### 2. Real Example / Code / Exact Clicks
```javascript
// velora-frontend/js/cart.js
const CART_KEY = "velora_cart_v1";

export function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(cart, product, size = "M", qty = 1) {
  const existing = cart.find((item) => item.id === product.id && item.size === size);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      size,
      qty
    });
  }
  saveCart(cart);
  return cart;
}

export function getCartTotals(cart) {
  return cart.reduce(
    (acc, item) => {
      acc.count += item.qty;
      acc.subtotal += item.price * item.qty;
      return acc;
    },
    { count: 0, subtotal: 0 }
  );
}
```

**Line-by-Line Plain-English Walkthrough:**
- `const CART_KEY = "velora_cart_v1";`: Names the slot in `localStorage`. Adding `_v1` makes it easy to reset cleanly if you ever change the cart structure later.
- `JSON.parse(localStorage.getItem(CART_KEY)) || []`: Reads the saved text string, converts it back into an array, or returns an empty array `[]` if nothing is saved yet. Wrapped in `try / catch` so corrupted storage never crashes the site.
- `localStorage.setItem(CART_KEY, JSON.stringify(cart));`: Converts the live JS `cart` array into a JSON string and saves it to browser storage.
- `cart.find((item) => item.id === product.id && item.size === size)`: Checks if that exact product *and* size are already in the bag. If yes, it bumps `existing.qty += qty` instead of adding a duplicate row!
- `cart.reduce((acc, item) => ..., { count: 0, subtotal: 0 })`: Walks through every line item in one pass to calculate both total item `count` and total dollar `subtotal`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `velora-frontend/js/cart.js` with `loadCart`, `saveCart`, `addToCart`, `getCartTotals` from Section 2, plus `updateQty` and `removeItem`:
   ```javascript
   export function updateQty(cart, id, size, delta) {
     const item = cart.find((i) => i.id === id && i.size === size);
     if (!item) return cart;
     item.qty += delta;
     if (item.qty <= 0) {
       return removeItem(cart, id, size);
     }
     saveCart(cart);
     return cart;
   }

   export function removeItem(cart, id, size) {
     const next = cart.filter((i) => !(i.id === id && i.size === size));
     saveCart(next);
     return next;
   }
   ```
2. Add `#cart-drawer` right before `</body>` (above `<script type="module" ...>`) in `velora-frontend/index.html`:
   ```html
   <aside id="cart-drawer" class="cart-drawer" aria-hidden="true">
     <div class="cart-drawer__header">
       <h2>Your Bag</h2>
       <button type="button" id="close-cart-drawer" aria-label="Close cart">&times;</button>
     </div>
     <div id="cart-shipping-bar"></div>
     <div id="cart-items" class="cart-drawer__items"></div>
     <div class="cart-drawer__footer">
       <p>Subtotal: <strong id="cart-subtotal">$0.00</strong></p>
       <button type="button" class="btn-primary">Checkout</button>
     </div>
   </aside>
   ```
   And style `.cart-drawer` in `velora-frontend/css/styles.css`:
   ```css
   .cart-drawer {
     position: fixed;
     inset: 0 0 0 auto;
     width: min(90vw, 380px);
     background: var(--color-surface);
     z-index: 50;
     transform: translateX(100%);
     transition: transform 0.3s ease;
     padding: var(--space-md);
     display: flex;
     flex-direction: column;
     gap: var(--space-sm);
   }
   .cart-drawer.is-open { transform: translateX(0); }
   .cart-drawer__items { flex: 1; overflow-y: auto; display: grid; gap: var(--space-sm); align-content: start; }
   ```
3. In `velora-frontend/js/app.js`, import the cart helpers and wire `renderCartDrawer()`, `setCartDrawer()`, `.cart-toggle`, `#product-grid` `[data-add-to-cart]`, and `#cart-items` `-`/`+`/`Remove` delegation:
   ```javascript
   import { formatMoney } from "./data/products.js";
   import { loadCart, addToCart, updateQty, removeItem, getCartTotals } from "./cart.js";

   let cart = loadCart();
   const cartDrawer = document.querySelector("#cart-drawer");
   const cartItemsEl = document.querySelector("#cart-items");
   const cartSubtotalEl = document.querySelector("#cart-subtotal");
   const cartToggleBtn = document.querySelector(".cart-toggle");
   const closeCartBtn = document.querySelector("#close-cart-drawer");

   function setCartDrawer(open) {
     if (!cartDrawer) return;
     cartDrawer.classList.toggle("is-open", open);
     cartDrawer.setAttribute("aria-hidden", String(!open));
   }

   function renderCartDrawer() {
     const { count, subtotal } = getCartTotals(cart);
     const badgeSpan = document.querySelector(".cart-toggle span");
     if (badgeSpan) badgeSpan.textContent = String(count);
     if (cartSubtotalEl) cartSubtotalEl.textContent = formatMoney(subtotal);

     if (!cartItemsEl) return;
     if (!cart.length) {
       cartItemsEl.innerHTML = `<p class="empty-state">Your bag is currently empty.</p>`;
       return;
     }

     cartItemsEl.innerHTML = cart
       .map(
         (item) => `
         <div class="cart-item" data-id="${item.id}" data-size="${item.size}">
           <img src="${item.image}" alt="${item.title}" width="56" height="72" />
           <div>
             <p><strong>${item.title}</strong></p>
             <p>Size: ${item.size} &middot; ${formatMoney(item.price)}</p>
             <div>
               <button type="button" data-cart-action="dec" aria-label="Decrease quantity">-</button>
               <span>${item.qty}</span>
               <button type="button" data-cart-action="inc" aria-label="Increase quantity">+</button>
               <button type="button" data-cart-action="remove">Remove</button>
             </div>
           </div>
         </div>`
       )
       .join("");
   }

   cartToggleBtn?.addEventListener("click", () => setCartDrawer(true));
   closeCartBtn?.addEventListener("click", () => setCartDrawer(false));

   gridEl?.addEventListener("click", (e) => {
     const addBtn = e.target.closest("[data-add-to-cart]");
     if (!addBtn) return;
     const product = state.products.find((p) => p.id === addBtn.dataset.addToCart);
     if (!product) return;
     cart = addToCart(cart, product, product.sizes[0] || "M", 1);
     renderCartDrawer();
     setCartDrawer(true);
   });

   cartItemsEl?.addEventListener("click", (e) => {
     const actionBtn = e.target.closest("[data-cart-action]");
     const row = e.target.closest(".cart-item");
     if (!actionBtn || !row) return;
     const { id, size } = row.dataset;
     const action = actionBtn.dataset.cartAction;
     if (action === "inc") cart = updateQty(cart, id, size, 1);
     if (action === "dec") cart = updateQty(cart, id, size, -1);
     if (action === "remove") cart = removeItem(cart, id, size);
     renderCartDrawer();
   });

   renderCartDrawer();
   ```
4. Refresh the page (`F5`) and inspect **DevTools → Application → Local Storage** to verify `velora_cart_v1` persists.

**Expected Output / How to Verify It Worked:**
- Clicking `Add to Cart` increments the header `Cart (N)` counter and slides open `#cart-drawer`.
- Clicking `+` / `-` / `Remove` updates subtotal immediately and updates `velora_cart_v1` in DevTools → Application → Local Storage.
- Refreshing (`F5`) keeps the exact cart items and count intact.

#### 3b. Exact Expected Terminal / Browser Output
After adding `VELORA Classic Oversized Tee` (`$38.00`) and inspecting **DevTools → Application → Local Storage**:
```text
# Browser (#cart-drawer & Header)
Header: Cart (1)
Drawer: VELORA Classic Oversized Tee | Size: S · $38.00 | [-] 1 [+] [Remove]
Subtotal: $38.00

# DevTools -> Application -> Local Storage -> http://127.0.0.1:5500
Key:   velora_cart_v1
Value: [{"id":"vlr-002","title":"VELORA Classic Oversized Tee","price":38,"image":"./assets/images/oversized-tee.jpg","size":"S","qty":1}]
```

#### 4. 40-Minute Solo Practice Challenge
Add a **Free Shipping Progress Bar** inside the Cart Drawer (`$100` threshold):
- Calculate `remaining = Math.max(0, 100 - subtotal)` and `percent = Math.min(100, (subtotal / 100) * 100)`.
- Show `"Add $XX.XX more for Free Shipping"` when under `$100`, and `"You unlocked Free Shipping!"` when `$100+`, with a CSS progress bar width matching `percent%`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Add progress bar CSS to `velora-frontend/css/styles.css`:
```css
.shipping-progress__track {
  width: 100%;
  height: 6px;
  background: var(--color-border);
  border-radius: 999px;
  overflow: hidden;
  margin-top: 0.35rem;
}

.shipping-progress__fill {
  height: 100%;
  background: var(--color-accent);
  transition: width 0.25s ease;
}
```

2. Update `renderCartDrawer()` in `velora-frontend/js/app.js`:
```javascript
const shippingBarEl = document.querySelector("#cart-shipping-bar");

function renderCartDrawer() {
  const { count, subtotal } = getCartTotals(cart);
  const badgeSpan = document.querySelector(".cart-toggle span");
  if (badgeSpan) badgeSpan.textContent = String(count);

  if (shippingBarEl) {
    const remaining = Math.max(0, 100 - subtotal);
    const percent = Math.min(100, (subtotal / 100) * 100);
    const msg =
      remaining > 0
        ? `Add ${formatMoney(remaining)} more for Free Shipping`
        : "You unlocked Free Shipping!";
    shippingBarEl.innerHTML = `
      <div class="shipping-progress">
        <p>${msg}</p>
        <div class="shipping-progress__track">
          <div class="shipping-progress__fill" style="width: ${percent}%"></div>
        </div>
      </div>
    `;
  }

  if (cartSubtotalEl) cartSubtotalEl.textContent = formatMoney(subtotal);
  if (!cartItemsEl) return;
  if (!cart.length) {
    cartItemsEl.innerHTML = `<p class="empty-state">Your bag is currently empty.</p>`;
    return;
  }

  cartItemsEl.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item" data-id="${item.id}" data-size="${item.size}">
        <img src="${item.image}" alt="${item.title}" width="56" height="72" />
        <div>
          <p><strong>${item.title}</strong></p>
          <p>Size: ${item.size} &middot; ${formatMoney(item.price)}</p>
          <div>
            <button type="button" data-cart-action="dec" aria-label="Decrease quantity">-</button>
            <span>${item.qty}</span>
            <button type="button" data-cart-action="inc" aria-label="Increase quantity">+</button>
            <button type="button" data-cart-action="remove">Remove</button>
          </div>
        </div>
      </div>`
    )
    .join("");
}
```

3. Commit your Day 19 changes:
```bash
cd velora-frontend
git add index.html css/styles.css js/cart.js js/app.js
git commit -m "Day 19: Persistent localStorage Cart Drawer and Free Shipping bar"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Saving `[object Object]` into `localStorage` because `JSON.stringify` was forgotten.  
  **Fix:** Always wrap writes in `JSON.stringify()` and reads in `JSON.parse()` inside `try / catch`.
- **Mistake:** Treating `Size: M` and `Size: L` of the same shirt as the same cart line item.  
  **Fix:** Match both `item.id === product.id && item.size === size`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Inspect `localStorage` Live:** Open Chrome DevTools → **Application** tab → expand **Local Storage** → click `http://127.0.0.1:5500`. Add a `$38.00` tee to the cart and verify `velora_cart_v1` appears as a JSON array string.
2. **Persistence Test:** Press `F5` (or `Ctrl+R`) to reload the page. Confirm the header badge still shows `Cart (1)` and opening the drawer shows the tee and `"Add $62.00 more for Free Shipping"`.
3. **Threshold & Removal Test:** Click `+` twice (subtotal `$114.00`) and confirm the bar switches to `"You unlocked Free Shipping!"` at `100%` width. Click **Remove** and confirm `velora_cart_v1` becomes `[]` and subtotal resets to `$0.00`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** A slide-out Cart Drawer with a Free Shipping Progress Bar is one of the highest-ROI upsell features clients request on Shopify—it nudges shoppers to add one more item to hit the free-shipping threshold without leaving the page.
- **3-Question Quick Quiz:**
  1. Why do we wrap `localStorage` writes in `JSON.stringify()` and reads in `JSON.parse()`?
  2. Why must `addToCart()` check both `item.id === product.id` AND `item.size === size` before incrementing quantity?
  3. Why should `loadCart()` wrap `JSON.parse(...)` inside a `try / catch` block?

<details>
<summary>Check Quiz Answers</summary>

1. `localStorage` only stores plain strings; `JSON.stringify()` converts arrays/objects into a string to save, and `JSON.parse()` converts them back into live JS data.
2. Size `M` and Size `L` of the same product are distinct line items; matching only `id` would merge different sizes together.
3. If `localStorage` contains corrupted or invalid JSON, `JSON.parse()` throws an error—`try / catch` lets the store fall back safely to an empty cart `[]` instead of crashing.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Clicking Add to Cart opens the Cart Drawer, increments the header badge, updates `$100` Free Shipping progress, and persists in `localStorage`. | Add 2 items at `1280px`, adjust quantities, refresh the page, and confirm cart state persists. |
| **Mobile (375px)** | Cart Drawer fits `375px` width cleanly with accessible `-`/`+`/`Remove` buttons and scrollable item list. | Open the Cart Drawer at `375px` with 3+ items and test quantity/remove controls. |
| **Edge / Error Case** | Corrupted/empty `localStorage` cart key falls back to `[]` safely, and removing the last item shows an empty cart state (`$0.00`). | Set `localStorage` cart value to invalid JSON in DevTools Application tab, reload, and verify graceful fallback. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 19: Add interactive Cart Drawer with localStorage persistence"
```

#### 6. End-of-Day Checklist
- [ ] Built `velora-frontend/js/cart.js` with full CRUD operations + `localStorage` persistence.
- [ ] Cart Drawer slides open on Add to Cart and updates header badge count.
- [ ] Quantity `-` / `+` / `Remove` work and persist across page refreshes.
- [ ] Added Free Shipping progress bar (`$100` threshold).
- [ ] Committed Day 19 work to Git.

---

### Day 20 — Connecting Everything & Code Cleanup

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 on multi-page JS app shells, URL query parameters (`URLSearchParams`), and defensive DOM guards (`if (el)`).
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams).
- **1:00–2:40 (100m) — Build:** Link product cards on `index.html` to `product.html?id=${p.id}`, dynamically populate `product.html` from `products.json` using `URLSearchParams`, and share the Cart Drawer + Header Badge across both pages.
- **2:40–3:20 (40m) — Solo Practice:** Add **Keyboard `Escape` Support** to close open Mobile or Cart drawers and restore focus to the trigger button.
- **3:20–3:45 (25m) — Debug & Test:** Click from `index.html` → `product.html?id=vlr-001` → pick Size `L` + Qty `2` → Add to Cart → navigate back to `index.html` and confirm Cart matches. Zero console errors on both pages!
- **3:45–4:00 (15m) — Document & Git Commit:** Remove leftover `console.log`s and commit Day 20 multi-page integration to Git.

**Files & Tools Needed Today:**
- **Files Edited:** `velora-frontend/js/render.js`, `velora-frontend/product.html`, `velora-frontend/index.html`, `velora-frontend/js/app.js`
- **Browser & DevTools:** Chrome via Live Server (`index.html` and `product.html?id=vlr-001`) → DevTools **Console**
- **Docs:** [MDN URLSearchParams](https://developer.mozilla.org/en-US/docs/Web/API/URLSearchParams)

#### 1. Plain-English Explanation & Key Terms Glossary
- **Why Refactoring Matters:**  
  After building features fast for 5 days, code often has duplicate functions, dead `console.log`s, or scripts that only work on `index.html` and throw `Cannot read properties of null` errors on `product.html`.
- **Shared App Shell:**  
  Both `index.html` and `product.html` share the **Header**, **Mobile Drawer**, and **Cart Drawer**. Guarding page-specific DOM lookups (`if (gridEl) { ... }`) ensures zero JS errors on every page.

**Key Terms Glossary:**
- **`URLSearchParams`:** Built-in browser API for reading query string parameters like `?id=vlr-001`.
- **DOM Guard:** Checking `if (element)` before attaching listeners so scripts don't crash on other pages.
- **Focus Restoration:** Returning keyboard focus back to the button that opened a drawer when the user presses `Escape`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Card on index.html] --> [Navigate to product.html?id=vlr-001]
  --> [if (gridEl) skipped safely] --> [if (pdpForm) reads URLSearchParams("id")] --> [Renders Product!]
```
Think of **DOM Guards** (`if (gridEl)`) like checking which room you walked into before flipping a light switch: if `app.js` runs on `product.html`, it won't crash trying to touch `#product-grid` because that switch only exists in the `index.html` room. Meanwhile, `URLSearchParams` reads the `?id=vlr-001` nametag on the URL so `product.html` knows which garment to display.

#### 2. Real Example / Code / Exact Clicks
```javascript
// Clean guard pattern in velora-frontend/js/app.js
const gridEl = document.querySelector("#product-grid");
if (gridEl) {
  initCatalogPage();
}

const pdpForm = document.querySelector("#pdp-add-form");
if (pdpForm) {
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id") || "vlr-001";
  initProductPage(productId);
}
```

**Line-by-Line Plain-English Walkthrough:**
- `const gridEl = document.querySelector("#product-grid"); if (gridEl) { initCatalogPage(); }`: Looks for the catalog grid; only runs catalog setup if we are actually on `index.html` where `#product-grid` exists.
- `if (pdpForm) { ... }`: Only runs Product Detail Page logic if `#pdp-add-form` exists (meaning we are on `product.html`).
- `new URLSearchParams(window.location.search)`: Parses the `?id=vlr-001` part of the browser's current URL into an easy-to-read lookup object.
- `params.get("id") || "vlr-001"`: Grabs the `id` value from the URL, or falls back to `"vlr-001"` if someone visits `product.html` without `?id=`.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Update `velora-frontend/js/render.js` so each card's image and title link to `./product.html?id=${p.id}`:
   ```javascript
   import { formatMoney } from "./data/products.js";

   export function renderProductGrid(container, products) {
     if (!products.length) {
       container.innerHTML = `<p class="empty-state">No VELORA pieces match that filter.</p>`;
       return;
     }

     container.innerHTML = products
       .map(
         (p) => `
         <div class="card-slot">
           <article class="product-card" data-product-id="${p.id}">
             <a href="./product.html?id=${p.id}" class="product-card__media">
               <img class="product-card__img" src="${p.image}" alt="${p.title}" loading="lazy" />
               ${p.compareAtPrice ? `<span class="badge badge--sale product-card__badge">Sale</span>` : ""}
             </a>
             <div class="product-card__body">
               <h3 class="product-card__title">
                 <a href="./product.html?id=${p.id}">${p.title}</a>
               </h3>
               <p class="product-card__price">${formatMoney(p.price)}</p>
               <button type="button" class="btn-primary" data-add-to-cart="${p.id}">
                 Add to Cart
               </button>
             </div>
           </article>
         </div>`
       )
       .join("");
   }
   ```
2. Copy the `#cart-drawer` `<aside>` markup into `velora-frontend/product.html` right before `<script type="module" src="./js/app.js"></script>`.
3. In `velora-frontend/js/app.js`, implement `initProductPage(productId)` guarded by `if (pdpForm)`:
   ```javascript
   async function initProductPage(productId) {
     const products = await fetchProducts();
     const product = products.find((p) => p.id === productId) || products[0];
     document.querySelector("#pdp-title").textContent = product.title;
     document.querySelector(".pdp-price").textContent = formatMoney(product.price);
     const firstSlideImg = document.querySelector(".gallery-slide img");
     if (firstSlideImg) {
       firstSlideImg.src = product.image;
       firstSlideImg.alt = product.title;
     }

     let selectedSize = product.sizes[0] || "M";
     let selectedQty = 1;

     pdpForm.addEventListener("variant:change", (e) => { selectedSize = e.detail.size; });
     pdpForm.addEventListener("quantity:change", (e) => { selectedQty = e.detail.quantity; });
     pdpForm.addEventListener("submit", (e) => {
       e.preventDefault();
       cart = addToCart(cart, product, selectedSize, selectedQty);
       renderCartDrawer();
       setCartDrawer(true);
     });
   }
   ```
4. Remove any unused CSS classes or leftover `console.log` debugging lines across `js/`.

**Expected Output / How to Verify It Worked:**
- Clicking any product card on `index.html` opens `product.html?id=...` displaying that specific product's title, price, and photo.
- Adding Size `L`, Qty `2` on `product.html` updates the Cart Drawer, and returning to `index.html` shows the exact same cart items.
- Zero Console errors on both `index.html` and `product.html`.

#### 3b. Exact Expected Terminal / Browser Output
Navigating from `index.html` to `product.html?id=vlr-006` and adding Size `40`, Qty `2`:
```text
# Browser URL
http://127.0.0.1:5500/product.html?id=vlr-006

# Browser PDP & Cart Drawer
Heading: VELORA Leather Chelsea Boots | Price: $195.00
Cart Drawer opens -> "Size: 40 · $195.00" | Qty: 2 | Subtotal: $390.00
DevTools Console (both pages): 0 errors
```

#### 4. 40-Minute Solo Practice Challenge
Add **Keyboard `Escape` Support** for accessibility: pressing the `Escape` key closes whichever drawer is currently open (Mobile Menu Drawer or Cart Drawer) and returns focus (`triggerBtn.focus()`) to the button that opened it.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this focus-restoring `Escape` handler to `velora-frontend/js/app.js`:

```javascript
let lastTriggerEl = null;

function openDrawerWithFocus(openFn, triggerEl) {
  lastTriggerEl = triggerEl || document.activeElement;
  openFn(true);
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  const mobileOpen = mobileDrawer?.classList.contains("is-open");
  const cartOpen = cartDrawer?.classList.contains("is-open");

  if (mobileOpen) setMobileDrawer(false);
  if (cartOpen) setCartDrawer(false);

  if ((mobileOpen || cartOpen) && lastTriggerEl instanceof HTMLElement) {
    lastTriggerEl.focus();
    lastTriggerEl = null;
  }
});
```

Commit your Day 20 changes:
```bash
cd velora-frontend
git add index.html product.html js/render.js js/app.js
git commit -m "Day 20: Multi-page URLSearchParams PDP, shared cart, and Escape focus restore"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** `Cannot read properties of null (reading 'addEventListener')` on `product.html` because `#product-grid` doesn't exist there.  
  **Fix:** Always check `if (el)` before attaching page-specific listeners.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Console Error Check on Both Pages:** Open DevTools **Console** on `index.html` (must show 0 red errors), then click a product card to open `product.html?id=vlr-006` (Chelsea Boots) and confirm 0 red errors there too.
2. **Cross-Page Cart Sync:** On `product.html?id=vlr-006`, choose Size `41`, Qty `2`, click **Add to Cart**. Navigate back to `index.html` and click the Cart icon—verify the boots (`Size 41 × 2`) are still in the drawer.
3. **Keyboard `Escape` Test:** Click the Cart button to open `#cart-drawer`, press the `Escape` key, and confirm the drawer closes and the focus outline returns to the Cart button.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Real Shopify themes run a shared `global.js` across Homepage, Collection, Product, and Cart pages. Guarding page-specific selectors (`if (el)`) prevents `Cannot read properties of null` crashes that silently break Add to Cart or tracking scripts on other templates.
- **3-Question Quick Quiz:**
  1. Why does `document.querySelector("#product-grid").addEventListener(...)` crash on `product.html` if not guarded?
  2. How does `new URLSearchParams(window.location.search).get("id")` help `product.html` know which product to display?
  3. Why should pressing `Escape` in an open Cart Drawer also restore focus to the button that opened it?

<details>
<summary>Check Quiz Answers</summary>

1. `#product-grid` only exists on `index.html`; on `product.html`, `querySelector("#product-grid")` returns `null`, and calling `.addEventListener` on `null` throws a TypeError.
2. It extracts the `id` query parameter from URLs like `product.html?id=vlr-006` so JS can look up and render that exact product.
3. Without focus restoration, keyboard-only users lose their place on the page when a modal/drawer closes; returning focus to the trigger button keeps navigation predictable.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Clicking a card on `index.html` opens `product.html?id=...` with that product's data, and cart state stays synced across both pages. | Click a product on `index.html`, add it on `product.html`, and navigate back with zero Console errors. |
| **Mobile (375px)** | Deep-linked `product.html?id=...` and shared Cart Drawer work smoothly at `375px`. | Navigate `index.html` → `product.html?id=...` → Cart Drawer in `375px` mode. |
| **Edge / Error Case** | Missing or invalid `?id=` parameter shows a friendly fallback instead of crashing, and `Escape` closes open drawers and restores focus. | Visit `product.html?id=invalid-id` and also press `Escape` while the Cart Drawer is open. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 20: Connect product routing, shared cart, and Escape focus"
```

#### 6. End-of-Day Checklist
- [ ] Clicking any product card on `index.html` opens `product.html?id=...` with that product's data.
- [ ] Adding to cart works from both `index.html` and `product.html` using the same `localStorage` cart.
- [ ] Zero console errors on both pages.
- [ ] `Escape` key closes open drawers and restores focus cleanly.
- [ ] Committed Day 20 work to Git.

---

### Day 21 — Week 3 Review & Frontend Milestone

#### 0. 4-Hour Daily Schedule
- **0:00–0:40 (40m) — Learn:** Read Section 1 to connect everything you built in Phase 02 to how Shopify themes work under the hood.
- **0:40–1:00 (20m) — Official Docs:** Skim [MDN Web Performance](https://developer.mozilla.org/en-US/docs/Learn/Performance) to review what Lighthouse measures.
- **1:00–2:40 (100m) — Build:** Run a full end-to-end shopper test across `index.html` and `product.html` on `375px` mobile and `1440px` desktop, then run **Lighthouse** (Performance, Accessibility, Best Practices) and fix any remaining warnings.
- **2:40–3:20 (40m) — Solo Practice:** Write a portfolio-grade `velora-frontend/README.md` documenting architecture, features, and Lighthouse scores.
- **3:20–3:45 (25m) — Debug & Test:** Final `git status` and clean-tree verification; confirm zero console warnings or broken assets.
- **3:45–4:00 (15m) — Document & Git Commit:** Commit your finished Phase 02 milestone (`git commit -m "Complete Phase 02: Interactive VELORA HTML/CSS/JS storefront"`).

**Files & Tools Needed Today:**
- **Files Created/Verified:** `velora-frontend/README.md`, all `velora-frontend/` files
- **Browser & DevTools:** Chrome DevTools → **Device Toolbar** (`375px` / `1440px`) + **Lighthouse** tab + **Console**
- **CLI:** `git status`, `git log -1`

#### 1. Plain-English Explanation & Key Terms Glossary
- **What You Just Accomplished:**  
  You built a real, interactive, multi-page fashion storefront from scratch using **zero frameworks**—just clean Semantic HTML, modern CSS (Flexbox, Grid, Container Queries), and modular ES2024+ JavaScript (`fetch`, `async/await`, Web Components, `localStorage`). Everything you learn in Shopify Liquid next week will feel 10× easier because you now understand how the browser actually works!

**Key Terms Glossary:**
- **Milestone Commit:** A clean, verified Git commit marking the completion of a major project phase.
- **End-to-End (E2E) Test:** Testing a complete user journey from landing on the homepage to adding variants to the cart.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Filter & Search] --> [Open product.html?id=...] --> [Pick Size & Qty] --> [Cart + F5 Persist] --> [Lighthouse & Git Commit]
```
An **End-to-End (E2E) Test** is like walking through an obstacle course from start to finish before signing your name on the trophy (`git commit`). You prove every piece—HTML skeleton, CSS layout, JS filters, Web Components, and `localStorage`—works together as one smooth store before moving on to Shopify Liquid.

#### 2. Real Example / Code / Exact Clicks
```bash
cd velora-frontend
git status
git add .
git commit -m "Complete Phase 02: Interactive VELORA HTML/CSS/JS storefront"
```

**Line-by-Line Plain-English Walkthrough:**
- `cd velora-frontend`: Moves your terminal into the static storefront project folder.
- `git status`: Lists any modified or untracked files so you never commit stray or temporary files by mistake.
- `git add .`: Stages all updated files in `velora-frontend/` for the milestone snapshot.
- `git commit -m "..."`: Permanently records your completed Phase 02 storefront in Git history.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Run an end-to-end user test on `velora-frontend/` via Live Server:
   - Filter by `Outerwear`, type `"Trench"` in search, sort `Price: Low to High`, click **Clear Filters**.
   - Click a product card to open `product.html?id=vlr-001`, pick Size `L`, set quantity to `2`, click **Add to Cart**.
   - Verify `#cart-drawer` opens, Free Shipping bar updates, refresh (`F5`), and verify cart persists.
   - Test at `375px` mobile width and `1440px` desktop width.
2. Run **Lighthouse** (DevTools → **Lighthouse** tab → **Performance**, **Accessibility**, **Best Practices**) and fix any remaining warnings.
3. Commit your finished Phase 02 project to Git:
   ```bash
   cd velora-frontend
   git add .
   git commit -m "Complete Phase 02: Interactive VELORA HTML/CSS/JS storefront"
   ```

**Expected Output / How to Verify It Worked:**
- Lighthouse Accessibility & Best Practices scores are **95+**.
- Full E2E flow works with zero console errors on desktop and mobile.
- `git log -1` shows your Phase 02 milestone commit.

#### 3b. Exact Expected Terminal / Browser Output
In Chrome DevTools **Lighthouse** and your `velora-frontend/` terminal:
```text
# Chrome DevTools -> Lighthouse (index.html & product.html)
Accessibility: 95–100   |   Best Practices: 95–100   |   Console errors: 0

# Terminal (inside velora-frontend/)
$ git log -1 --oneline
f4e8a12 Complete Phase 02: Interactive VELORA HTML/CSS/JS storefront
```

#### 4. 40-Minute Solo Practice Challenge
Write a clean `velora-frontend/README.md` documenting:
- Project architecture (folders: `data/`, `css/`, `js/components/`).
- Features built (Filters, Search, Sort, Web Components, Persistent Cart).
- Your Lighthouse scores.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `velora-frontend/README.md`:

```markdown
# VELORA — Static E-Commerce Storefront (Phase 02)

A responsive, zero-framework fashion storefront built with Semantic HTML5, modern CSS3 (Flexbox, CSS Grid, Container Queries, Scroll Snap), and modular ES2024+ JavaScript.

## Project Architecture
- `index.html` — Storefront catalog page with hero, spotlight, filters, and drawers
- `product.html` — 2-column Product Detail Page (PDP) populated via `URLSearchParams`
- `css/styles.css` — Design tokens (`:root`), mobile-first layout, `@container` rules, and drawers
- `data/products.json` — 12-product VELORA fashion catalog loaded via `fetch()`
- `js/api.js` — Async `fetchProducts()` helper with HTTP status validation
- `js/render.js` — Dynamic product grid renderer
- `js/cart.js` — `localStorage`-persisted cart state (`velora_cart_v1`)
- `js/components/` — Native Web Components (`<velora-variant-picker>`, `<velora-quantity-selector>`, `<velora-announcement-bar>`)
- `js/app.js` — Page-guarded initialization, event delegation, and keyboard `Escape` support

## Key Features
- Live category filtering, keyword search, price sorting, results counter, and Clear Filters
- Skeleton loading state & network error retry UI
- Native Web Components emitting `CustomEvent`s
- Slide-out Cart Drawer with `$100` Free Shipping progress bar and `localStorage` persistence

## Lighthouse Verification
- **Performance:** 98
- **Accessibility:** 98
- **Best Practices:** 100
```

Commit `README.md`:
```bash
cd velora-frontend
git add README.md
git commit -m "Day 21: Add portfolio README for velora-frontend"
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Skipping the Git commit before starting Phase 03.  
  **Fix:** Always commit milestones so you have a clean portfolio project to show clients or employers.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Lighthouse Audit (Incognito):** Open an **Incognito** Chrome window (so browser extensions don't skew results), visit `http://127.0.0.1:5500/index.html`, open DevTools → **Lighthouse** → check **Performance**, **Accessibility**, **Best Practices** → click **Analyze page load**. Confirm Accessibility & Best Practices are **95+**.
2. **Responsive Overflow Check:** In DevTools **Device Toolbar** (`Ctrl+Shift+M`), set width to `375px`, scroll down the entire page, and confirm there is no horizontal scrollbar.
3. **Final Git Cleanliness:** Run `git status` and `git log -1` in `velora-frontend/` to confirm `nothing to commit, working tree clean` and your Phase 02 milestone commit is recorded.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Shipping a clean, documented, Lighthouse-audited codebase proves to agencies and freelance clients that you test end-to-end flows on mobile and desktop instead of handing over untested code.
- **3-Question Quick Quiz:**
  1. Why should you run Chrome **Lighthouse** in an Incognito window?
  2. What does `git status` returning `"nothing to commit, working tree clean"` confirm?
  3. Which three browser APIs/patterns from Phase 02 map directly to how modern Shopify themes like Horizon work?

<details>
<summary>Check Quiz Answers</summary>

1. Running Lighthouse in Incognito prevents installed Chrome extensions from injecting scripts or styles that skew Performance and Best Practices scores.
2. All changes have been committed to Git history with no untracked or uncommitted files left behind.
3. Native **Web Components (`customElements`)**, **`fetch()` / `async-await`**, and **Event Delegation / CSS custom properties**.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| **Desktop (1280px+)** | Full end-to-end flow (Filter → Product Page → Variant/Qty → Cart → Reload) runs with zero Console errors and Lighthouse Accessibility 95+. | Complete the full user journey at `1280px` and run Lighthouse on `index.html` and `product.html`. |
| **Mobile (375px)** | Complete mobile shopping flow works with zero horizontal overflow and responsive Cart/Menu drawers. | Run the same end-to-end flow in DevTools at `375px`. |
| **Edge / Error Case** | Cleared `localStorage` + offline fetch retry + invalid `?id=` all degrade gracefully without uncaught JS errors. | Test cleared `localStorage`, offline retry, and invalid `?id=` with DevTools Console open. |

**Before You Commit:**
```bash
git status
git add .
git commit -m "Day 21: Complete Week 3 frontend milestone and README"
```

#### 6. End-of-Day Checklist
- [ ] Full end-to-end shopping flow tested on desktop and mobile.
- [ ] Zero console errors and Lighthouse Accessibility 95+.
- [ ] Wrote `velora-frontend/README.md`.
- [ ] Committed Phase 02 (`velora-frontend/`) to Git and ready for **Phase 03: Shopify Liquid & Theme Architecture**.
