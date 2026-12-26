# Week 09 — Collection, Search, Supporting Pages & Refactoring (Days 57–63)

**Phase 04 · Goal:** Build VELORA's Collection page (Search & Discovery storefront filtering + sorting + Load More + Quick View + Quick Add), Search results page, About/Contact/FAQ/Blog/Article templates, custom 404 page, and refactor duplicated code into upgrade-safe snippets before Phase 04 QA.  
**Official Docs:** [Storefront Filtering](https://shopify.dev/docs/storefronts/themes/navigation-search/filtering/storefront-filtering) · [Pagination](https://shopify.dev/docs/api/liquid/tags/paginate)

---

### Day 57 — Storefront Filtering (`collection.filters`) & Sorting (`sort_by`)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand Shopify's native Storefront Filtering (`collection.filters`), filter types (`list`, `boolean`, `price_range`), `value.count`, and combining Filters + `sort_by` in a single `<form method="get">`.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Storefront Filtering* and `collection.sort_options` documentation.
- **01:00–02:40 (100m) — Build:** Configure Availability, Price, Color, and Size filters in the **Shopify Search & Discovery** app, then build `sections/velora-main-collection.liquid` with filters, sorting, and a 4-column paginated product grid.
- **02:40–03:20 (40m) — Solo Practice:** Render **Active Filter Pills** above the product grid (`filter.active_values` with `value.url_to_remove`) plus a `"Clear all"` link (`collection.url`).
- **03:20–03:45 (25m) — Debug & Test:** Test combining a Size filter + Price range + `sort_by=price-ascending` and verify the URL query string and product grid update accurately.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 57 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-main-collection.liquid` (create), `templates/collection.json` (edit via Theme Editor)
- **Shopify Admin:** **Apps → Search & Discovery → Filters** (enable Availability, Price, Color, Size) and **Online Store → Themes → Customize → Collections → Default collection**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/storefronts/themes/navigation-search/filtering/storefront-filtering

#### 1. Plain-English Explanation & Key Terms Glossary
When a collection has 60 items, shoppers want to filter by **Size**, **Color**, or **Price** and sort by **Price: Low to High** or **Newest**.
- **Shopify Search & Discovery App:** Free official Shopify app where merchants choose which product options and metafields become storefront filters.
- **`collection.filters`:** Liquid automatically gives you every active filter, its values, and how many products match (`value.count`)! When the shopper submits the filter `<form method="get">`, Shopify reloads or updates the URL with `?filter.v.option.size=M&sort_by=price-ascending` and returns the filtered `collection.products`.
- **One Form Rule:** Always keep both Filter inputs and the Sort `<select name="sort_by">` inside the **same** `<form>`. That way, changing the sort order preserves all checked filters!

**Key Terms Glossary:**
- **Storefront Filtering (`collection.filters`):** Shopify's built-in server-side filtering system configured via Search & Discovery.
- **`value.param_name` / `value.value`:** Exact URL query parameter name and value provided by Shopify for each filter checkbox (e.g., `filter.v.option.size=M`).
- **`collection.sort_options`:** Array of valid sort choices (`manual`, `best-selling`, `price-ascending`, `price-descending`, `created-descending`).
- **`{% paginate collection.products by 12 %}`:** Liquid tag that slices large collections into pages of 12 items and exposes the `paginate` object.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopper checks Size: M + selects Sort: Low to High]
        │  (both live inside ONE <form method="get">)
        ▼
[Browser builds URL: ?filter.v.option.size=M&sort_by=price-ascending]
        │
        ▼
[Shopify Server filters & sorts collection.products] --> [Renders matching grid + counts]
```
Think of `collection.filters` + `sort_by` like ordering at a sandwich counter using **one** order slip: if you write "no tomatoes" (Filter) and "cut in half" (Sort) on the same slip, the kitchen gets both instructions together. If you used two separate slips, handing over the second slip would make them forget the first one!

#### 2. Real Example / Code / Exact Clicks
**Collection Filter, Sort & Grid (`sections/velora-main-collection.liquid`):**
```liquid
<section class="velora-collection page-width">
  <div class="velora-collection__top">
    <div>
      <h1>{{ collection.title | escape }}</h1>
      {% if collection.description != blank %}
        <div class="velora-collection__desc">{{ collection.description }}</div>
      {% endif %}
    </div>
    <p class="velora-collection__count">{{ collection.products_count }} products</p>
  </div>

  <form id="VeloraFilterForm" class="velora-filters" method="get">
    <div class="velora-filters__groups">
      {% for filter in collection.filters %}
        <details class="velora-filter-group">
          <summary class="velora-filter-group__summary">
            <span>{{ filter.label | escape }}</span>
            {% if filter.active_values.size > 0 %}
              <span class="velora-filter-badge">{{ filter.active_values.size }}</span>
            {% endif %}
          </summary>
          <div class="velora-filter-group__body">
            {% case filter.type %}
              {% when 'list' or 'boolean' %}
                {% for value in filter.values %}
                  <label class="velora-filter-check">
                    <input
                      type="checkbox"
                      name="{{ value.param_name }}"
                      value="{{ value.value | escape }}"
                      {% if value.active %}checked{% endif %}
                      {% if value.count == 0 and value.active == false %}disabled{% endif %}
                    >
                    <span>{{ value.label | escape }} ({{ value.count }})</span>
                  </label>
                {% endfor %}
              {% when 'price_range' %}
                <div class="velora-price-range">
                  <label>
                    Min
                    <input
                      type="number"
                      name="{{ filter.min_value.param_name }}"
                      value="{{ filter.min_value.value | money_without_currency | replace: ',', '' }}"
                      min="0"
                      placeholder="0"
                    >
                  </label>
                  <label>
                    Max
                    <input
                      type="number"
                      name="{{ filter.max_value.param_name }}"
                      value="{{ filter.max_value.value | money_without_currency | replace: ',', '' }}"
                      min="0"
                      placeholder="{{ filter.range_max | money_without_currency | replace: ',', '' }}"
                    >
                  </label>
                </div>
            {% endcase %}
          </div>
        </details>
      {% endfor %}
    </div>

    <div class="velora-filters__actions">
      <div class="velora-sort">
        <label for="VeloraSortBy">Sort by:</label>
        <select id="VeloraSortBy" name="sort_by" onchange="this.form.submit()">
          {% assign current_sort = collection.sort_by | default: collection.default_sort_by %}
          {% for option in collection.sort_options %}
            <option value="{{ option.value }}" {% if option.value == current_sort %}selected{% endif %}>
              {{ option.name | escape }}
            </option>
          {% endfor %}
        </select>
      </div>
      <button type="submit" class="velora-btn velora-btn--outline">Apply Filters</button>
    </div>
  </form>

  {% paginate collection.products by section.settings.products_per_page %}
    <div class="velora-collection__grid" data-product-grid>
      {% for product in collection.products %}
        {% render 'velora-product-card', card_product: product, show_quick_add: true %}
      {% else %}
        <p>No products match your selected filters. <a href="{{ collection.url }}">Reset filters</a>.</p>
      {% endfor %}
    </div>
  {% endpaginate %}
</section>

{% stylesheet %}
  .velora-collection { padding-block: 2.5rem 4rem; }
  .velora-collection__top { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
  .velora-filters { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; padding-block: 1rem; border-top: 1px solid #e5e5e5; border-bottom: 1px solid #e5e5e5; margin-bottom: 2rem; }
  .velora-filters__groups { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  .velora-filter-group { position: relative; }
  .velora-filter-group__summary { list-style: none; cursor: pointer; padding: 0.5rem 0.85rem; border: 1px solid #d4d4d4; border-radius: 4px; display: inline-flex; align-items: center; gap: 0.4rem; min-height: 44px; }
  .velora-filter-group__body { position: absolute; top: calc(100% + 4px); left: 0; z-index: 20; min-width: 220px; background: #fff; border: 1px solid #e5e5e5; border-radius: 6px; padding: 0.85rem; box-shadow: 0 10px 24px rgba(0,0,0,0.08); display: grid; gap: 0.5rem; }
  .velora-filter-check { display: flex; align-items: center; gap: 0.5rem; cursor: pointer; }
  .velora-filters__actions { display: flex; align-items: center; gap: 0.75rem; }
  .velora-collection__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.5rem; }
  @media (max-width: 989px) { .velora-collection__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; } }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Main Collection",
  "settings": [
    { "type": "range", "id": "products_per_page", "label": "Products per page", "min": 4, "max": 24, "step": 4, "default": 12 }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `<form id="VeloraFilterForm" method="get">`: Submitting with `method="get"` puts every checked filter and sort choice into the URL query string (`?filter...&sort_by=...`) so shoppers can bookmark or share filtered links.
- `{% for filter in collection.filters %}`: Loops through all filters you enabled in the Search & Discovery app.
- `{% case filter.type %}`: Handles checkbox filters (`list`, `boolean`) separately from Min/Max number inputs (`price_range`).
- `name="{{ value.param_name }}" value="{{ value.value | escape }}"`: Uses Shopify's exact parameter names so the server knows how to filter `collection.products`.
- `{% if value.count == 0 and value.active == false %}disabled{% endif %}`: Greys out filter options that have 0 matching products so shoppers don't hit empty dead ends.
- `| money_without_currency | replace: ',', ''`: Strips currency symbols and commas so `<input type="number">` accepts clean numbers like `120.00`.
- `<select id="VeloraSortBy" name="sort_by" onchange="this.form.submit()">`: Lives inside the *same* `<form>` as the filters and auto-submits when changed so active filters aren't lost.
- `{% paginate collection.products by section.settings.products_per_page %}`: Slices the collection into pages (e.g., 12 per page) controlled by the Theme Editor slider.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Apps → Search & Discovery → Filters**, click **Edit filters** and enable **Availability**, **Price**, **Color**, and **Size**, then click **Save**.
2. Create `sections/velora-main-collection.liquid` and paste the complete code from Section 2 above.
3. Run `shopify theme dev`, open **Customize → Collections → Default collection**, click **Add section → VELORA Main Collection** (and hide the default collection grid), then click **Save**.
4. Visit a collection in the preview, check a Size filter, click **Apply Filters**, and change **Sort by** to **Price, low to high**.

**Expected Output / How to Verify It Worked:**
- The URL updates to include `?filter.v.option.size=...&sort_by=price-ascending`.
- Product count and grid cards update immediately to show only matching items in ascending price order.

#### 3b. Exact Expected Terminal / Browser Output
**Browser Address Bar & Rendered Screen:**
```text
URL: https://127.0.0.1:9292/collections/all?filter.v.option.size=M&sort_by=price-ascending

Top bar:   "All Products"   |   "14 products"
Filter UI: [Size (1)]  [Price]  [Availability]   Sort by: [Price, low to high ▾]
Grid:      [Linen Camp Shirt — $68.00]  [Linen Pleated Trouser — $94.00] ...
```
**Terminal (`shopify theme check`):**
```text
Checking theme files...
0 errors, 0 warnings in sections/velora-main-collection.liquid
```

#### 4. 40-Minute Solo Practice Challenge
Render **Active Filter Pills** above `[data-product-grid]` (looping over `collection.filters` → `filter.active_values`) with an `✕` link pointing to `value.url_to_remove`, plus a `"Clear all"` link pointing to `collection.url` (only visible when at least 1 filter is active).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `sections/velora-main-collection.liquid`, add this block right above `{% paginate collection.products by section.settings.products_per_page %}`:

```liquid
  {% liquid
    assign has_active_filters = false
    for filter in collection.filters
      if filter.active_values.size > 0
        assign has_active_filters = true
        break
      endif
      if filter.type == 'price_range' and filter.min_value.value != blank or filter.max_value.value != blank
        assign has_active_filters = true
        break
      endif
    endfor
  %}

  {% if has_active_filters %}
    <div class="velora-active-filters" aria-label="Active filters">
      {% for filter in collection.filters %}
        {% for value in filter.active_values %}
          <a href="{{ value.url_to_remove }}" class="velora-filter-pill">
            <span>{{ filter.label | escape }}: {{ value.label | escape }}</span>
            <span aria-hidden="true">✕</span>
          </a>
        {% endfor %}
        {% if filter.type == 'price_range' %}
          {% if filter.min_value.value != blank or filter.max_value.value != blank %}
            <a href="{{ filter.url_to_remove }}" class="velora-filter-pill">
              <span>
                {{ filter.min_value.value | default: 0 | money }} – {{ filter.max_value.value | default: filter.range_max | money }}
              </span>
              <span aria-hidden="true">✕</span>
            </a>
          {% endif %}
        {% endif %}
      {% endfor %}
      <a href="{{ collection.url }}" class="velora-clear-all">Clear all</a>
    </div>
  {% endif %}
```

2. Add these styles inside `{% stylesheet %} ... {% endstylesheet %}`:

```css
  .velora-active-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; margin-bottom: 1.5rem; }
  .velora-filter-pill {
    display: inline-flex; align-items: center; gap: 0.4rem;
    padding: 0.35rem 0.75rem; border: 1px solid #d4d4d4; border-radius: 999px;
    text-decoration: none; color: #111; font-size: 0.85rem; background: #fafafa;
  }
  .velora-clear-all { font-size: 0.85rem; color: #111; margin-left: 0.5rem; }
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Putting the Sort `<select>` in a separate `<form>` from the Filters.  
  **Fix:** Keep Filters and Sort inside **one** `<form>` so changing Sort doesn't wipe out active Filters!
- **Mistake:** Formatting `price_range` inputs with commas (e.g., `1,000.00`), which breaks `<input type="number">`.  
  **Fix:** Strip commas with `| money_without_currency | replace: ',', ''`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `sections/velora-main-collection.liquid`.
2. **Combined Filter + Sort Test:** On a collection page in `shopify theme dev`, check a **Size** filter, enter a **Max** price, click **Apply Filters**, then change **Sort by** to **Price, low to high**. Inspect the address bar and confirm both `filter.*` and `sort_by=price-ascending` remain in the URL.
3. **Pill Removal Test:** Click the `✕` on one active filter pill and confirm only that filter is removed while the others stay active; then click **Clear all** and confirm the URL resets cleanly to `collection.url`.
4. **Responsive Grid Check:** At `375px` in **DevTools**, confirm the product grid switches from 4 columns to 2 columns with zero horizontal overflow.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Native Shopify Search & Discovery filtering replaces expensive \$30–\$100/month filter apps while keeping URLs shareable and SEO-friendly, which is a huge selling point for growing apparel brands.
- **3-Question Quick Quiz:**
  1. Why must the filter checkboxes and the `sort_by` `<select>` live inside the **same** `<form method="get">`?
  2. Why do we strip commas (`| money_without_currency | replace: ',', ''`) on `price_range` `<input type="number">` fields?
  3. What does `{% if value.count == 0 and value.active == false %}disabled{% endif %}` prevent?

<details>
<summary>Check Quiz Answers</summary>

1. So changing the sort dropdown submits all active filter parameters together instead of wiping out the shopper's checked filters.
2. HTML `<input type="number">` rejects formatted strings with commas (like `1,000.00`) and clears the value.
3. It prevents shoppers from clicking filter options that have 0 matching products and hitting an empty grid.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | 4-column product grid renders; combining Size + Price filters and `sort_by=price-ascending` updates URL and grid together. | Check Size + Max Price, click **Apply Filters**, switch **Sort by**, and verify both `filter.*` and `sort_by` stay in the URL. |
| Mobile (`375px`) | Product grid collapses to 2 columns with zero horizontal overflow; filter groups and active filter pills wrap cleanly. | Open DevTools (`375×812`), toggle filters and remove a pill, and verify `document.documentElement.scrollWidth <= window.innerWidth`. |
| Edge / Error Case | Filter options with `value.count == 0` render `disabled`; price inputs strip commas so `<input type="number">` never clears. | Filter to a narrow price range, inspect `0`-count checkboxes (`disabled`), and click **Clear all** to reset to `collection.url`. |

```bash
git status
git add .
git commit -m "Day 57: Add storefront filtering, sorting, and active filter pills"
```

#### 6. End-of-Day Checklist
- [ ] Configured filters in Shopify Search & Discovery.
- [ ] Built `sections/velora-main-collection.liquid` with `collection.filters`, `sort_by`, and active filter pills.

---

### Day 58 — "Load More" Pagination, Quick View Modal & 1-Click Quick Add

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand `paginate.next.url`, `DOMParser` for appending server-rendered HTML cards cleanly, and `<dialog>` Quick View patterns.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's `paginate` object (`paginate.next`, `paginate.items`, `paginate.current_page`) docs.
- **01:00–02:40 (100m) — Build:** Wire async **Load More** pagination in `sections/velora-main-collection.liquid`, add 1-click **Quick Add** and **Quick View** triggers to `snippets/velora-product-card.liquid`, and build `#VeloraQuickView`.
- **02:40–03:20 (40m) — Solo Practice:** Add a live progress indicator above Load More (`"Showing 12 of 36 products"`) that updates after each append.
- **03:20–03:45 (25m) — Debug & Test:** Temporarily set `products_per_page` to `4`, click Load More until all items load, and verify the button removes itself on the last page.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 58 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-main-collection.liquid` (edit), `snippets/velora-product-card.liquid` (edit/create), `snippets/velora-quick-view.liquid` (create), `layout/theme.liquid` (edit)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Theme Editor (**Customize → Collections → Default collection**), Chrome DevTools (**Network** + **Console**)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/paginate

#### 1. Plain-English Explanation & Key Terms Glossary
- **Pagination vs. Load More:** Traditional pagination (`1 2 3 Next`) replaces the entire page. **"Load More"** fetches `paginate.next.url` in the background, parses the HTML with `DOMParser`, and *appends* the next 12 product cards to `[data-product-grid]`!
- **Quick Add:** A `+ Quick Add` button on a 1-variant product card adds the default variant straight to `/cart/add.js` in 1 click.
- **Quick View:** Opens a `<dialog>` modal showing the product photo, price, and variant picker without leaving the collection page.

**Key Terms Glossary:**
- **`DOMParser().parseFromString(html, 'text/html')`:** Browser API that safely turns a fetched HTML string into a queryable DOM document without inserting it into the live page.
- **`paginate.next.url`:** Shopify Liquid property containing the URL for page 2, 3, etc. (blank on the final page).
- **Quick Add vs. Quick View:** Quick Add submits immediately for single-variant items; Quick View opens a modal when the shopper must pick Color/Size first.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click "Load More"] --> [fetch(paginate.next.url)] --> [DOMParser reads Page 2 HTML]
                                                               │
        ┌──────────────────────────────────────────────────────┘
        ▼
[Pluck [data-product-grid] > * cards] --> [Append to live grid] --> [Hide button if no next page]
```
Imagine reading a comic book where, instead of flipping to a new page and losing your place, clicking "Load More" tapes the next strip of panels right onto the bottom of the one you're holding. `DOMParser` is like a pair of scissors that cuts out only the new product cards from Page 2's HTML and glues them onto your current grid!

#### 2. Real Example / Code / Exact Clicks
**A. Async Load More Button (inside `{% paginate %}` in `sections/velora-main-collection.liquid`):**
```liquid
{% if paginate.next %}
  <div class="velora-load-more-wrap">
    <button
      type="button"
      class="velora-btn velora-btn--outline"
      data-load-more
      data-next-url="{{ paginate.next.url }}"
      data-total-items="{{ paginate.items }}"
    >
      Load More Products
    </button>
  </div>
{% endif %}

<script>
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-load-more]');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    btn.textContent = 'Loading...';
    try {
      const html = await (await fetch(btn.dataset.nextUrl)).text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const newCards = doc.querySelectorAll('[data-product-grid] > *');
      const grid = document.querySelector('[data-product-grid]');
      newCards.forEach((card) => grid.appendChild(card));

      const nextBtn = doc.querySelector('[data-load-more]');
      if (nextBtn) {
        btn.dataset.nextUrl = nextBtn.dataset.nextUrl;
        btn.disabled = false;
        btn.textContent = 'Load More Products';
      } else {
        btn.closest('.velora-load-more-wrap')?.remove();
      }
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Try Again';
    }
  });
</script>
```

**B. Complete Product Card Snippet (`snippets/velora-product-card.liquid`):**
```liquid
{%- comment -%}
  Accepts:
  - card_product: {Object} Shopify Product object
  - show_quick_add: {Boolean} Show Quick Add / Quick View button (optional)
{%- endcomment -%}
{%- if card_product and card_product != empty -%}
  <article class="velora-product-card">
    <a href="{{ card_product.url }}" class="velora-product-card__img-wrap">
      {%- if card_product.featured_media -%}
        {{
          card_product.featured_media
          | image_url: width: 720
          | image_tag:
            loading: 'lazy',
            widths: '360, 540, 720',
            sizes: '(max-width: 989px) 50vw, 25vw',
            class: 'velora-product-card__img',
            alt: card_product.featured_media.alt | default: card_product.title | escape
        }}
      {%- else -%}
        {{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}
      {%- endif -%}
      {% render 'velora-product-badges', product: card_product %}
    </a>

    <div class="velora-product-card__info">
      <h3 class="velora-product-card__title">
        <a href="{{ card_product.url }}">{{ card_product.title | escape }}</a>
      </h3>
      <p class="velora-product-card__price">
        {%- if card_product.compare_at_price > card_product.price -%}
          <s>{{ card_product.compare_at_price | money }}</s>
        {%- endif -%}
        <span>{{ card_product.price | money }}</span>
      </p>

      {%- if show_quick_add -%}
        {%- if card_product.has_only_default_variant -%}
          <form data-velora-product-form>
            <input type="hidden" name="id" value="{{ card_product.selected_or_first_available_variant.id }}">
            <button
              type="submit"
              class="velora-btn velora-btn--outline velora-product-card__cta"
              data-add-to-cart
              {% unless card_product.available %}disabled{% endunless %}
            >
              {%- if card_product.available -%}+ Quick Add{%- else -%}Sold Out{%- endif -%}
            </button>
          </form>
        {%- else -%}
          <button
            type="button"
            class="velora-btn velora-btn--outline velora-product-card__cta"
            data-quick-view-handle="{{ card_product.handle }}"
          >
            Quick View
          </button>
        {%- endif -%}
      {%- endif -%}
    </div>
  </article>
{%- endif -%}
```

**C. Shared Quick View Modal (`snippets/velora-quick-view.liquid`):**
```liquid
<dialog id="VeloraQuickView" class="velora-modal" aria-labelledby="QuickViewTitle">
  <div class="velora-modal__header">
    <h2 id="QuickViewTitle" data-qv-title>Product</h2>
    <button type="button" class="velora-icon-btn" aria-label="Close quick view" onclick="this.closest('dialog').close()">✕</button>
  </div>
  <div class="velora-qv__body">
    <img src="" alt="" data-qv-img width="240" height="320">
    <div class="velora-qv__details">
      <p class="velora-qv__price" data-qv-price></p>
      <form data-velora-product-form>
        <input type="hidden" name="id" value="" data-qv-variant-id>
        <button type="submit" class="velora-btn velora-btn--primary" data-add-to-cart>Add to Cart</button>
      </form>
    </div>
  </div>
</dialog>

<style>
  .velora-modal {
    border: 1px solid #e5e5e5;
    border-radius: 8px;
    padding: 1.5rem;
    max-width: 36rem;
    width: calc(100% - 2rem);
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.2);
  }
  .velora-modal::backdrop { background: rgba(0, 0, 0, 0.5); }
  .velora-modal__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
  .velora-qv__body { display: grid; grid-template-columns: 180px 1fr; gap: 1.25rem; align-items: start; }
  .velora-qv__body img { width: 100%; height: auto; border-radius: 6px; object-fit: cover; }
  .velora-qv__price { font-size: 1.125rem; font-weight: 600; margin-bottom: 1rem; }
  @media (max-width: 540px) { .velora-qv__body { grid-template-columns: 1fr; } }
</style>
```

**Line-by-Line Plain-English Walkthrough:**
- `{% if paginate.next %}`: Only renders the Load More button if there is actually a next page of products.
- `data-next-url="{{ paginate.next.url }}"`: Stores the URL for page 2 (including any active filters or sort order!).
- `btn.disabled = true; btn.textContent = 'Loading...';`: Prevents double-clicks while page 2 is downloading.
- `new DOMParser().parseFromString(html, 'text/html')`: Turns the fetched page-2 HTML text into a virtual document so we can pluck out only `[data-product-grid] > *`.
- `newCards.forEach((card) => grid.appendChild(card))`: Appends the new product cards directly into the live grid without losing scroll position.
- `const nextBtn = doc.querySelector('[data-load-more]')`: Checks if page 2 *also* had a Load More button (meaning page 3 exists). If not, it removes the wrapper because we reached the end!
- `{%- if card_product and card_product != empty -%}`: Guards against blank/deleted product references so the card never crashes with a Liquid error.
- `{%- if card_product.has_only_default_variant -%}`: Checks if the product has only 1 variant (no Size/Color options). If yes, renders a 1-click `+ Quick Add` form; if no, renders a `Quick View` button with `data-quick-view-handle`.
- `<dialog id="VeloraQuickView">`: Native HTML modal rendered once in `layout/theme.liquid` with built-in `::backdrop` styling, `Escape` key closing, and focus trapping.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `sections/velora-main-collection.liquid` and paste the **Load More** markup + `<script>` from Section 2A right before `{% endpaginate %}`. Save.
2. Open (or create) `snippets/velora-product-card.liquid` and add **Quick Add** / **Quick View** triggers below the price:
   ```liquid
   {% if show_quick_add %}
     {% if card_product.has_only_default_variant %}
       <form data-velora-product-form>
         <input type="hidden" name="id" value="{{ card_product.selected_or_first_available_variant.id }}">
         <button type="submit" class="velora-btn velora-btn--outline" data-add-to-cart>+ Quick Add</button>
       </form>
     {% else %}
       <button type="button" class="velora-btn velora-btn--outline" data-quick-view-handle="{{ card_product.handle }}">
         Quick View
       </button>
     {% endif %}
   {% endif %}
   ```
3. Create `snippets/velora-quick-view.liquid` with the code from Section 2B, then open `layout/theme.liquid` and add `{% render 'velora-quick-view' %}` right before `</body>`. Save.
4. In **Customize → Collections → Default collection**, set **Products per page** to `4`, click **Save**, and test clicking **Load More Products** in `shopify theme dev`.

**Expected Output / How to Verify It Worked:**
- Clicking **Load More Products** appends the next page's cards smoothly without scrolling back to the top; on the last page, the button disappears.
- Clicking **Quick View** opens `#VeloraQuickView` without leaving the collection page.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Network Tab (on clicking Load More):**
```text
GET /collections/all?page=2   200 OK   text/html   (fetch)
```
**Browser Screen (before vs. after 1 click with `products_per_page = 4`):**
```text
Before: [Card 1] [Card 2] [Card 3] [Card 4]   ->  [Load More Products]
After:  [Card 1] [Card 2] [Card 3] [Card 4]
        [Card 5] [Card 6] [Card 7] [Card 8]   ->  (button disappears on final page)
```

#### 4. 40-Minute Solo Practice Challenge
Update the **Load More** wrapper to display a live progress counter: `"Showing 12 of 36 products"` by counting `document.querySelectorAll('[data-product-grid] > *').length` vs. `btn.dataset.totalItems` after every append.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace the Load More HTML and `<script>` inside `sections/velora-main-collection.liquid` with this complete version:

```liquid
{% if paginate.items > 0 %}
  <div class="velora-load-more-wrap">
    <p class="velora-load-progress" data-load-progress>
      Showing {{ paginate.current_offset | plus: collection.products.size }} of {{ paginate.items }} products
    </p>
    {% if paginate.next %}
      <button
        type="button"
        class="velora-btn velora-btn--outline"
        data-load-more
        data-next-url="{{ paginate.next.url }}"
        data-total-items="{{ paginate.items }}"
      >
        Load More Products
      </button>
    {% endif %}
  </div>
{% endif %}

<script>
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-load-more]');
    if (!btn || btn.disabled) return;
    btn.disabled = true;
    btn.textContent = 'Loading...';
    try {
      const html = await (await fetch(btn.dataset.nextUrl)).text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const newCards = doc.querySelectorAll('[data-product-grid] > *');
      const grid = document.querySelector('[data-product-grid]');
      newCards.forEach((card) => grid.appendChild(card));

      const shown = grid.children.length;
      const total = Number(btn.dataset.totalItems) || shown;
      const progress = document.querySelector('[data-load-progress]');
      if (progress) progress.textContent = `Showing ${shown} of ${total} products`;

      const nextBtn = doc.querySelector('[data-load-more]');
      if (nextBtn) {
        btn.dataset.nextUrl = nextBtn.dataset.nextUrl;
        btn.disabled = false;
        btn.textContent = 'Load More Products';
      } else {
        btn.remove();
      }
    } catch (err) {
      btn.disabled = false;
      btn.textContent = 'Try Again';
    }
  });
</script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Testing Load More with only 5 products in the collection when pagination is set to `12`.  
  **Fix:** Temporarily set `products_per_page` to `4` in the Theme Editor while testing so `paginate.next` is guaranteed to appear!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `sections/velora-main-collection.liquid`, `snippets/velora-product-card.liquid`, and `snippets/velora-quick-view.liquid`.
2. **Load More Exhaustion Test:** With `products_per_page` set to `4`, click **Load More Products** repeatedly until all items load. Confirm the progress counter updates on each click and the button removes itself on the final page.
3. **Scroll Stability Check:** Confirm clicking Load More does not jump your viewport back to the top of the page.
4. **DOM Check:** In **DevTools → Elements**, confirm `#VeloraQuickView` exists right before `</body>` and has `role` / `aria-labelledby="QuickViewTitle"`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Modern shoppers expect seamless "Load More" browsing and 1-click Quick Add / Quick View on collection grids so they don't lose their scroll position jumping back and forth to product pages.
- **3-Question Quick Quiz:**
  1. How does async "Load More" use `DOMParser` to append page 2 products without reloading the page?
  2. How do you know when to remove the Load More button after appending the final page?
  3. When should a product card show a 1-click **Quick Add** button vs. a **Quick View** trigger?

<details>
<summary>Check Quiz Answers</summary>

1. It fetches `paginate.next.url`, parses the returned HTML string with `new DOMParser().parseFromString(html, 'text/html')`, and appends `[data-product-grid] > *` to the live grid.
2. Check if `doc.querySelector('[data-load-more]')` exists in the fetched page; if it's `null`, there is no next page so you remove the button.
3. Show Quick Add when `card_product.has_only_default_variant` is `true` (only 1 variant), and Quick View when the shopper needs to pick Color/Size first.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Clicking **Load More Products** appends the next page without scrolling to top; `#VeloraQuickView` `<dialog>` opens centered. | Set `products_per_page` to `4`, click **Load More Products**, and open Quick View on a multi-variant card. |
| Mobile (`375px`) | Quick View modal fits within the `375px` viewport without horizontal clipping; Quick Add / Quick View buttons stay tappable. | Open DevTools (`375×812`), trigger `#VeloraQuickView`, and verify modal padding and `Escape` / Close button behavior. |
| Edge / Error Case | On the final page (`paginate.next == blank`), the Load More button removes itself and the `"Showing X of Y"` counter matches total items. | Click **Load More Products** until all products load and confirm the button disappears with 0 console errors. |

```bash
git status
git add .
git commit -m "Day 58: Add Load More pagination, Quick View dialog, and Quick Add"
```

#### 6. End-of-Day Checklist
- [ ] "Load More" appends the next page of products without reloading and removes itself on the last page.
- [ ] Quick Add and Quick View work on VELORA product cards.

---

### Day 59 — Search Results Template & Dynamic Product Badges

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study Shopify's `search` Liquid object (`search.terms`, `search.results`, `search.filters`, `item.object_type`) and percentage-off math in Liquid.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's `search` Liquid object documentation.
- **01:00–02:40 (100m) — Build:** Create `snippets/velora-product-badges.liquid`, render it inside `velora-product-card.liquid`, and build `sections/velora-main-search.liquid` + `templates/search.json`.
- **02:40–03:20 (40m) — Solo Practice:** Handle mixed result types (`item.object_type == 'product'` vs. `'article'`/`'page'`) with a clean text-excerpt card for non-products, and add `search.filters` support.
- **03:20–03:45 (25m) — Debug & Test:** Search for `"linen"`, `"shipping"` (page), and `"xyznotfound"`, and verify Sale %, Sold Out, and `new-arrival` badges render accurately.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 59 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-product-badges.liquid` (create), `snippets/velora-product-card.liquid` (edit), `sections/velora-main-search.liquid` (create), `templates/search.json` (edit via Theme Editor)
- **Shopify Admin:** **Products** (add Compare-at price to 1 product, add `new-arrival` tag to 1 product) and **Customize → Search**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/search

#### 1. Plain-English Explanation & Key Terms Glossary
When someone presses Enter in your search bar, Shopify loads `templates/search.json`. It works almost identically to a collection page, except `search.results` can contain **Products**, **Articles**, and **Pages**, and `search.filters` lets shoppers filter their search results!
Meanwhile, **Dynamic Badges** (`Sold Out`, `-25%`, `New`) give shoppers instant visual cues while scanning grids.

**Key Terms Glossary:**
- **`item.object_type`:** Returns `'product'`, `'article'`, or `'page'` for each entry in `search.results`.
- **`compare_at_price`:** The original pre-sale price of a product; when `compare_at_price > price`, the item is on sale.
- **`times: 100.0` (Float Math in Liquid):** Multiplying by `100.0` (with `.0`) forces decimal division so `divided_by` doesn't truncate to `0`!

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Visitor searches "linen"] --> [search.results returns mixed items]
                                      │
          ┌───────────────────────────┴───────────────────────────┐
          ▼ (object_type == 'product')                            ▼ (object_type == 'article' / 'page')
[Render velora-product-card + Badges]                  [Render clean text-excerpt card]
```
Think of `search.results` like a lost-and-found box that holds both **shirts** (products) and **instruction manuals** (pages/articles). Before putting a price tag on something you pull out of the box, you check what it is (`item.object_type == 'product'`) so you don't try to read a price off a blog post!

#### 2. Real Example / Code / Exact Clicks
**A. Product Badge Snippet (`snippets/velora-product-badges.liquid`):**
```liquid
<div class="velora-badges">
  {% if product.available == false %}
    <span class="velora-badge velora-badge--soldout">Sold Out</span>
  {% elsif product.compare_at_price > product.price %}
    {% assign pct = product.compare_at_price | minus: product.price | times: 100.0 | divided_by: product.compare_at_price | round %}
    <span class="velora-badge velora-badge--sale">-{{ pct }}%</span>
  {% endif %}
  {% if product.tags contains 'new-arrival' %}
    <span class="velora-badge velora-badge--new">New</span>
  {% endif %}
</div>

<style>
  .velora-product-card__img-wrap { position: relative; display: block; overflow: hidden; border-radius: 6px; }
  .velora-badges { position: absolute; top: 0.65rem; left: 0.65rem; display: flex; flex-wrap: wrap; gap: 0.35rem; z-index: 2; }
  .velora-badge { padding: 0.2rem 0.55rem; border-radius: 4px; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.03em; text-transform: uppercase; }
  .velora-badge--soldout { background: #1f2937; color: #ffffff; }
  .velora-badge--sale { background: #dc2626; color: #ffffff; }
  .velora-badge--new { background: #ffffff; color: #141414; border: 1px solid #d4d4d4; }
</style>
```

**B. Main Search Section (`sections/velora-main-search.liquid`):**
```liquid
<section class="velora-search-page page-width">
  <h1>
    {% if search.performed %}
      Results for “{{ search.terms | escape }}” ({{ search.results_count }})
    {% else %}
      Search VELORA
    {% endif %}
  </h1>

  <form action="{{ routes.search_url }}" method="get" role="search" class="velora-search-page__form">
    <input type="search" name="q" value="{{ search.terms | escape }}" placeholder="Search products, articles..." aria-label="Search store">
    <button type="submit" class="velora-btn velora-btn--primary">Search</button>
  </form>

  {% if search.performed %}
    {% paginate search.results by section.settings.results_per_page %}
      <div class="velora-collection__grid">
        {% for item in search.results %}
          {% if item.object_type == 'product' %}
            {% render 'velora-product-card', card_product: item, show_quick_add: true %}
          {% else %}
            <a href="{{ item.url }}" class="velora-text-result">
              <span class="velora-badge">{{ item.object_type | capitalize }}</span>
              <h3>{{ item.title | escape }}</h3>
              <p>{{ item.content | strip_html | truncatewords: 20 }}</p>
            </a>
          {% endif %}
        {% else %}
          <p>No results found for “{{ search.terms | escape }}”. Try another keyword.</p>
        {% endfor %}
      </div>

      {% if paginate.pages > 1 %}
        <nav class="velora-pagination" aria-label="Search pagination">
          {{ paginate | default_pagination }}
        </nav>
      {% endif %}
    {% endpaginate %}
  {% endif %}
</section>

{% stylesheet %}
  .velora-search-page { padding-block: 3rem 4rem; }
  .velora-search-page__form { display: flex; gap: 0.75rem; max-width: 34rem; margin-block: 1.25rem 2.25rem; }
  .velora-search-page__form input { flex: 1; padding: 0.75rem 1rem; border: 1px solid #d4d4d4; border-radius: 4px; min-height: 44px; font: inherit; }
  .velora-text-result { display: grid; gap: 0.5rem; align-content: start; padding: 1.25rem; border: 1px solid #e5e5e5; border-radius: 6px; text-decoration: none; color: inherit; background: #fafafa; }
  .velora-text-result h3 { margin: 0; font-size: 1.05rem; }
  .velora-text-result p { margin: 0; color: #525252; font-size: 0.9rem; }
  .velora-pagination { display: flex; justify-content: center; gap: 0.75rem; margin-top: 2.5rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Main Search",
  "settings": [
    { "type": "range", "id": "results_per_page", "label": "Results per page", "min": 4, "max": 24, "step": 4, "default": 12 }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{% if product.available == false %}`: Shows `"Sold Out"` first and skips the sale badge so out-of-stock items don't advertise a discount.
- `| minus: product.price | times: 100.0 | divided_by: product.compare_at_price | round`: Calculates the exact discount percentage (using `100.0` so Liquid performs floating-point division instead of integer `0`).
- `{% if product.tags contains 'new-arrival' %}`: Displays a `"New"` badge alongside the sale or stock badge whenever the merchant tags a product `new-arrival`.
- `{% if search.performed %}`: Prevents showing `"No results found"` when a visitor first lands on `/search` before typing anything.
- `{% if item.object_type == 'product' %}`: Separates Products (which need `velora-product-card`) from Pages and Blog Articles (which have no `price` or `featured_image`).
- `{{ item.content | strip_html | truncatewords: 20 }}`: Strips HTML tags from page/article bodies and shortens them to a clean 20-word preview.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `snippets/velora-product-badges.liquid` and paste Section 2A. Open `snippets/velora-product-card.liquid` and add `{% render 'velora-product-badges', product: card_product %}` inside `.velora-product-card__img-wrap`.
2. In **Shopify Admin → Products**, set a **Compare-at price** higher than **Price** on 1 product, and add the tag `new-arrival` to 1 product, then click **Save**.
3. Create `sections/velora-main-search.liquid` (adding `{% schema %}{ "name": "VELORA Main Search", "settings": [] }{% endschema %}` at the bottom) and paste Section 2B.
4. In **Customize → Search**, add **VELORA Main Search** (and hide the default search section), then click **Save**. Visit `/search?q=linen` in `shopify theme dev`.

**Expected Output / How to Verify It Worked:**
- The discounted product card displays `-XX%`; the tagged product displays `New`; sold-out items display `Sold Out`.
- Searching `"linen"` on `/search` shows matching products and articles/pages without Liquid errors.

#### 3b. Exact Expected Terminal / Browser Output
**Browser Screen (`/search?q=linen`):**
```text
Heading:  Results for “linen” (5)
Grid:     [Product Card: -25% | Linen Shirt | <s>$80.00</s> $60.00]
          [Product Card: New  | Linen Trouser | $95.00]
          [Product Card: Sold Out | Linen Tote | $45.00]
          [Article Card: ARTICLE | Summer Linen Care Guide | "Wash cold on gentle..."]
```

#### 4. 40-Minute Solo Practice Challenge
Add `search.filters` support inside `velora-main-search.liquid` (reusing the same `filter.type` loop from `velora-main-collection.liquid` inside `<form action="{{ routes.search_url }}" method="get">`) so shoppers can filter search results by Price and Availability!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `sections/velora-main-search.liquid` with this complete version including `search.filters` (note the hidden `input[name="q"]` so submitting filters preserves the search term):

```liquid
<section class="velora-search-page page-width">
  <h1>
    {% if search.performed %}
      Results for “{{ search.terms | escape }}” ({{ search.results_count }})
    {% else %}
      Search VELORA
    {% endif %}
  </h1>

  <form action="{{ routes.search_url }}" method="get" role="search" class="velora-search-page__form">
    <input type="search" name="q" value="{{ search.terms | escape }}" placeholder="Search products, articles..." aria-label="Search store">
    <button type="submit" class="velora-btn velora-btn--primary">Search</button>
  </form>

  {% if search.performed and search.filters.size > 0 %}
    <form action="{{ routes.search_url }}" method="get" class="velora-filters">
      <input type="hidden" name="q" value="{{ search.terms | escape }}">
      <div class="velora-filters__groups">
        {% for filter in search.filters %}
          <details class="velora-filter-group">
            <summary class="velora-filter-group__summary">
              <span>{{ filter.label | escape }}</span>
              {% if filter.active_values.size > 0 %}
                <span class="velora-filter-badge">{{ filter.active_values.size }}</span>
              {% endif %}
            </summary>
            <div class="velora-filter-group__body">
              {% case filter.type %}
                {% when 'list' or 'boolean' %}
                  {% for value in filter.values %}
                    <label class="velora-filter-check">
                      <input
                        type="checkbox"
                        name="{{ value.param_name }}"
                        value="{{ value.value | escape }}"
                        {% if value.active %}checked{% endif %}
                        {% if value.count == 0 and value.active == false %}disabled{% endif %}
                      >
                      <span>{{ value.label | escape }} ({{ value.count }})</span>
                    </label>
                  {% endfor %}
                {% when 'price_range' %}
                  <div class="velora-price-range">
                    <label>Min <input type="number" name="{{ filter.min_value.param_name }}" value="{{ filter.min_value.value | money_without_currency | replace: ',', '' }}" min="0"></label>
                    <label>Max <input type="number" name="{{ filter.max_value.param_name }}" value="{{ filter.max_value.value | money_without_currency | replace: ',', '' }}" min="0"></label>
                  </div>
              {% endcase %}
            </div>
          </details>
        {% endfor %}
      </div>
      <button type="submit" class="velora-btn velora-btn--outline">Apply Filters</button>
    </form>
  {% endif %}

  {% if search.performed %}
    {% paginate search.results by 12 %}
      <div class="velora-collection__grid">
        {% for item in search.results %}
          {% if item.object_type == 'product' %}
            {% render 'velora-product-card', card_product: item, show_quick_add: true %}
          {% else %}
            <a href="{{ item.url }}" class="velora-text-result">
              <span class="velora-badge">{{ item.object_type | capitalize }}</span>
              <h3>{{ item.title | escape }}</h3>
              <p>{{ item.content | strip_html | truncatewords: 20 }}</p>
            </a>
          {% endif %}
        {% else %}
          <p>No results found for “{{ search.terms | escape }}”. Try another keyword.</p>
        {% endfor %}
      </div>
    {% endpaginate %}
  {% endif %}
</section>

{% schema %}
{
  "name": "VELORA Main Search",
  "settings": []
}
{% endschema %}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Rendering `velora-product-card` on a `search.results` item that is actually a Page or Blog Article (which has no `price` or `featured_image`).  
  **Fix:** Always check `{% if item.object_type == 'product' %}` first!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-product-badges.liquid` and `sections/velora-main-search.liquid`.
2. **Badge Math Test:** Visit a collection containing your discounted product and verify the badge shows `-XX%` (not `-0%`), and verify your `new-arrival` and sold-out products show `New` and `Sold Out`.
3. **Mixed Search Test:** Visit `/search?q=linen`, `/search?q=shipping` (or a page title), and `/search?q=xyznotfound`. Confirm Products render as product cards, Pages/Articles render as text cards, and empty queries show the fallback message.
4. **Search Filter Test:** Apply a Price or Availability filter on `/search?q=linen` and confirm `q=linen` stays in the URL alongside the filter parameter.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Storefront search pages often break when a query returns blog posts or info pages alongside products, and merchants constantly ask for automatic `-XX%` sale badges that calculate discounts without manual tagging.
- **3-Question Quick Quiz:**
  1. Why must you check `{% if item.object_type == 'product' %}` before rendering `velora-product-card` inside `search.results`?
  2. Why do we multiply by `100.0` (with `.0`) when calculating the sale percentage badge in Liquid?
  3. Why is `<input type="hidden" name="q" value="{{ search.terms | escape }}">` needed inside the `search.filters` form?

<details>
<summary>Check Quiz Answers</summary>

1. `search.results` can include `'article'` and `'page'` items that don't have `price` or `featured_image` properties.
2. Multiplying by `100.0` forces floating-point division in Liquid so `divided_by` doesn't truncate the result to `0`.
3. It preserves the active search keyword (`?q=...`) when the shopper submits a price or availability filter.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `/search?q=linen` renders product cards with dynamic `-XX%` Sale, `New`, and `Sold Out` badges alongside page/article cards. | Search `linen` and `shipping`, verify mixed result types, and confirm badge percentages match compare-at math. |
| Mobile (`375px`) | Search input, filter controls, and result cards stack cleanly with zero overflow; badges never overlap product titles. | Test `/search?q=linen` at `375×812` in DevTools and check card spacing and badge positioning. |
| Edge / Error Case | Empty or no-match query (`/search?q=xyznotfound`) shows the fallback empty state; applying a filter keeps `q=` in the URL. | Search `xyznotfound` for fallback UI, then filter `/search?q=linen` and verify `q=linen` remains in the query string. |

```bash
git status
git add .
git commit -m "Day 59: Add search results template and dynamic product badges"
```

#### 6. End-of-Day Checklist
- [ ] Created `snippets/velora-product-badges.liquid` with dynamic Sale %, Sold Out, and New badges.
- [ ] Built `sections/velora-main-search.liquid` supporting `search.filters` and mixed result types.

---

### Day 60 — Supporting Pages (About, Contact, FAQ) & Blog/Article Templates

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand **alternate JSON templates** (`page.about.json`, `page.contact.json`, `page.faq.json`), `{% form 'contact' %}`, and `blog` / `article` Liquid objects.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Contact Form Tag* and *Alternate Templates* docs.
- **01:00–02:40 (100m) — Build:** Create `sections/velora-contact-form.liquid`, `sections/velora-main-blog.liquid`, `sections/velora-main-article.liquid`, and alternate page templates, then assign them in Shopify Admin.
- **02:40–03:20 (40m) — Solo Practice:** Add an optional **Order Number** field (`name="contact[order_number]"`) and **Topic** select (`name="contact[topic]"`) to `velora-contact-form.liquid`.
- **03:20–03:45 (25m) — Debug & Test:** Submit the Contact form and verify success/error states, and verify About, FAQ, Blog, and Article pages render their assigned templates.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 60 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-contact-form.liquid` (create), `sections/velora-main-blog.liquid` (create), `sections/velora-main-article.liquid` (create), `templates/page.about.json`, `templates/page.contact.json`, `templates/page.faq.json` (create)
- **Shopify Admin:** **Online Store → Pages** (assign Theme template to About, Contact, FAQ) and **Online Store → Blog posts**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/tags/form#form-contact

#### 1. Plain-English Explanation & Key Terms Glossary
A real brand isn't just product grids—it tells a story on **About**, answers questions on **FAQ**, handles customer support on **Contact** (`{% form 'contact' %}`), and publishes lookbooks on **Blog** & **Article** pages. Using **alternate JSON templates** (like `templates/page.about.json` and `templates/page.contact.json`), merchants can assign different section layouts to different pages right inside Shopify Admin!

**Key Terms Glossary:**
- **Alternate Template (`templates/page.<suffix>.json`):** A custom layout file that can be selected from the **Theme template** dropdown on any Page, Product, or Collection in Shopify Admin.
- **`{% form 'contact' %}`:** Built-in Shopify form tag that emails store support with all `contact[...]` fields upon submission.
- **`| date: '%B %d, %Y'`:** Liquid date filter that formats `article.published_at` into a human-readable date like `December 23, 2026`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Create templates/page.contact.json] --> [Assign "contact" template in Admin → Pages]
                                                    │
                                                    ▼
[Visitor visits /pages/contact] --> [Renders sections/velora-contact-form.liquid]
                                                    │
                                                    ▼
[Submit {% form 'contact' %}] --> [Shopify emails store owner & shows role="status"]
```
Alternate templates are like different room blueprints for the same house address: **About**, **FAQ**, and **Contact** are all "Pages," but assigning `page.contact.json` in Shopify Admin tells Shopify to build the Contact page with a mailbox (`{% form 'contact' %}`) instead of a plain text wall.

#### 2. Real Example / Code / Exact Clicks
**A. VELORA Contact Form Section (`sections/velora-contact-form.liquid`):**
```liquid
<section class="velora-contact page-width">
  <h1>{{ page.title | escape }}</h1>
  {% if page.content != blank %}
    <div class="velora-contact__intro">{{ page.content }}</div>
  {% endif %}

  {% form 'contact', class: 'velora-contact__form' %}
    {% if form.posted_successfully? %}
      <p class="velora-newsletter__success" role="status">Thanks for reaching out! Our team will reply within 24 hours.</p>
    {% elsif form.errors %}
      <div class="velora-newsletter__error" role="alert">{{ form.errors | default_errors }}</div>
    {% endif %}

    <label for="ContactName">Name</label>
    <input id="ContactName" type="text" name="contact[name]" value="{{ form.name }}" required>

    <label for="ContactEmail">Email</label>
    <input id="ContactEmail" type="email" name="contact[email]" value="{{ form.email }}" required>

    <label for="ContactMessage">Message</label>
    <textarea id="ContactMessage" name="contact[body]" rows="5" required>{{ form.body }}</textarea>

    <button type="submit" class="velora-btn velora-btn--primary">Send Message</button>
  {% endform %}
</section>

{% stylesheet %}
  .velora-contact { padding-block: 3.5rem; max-width: 40rem; margin-inline: auto; }
  .velora-contact__form { display: grid; gap: 0.75rem; margin-top: 1.5rem; }
  .velora-contact__form input, .velora-contact__form textarea {
    padding: 0.75rem; border: 1px solid #ccc; border-radius: 4px; font: inherit;
  }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Contact Form",
  "presets": [{ "name": "VELORA Contact Form" }]
}
{% endschema %}
```

**B. Complete Blog Grid (`sections/velora-main-blog.liquid`):**
```liquid
<section class="velora-blog page-width">
  <header class="velora-blog__header">
    <h1>{{ blog.title | escape }}</h1>
    {% if current_tags %}
      <p class="velora-blog__tag-filter">
        Tagged: <strong>{{ current_tags | join: ', ' | escape }}</strong> ·
        <a href="{{ blog.url }}">All posts</a>
      </p>
    {% endif %}
  </header>

  {% paginate blog.articles by section.settings.articles_per_page %}
    <div class="velora-blog__grid">
      {% for article in blog.articles %}
        <article class="velora-article-card">
          {% if article.image %}
            <a href="{{ article.url }}" class="velora-article-card__media">
              {{
                article.image
                | image_url: width: 720
                | image_tag:
                  loading: 'lazy',
                  widths: '360, 540, 720',
                  sizes: '(max-width: 989px) 100vw, 33vw',
                  alt: article.image.alt | default: article.title | escape
              }}
            </a>
          {% endif %}
          <div class="velora-article-card__body">
            <time datetime="{{ article.published_at | date: '%Y-%m-%d' }}" class="velora-article-card__date">
              {{ article.published_at | date: '%B %d, %Y' }}
            </time>
            <h2 class="velora-article-card__title">
              <a href="{{ article.url }}">{{ article.title | escape }}</a>
            </h2>
            <p class="velora-article-card__excerpt">
              {{ article.excerpt_or_content | strip_html | truncatewords: 24 }}
            </p>
            <a href="{{ article.url }}" class="velora-article-card__link">Read article →</a>
          </div>
        </article>
      {% else %}
        <p>No journal articles published yet.</p>
      {% endfor %}
    </div>

    {% if paginate.pages > 1 %}
      <nav class="velora-pagination" aria-label="Blog pagination">
        {{ paginate | default_pagination }}
      </nav>
    {% endif %}
  {% endpaginate %}
</section>

{% stylesheet %}
  .velora-blog { padding-block: 3rem 4rem; }
  .velora-blog__header { margin-bottom: 2rem; }
  .velora-blog__grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem; }
  @media (max-width: 989px) { .velora-blog__grid { grid-template-columns: 1fr; gap: 1.5rem; } }
  .velora-article-card { display: grid; gap: 0.85rem; align-content: start; }
  .velora-article-card__media img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; display: block; }
  .velora-article-card__date { font-size: 0.8rem; color: #666; text-transform: uppercase; letter-spacing: 0.06em; }
  .velora-article-card__title { margin: 0.25rem 0 0.5rem; font-size: 1.2rem; }
  .velora-article-card__title a { text-decoration: none; color: inherit; }
  .velora-article-card__excerpt { margin: 0 0 0.75rem; color: #525252; line-height: 1.55; }
  .velora-article-card__link { font-weight: 600; text-decoration: none; color: #141414; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Main Blog",
  "settings": [
    { "type": "range", "id": "articles_per_page", "label": "Articles per page", "min": 3, "max": 18, "step": 3, "default": 9 }
  ]
}
{% endschema %}
```

**C. Complete Article Template (`sections/velora-main-article.liquid`):**
```liquid
<article class="velora-article page-width">
  <header class="velora-article__header">
    <a href="{{ blog.url }}" class="velora-article__back">← Back to {{ blog.title | escape }}</a>
    <h1>{{ article.title | escape }}</h1>
    <p class="velora-article__meta">
      By {{ article.author | escape }} ·
      <time datetime="{{ article.published_at | date: '%Y-%m-%d' }}">
        {{ article.published_at | date: '%B %d, %Y' }}
      </time>
    </p>
  </header>

  {% if article.image %}
    <div class="velora-article__hero">
      {{
        article.image
        | image_url: width: 1200
        | image_tag:
          widths: '600, 900, 1200',
          sizes: '(max-width: 989px) 100vw, 760px',
          alt: article.image.alt | default: article.title | escape
      }}
    </div>
  {% endif %}

  <div class="velora-article__content rte">
    {{ article.content }}
  </div>

  {% if article.tags.size > 0 %}
    <div class="velora-article__tags">
      <span>Tags:</span>
      {% for tag in article.tags %}
        {{ tag | link_to_tag: tag }}
      {% endfor %}
    </div>
  {% endif %}
</article>

{% stylesheet %}
  .velora-article { padding-block: 3rem 4.5rem; max-width: 48rem; margin-inline: auto; }
  .velora-article__back { display: inline-block; margin-bottom: 1rem; text-decoration: none; color: #525252; font-size: 0.9rem; }
  .velora-article__meta { color: #666; font-size: 0.9rem; margin-bottom: 1.75rem; }
  .velora-article__hero img { width: 100%; height: auto; border-radius: 8px; margin-bottom: 2rem; display: block; }
  .velora-article__content { line-height: 1.7; font-size: 1.05rem; }
  .velora-article__tags { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 2.5rem; padding-top: 1.25rem; border-top: 1px solid #e5e5e5; }
  .velora-article__tags a { padding: 0.25rem 0.65rem; border: 1px solid #d4d4d4; border-radius: 999px; text-decoration: none; color: #141414; font-size: 0.85rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Main Article",
  "settings": []
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{% form 'contact', class: 'velora-contact__form' %}`: Generates Shopify's built-in contact `<form>` with hidden `form_type` and `utf8` inputs so submissions email the store owner automatically.
- `{% if form.posted_successfully? %}`: Displays the `role="status"` confirmation message after a valid form submission.
- `{% elsif form.errors %}{{ form.errors | default_errors }}{% endif %}`: Renders Shopify's built-in validation errors inside a `role="alert"` container if an email is invalid.
- `name="contact[name]"`, `name="contact[email]"`, `name="contact[body]"`: Required bracketed field names so Shopify's backend knows how to parse and format the support email.
- `value="{{ form.name }}"` & `{{ form.body }}`: Preserves what the user already typed if validation fails so they don't lose their message.
- `{% paginate blog.articles by section.settings.articles_per_page %}`: Slices the blog into pages (e.g., 9 posts per page) so long-running journals stay fast.
- `{{ article.published_at | date: '%B %d, %Y' }}`: Formats Shopify's timestamp into a clean human-readable date like `December 23, 2026`.
- `{{ article.excerpt_or_content | strip_html | truncatewords: 24 }}`: Uses the merchant's custom excerpt if provided, or strips HTML from the body and truncates to 24 words.
- `{{ tag | link_to_tag: tag }}`: Built-in Liquid filter that turns each article tag into a clickable link filtering the blog by that tag.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `sections/velora-contact-form.liquid` with the code from Section 2A.
2. Create `templates/page.about.json`, `templates/page.faq.json`, and `templates/page.contact.json`:
   ```json
   {
     "sections": {
       "main": { "type": "velora-contact-form", "settings": {} }
     },
     "order": ["main"]
   }
   ```
   (Use `"type": "velora-faq-accordion"` for `page.faq.json`, and `"velora-image-with-text"` + `"velora-testimonials"` for `page.about.json`.)
3. Create `sections/velora-main-blog.liquid` and `sections/velora-main-article.liquid` and wire them in **Customize → Blogs → Default blog** and **Blog posts → Default blog post**.
4. In **Shopify Admin → Online Store → Pages**, create **About**, **Contact**, and **FAQ** pages and set each page's **Theme template** dropdown to `about`, `contact`, and `faq`, then click **Save**.

**Expected Output / How to Verify It Worked:**
- Visiting `/pages/about`, `/pages/contact`, and `/pages/faq` renders each page's dedicated sections.
- Submitting `/pages/contact` displays the green `role="status"` confirmation message.

#### 3b. Exact Expected Terminal / Browser Output
**Browser Address Bar & Screen (after submitting `/pages/contact`):**
```text
URL: https://127.0.0.1:9292/pages/contact?contact_posted=true#contact_form

Banner (role="status"):
"Thanks for reaching out! Our team will reply within 24 hours."
```
**Blog Article Meta (`/blogs/news/linen-care`):**
```text
← Back to News
Summer Linen Care Guide
By VELORA Editorial · December 23, 2026
```

#### 4. 40-Minute Solo Practice Challenge
Add an **Order Number** optional field (`name="contact[order_number]"`) to `velora-contact-form.liquid` and a **Topic** `<select name="contact[topic]">` (`Sizing`, `Shipping`, `Returns`, `Other`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `sections/velora-contact-form.liquid` with this complete version:

```liquid
<section class="velora-contact page-width">
  <h1>{{ page.title | escape }}</h1>
  {% if page.content != blank %}
    <div class="velora-contact__intro">{{ page.content }}</div>
  {% endif %}

  {% form 'contact', class: 'velora-contact__form' %}
    {% if form.posted_successfully? %}
      <p class="velora-newsletter__success" role="status">Thanks for reaching out! Our team will reply within 24 hours.</p>
    {% elsif form.errors %}
      <div class="velora-newsletter__error" role="alert">{{ form.errors | default_errors }}</div>
    {% endif %}

    <label for="ContactName">Name</label>
    <input id="ContactName" type="text" name="contact[name]" value="{{ form.name }}" required>

    <label for="ContactEmail">Email</label>
    <input id="ContactEmail" type="email" name="contact[email]" value="{{ form.email }}" required>

    <label for="ContactTopic">Topic</label>
    <select id="ContactTopic" name="contact[topic]">
      <option value="Sizing">Sizing</option>
      <option value="Shipping">Shipping</option>
      <option value="Returns">Returns</option>
      <option value="Other">Other</option>
    </select>

    <label for="ContactOrder">Order Number (optional)</label>
    <input id="ContactOrder" type="text" name="contact[order_number]" placeholder="e.g. #VL-1042">

    <label for="ContactMessage">Message</label>
    <textarea id="ContactMessage" name="contact[body]" rows="5" required>{{ form.body }}</textarea>

    <button type="submit" class="velora-btn velora-btn--primary">Send Message</button>
  {% endform %}
</section>

{% stylesheet %}
  .velora-contact { padding-block: 3.5rem; max-width: 40rem; margin-inline: auto; }
  .velora-contact__form { display: grid; gap: 0.75rem; margin-top: 1.5rem; }
  .velora-contact__form input,
  .velora-contact__form select,
  .velora-contact__form textarea {
    padding: 0.75rem;
    border: 1px solid #ccc;
    border-radius: 4px;
    font: inherit;
    min-height: 44px;
    background: #fff;
  }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Contact Form",
  "presets": [{ "name": "VELORA Contact Form" }]
}
{% endschema %}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Creating `templates/page.contact.json` and wondering why the Contact page still shows the default template.  
  **Fix:** You must open the page in **Shopify Admin → Online Store → Pages → Contact** and change the **Theme template** dropdown on the right to `contact`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero JSON or Liquid errors in your new sections and `templates/page.*.json` files.
2. **Template Assignment Check:** Visit `/pages/about`, `/pages/contact`, and `/pages/faq` in `shopify theme dev` and confirm each renders its distinct alternate template rather than the default page layout.
3. **Contact Form Submit Test:** Fill out `/pages/contact`, click **Send Message**, and confirm `?contact_posted=true` appears in the URL and the `role="status"` success message renders.
4. **Blog & Article Check:** Visit `/blogs/news` (or your blog handle) and click an article to verify formatted dates, images, and clean typography.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Every Shopify launch requires custom About, FAQ, Contact, and Blog templates; using alternate JSON templates (`page.about.json`, `page.contact.json`) lets clients spin up new landing pages in Admin without touching code.
- **3-Question Quick Quiz:**
  1. After creating `templates/page.contact.json` in your theme, what step in Shopify Admin is required for `/pages/contact` to use it?
  2. Why should custom fields inside `{% form 'contact' %}` use `name="contact[order_number]"` instead of `name="order_number"`?
  3. What happens if you omit `value="{{ form.name }}"` and `{{ form.body }}` on contact form inputs?

<details>
<summary>Check Quiz Answers</summary>

1. Open **Online Store → Pages → Contact** in Shopify Admin and select `contact` from the **Theme template** dropdown.
2. Shopify's `contact` form handler only parses and emails fields prefixed with `contact[...]`.
3. If validation fails (for example, an invalid email), the shopper's typed name and message are wiped out on reload.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `/pages/about`, `/pages/contact`, `/pages/faq`, and `/blogs/news` each render their assigned alternate templates and typography. | Visit each page and an article in `shopify theme dev` and verify the assigned template sections render. |
| Mobile (`375px`) | Contact form inputs (`Order Number`, `Topic`), FAQ accordions, and blog cards stack in 1 column with readable line lengths. | Inspect `/pages/contact` and `/blogs/news` at `375×812` in DevTools and verify zero horizontal scroll. |
| Edge / Error Case | Submitting an invalid email in `{% form 'contact' %}` preserves `form.name` and `form.body`; valid submit shows `role="status"`. | Submit `/pages/contact` with a malformed email first, then submit valid data and confirm `?contact_posted=true`. |

```bash
git status
git add .
git commit -m "Day 60: Add About, Contact, FAQ alternate templates and Blog/Article sections"
```

#### 6. End-of-Day Checklist
- [ ] Created About, Contact, and FAQ page templates and assigned them in Shopify Admin.
- [ ] Built Blog and Article templates with formatted dates and clean typography.

---

### Day 61 — Custom 404 Experience & Recovery Navigation

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand `templates/404.json` and UX recovery patterns (search + popular collections instead of dead-end error pages).
- **00:40–01:00 (20m) — Official Docs:** Review Shopify's `404` template documentation.
- **01:00–02:40 (100m) — Build:** Create `sections/velora-404.liquid` and wire `templates/404.json` with a recovery search bar and Featured Collections section.
- **02:40–03:20 (40m) — Solo Practice:** Add `blocks` (`type: "collection"`) directly inside `sections/velora-404.liquid` so merchants can pick 3 featured recovery collections right inside the 404 section.
- **03:20–03:45 (25m) — Debug & Test:** Visit `/this-page-does-not-exist` in `shopify theme dev` and test searching and clicking recovery links.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 61 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-404.liquid` (create), `templates/404.json` (edit via Theme Editor)
- **Shopify Admin:** **Online Store → Themes → Customize → Others → 404 page**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/storefronts/themes/architecture/templates/404

#### 1. Plain-English Explanation & Key Terms Glossary
When a shopper clicks a broken link or mistypes a URL, a boring `"404 Not Found"` makes them close the tab. A **Recovery 404 Page** turns a dead end into a shopping path by offering an immediate **Search bar** and **Popular Collection cards**.

**Key Terms Glossary:**
- **`templates/404.json`:** Shopify's fallback template rendered for any unmatched URL path.
- **`routes.all_products_collection_url`:** Locale-safe URL helper pointing to `/collections/all` (or `/en-ca/collections/all`).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Shopper visits /broken-link] --> [Shopify loads templates/404.json]
                                          │
          ┌───────────────────────────────┴───────────────────────────────┐
          ▼                                                               ▼
[Types in Recovery Search Bar]                                  [Clicks "Shop All" / Collection Card]
          │                                                               │
          ▼                                                               ▼
[/search?q=...]                                                 [/collections/all or featured]
```
A default 404 page is like walking into a locked hallway with a "Wrong Way" sign. A **Recovery 404 Page** puts a friendly store greeter right at that door with a map (Search bar) and signs pointing straight to the best aisles (Featured Collections)!

#### 2. Real Example / Code / Exact Clicks
**`sections/velora-404.liquid`:**
```liquid
<section class="velora-404 page-width">
  <p class="velora-404__code">404</p>
  <h1>{{ section.settings.heading | escape }}</h1>
  <p>{{ section.settings.subtext | escape }}</p>

  <form action="{{ routes.search_url }}" method="get" role="search" class="velora-404__search">
    <input type="search" name="q" placeholder="Search for linen shirts, dresses..." aria-label="Search store">
    <button type="submit" class="velora-btn velora-btn--primary">Search</button>
  </form>

  <div class="velora-404__links">
    <a href="{{ routes.all_products_collection_url }}" class="velora-btn velora-btn--outline">Shop All Products</a>
  </div>
</section>

{% stylesheet %}
  .velora-404 { padding-block: 5rem; text-align: center; max-width: 38rem; margin-inline: auto; }
  .velora-404__code { font-size: 0.875rem; letter-spacing: 0.15em; color: #666; margin-bottom: 0.5rem; }
  .velora-404__search { display: flex; gap: 0.5rem; margin-block: 1.5rem; }
  .velora-404__search input { flex: 1; padding: 0.75rem 1rem; border: 1px solid #ccc; border-radius: 4px; min-height: 44px; }
  .velora-404__links { margin-top: 1rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA 404",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Page Not Found" },
    { "type": "text", "id": "subtext", "label": "Subtext", "default": "The page you are looking for may have moved. Try searching below." }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{{ section.settings.heading | escape }}`: Lets the merchant customize the 404 headline in the Theme Editor while safely escaping HTML characters.
- `<form action="{{ routes.search_url }}" method="get" role="search">`: Gives lost shoppers an immediate search box that submits to `/search?q=...`.
- `{{ routes.all_products_collection_url }}`: Uses Shopify's locale-safe route helper for `/collections/all` instead of hardcoding the path.
- `min-height: 44px`: Ensures the search input and buttons meet mobile touch-target guidelines.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `sections/velora-404.liquid` and paste the complete code from Section 2 above.
2. In **Customize → Others → 404 page** (which edits `templates/404.json`), add **VELORA 404** and **VELORA Featured Collections** right below it, then click **Save**.
3. Visit `/this-page-does-not-exist` on your `shopify theme dev` preview.

**Expected Output / How to Verify It Worked:**
- `/this-page-does-not-exist` renders the custom 404 heading, working search bar, `"Shop All Products"` CTA, and collection cards.

#### 3b. Exact Expected Terminal / Browser Output
**Browser Screen (`/this-page-does-not-exist`):**
```text
404
Page Not Found
The page you are looking for may have moved. Try searching below.

[ Search for linen shirts, dresses...         ] [ Search ]
[ Shop All Products ]
```
**DevTools → Network Tab:**
```text
GET /this-page-does-not-exist   404 Not Found   text/html
```

#### 4. 404-Minute Solo Practice Challenge
Add `blocks` (`limit: 3`) to `sections/velora-404.liquid` so merchants can pick 3 specific Collections to feature directly inside the 404 section without needing a second section.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `sections/velora-404.liquid` with this complete version supporting up to 3 recovery collection blocks:

```liquid
<section class="velora-404 page-width">
  <p class="velora-404__code">404</p>
  <h1>{{ section.settings.heading | escape }}</h1>
  <p>{{ section.settings.subtext | escape }}</p>

  <form action="{{ routes.search_url }}" method="get" role="search" class="velora-404__search">
    <input type="search" name="q" placeholder="Search for linen shirts, dresses..." aria-label="Search store">
    <button type="submit" class="velora-btn velora-btn--primary">Search</button>
  </form>

  <div class="velora-404__links">
    <a href="{{ routes.all_products_collection_url }}" class="velora-btn velora-btn--outline">Shop All Products</a>
  </div>

  {% if section.blocks.size > 0 %}
    <div class="velora-404__collections">
      {% for block in section.blocks %}
        {% assign col = block.settings.collection %}
        {% if col != blank %}
          <a href="{{ col.url }}" class="velora-404__card" {{ block.shopify_attributes }}>
            {% if col.featured_image %}
              {{ col.featured_image | image_url: width: 500 | image_tag: loading: 'lazy' }}
            {% else %}
              {{ 'collection-1' | placeholder_svg_tag: 'placeholder-svg' }}
            {% endif %}
            <span>{{ col.title | escape }}</span>
          </a>
        {% endif %}
      {% endfor %}
    </div>
  {% endif %}
</section>

{% stylesheet %}
  .velora-404 { padding-block: 5rem; text-align: center; max-width: 52rem; margin-inline: auto; }
  .velora-404__code { font-size: 0.875rem; letter-spacing: 0.15em; color: #666; margin-bottom: 0.5rem; }
  .velora-404__search { display: flex; gap: 0.5rem; margin-block: 1.5rem; max-width: 34rem; margin-inline: auto; }
  .velora-404__search input { flex: 1; padding: 0.75rem 1rem; border: 1px solid #ccc; border-radius: 4px; min-height: 44px; }
  .velora-404__links { margin-top: 1rem; }
  .velora-404__collections { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; margin-top: 2.5rem; text-align: left; }
  @media (max-width: 639px) { .velora-404__collections { grid-template-columns: 1fr; } }
  .velora-404__card { text-decoration: none; color: #111; display: grid; gap: 0.5rem; font-weight: 500; }
  .velora-404__card img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 6px; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA 404",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Page Not Found" },
    { "type": "text", "id": "subtext", "label": "Subtext", "default": "The page you are looking for may have moved. Try searching below." }
  ],
  "blocks": [
    {
      "type": "collection",
      "name": "Recovery Collection",
      "limit": 3,
      "settings": [
        { "type": "collection", "id": "collection", "label": "Collection" }
      ]
    }
  ]
}
{% endschema %}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Hardcoding `/collections/all` instead of `{{ routes.all_products_collection_url }}`.  
  **Fix:** Always use `routes.*` helpers for multi-market URL safety.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `sections/velora-404.liquid`.
2. **404 Route Test:** Navigate to `/this-page-does-not-exist` in `shopify theme dev` and confirm the VELORA 404 page renders instead of a blank screen.
3. **Recovery Flow Test:** Type `"linen"` in the 404 search bar and press `Enter` (confirm it routes to `/search?q=linen`), then go back and click `"Shop All Products"` and one recovery collection card.
4. **Mobile Stack Check:** In **DevTools (`F12`)** at `375px`, confirm the 3 recovery collection cards stack cleanly into 1 column.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Marketing teams frequently retire seasonal product URLs, sending ad or social traffic to 404s; a branded recovery 404 page with search and featured collections turns lost clicks back into revenue.
- **3-Question Quick Quiz:**
  1. Which template file does Shopify render automatically for any unmatched URL path?
  2. Why should the "Shop All Products" link use `{{ routes.all_products_collection_url }}` instead of `/collections/all`?
  3. What two recovery elements help a lost shopper continue browsing immediately on a 404 page?

<details>
<summary>Check Quiz Answers</summary>

1. `templates/404.json`.
2. `routes.all_products_collection_url` automatically respects the active Market/language prefix (such as `/en-ca/collections/all`).
3. A search bar (`action="{{ routes.search_url }}"`) and curated popular collection cards or a "Shop All" link.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Broken URLs render `sections/velora-404.liquid` with a working search bar, `"Shop All Products"` CTA, and 3 recovery collection cards. | Navigate to `/this-page-does-not-exist` and verify layout, search submission, and collection links. |
| Mobile (`375px`) | The 3 recovery collection cards stack cleanly into 1 column with full-width tap targets and zero overflow. | Open `/this-page-does-not-exist` at `375×812` in DevTools and inspect the stacked collection grid. |
| Edge / Error Case | Submitting an empty or whitespace search from the 404 search bar routes cleanly to `/search` without breaking layout. | Focus the 404 search input, submit empty and `"linen"` queries, and verify both route to `routes.search_url`. |

```bash
git status
git add .
git commit -m "Day 61: Add custom 404 experience and recovery navigation"
```

#### 6. End-of-Day Checklist
- [ ] Custom 404 page renders with search bar and collection recovery links.

---

### Day 62 — Upgrade-Safe Refactoring & Shared Snippets

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand **DRY (Don't Repeat Yourself)** in Shopify themes, `{% render %}` isolated variable scope, and upgrade-safe `velora-*` file naming.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *`render` Tag* documentation.
- **01:00–02:40 (100m) — Build:** Audit `sections/velora-*.liquid` for duplicated product card markup, consolidate everything into `snippets/velora-product-card.liquid`, and update Carousel, Collection, Search, and Recommendations to use `{% render 'velora-product-card' %}`.
- **02:40–03:20 (40m) — Solo Practice:** Extract duplicated button styles (`.velora-btn`, `.velora-btn--primary`, `.velora-btn--outline`) from individual sections into `assets/velora-tokens.css`.
- **03:20–03:45 (25m) — Debug & Test:** Run `git status` and `shopify theme check` to confirm zero broken references and clean core Horizon files.
- **03:45–04:00 (15m) — Document & Git Commit:** Commit Day 62 refactoring.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-product-card.liquid`, `assets/velora-tokens.css`, `sections/velora-product-carousel.liquid`, `sections/velora-main-collection.liquid`, `sections/velora-main-search.liquid`
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, `git status`, `git diff`, VS Code Search (`Ctrl+Shift+F`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/tags/render

#### 1. Plain-English Explanation & Key Terms Glossary
Before finishing Phase 04, look across your theme: did you copy-paste the same Product Card HTML into `velora-product-carousel`, `velora-main-collection`, and `velora-main-search`? If yes, changing one badge means editing 3 files! **Refactoring** means extracting shared UI into a single `snippets/velora-product-card.liquid` and keeping Horizon's core files untouched so future Horizon updates merge cleanly.

**Key Terms Glossary:**
- **DRY (Don't Repeat Yourself):** Keeping one single source of truth for UI components like product cards and buttons.
- **Isolated `render` Scope:** Variables inside a section are *not* visible inside `{% render 'snippet' %}` unless passed explicitly as parameters (`card_product: product`).
- **Upgrade-Safe Customization:** Putting custom code in `velora-*` files rather than editing Horizon's core files, minimizing merge conflicts.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[velora-product-carousel] ──┐
[velora-main-collection]  ──┼──► {% render 'velora-product-card', card_product: product %}
[velora-main-search]      ──┘            │
                                         ▼
                        [Edit 1 snippet -> Updates all 3 grids!]
```
Copy-pasting the same product card into 3 files is like handwriting 3 copies of a party invitation—if the time changes, you have to erase and rewrite all 3. Putting it in one `snippets/velora-product-card.liquid` is like using a photocopier master: fix the master once, and every page updates!

#### 2. Real Example / Code / Exact Clicks
1. Audit `sections/velora-*.liquid` for duplicated product card markup.
2. Consolidate into `snippets/velora-product-card.liquid` accepting `card_product` and `show_quick_add` (from Day 58).
3. Replace duplicated inline `.velora-product-card` HTML inside `sections/velora-product-carousel.liquid`, `sections/velora-main-collection.liquid`, `sections/velora-main-search.liquid`, and `sections/velora-recommendations.liquid` with:
   ```liquid
   {%- for product in section.settings.collection.products limit: section.settings.products_to_show -%}
     {% render 'velora-product-card', card_product: product, show_quick_add: section.settings.show_quick_add %}
   {%- endfor -%}
   ```

**Line-by-Line Plain-English Walkthrough:**
- `{% render 'velora-product-card', ... %}`: Calls the shared product card snippet in an isolated scope so variables from the parent section never leak or collide.
- `card_product: product`: Passes the current loop's `product` object into the snippet under the parameter name `card_product`.
- `show_quick_add: section.settings.show_quick_add`: Lets each section (like Collection vs. Carousel) toggle Quick Add/Quick View buttons independently while sharing 100% of the card markup.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `snippets/velora-product-card.liquid` and ensure it renders the product image, `{% render 'velora-product-badges', product: card_product %}`, title, price, and optional Quick Add / Quick View controls cleanly using `card_product`.
2. Open `sections/velora-product-carousel.liquid` (and any other grid section still using inline `.velora-product-card` markup) and replace the inline card HTML with `{% render 'velora-product-card', card_product: product, show_quick_add: false %}`.
3. Run `git status` and `shopify theme check` in your terminal to confirm core Horizon files are clean and zero template errors exist.

**Expected Output / How to Verify It Worked:**
- Editing a badge or spacing in `snippets/velora-product-card.liquid` updates Homepage Carousel, Collection Grid, and Search Results simultaneously.
- `shopify theme check` reports **0 errors**.

#### 3b. Exact Expected Terminal / Browser Output
**Terminal (`git status --short` & `shopify theme check`):**
```text
$ git status --short
M  assets/velora-tokens.css
M  sections/velora-main-collection.liquid
M  sections/velora-main-search.liquid
M  sections/velora-product-carousel.liquid
M  snippets/velora-product-card.liquid

$ shopify theme check
Checking theme files...
✓ 0 errors, 0 warnings
```

#### 4. 40-Minute Solo Practice Challenge
Extract your duplicated button styles (`.velora-btn`, `.velora-btn--primary`, `.velora-btn--outline`) out of individual sections into `assets/velora-tokens.css` so every section shares one consistent button system.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Append these shared button rules to `assets/velora-tokens.css`:

```css
.velora-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

.velora-btn--primary {
  background: var(--velora-ink, #141414);
  color: #ffffff;
  border: 1px solid var(--velora-ink, #141414);
}

.velora-btn--outline {
  background: transparent;
  color: var(--velora-ink, #141414);
  border: 1px solid currentColor;
}

.velora-btn:hover {
  opacity: 0.88;
}

.velora-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
```

2. Remove duplicate `.velora-btn` / `.velora-btn--primary` / `.velora-btn--outline` definitions from `sections/velora-newsletter.liquid` and any other sections where you copied them (keeping only hero-specific white button overrides inside `.velora-hero .velora-btn--primary`).
3. Reload the homepage, collection, and PDP in `shopify theme dev` to confirm all buttons render consistently.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using variables from the parent section *inside* a `render` snippet without passing them.  
  **Fix:** `render` creates an isolated scope—pass every needed variable explicitly (`card_product: product`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Duplicate Search:** In VS Code (`Ctrl+Shift+F`), search `sections/` for `velora-product-card__img-wrap` and confirm it only lives inside `snippets/velora-product-card.liquid` (not duplicated across sections).
2. **Visual Consistency Check:** Open the Homepage Carousel, Collection Grid, and Search Results in `shopify theme dev` and confirm all product cards and `.velora-btn` buttons render identically with zero broken images or missing prices.
3. **Core Horizon Cleanliness Check:** Run `git status` and confirm your custom changes live in `velora-*` files rather than scattered edits to Horizon's core sections.
4. **CLI Check:** Run `shopify theme check` and confirm `0` errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies hate inheriting themes with copy-pasted product cards and scattered edits to Horizon's core files because every design change takes 4× longer and theme updates break; clean `velora-*` snippets keep maintenance cheap and upgrade-safe.
- **3-Question Quick Quiz:**
  1. Why do variables from a parent section fail to work inside `{% render 'velora-product-card' %}` unless passed as arguments?
  2. What is the advantage of consolidating `.velora-btn` styles into `assets/velora-tokens.css` instead of repeating them in every section's `{% stylesheet %}`?
  3. Why should custom work live in `velora-*` files rather than editing Horizon's core files directly?

<details>
<summary>Check Quiz Answers</summary>

1. `{% render %}` creates an isolated variable scope, so you must pass data explicitly (e.g., `card_product: product, show_quick_add: true`).
2. It establishes a single source of truth for button styling and hover/disabled states across all templates.
3. It minimizes merge conflicts when pulling future upstream Horizon theme updates.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Homepage Carousel, Collection Grid, and Search Results all render `snippets/velora-product-card.liquid` and `.velora-btn` identically. | Compare product cards and buttons across `/`, `/collections/all`, and `/search?q=linen` in `shopify theme dev`. |
| Mobile (`375px`) | Refactored shared card and token styles maintain consistent 2-column grids and button sizing with zero regressions. | Inspect Home, Collection, and Search at `375×812` in DevTools and confirm no broken images or clipped buttons. |
| Edge / Error Case | Zero duplicated `velora-product-card__img-wrap` markup exists in `sections/`, and core Horizon files remain untouched. | Search `sections/` with `Ctrl+Shift+F`, run `git status`, and run `shopify theme check` (`0` errors). |

```bash
git status
git add .
git commit -m "Day 62: Refactor shared product card snippet and button tokens"
```

#### 6. End-of-Day Checklist
- [ ] Zero duplicated product card markup across sections.
- [ ] Shared button tokens consolidated in `assets/velora-tokens.css`.
- [ ] `shopify theme check` passes cleanly.

---

### Day 63 — Phase 04 End-to-End QA & Freelance Showcase Prep

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Review the complete 5-journey E2E storefront QA script and how to document Shopify builds for freelance portfolios (Upwork/Fiverr case studies).
- **00:40–01:00 (20m) — Official Docs:** Review Shopify's *Theme Store Submission & QA* checklist.
- **01:00–02:40 (100m) — Build:** Execute all 5 end-to-end storefront journeys on desktop (`1440px`) and mobile (`375px`), fixing any visual, console, or keyboard issues.
- **02:40–03:20 (40m) — Solo Practice:** Capture 4 full-page screenshots (Homepage, Collection with Filters, PDP with Swatches, Mobile Drawer) and write a 3-bullet freelance case study summary.
- **03:20–03:45 (25m) — Debug & Test:** Run final `shopify theme check` and verify Lighthouse scores on Home, Collection, and PDP.
- **03:45–04:00 (15m) — Document & Git Commit:** Commit and push Phase 04 to GitHub.

**Files & Tools Needed Today:**
- **Theme & Docs files:** `docs/phase-04-showcase.md` (create), `docs/screenshots/*.png` (create)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, `git`, Chrome DevTools (**Console**, **Device Toolbar**, **Lighthouse**, `Ctrl+Shift+P` → `Capture full size screenshot`)
- **Docs URL:** https://shopify.dev/docs/storefronts/themes/store/requirements

#### 1. Plain-English Explanation & Key Terms Glossary
You have now built a **complete custom Shopify storefront** (Home → Mega Menu → Collection → PDP → Search → Supporting Pages → 404). Today you run an end-to-end user journey test across desktop, mobile, and keyboard-only navigation, and package screenshots/notes for your freelance portfolio!

**Key Terms Glossary:**
- **E2E (End-to-End) QA:** Testing real user flows from entry to conversion rather than isolated files.
- **Portfolio Case Study:** Concise summary pairing screenshots with the business problem, technical solution (Horizon `/blocks`, Metafields, Storefront Filtering), and measurable outcome.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Home] --> [Mega Menu / Drawer] --> [Collection Filters] --> [PDP Swatches & ATC] --> [Search / 404]
   │              │                        │                        │                       │
   └──────────────┴────────────────────────┴────────────────────────┴───────────────────────┘
                                           ▼
                   [0 Console Errors + 375px Overflow False + CI Green]
```
Think of End-to-End (E2E) QA like test-driving a finished car before handing over the keys: checking that the headlights turn on in the garage isn't enough—you actually drive from the driveway, onto the highway, and park in reverse to prove every system works together.

#### 2. Real Example / Code / Exact Clicks
Walk through this **Full Storefront Test Script**:
1. **Home:** Announcement bar rotates, Hero CTA works, Recently Viewed populates after visiting a product.
2. **Navigation:** Mega menu opens/closes with keyboard; Mobile drawer opens at `375px`.
3. **Collection:** Filter by Size, Sort by Price, click Load More, open Quick View.
4. **PDP:** Switch Color swatch + Size pill, open Size Guide `<dialog>`, check Metafield tabs, Add to Cart.
5. **Search & Pages:** Search `"linen"`, test About, Contact form submission, FAQ, Blog, and `/404`.

**Line-by-Line Plain-English Walkthrough:**
- **Journey 1 (Home):** Verifies dynamic sections, Hero contrast, and `localStorage` persistence.
- **Journey 2 (Navigation):** Verifies desktop keyboard accessibility (`Tab`/`Escape`) and `375px` mobile drawer touch targets.
- **Journey 3 (Collection):** Verifies server-side `collection.filters`, single-form `sort_by`, and `DOMParser` Load More pagination.
- **Journey 4 (PDP):** Verifies zero-reload variant switching, `<dialog>` focus trapping, Metafield guards, and cart submission.
- **Journey 5 (Search & Pages):** Verifies mixed search results, alternate JSON templates, and 404 recovery links.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `shopify theme dev` with Chrome DevTools open (`Console` tab visible) and execute all 5 test journeys in Section 2 at both `1440px` desktop and `375px` mobile.
2. Run `shopify theme check` and verify `0 errors`.
3. Commit and push Phase 04:
   ```powershell
   git add .
   git commit -m "feat(phase-04): complete VELORA custom storefront pages and QA"
   git push origin main
   ```

**Expected Output / How to Verify It Worked:**
- All 5 journeys complete with 0 console errors and 0 horizontal overflow on `375px` mobile.
- GitHub Actions `theme-check` is green on `main`.

#### 3b. Exact Expected Terminal / Browser Output
**DevTools → Console (at `375px` mobile viewport):**
```text
> document.documentElement.scrollWidth <= window.innerWidth
< true
```
**Terminal (`git push origin main`):**
```text
[main 8a4f2c1] feat(phase-04): complete VELORA custom storefront pages and QA
 12 files changed, 640 insertions(+)
To github.com:your-handle/velora-horizon-theme.git
   3e91b04..8a4f2c1  main -> main
```

#### 4. 40-Minute Solo Practice Challenge
Take 4 clean full-page screenshots (Homepage, Collection with Filters, PDP with Swatches, Mobile Drawer) and write a 3-bullet case study summary in `docs/phase-04-showcase.md` that you can attach to Upwork/Fiverr proposals.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In Chrome DevTools (`F12`), press `Ctrl+Shift+P` → type `Capture full size screenshot` to save screenshots of:
   - `docs/screenshots/01-homepage.png` (1440px)
   - `docs/screenshots/02-collection-filters.png` (1440px)
   - `docs/screenshots/03-pdp-swatches.png` (1440px)
   - `docs/screenshots/04-mobile-drawer.png` (375px)
2. Create `docs/phase-04-showcase.md` with this ready-to-send freelance case study:

```markdown
# VELORA Apparel — Custom Shopify Horizon Storefront (Case Study)

- **Modular Horizon `/blocks` Architecture:** Built 10 merchant-editable sections and reusable nested Theme Blocks (`velora-cta-button`, `velora-eyebrow-heading`, `velora-content-stack`) plus Metaobject-powered testimonials (`velora_testimonial`), allowing non-technical staff to launch campaigns without developer help.
- **High-Converting Merchandising & Discovery:** Implemented native Search & Discovery Storefront Filtering, async Load More pagination, Quick View `<dialog>` modals, and a PDP featuring video/zoom media gallery, color swatches, size pills, IN/CM size guide, and Metafield care tabs.
- **Accessibility & Performance First:** Passed WCAG AA contrast checks, full keyboard-only navigation (`<dialog>` focus trapping, `Escape` closing, skip link), and zero horizontal overflow across `375px`–`1440px` viewports.
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Only testing in Chrome Desktop.  
  **Fix:** Always test mobile viewport (`375px`) and keyboard-only navigation before signing off.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **5-Journey Console Sweep:** Walk through all 5 journeys in Section 2 with **DevTools → Console** open and confirm `0` red uncaught errors.
2. **Mobile Overflow Sweep:** At `375px` on Home, Collection, PDP, Search, and `/404`, run `document.documentElement.scrollWidth <= window.innerWidth` in Console and confirm `true` on every template.
3. **Lighthouse Check:** Run **DevTools → Lighthouse** (Accessibility) on Home, Collection, and PDP and confirm scores `>= 95`.
4. **CLI & GitHub CI Check:** Run `shopify theme check` (`0` errors), push to `main`, and verify the GitHub Actions workflow passes green.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Freelance clients hire developers they can trust to ship tested, bug-free storefronts—and having crisp screenshots plus a 3-bullet technical case study turns your VELORA build into an instant Upwork/Fiverr portfolio asset.
- **3-Question Quick Quiz:**
  1. What are the 5 core user journeys you should verify in an end-to-end storefront QA pass?
  2. What Console expression checks whether any element on a `375px` mobile viewport causes horizontal overflow?
  3. Why is pairing screenshots with business outcomes (not just code lists) effective in a freelance case study?

<details>
<summary>Check Quiz Answers</summary>

1. Home, Navigation (mega menu + mobile drawer), Collection (filters, sort, Load More, Quick View), PDP (swatches, size guide, tabs, ATC), and Search/Supporting Pages/404.
2. `document.documentElement.scrollWidth <= window.innerWidth` (must return `true`).
3. Clients care about higher conversions, merchant self-service, and accessibility compliance—connecting your technical choices to those outcomes justifies higher rates.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | All 5 storefront journeys (Home, Collection, PDP, Search, 404) complete with `0` console errors and Lighthouse Accessibility `>= 95`. | Walk all 5 journeys in Chrome with DevTools Console open and run Lighthouse on Home, Collection, and PDP. |
| Mobile (`375px`) | `document.documentElement.scrollWidth <= window.innerWidth` returns `true` on all 5 templates with clean touch spacing. | Run the `scrollWidth <= innerWidth` check in Console at `375×812` on every template. |
| Edge / Error Case | `shopify theme check` reports `0` errors and `docs/phase-04-showcase.md` + `docs/screenshots/*.png` contain no broken links. | Run `shopify theme check`, preview `docs/phase-04-showcase.md`, and verify GitHub Actions CI passes green. |

```bash
git status
git add .
git commit -m "Day 63: Complete Phase 04 end-to-end QA and showcase docs"
```

#### 6. End-of-Day Checklist
- [ ] Passed all 5 end-to-end storefront journeys on desktop and mobile.
- [ ] Portfolio screenshots and 3-bullet case study saved.
- [ ] Phase 04 committed and pushed to GitHub.
