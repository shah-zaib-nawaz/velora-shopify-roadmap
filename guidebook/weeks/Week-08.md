# Week 08 — Product Page (PDP) Development (Days 50–56)

**Phase 04 · Goal:** Build a high-converting VELORA Product Detail Page (PDP) with an interactive media gallery (zoom + video), color swatches, size pills, zero-reload variant switching JS, accessible `<dialog>` size guide, sticky Add-to-Cart, metafield product tabs, Frequently Bought Together (FBT), and edge-case hardening.  
**Official Docs:** [Product Object](https://shopify.dev/docs/api/liquid/objects/product) · [Product Media](https://shopify.dev/docs/storefronts/themes/product-merchandising/media)

---

### Day 50 — PDP Conversion Hierarchy, Media Gallery, Click-Zoom & Video

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study `product.media` vs. `product.images`, `media.media_type` (`image`, `video`, `external_video`, `model`), and Web Component gallery state.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Product Media* and `video_tag` / `external_video_tag` docs.
- **01:00–02:40 (100m) — Build:** Create `snippets/velora-product-gallery.liquid`, style thumbnails + active slide + click-zoom, and render it in `sections/velora-main-product.liquid`.
- **02:40–03:20 (40m) — Solo Practice:** Add mouse-follow zoom panning (`mousemove` → `transformOrigin`) when `.is-zoomed` is active.
- **03:20–03:45 (25m) — Debug & Test:** Upload 1 MP4 product video + 3 photos to a VELORA test product and test thumbnail switching + zoom on desktop and mobile.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 50 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-product-gallery.liquid` (create), `sections/velora-main-product.liquid` (create), `templates/product.json` (edit via Theme Editor)
- **Shopify Admin:** **Products** (upload 3 photos + 1 MP4 video to a test product) and **Online Store → Themes → Customize → Products → Default product**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/storefronts/themes/product-merchandising/media

#### 1. Plain-English Explanation & Key Terms Glossary
The **Product Detail Page (PDP)** is where shoppers decide *"Yes, I'm buying this"* or leave.
- **`product.media`:** A product doesn't just have photos (`product.images`); it can also have **MP4 videos** (`video`), **YouTube/Vimeo** (`external_video`), and **3D models** (`model`). Always loop over `product.media` and check `media.media_type`!
- **Click-to-Zoom:** Fashion shoppers want to inspect fabric weave and stitching. Clicking an image should toggle a zoomed-in view (`scale(1.75)`) without leaving the page.

**Key Terms Glossary:**
- **`product.media`:** Liquid array containing all media types attached to a product (images, hosted videos, external videos, 3D models).
- **`media.media_type`:** String identifying the media kind (`'image'`, `'video'`, `'external_video'`, `'model'`).
- **`media.preview_image`:** Thumbnail image generated automatically by Shopify even for videos and 3D models.
- **Event Delegation (`e.target.closest(...)`):** Attaching one click listener on `<velora-product-gallery>` to handle all thumbnail and zoom clicks cleanly.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[product.media (images, video, 3D)] ──► [Thumbnail Strip + Main Stage]
                                                  │
[Click Thumbnail] ──(Event Delegation)──► [Swap Active Slide]
[Click Main Photo] ─────────────────────► [Toggle .is-zoomed (1.75x)]
```
Think of `<velora-product-gallery>` like a digital photo album with a magnifying glass attached. Instead of gluing a separate click sensor onto every single thumbnail, we put *one* smart listener on the whole album (`e.target.closest(...)`) that checks which thumbnail was tapped—and tapping the main photo holds up a 1.75× magnifying glass to inspect the fabric.

#### 2. Real Example / Code / Exact Clicks
**VELORA Media Gallery Snippet (`snippets/velora-product-gallery.liquid`):**
```liquid
<velora-product-gallery class="velora-gallery" data-section-id="{{ section.id }}">
  <div class="velora-gallery__thumbs" role="list">
    {% for media in product.media %}
      <button
        type="button"
        class="velora-gallery__thumb {% if forloop.first %}is-active{% endif %}"
        data-media-id="{{ media.id }}"
        aria-label="View media {{ forloop.index }}"
      >
        {{ media.preview_image | image_url: width: 160 | image_tag: loading: 'lazy' }}
        {% if media.media_type == 'video' or media.media_type == 'external_video' %}
          <span class="velora-thumb-badge" aria-hidden="true">▶</span>
        {% endif %}
      </button>
    {% endfor %}
  </div>

  <div class="velora-gallery__stage">
    {% for media in product.media %}
      <div
        class="velora-gallery__slide {% if forloop.first %}is-active{% endif %}"
        data-slide-media-id="{{ media.id }}"
      >
        {% case media.media_type %}
          {% when 'image' %}
            <button type="button" class="velora-zoom-trigger" data-zoom-toggle aria-label="Toggle zoom">
              {{ media | image_url: width: 1400 | image_tag: loading: 'eager', class: 'velora-gallery__img' }}
            </button>
          {% when 'video' %}
            {{ media | video_tag: controls: true, playsinline: true, class: 'velora-gallery__video' }}
          {% when 'external_video' %}
            {{ media | external_video_tag: class: 'velora-gallery__video' }}
        {% endcase %}
      </div>
    {% endfor %}
  </div>
</velora-product-gallery>

<style>
  .velora-gallery { display: grid; grid-template-columns: 76px 1fr; gap: 1rem; align-items: start; }
  .velora-gallery__thumbs { display: grid; gap: 0.5rem; }
  .velora-gallery__thumb { position: relative; padding: 0; border: 2px solid transparent; border-radius: 6px; overflow: hidden; background: #f6f6f6; cursor: pointer; }
  .velora-gallery__thumb.is-active { border-color: #111111; }
  .velora-gallery__thumb img { width: 100%; height: auto; display: block; }
  .velora-thumb-badge { position: absolute; right: 4px; bottom: 4px; background: rgba(0,0,0,0.7); color: #fff; font-size: 0.65rem; padding: 2px 5px; border-radius: 3px; }
  .velora-gallery__stage { overflow: hidden; border-radius: 8px; background: #f6f6f6; }
  .velora-gallery__slide { display: none; }
  .velora-gallery__slide.is-active { display: block; }
  .velora-zoom-trigger { width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; display: block; overflow: hidden; }
  .velora-zoom-trigger img, .velora-gallery__video { width: 100%; height: auto; display: block; transition: transform 0.25s ease; }
  .velora-zoom-trigger.is-zoomed { cursor: zoom-out; }
  .velora-zoom-trigger.is-zoomed img { transform: scale(1.75); }
  @media (max-width: 749px) {
    .velora-gallery { grid-template-columns: 1fr; }
    .velora-gallery__thumbs { order: 2; grid-auto-flow: column; grid-auto-columns: 64px; overflow-x: auto; }
  }
</style>

<script>
  if (!customElements.get('velora-product-gallery')) {
    customElements.define('velora-product-gallery', class extends HTMLElement {
      connectedCallback() {
        this.addEventListener('click', (e) => {
          const thumb = e.target.closest('[data-media-id]');
          if (thumb) this.showMedia(thumb.dataset.mediaId);
          const zoomBtn = e.target.closest('[data-zoom-toggle]');
          if (zoomBtn) zoomBtn.classList.toggle('is-zoomed');
        });
      }
      showMedia(id) {
        this.querySelectorAll('[data-media-id]').forEach((b) => b.classList.toggle('is-active', b.dataset.mediaId === String(id)));
        this.querySelectorAll('[data-slide-media-id]').forEach((s) => s.classList.toggle('is-active', s.dataset.slideMediaId === String(id)));
      }
    });
  }
</script>
```

**Line-by-Line Plain-English Walkthrough:**
- `<velora-product-gallery>`: A custom HTML element (Web Component) that scopes all thumbnail and zoom logic to this specific gallery.
- `{% for media in product.media %}`: Loops through all media (images, MP4s, YouTube/Vimeo) rather than `product.images` which ignores videos.
- `{{ media.preview_image | image_url: width: 160 | image_tag }}`: Renders a crisp 160px thumbnail for every media item, including videos.
- `{% if media.media_type == 'video' ... %}▶{% endif %}`: Overlays a small play badge on video thumbnails so shoppers know it's playable.
- `{% case media.media_type %}`: Chooses the right Shopify tag (`image_tag`, `video_tag`, or `external_video_tag`) depending on the media type.
- `transform: scale(1.75)` on `.is-zoomed img`: Zooms the photo to 175% inside its `overflow: hidden` wrapper without shifting the rest of the page.
- `@media (max-width: 749px)`: Moves thumbnails below the main stage (`order: 2`) as a horizontal swipeable strip on phones.
- `if (!customElements.get('velora-product-gallery'))`: Prevents a JavaScript error if the snippet is ever rendered more than once on the same page.
- `showMedia(id)`: Toggles `.is-active` on the matching thumbnail and main slide using `String(id)` so numeric and string IDs always match.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `snippets/velora-product-gallery.liquid` and paste the complete snippet from Section 2 above.
2. Create `sections/velora-main-product.liquid` with a 2-column PDP layout rendering the gallery on the left and product details on the right:
   ```liquid
   <section class="velora-pdp page-width">
     <div class="velora-pdp__grid">
       <div class="velora-pdp__media">
         {% render 'velora-product-gallery', product: product %}
       </div>
       <div class="velora-pdp__info">
         <h1>{{ product.title | escape }}</h1>
         <p data-product-price>{{ product.selected_or_first_available_variant.price | money }}</p>
         <div class="velora-pdp__desc">{{ product.description }}</div>
       </div>
     </div>
   </section>

   {% stylesheet %}
     .velora-pdp { padding-block: 3rem; }
     .velora-pdp__grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 3rem; align-items: start; }
     @media (max-width: 899px) { .velora-pdp__grid { grid-template-columns: 1fr; gap: 1.5rem; } }
   {% endstylesheet %}

   {% schema %}
   {
     "name": "VELORA Main Product",
     "settings": []
   }
   {% endschema %}
   ```
3. Wire `templates/product.json` to use `velora-main-product` (in **Customize → Products → Default product**, add **VELORA Main Product** and hide the default product section, then click **Save**).
4. In **Shopify Admin → Products**, open a test product, upload 1 MP4 video + 3 product photos under **Media**, and click **Save**.
5. Run `shopify theme dev`, open that product page, and test clicking thumbnails, playing the video, and clicking the main photo to zoom.

**Expected Output / How to Verify It Worked:**
- Clicking any thumbnail switches the active main slide immediately and highlights the selected thumbnail with a `#111111` border.
- Clicking the main image toggles `.is-zoomed` (`1.75x` zoom); clicking the video thumbnail plays the MP4 with native controls.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements on /products/velora-linen-shirt
<velora-product-gallery class="velora-gallery" data-section-id="template--123__main">
  <div class="velora-gallery__stage">
    <button type="button" class="velora-zoom-trigger is-zoomed" aria-pressed="true">
      <img src="https://cdn.shopify.com/..." style="transform: scale(1.75);">
```
And clicking a video thumbnail renders `<video controls playsinline ...>` playing smoothly inside the main stage.

#### 4. 40-Minute Solo Practice Challenge
Add mouse-follow panning when `.is-zoomed` is active: listen to `mousemove` on `.velora-zoom-trigger`, compute `(e.offsetX / rect.width) * 100` and `(e.offsetY / rect.height) * 100`, and update `img.style.transformOrigin = "${xPct}% ${yPct}%"` so shoppers can inspect any corner of the garment!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace the `<script>` block in `snippets/velora-product-gallery.liquid` with this complete script:

```html
<script>
  if (!customElements.get('velora-product-gallery')) {
    customElements.define('velora-product-gallery', class extends HTMLElement {
      connectedCallback() {
        this.addEventListener('click', (e) => {
          const thumb = e.target.closest('[data-media-id]');
          if (thumb) this.showMedia(thumb.dataset.mediaId);

          const zoomBtn = e.target.closest('[data-zoom-toggle]');
          if (zoomBtn) {
            const zoomed = zoomBtn.classList.toggle('is-zoomed');
            const img = zoomBtn.querySelector('img');
            if (!zoomed && img) img.style.transformOrigin = 'center center';
          }
        });

        this.addEventListener('mousemove', (e) => {
          const zoomBtn = e.target.closest('.velora-zoom-trigger.is-zoomed');
          if (!zoomBtn) return;
          const img = zoomBtn.querySelector('img');
          if (!img) return;
          const rect = zoomBtn.getBoundingClientRect();
          const xPct = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
          const yPct = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
          img.style.transformOrigin = `${xPct.toFixed(1)}% ${yPct.toFixed(1)}%`;
        });
      }

      showMedia(id) {
        this.querySelectorAll('.velora-zoom-trigger.is-zoomed').forEach((btn) => {
          btn.classList.remove('is-zoomed');
          const img = btn.querySelector('img');
          if (img) img.style.transformOrigin = 'center center';
        });
        this.querySelectorAll('[data-media-id]').forEach((b) => b.classList.toggle('is-active', b.dataset.mediaId === String(id)));
        this.querySelectorAll('[data-slide-media-id]').forEach((s) => s.classList.toggle('is-active', s.dataset.slideMediaId === String(id)));
      }
    });
  }
</script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Looping over `product.images` instead of `product.media`.  
  **Fix:** `product.images` skips all videos and 3D models. Always use `product.media`!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-product-gallery.liquid` and `sections/velora-main-product.liquid`.
2. **Thumbnail & Video Test:** On your test PDP in `shopify theme dev`, click each thumbnail and confirm the active border moves and the MP4 video plays with controls.
3. **Zoom & Pan Test:** Click the main photo to zoom (`1.75x`), move your mouse to all four corners (after Solo Practice), and click again to zoom back out cleanly.
4. **Mobile Strip Check:** Open **DevTools (`F12`)** at `375px` width and confirm the thumbnails sit horizontally below the main photo without causing page-wide horizontal scroll.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Apparel and luxury brands see immediate PDP conversion lifts when shoppers can inspect fabric texture with click-to-zoom and watch fit videos inline without leaving the product page.
- **3-Question Quick Quiz:**
  1. Why should a PDP gallery loop over `product.media` instead of `product.images`?
  2. What does `media.preview_image` provide when `media.media_type` is `'video'`?
  3. Why do we guard `customElements.define('velora-product-gallery', ...)` with `if (!customElements.get('velora-product-gallery'))`?

<details>
<summary>Check Quiz Answers</summary>

1. `product.images` only contains photos and skips MP4 videos, external YouTube/Vimeo videos, and 3D models, whereas `product.media` includes all media types.
2. Shopify automatically generates a thumbnail image for the video so you can render a consistent thumbnail strip with `image_url` + `image_tag`.
3. It prevents a `NotSupportedError` JavaScript crash if the gallery snippet is rendered more than once or reloaded dynamically in the Theme Editor.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `snippets/velora-product-gallery.liquid` switches thumbnails, opens click-to-zoom, and pans on mouse move. | Click thumbnails, toggle zoom, and move cursor over main image at `1280px`. |
| Mobile (`375px`) | Gallery thumbnails scroll/wrap cleanly and video media plays inline (`playsinline`) at `375px`. | Test image switching and MP4/external video playback at `375px`. |
| Edge / Error Case: Product with 0 images or mixed MP4/YouTube/Vimeo media | 0-image product renders placeholder cleanly without JS errors; video media does not trigger image zoom. | Test a product with no media and a product with mixed image + video. |

```bash
git status
git add .
git commit -m "Day 50: build velora-product-gallery with click-zoom and video support"
```

#### 6. End-of-Day Checklist
- [ ] Built `snippets/velora-product-gallery.liquid` supporting images, MP4 videos, and external videos.
- [ ] Thumbnail switching, click-to-zoom, and mouse-panning work smoothly.

---

### Day 51 — Color Swatches & Size Selector Pills with Out-of-Stock States

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study `product.options_with_values`, `value.swatch.color` / `value.swatch.image`, `value.available`, and native radio `<input>` + `<label>` accessibility.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Swatches & `product_option_value`* documentation.
- **01:00–02:40 (100m) — Build:** Create `snippets/velora-variant-picker.liquid`, style circular Color swatches and 44px Size pills with out-of-stock strike-throughs.
- **02:40–03:20 (40m) — Solo Practice:** Support `value.swatch.image` for patterned/fabric swatches (rendering a 64px thumbnail inside `.velora-swatch`).
- **03:20–03:45 (25m) — Debug & Test:** Test arrow-key navigation between radio options and verify sold-out variants show `.is-unavailable`.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 51 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-variant-picker.liquid` (create), `sections/velora-main-product.liquid` (edit to render picker)
- **Shopify Admin:** **Products** (add Color + Size options, set 1 size variant inventory to `0`)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/product_option_value

#### 1. Plain-English Explanation & Key Terms Glossary
Dropdown menus (`<select>`) hide options until clicked. Fashion stores convert much better when **Colors** are shown as circular **Swatches** and **Sizes** (`XS`, `S`, `M`, `L`) are shown as clickable **Pills**—with sold-out sizes clearly crossed out! Using `<input type="radio">` + `<label>` gives you keyboard arrow-key navigation and `:checked` CSS styling with zero extra JavaScript.

**Key Terms Glossary:**
- **`product.options_with_values`:** Liquid array of product options (e.g., Color, Size) where each `value` exposes `.available`, `.selected`, and `.swatch`.
- **`value.swatch.color` / `value.swatch.image`:** Shopify's native category metafield swatch data attached to color/pattern option values.
- **`product.has_only_default_variant`:** Boolean that is `true` for single-SKU products with no Color/Size options (so we hide the variant picker).

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[product.options_with_values]
        ├──► Color ──► [32×32px Circular Swatch (<input type="radio">)]
        └──► Size  ──► [44px Pill Button (if !available -> Crossed-Out)]
```
Dropdowns hide choices behind an extra click, like keeping clothes locked in a closet. Swatches and size pills lay every Color and Size out on the table at once using native `<input type="radio">` buttons—so `:checked` CSS draws the active ring and sold-out sizes get a clear diagonal line through them.

#### 2. Real Example / Code / Exact Clicks
**Variant Picker Snippet (`snippets/velora-variant-picker.liquid`):**
```liquid
{% unless product.has_only_default_variant %}
  <div class="velora-variant-picker" data-variant-picker>
    {% for option in product.options_with_values %}
      {% assign is_color = false %}
      {% if option.name == 'Color' or option.name == 'Colour' %}
        {% assign is_color = true %}
      {% endif %}

      <fieldset class="velora-option-group">
        <legend class="velora-option-group__label">
          {{ option.name | escape }}: <strong data-selected-value>{{ option.selected_value }}</strong>
        </legend>

        <div class="velora-option-group__values">
          {% for value in option.values %}
            {% assign input_id = section.id | append: '-' | append: option.position | append: '-' | append: forloop.index0 %}
            <input
              type="radio"
              id="{{ input_id }}"
              name="option-{{ option.position }}"
              value="{{ value | escape }}"
              class="visually-hidden velora-option-radio"
              {% if option.selected_value == value %}checked{% endif %}
              data-option-position="{{ option.position }}"
            >
            <label
              for="{{ input_id }}"
              class="{% if is_color %}velora-swatch{% else %}velora-size-pill{% endif %} {% unless value.available %}is-unavailable{% endunless %}"
              {% if is_color %}
                style="--swatch-color: {{ value.swatch.color | default: value | downcase }};"
                title="{{ value | escape }}"
              {% endif %}
            >
              {% if is_color %}
                <span class="visually-hidden">{{ value | escape }}</span>
              {% else %}
                {{ value | escape }}
              {% endif %}
            </label>
          {% endfor %}
        </div>
      </fieldset>
    {% endfor %}
  </div>
{% endunless %}

<style>
  .velora-option-group { border: 0; padding: 0; margin: 0 0 1rem; }
  .velora-option-group__label { font-size: 0.9rem; margin-bottom: 0.5rem; }
  .velora-option-group__values { display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .velora-swatch {
    width: 32px; height: 32px; border-radius: 999px;
    background: var(--swatch-color, #ccc); border: 1px solid rgba(0,0,0,0.2);
    cursor: pointer; display: inline-flex; align-items: center; justify-content: center; overflow: hidden;
  }
  .velora-option-radio:checked + .velora-swatch { outline: 2px solid #111; outline-offset: 2px; }
  .velora-size-pill {
    min-width: 44px; min-height: 44px; padding: 0 0.9rem;
    border: 1px solid #d4d4d4; border-radius: 4px;
    display: inline-flex; align-items: center; justify-content: center; cursor: pointer; font-weight: 500;
  }
  .velora-option-radio:checked + .velora-size-pill { background: #111; color: #fff; border-color: #111; }
  .velora-swatch.is-unavailable, .velora-size-pill.is-unavailable {
    opacity: 0.45;
    background-image: linear-gradient(to top left, transparent calc(50% - 1px), #666, transparent calc(50% + 1px));
  }
</style>
```

**Line-by-Line Plain-English Walkthrough:**
- `{% unless product.has_only_default_variant %}`: Hides the entire picker for simple single-SKU products (like a tote bag with no Color or Size).
- `{% if option.name == 'Color' or option.name == 'Colour' %}`: Checks whether the option should render as circular color swatches or rectangular size pills.
- `<fieldset>` + `<legend>`: Groups related radio buttons together semantically so screen readers announce `"Color: Navy"` when focused.
- `{% assign input_id = ... %}`: Builds a unique ID per section, option position, and value index so clicking a `<label>` always selects the exact matching `<input>`.
- `class="visually-hidden velora-option-radio"`: Hides the browser's default radio dot while keeping keyboard arrow-key navigation active.
- `{% unless value.available %}is-unavailable{% endunless %}`: Adds the `.is-unavailable` class when all variants for that option value are out of stock.
- `--swatch-color: {{ value.swatch.color | default: value | downcase }}`: Uses Shopify's native swatch color if set, or falls back to the CSS color name (e.g., `navy`, `black`).
- `.velora-option-radio:checked + .velora-size-pill`: Uses the CSS adjacent-sibling `+` selector to invert the selected size pill to black with white text without any JavaScript.
- `background-image: linear-gradient(...)`: Draws a diagonal strike-through line across sold-out swatches and size pills.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `snippets/velora-variant-picker.liquid` and paste the complete snippet from Section 2 above.
2. Open `sections/velora-main-product.liquid` and render `{% render 'velora-variant-picker', product: product %}` right below `<p data-product-price>...</p>`. Save.
3. In **Shopify Admin → Products**, open your test product and ensure it has at least 2 **Color** options and 3 **Size** options. Click into one size variant, set **Available** inventory to `0` (and uncheck **Continue selling when out of stock**), and click **Save**.
4. Preview the product in `shopify theme dev` and test clicking swatches/pills and pressing Left/Right arrow keys.

**Expected Output / How to Verify It Worked:**
- Colors render as `32×32px` circles with an active outer ring on the selected color.
- Sizes render as `44px`-tall pills; the out-of-stock size shows `45%` opacity with a diagonal strike-through line.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements
<fieldset class="velora-option">
  <input type="radio" id="opt-Color-Navy" name="option-Color" value="Navy" checked>
  <label for="opt-Color-Navy" class="velora-swatch" style="--swatch-color: #1b263b;"></label>
  ...
  <label for="opt-Size-L" class="velora-pill is-unavailable">L</label>
```
In DevTools → **Computed**, `.velora-pill` measures `min-height: 44px`, and `.velora-pill.is-unavailable` shows `opacity: 0.45` with a diagonal strike-through.

#### 4. 40-Minute Solo Practice Challenge
Support **custom swatch images** (e.g., striped or plaid fabric): if `value.swatch.image != blank`, render `value.swatch.image | image_url: width: 64 | image_tag` inside `.velora-swatch`!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `snippets/velora-variant-picker.liquid`, update the `<label>` content for color swatches:

```liquid
            <label
              for="{{ input_id }}"
              class="{% if is_color %}velora-swatch{% else %}velora-size-pill{% endif %} {% unless value.available %}is-unavailable{% endunless %}"
              {% if is_color %}
                style="--swatch-color: {{ value.swatch.color | default: value | downcase }};"
                title="{{ value | escape }}"
              {% endif %}
            >
              {% if is_color %}
                {% if value.swatch.image != blank %}
                  {{ value.swatch.image | image_url: width: 64 | image_tag: alt: value, loading: 'lazy', class: 'velora-swatch__img' }}
                {% endif %}
                <span class="visually-hidden">{{ value | escape }}</span>
              {% else %}
                {{ value | escape }}
              {% endif %}
            </label>
```

2. Add this rule inside `<style> ... </style>` in `snippets/velora-variant-picker.liquid`:

```css
  .velora-swatch__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Using `<div>` buttons instead of `<input type="radio">` + `<label>`.  
  **Fix:** Native radio buttons give you arrow-key navigation and `:checked` CSS styling for free.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-variant-picker.liquid`.
2. **Keyboard Arrow Test:** On your test PDP, click a Size pill, then press the **Left/Right Arrow** keys on your keyboard and confirm the active black pill moves between sizes.
3. **Out-of-Stock Visual Check:** Confirm the variant with `0` inventory displays `opacity: 0.45` and the diagonal strike-through line.
4. **Touch-Target Check:** Inspect `.velora-size-pill` in **DevTools → Computed** and confirm its height is `>= 44px`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Replacing clunky `<select>` dropdowns with visual color swatches and clear out-of-stock size pills reduces buyer friction and support tickets, making it one of the most requested PDP upgrades on freelance Shopify projects.
- **3-Question Quick Quiz:**
  1. Why should you wrap the variant picker in `{% unless product.has_only_default_variant %}`?
  2. What accessibility and CSS benefits do native `<input type="radio">` + `<label>` provide over `<div>` buttons?
  3. Which Liquid property on `product.options_with_values` tells you whether any variant with that option value is in stock?

<details>
<summary>Check Quiz Answers</summary>

1. Single-SKU products with no Color/Size options still have 1 default variant, so hiding the picker avoids showing a confusing `"Title: Default Title"` selector.
2. Native radio inputs give you Left/Right arrow-key navigation, screen-reader fieldset announcements, and `:checked + label` CSS styling with zero extra JavaScript.
3. `value.available` (e.g., `{% unless value.available %}is-unavailable{% endunless %}`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `snippets/velora-variant-picker.liquid` renders Color swatches and Size pills with crisp active borders. | Click Color and Size options at `1280px` and confirm active state updates. |
| Mobile (`375px`) | Swatches and size pills wrap cleanly with `>= 44x44px` touch targets and spacing at `375px`. | Inspect swatch/pill dimensions in DevTools at `375px`. |
| Edge / Error Case: Unavailable or sold-out option combination | Out-of-stock/unavailable options display a distinct visual crossed-out/muted state and remain screen-reader announced. | Select a Color whose Medium size is sold out and verify the visual + `aria`/`disabled` state. |

```bash
git status
git add .
git commit -m "Day 51: build velora-variant-picker with swatches and out-of-stock states"
```

#### 6. End-of-Day Checklist
- [ ] Built `snippets/velora-variant-picker.liquid` with Color swatches and Size pills.
- [ ] Unavailable options display a clear visual out-of-stock state.

---

### Day 52 — Variant Switching JS, Dynamic Pricing, SKU & Live Stock Messaging

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand `product.variants | json`, `window.history.replaceState`, `input[name="id"]`, and matching `variant.options`.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Variant Selection & `history.replaceState`* guidelines.
- **01:00–02:40 (100m) — Build:** Wrap the PDP in `<velora-variant-controller>` inside `sections/velora-main-product.liquid` to update `input[name="id"]`, URL `?variant=`, price, button state, and gallery media.
- **02:40–03:20 (40m) — Solo Practice:** Replace hardcoded `$` formatting with `Intl.NumberFormat` using `cart.currency.iso_code`, and add a `[data-stock-status]` low-stock badge (`"Only X left!"`).
- **03:20–03:45 (25m) — Debug & Test:** Switch between in-stock and sold-out variants, then click Add to Cart and verify the exact selected variant lands in `/cart`.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 52 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-main-product.liquid` (edit)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Console**, **Elements**)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/variant

#### 1. Plain-English Explanation & Key Terms Glossary
When a shopper clicks **Navy** + **Medium**, 5 things must update *instantly without reloading the page*:
1. The hidden `<input name="id">` inside the Add-to-Cart form (so Shopify adds the *exact* Navy/Medium variant ID).
2. The **Price** (and Compare-at price if on sale).
3. The **SKU** and **Low Stock** message (e.g., `"Only 3 left in stock!"`).
4. The **Add to Cart button** text/disabled state (`"Add to Cart"` vs `"Sold Out"`).
5. The **Gallery image** jumps to Navy's photo, and the URL updates (`?variant=12345`).

**Key Terms Glossary:**
- **`product.variants | json`:** Embeds all variant objects (ID, options, price in cents, `available`, `featured_media`, `sku`) directly in the page for instant JS lookup.
- **`window.history.replaceState`:** Updates the browser's `?variant=...` URL without triggering a page reload or cluttering browser Back history.
- **Variant Price in Cents:** Shopify JSON stores prices as integers in minor units (`8500` = `$85.00`), so divide by `100` before formatting.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click Swatch/Pill] ──► [Match Selected Options in product.variants JSON]
                                   │
          ┌────────────────────────┼────────────────────────┐
          ▼                        ▼                        ▼
[Update hidden <input name="id">] [Update Price/SKU/Btn] [history.replaceState(?variant=id)]
```
Think of `<velora-variant-controller>` like a train switchboard: when you flip the switches to **Navy** + **Medium**, it looks up that exact seat ticket in the embedded `product.variants` JSON list, stamps the ticket ID onto the hidden `<input name="id">`, updates the price tag and button, and swaps `?variant=` in the URL without reloading the page.

#### 2. Real Example / Code / Exact Clicks
**Embed product JSON + variant controller (`sections/velora-main-product.liquid`):**
```liquid
<velora-variant-controller
  data-section-id="{{ section.id }}"
  data-url="{{ product.url }}"
  data-currency="{{ cart.currency.iso_code }}"
>
  <script type="application/json" data-product-variants>
    {{ product.variants | json }}
  </script>

  <div class="velora-pdp__grid">
    <div class="velora-pdp__media">
      {% render 'velora-product-gallery', product: product %}
    </div>
    <div class="velora-pdp__info">
      <h1>{{ product.title | escape }}</h1>
      <p data-product-price>{{ product.selected_or_first_available_variant.price | money }}</p>
      {% render 'velora-variant-picker', product: product %}

      {% form 'product', product, data-velora-product-form: '' %}
        <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">
        <button
          type="submit"
          class="velora-btn velora-btn--primary"
          data-add-to-cart
          {% unless product.selected_or_first_available_variant.available %}disabled{% endunless %}
        >
          {% if product.selected_or_first_available_variant.available %}Add to Cart{% else %}Sold Out{% endif %}
        </button>
      {% endform %}

      <div class="velora-pdp__desc">{{ product.description }}</div>
    </div>
  </div>
</velora-variant-controller>

<script>
  if (!customElements.get('velora-variant-controller')) {
    customElements.define('velora-variant-controller', class extends HTMLElement {
      connectedCallback() {
        this.variants = JSON.parse(this.querySelector('[data-product-variants]').textContent);
        this.addEventListener('change', (e) => {
          if (e.target.matches('.velora-option-radio')) {
            const legendVal = e.target.closest('.velora-option-group')?.querySelector('[data-selected-value]');
            if (legendVal) legendVal.textContent = e.target.value;
            this.onOptionChange();
          }
        });
      }

      getSelectedOptions() {
        return Array.from(this.querySelectorAll('.velora-option-radio:checked'))
          .sort((a, b) => Number(a.dataset.optionPosition) - Number(b.dataset.optionPosition))
          .map((input) => input.value);
      }

      onOptionChange() {
        const selected = this.getSelectedOptions();
        const variant = this.variants.find((v) =>
          v.options.every((opt, idx) => opt === selected[idx])
        );
        if (!variant) return;

        // 1. Update hidden variant ID
        const idInput = this.querySelector('input[name="id"]');
        if (idInput) idInput.value = variant.id;

        // 2. Update URL without reload
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());

        // 3. Update Price & Button
        const priceEl = this.querySelector('[data-product-price]');
        if (priceEl) priceEl.textContent = `$${(variant.price / 100).toFixed(2)}`;

        const submitBtn = this.querySelector('[data-add-to-cart]');
        if (submitBtn) {
          submitBtn.disabled = !variant.available;
          submitBtn.textContent = variant.available ? 'Add to Cart' : 'Sold Out';
        }

        // 4. Jump gallery to variant's featured media
        if (variant.featured_media?.id) {
          this.querySelector('velora-product-gallery')?.showMedia(variant.featured_media.id);
        }
      }
    });
  }
</script>
```

**Line-by-Line Plain-English Walkthrough:**
- `<script type="application/json" data-product-variants>{{ product.variants | json }}</script>`: Embeds all variant data directly in the HTML so switching options is instant with zero network delay.
- `this.addEventListener('change', ...)`: Listens for any radio button change inside `<velora-variant-controller>` and updates the legend text (e.g., `Color: Navy`) before running `onOptionChange()`.
- `getSelectedOptions()`: Collects the currently checked radio values, sorted by `data-option-position` (`1`, `2`, `3`), so they line up with `variant.options` (`[Color, Size]`).
- `this.variants.find(...)`: Searches the variant array for the single variant whose `options` match every selected option.
- `idInput.value = variant.id`: Updates the hidden `<input name="id">` so clicking **Add to Cart** submits the newly selected variant.
- `window.history.replaceState(...)`: Updates `?variant=<id>` in the browser address bar without reloading the page or adding extra Back-button steps.
- `(variant.price / 100).toFixed(2)`: Converts Shopify's integer price in cents (e.g., `8500`) into dollars (`$85.00`).
- `this.querySelector('velora-product-gallery')?.showMedia(...)`: Calls the gallery Web Component's `showMedia()` method from Day 50 to jump to the variant's assigned photo.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `sections/velora-main-product.liquid` and wrap `.velora-pdp__grid` inside `<velora-variant-controller data-section-id="{{ section.id }}" data-url="{{ product.url }}" data-currency="{{ cart.currency.iso_code }}">`.
2. Inside `<velora-variant-controller>`, add `<script type="application/json" data-product-variants>{{ product.variants | json }}</script>`, and inside `.velora-pdp__info` wrap the Add-to-Cart button in `{% form 'product', product %}`:
   ```liquid
   {% form 'product', product, data-velora-product-form: '' %}
     <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">
     <button
       type="submit"
       class="velora-btn velora-btn--primary"
       data-add-to-cart
       {% unless product.selected_or_first_available_variant.available %}disabled{% endunless %}
     >
       {% if product.selected_or_first_available_variant.available %}Add to Cart{% else %}Sold Out{% endif %}
     </button>
   {% endform %}
   ```
3. Paste the `<script>` for `velora-variant-controller` from Section 2 at the bottom of `sections/velora-main-product.liquid` and save.
4. Click different Color/Size combinations in `shopify theme dev`, then click **Add to Cart**.

**Expected Output / How to Verify It Worked:**
- Clicking a different Color/Size updates `?variant=<id>` in the address bar, updates the price and legend label, disables the button on sold-out variants, and switches the gallery photo.
- Clicking **Add to Cart** adds the exact selected Color/Size to the cart.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser Address Bar after clicking Navy + Medium:
http://127.0.0.1:9292/products/velora-linen-shirt?variant=45891234567890

# Browser DevTools -> Elements
<input type="hidden" name="id" value="45891234567890">
<p data-product-price>$85.00</p>
```
Clicking **Add to Cart** submits `id=45891234567890`, and `/cart` shows `VELORA Linen Shirt — Navy / Medium`.

#### 4. 40-Minute Solo Practice Challenge
Use `Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'currency', currency: this.dataset.currency || 'USD' })` instead of hardcoded `$` so multi-currency Markets display the right symbol! Also update a `[data-stock-status]` badge: if `variant.inventory_management === 'shopify'` and `variant.inventory_quantity > 0 && variant.inventory_quantity <= 5`, show `"Only ${variant.inventory_quantity} left!"`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `sections/velora-main-product.liquid`, add this badge element right below `<p data-product-price>...</p>`:

```liquid
<p class="velora-stock-badge" data-stock-status hidden></p>
```

2. Update `onOptionChange()` inside `velora-variant-controller` in `sections/velora-main-product.liquid`:

```javascript
      onOptionChange() {
        const selected = this.getSelectedOptions();
        const variant = this.variants.find((v) =>
          v.options.every((opt, idx) => opt === selected[idx])
        );
        if (!variant) return;

        // 1. Update hidden variant ID
        const idInput = this.querySelector('input[name="id"]');
        if (idInput) idInput.value = variant.id;

        // 2. Update URL without reload
        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());

        // 3. Locale-aware Price formatting
        const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {
          style: 'currency',
          currency: this.dataset.currency || 'USD'
        });
        const priceEl = this.querySelector('[data-product-price]');
        if (priceEl) priceEl.textContent = formatter.format(variant.price / 100);

        // 4. Low-stock badge
        const stockEl = this.querySelector('[data-stock-status]');
        if (stockEl) {
          if (variant.inventory_management === 'shopify' && variant.inventory_quantity > 0 && variant.inventory_quantity <= 5) {
            stockEl.textContent = `Only ${variant.inventory_quantity} left!`;
            stockEl.hidden = false;
          } else {
            stockEl.hidden = true;
          }
        }

        // 5. Update Add to Cart button
        const submitBtn = this.querySelector('[data-add-to-cart]');
        if (submitBtn) {
          submitBtn.disabled = !variant.available;
          submitBtn.textContent = variant.available ? 'Add to Cart' : 'Sold Out';
        }

        // 6. Jump gallery to variant's featured media
        if (variant.featured_media?.id) {
          this.querySelector('velora-product-gallery')?.showMedia(variant.featured_media.id);
        }
      }
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Updating the visible price but forgetting `input[name="id"]`.  
  **Fix:** Always update the hidden `<input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">` so the right variant lands in the cart!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `sections/velora-main-product.liquid`.
2. **URL & Hidden Input Check:** Open **DevTools (`F12`) → Elements**, locate `<input type="hidden" name="id">`, click a different Color/Size on the PDP, and confirm both `input.value` and `?variant=` in the browser URL bar update to the same new variant ID.
3. **Sold-Out State Check:** Select your `0`-inventory variant and confirm the button becomes `disabled` and reads `"Sold Out"`.
4. **End-to-End Add Check:** Select an in-stock variant, click **Add to Cart**, and confirm the exact Color/Size you selected appears in `/cart`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** If a customer selects "Navy / Large" and the cart receives "Black / Small" because `input[name="id"]` wasn't updated, the store loses money on returns and chargebacks; reliable zero-reload variant switching is core to every custom PDP build.
- **3-Question Quick Quiz:**
  1. Why do we use `window.history.replaceState` instead of `window.location.href = ...` when updating `?variant=`?
  2. Why must you divide `variant.price` by `100` before formatting it in JavaScript?
  3. What happens if your JS updates the displayed price and button text, but forgets to update `input[name="id"]`?

<details>
<summary>Check Quiz Answers</summary>

1. `replaceState` updates the URL's `?variant=` parameter instantly without triggering a full page reload or cluttering the browser's Back button history.
2. Shopify's `product.variants | json` outputs prices as integer cents (minor currency units, e.g., `8500` for `$85.00`).
3. Clicking **Add to Cart** will submit the initial default variant ID instead of the newly selected Color/Size.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Selecting variants updates `input[name="id"]`, `?variant=` URL, price, SKU, stock message, and gallery image without reload. | Switch between 2+ variants at `1280px` and inspect URL + hidden `input[name="id"]`. |
| Mobile (`375px`) | Dynamic price, stock badge, and Add-to-Cart button update smoothly at `375px` without layout shift. | Switch variants at `375px` and watch for CLS or button wrapping. |
| Edge / Error Case: Switching to a sold-out or nonexistent variant combination | Add-to-Cart button disables and changes text to Sold Out / Unavailable without crashing JS. | Select an unavailable option combo and verify button is disabled with 0 Console errors. |

```bash
git status
git add .
git commit -m "Day 52: add variant switching JS with dynamic price, SKU, and stock state"
```

#### 6. End-of-Day Checklist
- [ ] Variant switching updates `input[name="id"]`, URL, price, button state, and gallery image.
- [ ] Tested switching between available and sold-out variants with zero page reloads.

---

### Day 53 — Accessible `<dialog>` Size Guide Modal, Sticky ATC & Shipping Info

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand `<dialog>` modals for product sizing and `IntersectionObserver` for scroll-triggered Sticky Add-to-Cart bars.
- **00:40–01:00 (20m) — Official Docs:** Review MDN `IntersectionObserver` API.
- **01:00–02:40 (100m) — Build:** Create `snippets/velora-size-guide.liquid`, add Shipping Info to `sections/velora-main-product.liquid`, and wire the `IntersectionObserver` Sticky Add-to-Cart bar.
- **02:40–03:20 (40m) — Solo Practice:** Add an **IN / CM** unit toggle inside `#VeloraSizeGuide` that converts measurements (`* 2.54`, rounded to 1 decimal place).
- **03:20–03:45 (25m) — Debug & Test:** Scroll past the main Add-to-Cart button on mobile and desktop to verify the sticky bar appears/disappears smoothly.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 53 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-size-guide.liquid` (create), `snippets/velora-variant-picker.liquid` (edit), `sections/velora-main-product.liquid` (edit)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12` → Device Toolbar)
- **Docs URL:** https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver

#### 1. Plain-English Explanation & Key Terms Glossary
Fashion returns happen mostly because of sizing. An **accessible `<dialog>` Size Guide** lets shoppers check chest/waist measurements without leaving the PDP, and a **Sticky Add-to-Cart Bar** appears when they scroll down past the main button so they can buy at any moment.

**Key Terms Glossary:**
- **`IntersectionObserver`:** Browser API that efficiently watches whether an element (like the primary Add-to-Cart button) is currently visible in the viewport—no laggy `scroll` event listeners needed.
- **Sticky Add-to-Cart Bar:** A compact fixed bottom bar displaying product title, price, and an Add-to-Cart trigger when the main form scrolls off-screen.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Click "Size Guide"] ──► [<dialog id="VeloraSizeGuide">.showModal()] ──► [Focus Trapped + Escape]

[Scroll Past Main ATC] ──► [IntersectionObserver (isIntersecting === false)] ──► [Show Sticky Bar]
```
`IntersectionObserver` is like a motion sensor pointed at the main **Add to Cart** button: as long as the button is on screen, the sensor stays quiet, and the moment you scroll past it, the sensor flips on the compact **Sticky Add-to-Cart** bar at the bottom of your screen so you never have to scroll back up to buy.

#### 2. Real Example / Code / Exact Clicks
**A. Size Guide Modal (`snippets/velora-size-guide.liquid`):**
```liquid
<button type="button" class="velora-link-btn" data-open-size-guide>Size Guide</button>

<dialog id="VeloraSizeGuide" class="velora-modal" aria-labelledby="SizeGuideTitle">
  <div class="velora-modal__header">
    <h2 id="SizeGuideTitle">VELORA Size Guide (Inches)</h2>
    <button type="button" class="velora-icon-btn" aria-label="Close size guide" data-close-size-guide>✕</button>
  </div>
  <table class="velora-size-table">
    <thead>
      <tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th></tr>
    </thead>
    <tbody>
      <tr><td>XS</td><td>32–34</td><td>25–27</td><td>35–37</td></tr>
      <tr><td>S</td><td>35–37</td><td>28–30</td><td>38–40</td></tr>
      <tr><td>M</td><td>38–40</td><td>31–33</td><td>41–43</td></tr>
      <tr><td>L</td><td>41–43</td><td>34–36</td><td>44–46</td></tr>
    </tbody>
  </table>
</dialog>

<script>
  (() => {
    const modal = document.getElementById('VeloraSizeGuide');
    if (!modal) return;
    document.querySelectorAll('[data-open-size-guide]').forEach((b) => b.addEventListener('click', () => modal.showModal()));
    modal.querySelector('[data-close-size-guide]')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });
  })();
</script>
```

**B. Sticky Add-to-Cart Observer:**
```javascript
const mainAtc = document.querySelector('[data-add-to-cart]');
const stickyBar = document.querySelector('[data-sticky-atc]');
if (mainAtc && stickyBar) {
  const observer = new IntersectionObserver(([entry]) => {
    stickyBar.hidden = entry.isIntersecting;
  });
  observer.observe(mainAtc);
}
```

**Line-by-Line Plain-English Walkthrough:**
- `aria-labelledby="SizeGuideTitle"`: Connects the `<dialog>` to its `<h2>` heading so screen readers announce `"VELORA Size Guide (Inches), dialog"` when opened.
- `modal.showModal()` & `modal.close()`: Opens and closes the native modal with built-in backdrop dimming and `Escape` key support.
- `if (e.target === modal) modal.close()`: Closes the Size Guide if the user clicks on the dimmed backdrop outside the modal box.
- `new IntersectionObserver(([entry]) => ...)`: Creates a lightweight browser observer that fires only when `mainAtc` enters or leaves the screen.
- `stickyBar.hidden = entry.isIntersecting`: Hides the sticky bottom bar whenever the main Add-to-Cart button is already visible, and reveals it as soon as the shopper scrolls past it.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `snippets/velora-size-guide.liquid` with the code from Section 2A and render `{% render 'velora-size-guide' %}` right next to the Size option in `snippets/velora-variant-picker.liquid` (inside `{% unless is_color %}` or right after `</legend>`).
2. Inside `sections/velora-main-product.liquid`, add a **Shipping Info** note right below the Add-to-Cart form:
   ```liquid
   <p class="velora-shipping-note">Free express shipping over $120 · Free 30-day returns</p>
   ```
3. Add the Sticky Add-to-Cart bar at the bottom of `sections/velora-main-product.liquid` and wire it with the `IntersectionObserver` script from Section 2B:
   ```liquid
   <div class="velora-sticky-atc" data-sticky-atc hidden>
     <div class="page-width velora-sticky-atc__inner">
       <span>{{ product.title | escape }}</span>
       <button type="button" class="velora-btn velora-btn--primary" onclick="document.querySelector('[data-add-to-cart]')?.click()">
         Add to Cart
       </button>
     </div>
   </div>
   ```
   Add these styles inside `{% stylesheet %} ... {% endstylesheet %}` in `sections/velora-main-product.liquid`:
   ```css
   .velora-shipping-note {
     margin: 0.75rem 0 1.25rem;
     font-size: 0.875rem;
     color: #525252;
   }
   .velora-sticky-atc {
     position: fixed;
     left: 0;
     right: 0;
     bottom: 0;
     z-index: 35;
     background: #ffffff;
     border-top: 1px solid #e5e5e5;
     padding-block: 0.75rem;
     box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.06);
   }
   .velora-sticky-atc__inner {
     display: flex;
     align-items: center;
     justify-content: space-between;
     gap: 1rem;
   }
   ```

**Expected Output / How to Verify It Worked:**
- Clicking `Size Guide` opens `#VeloraSizeGuide` with focus trapped inside; `Escape` or backdrop click closes it.
- Scrolling down past the main Add-to-Cart button reveals the sticky bar at the bottom; scrolling back up hides it.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements (when scrolled past main Add-to-Cart)
<div class="velora-sticky-atc" data-sticky-atc>  <!-- hidden attribute removed -->
  <div class="velora-sticky-atc__inner">...</div>
</div>

# When "Size Guide" is clicked:
<dialog id="VeloraSizeGuide" class="velora-modal" open>...</dialog>
```
Scrolling back up to the main Add-to-Cart button adds `hidden` back onto `[data-sticky-atc]` automatically.

#### 4. 40-Minute Solo Practice Challenge
Add an **Inches / Centimeters** toggle inside `#VeloraSizeGuide` so clicking `CM` multiplies all table numbers by `2.54` and rounds to 1 decimal place.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `snippets/velora-size-guide.liquid` with this complete version supporting `IN` / `CM` conversion:

```liquid
<button type="button" class="velora-link-btn" data-open-size-guide>Size Guide</button>

<dialog id="VeloraSizeGuide" class="velora-modal" aria-labelledby="SizeGuideTitle">
  <div class="velora-modal__header">
    <h2 id="SizeGuideTitle" data-size-title>VELORA Size Guide (Inches)</h2>
    <button type="button" class="velora-icon-btn" aria-label="Close size guide" data-close-size-guide>✕</button>
  </div>

  <div class="velora-unit-toggle" role="group" aria-label="Measurement unit">
    <button type="button" class="is-active" data-unit-btn="in" aria-pressed="true">IN</button>
    <button type="button" data-unit-btn="cm" aria-pressed="false">CM</button>
  </div>

  <table class="velora-size-table">
    <thead>
      <tr><th>Size</th><th>Chest</th><th>Waist</th><th>Hip</th></tr>
    </thead>
    <tbody>
      <tr><td>XS</td><td data-in="32–34">32–34</td><td data-in="25–27">25–27</td><td data-in="35–37">35–37</td></tr>
      <tr><td>S</td><td data-in="35–37">35–37</td><td data-in="28–30">28–30</td><td data-in="38–40">38–40</td></tr>
      <tr><td>M</td><td data-in="38–40">38–40</td><td data-in="31–33">31–33</td><td data-in="41–43">41–43</td></tr>
      <tr><td>L</td><td data-in="41–43">41–43</td><td data-in="34–36">34–36</td><td data-in="44–46">44–46</td></tr>
    </tbody>
  </table>
</dialog>

<style>
  .velora-modal { width: min(92vw, 520px); border: 0; border-radius: 10px; padding: 1.5rem; }
  .velora-modal::backdrop { background: rgba(0, 0, 0, 0.45); }
  .velora-modal__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; }
  .velora-unit-toggle { display: inline-flex; gap: 0.25rem; margin-bottom: 1rem; }
  .velora-unit-toggle button { min-height: 36px; padding: 0.25rem 0.75rem; border: 1px solid #d4d4d4; background: #fff; border-radius: 4px; cursor: pointer; }
  .velora-unit-toggle button.is-active { background: #111; color: #fff; border-color: #111; }
  .velora-size-table { width: 100%; border-collapse: collapse; text-align: left; }
  .velora-size-table th, .velora-size-table td { padding: 0.6rem; border-bottom: 1px solid #eaeaea; }
</style>

<script>
  (() => {
    const modal = document.getElementById('VeloraSizeGuide');
    if (!modal) return;
    document.querySelectorAll('[data-open-size-guide]').forEach((b) => b.addEventListener('click', () => modal.showModal()));
    modal.querySelector('[data-close-size-guide]')?.addEventListener('click', () => modal.close());
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.close(); });

    const title = modal.querySelector('[data-size-title]');
    const cells = modal.querySelectorAll('[data-in]');
    modal.querySelectorAll('[data-unit-btn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const unit = btn.dataset.unitBtn;
        modal.querySelectorAll('[data-unit-btn]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        if (title) title.textContent = `VELORA Size Guide (${unit === 'cm' ? 'Centimeters' : 'Inches'})`;
        cells.forEach((cell) => {
          const base = cell.dataset.in;
          cell.textContent = unit === 'cm'
            ? base.replace(/\d+(\.\d+)?/g, (n) => (Number(n) * 2.54).toFixed(1))
            : base;
        });
      });
    });
  })();
</script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving the Sticky Add-to-Cart bar visible at the top of the page when the main Add-to-Cart button is already on screen.  
  **Fix:** Use `IntersectionObserver` to toggle `stickyBar.hidden = entry.isIntersecting`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-size-guide.liquid` and `sections/velora-main-product.liquid`.
2. **Modal & Unit Conversion Test:** Click **Size Guide**, toggle `CM` (confirm `32–34` converts to `81.3–86.4`), toggle back to `IN`, and press `Escape` to close.
3. **Sticky Bar Scroll Test:** At `375px` mobile and `1440px` desktop, scroll down past `[data-add-to-cart]` and confirm `[data-sticky-atc]` appears; scroll back up and confirm it hides.
4. **Console Check:** Confirm zero uncaught errors in **DevTools → Console**.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Size guides with live IN/CM conversion directly cut apparel return rates, while `IntersectionObserver` sticky Add-to-Cart bars keep the buy button within thumb reach on long mobile PDPs without hurting scroll performance.
- **3-Question Quick Quiz:**
  1. Why is `IntersectionObserver` preferred over a `window.addEventListener('scroll', ...)` listener for a Sticky Add-to-Cart bar?
  2. In `new IntersectionObserver(([entry]) => { stickyBar.hidden = entry.isIntersecting; })`, when does the sticky bar become visible?
  3. Why should `#VeloraSizeGuide` include `aria-labelledby="SizeGuideTitle"`?

<details>
<summary>Check Quiz Answers</summary>

1. `IntersectionObserver` runs asynchronously only when the target element enters or leaves the viewport, avoiding laggy scroll-frame calculations.
2. When `entry.isIntersecting` is `false` (meaning the main Add-to-Cart button has scrolled off-screen), `stickyBar.hidden` becomes `false` and the bar appears.
3. It links the `<dialog>` to its `<h2>` heading so screen readers announce the modal's title when it opens.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `<dialog>` Size Guide modal opens, toggles `IN`/`CM` units, and Sticky ATC bar appears when main ATC scrolls out of view. | Open Size Guide, toggle `IN`/`CM`, close with `Escape`, and scroll down to trigger Sticky ATC at `1280px`. |
| Mobile (`375px`) | Size Guide table scrolls horizontally inside `<dialog>` if needed and Sticky ATC docks cleanly at bottom of `375px`. | Test Size Guide and Sticky ATC bar at `375px`. |
| Edge / Error Case: Clicking Sticky ATC on a sold-out variant or closing `<dialog>` via backdrop | Sticky ATC mirrors main variant availability, and backdrop/Escape closes `<dialog>` cleanly. | Select a sold-out variant and verify Sticky ATC is also disabled. |

```bash
git status
git add .
git commit -m "Day 53: add dialog size guide modal, sticky ATC bar, and shipping info"
```

#### 6. End-of-Day Checklist
- [ ] Built accessible `<dialog>` size guide modal with IN/CM toggle.
- [ ] Built `IntersectionObserver`-driven sticky Add-to-Cart bar and shipping info block.

---

### Day 54 — Custom Product Metafield Tabs (Fabric, Care & Fit)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study `| metafield_tag` vs. `.value` for Rich Text metafields and defensive blank checks (`{% if metafield != blank %}`).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *`metafield_tag` Liquid Filter* documentation.
- **01:00–02:40 (100m) — Build:** Create `custom.fit_notes` in Shopify Admin, populate 2 products, and add collapsible `<details>` tabs to `sections/velora-main-product.liquid`.
- **02:40–03:20 (40m) — Solo Practice:** Convert the tabs into configurable section `blocks` so merchants can bind them via Dynamic Sources in the Theme Editor.
- **03:20–03:45 (25m) — Debug & Test:** Test a product *with* metafields and a product *without* metafields to confirm empty tabs never render.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 54 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-main-product.liquid` (edit)
- **Shopify Admin:** **Settings → Custom data → Products** (create `custom.fit_notes`), **Products** (populate 2 products, leave 1 blank), **Customize → Products → Default product**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/filters/metafield_tag

#### 1. Plain-English Explanation & Key Terms Glossary
Long walls of text kill mobile conversions. Instead, organize **Fabric & Care**, **Fit & Sizing**, and **Shipping** into clean collapsible `<details>` tabs that automatically pull from each product's **Metafields** (so a Silk Dress shows silk care, while a Wool Coat shows dry-clean instructions).

**Key Terms Glossary:**
- **`| metafield_tag`:** Liquid filter that formats Shopify metafields (especially Rich Text and Lists) into clean, safe HTML automatically.
- **Defensive Liquid Guard (`!= blank`):** Checking that a metafield exists before rendering its `<details>` wrapper so merchants never see empty accordions.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Product Metafield (custom.fabric_care)] ──► {% if != blank %}
                                                   ├──► Yes ──► [Render <details> + | metafield_tag]
                                                   └──► No  ──► [Skip Tab Completely]
```
Instead of printing a giant wall of text, `<details>` tabs fold product info into neat drawer folders—**Fabric & Care** and **Fit & Model Info**. Adding `{% if ... != blank %}` is like checking if a drawer actually has papers in it before putting it on the desk, so products without care notes never show an awkward empty tab.

#### 2. Real Example / Code / Exact Clicks
```liquid
<div class="velora-pdp-tabs">
  {% if product.metafields.custom.fabric_care != blank %}
    <details class="velora-faq__item" open>
      <summary class="velora-faq__question">Fabric &amp; Care <span>+</span></summary>
      <div class="velora-faq__answer">{{ product.metafields.custom.fabric_care | metafield_tag }}</div>
    </details>
  {% endif %}

  {% if product.metafields.custom.fit_notes != blank %}
    <details class="velora-faq__item">
      <summary class="velora-faq__question">Fit &amp; Model Info <span>+</span></summary>
      <div class="velora-faq__answer">{{ product.metafields.custom.fit_notes | metafield_tag }}</div>
    </details>
  {% endif %}
</div>
```

**Line-by-Line Plain-English Walkthrough:**
- `{% if product.metafields.custom.fabric_care != blank %}`: Defensive guard—if a product has no `fabric_care` metafield filled in, the entire `<details>` tab is skipped so shoppers never see an empty accordion.
- `<details class="velora-faq__item" open>`: Native HTML accordion that starts expanded (`open`) for the first tab and collapses/expands on click or `Enter`/`Space`.
- `{{ product.metafields.custom.fabric_care | metafield_tag }}`: Safely converts Shopify's Rich Text JSON metafield into formatted `<p>`, `<ul>`, and `<strong>` HTML automatically.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Settings → Custom data → Products → Add definition**, create `Fit Notes` (`custom.fit_notes`, type: `Rich text` or `Multi-line text`) and click **Save**.
2. Open 2 products in **Admin → Products**, populate both `custom.fabric_care` and `custom.fit_notes`, and click **Save**. Leave a 3rd product with both metafields blank.
3. Paste the collapsible tabs code from Section 2 into `.velora-pdp__info` in `sections/velora-main-product.liquid` and save.
4. Preview all 3 products in `shopify theme dev`.

**Expected Output / How to Verify It Worked:**
- Products with metafields display collapsible **Fabric & Care** and **Fit & Model Info** tabs with formatted text.
- Products with blank metafields hide those tabs automatically.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements (Product WITH metafields)
<div class="velora-pdp-tabs">
  <details class="velora-tab" open>
    <summary>Fabric & Care</summary>
    <div class="metafield-rich_text_field"><p>100% European Flax Linen...</p></div>
  </details>
</div>
```
On the 3rd product where both metafields are blank, `<div class="velora-pdp-tabs">` renders empty with zero orphaned `<details>` tags.

#### 4. 40-Minute Solo Practice Challenge
Make the tab headings and fallback content configurable via **Blocks** (`"type": "collapsible_tab"`) inside `sections/velora-main-product.liquid` so merchants can connect any metafield via Dynamic Sources in the Theme Editor.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Replace the hardcoded `.velora-pdp-tabs` markup in `sections/velora-main-product.liquid` with this block loop:

```liquid
<div class="velora-pdp-tabs">
  {% for block in section.blocks %}
    {% if block.type == 'collapsible_tab' and block.settings.content != blank %}
      <details class="velora-faq__item" {{ block.shopify_attributes }} {% if block.settings.open_default %}open{% endif %}>
        <summary class="velora-faq__question">
          <span>{{ block.settings.heading | escape }}</span>
          <span aria-hidden="true">+</span>
        </summary>
        <div class="velora-faq__answer">
          {{ block.settings.content }}
        </div>
      </details>
    {% endif %}
  {% endfor %}
</div>
```

2. Add `"blocks"` to `{% schema %}` in `sections/velora-main-product.liquid`:

```json
  "blocks": [
    {
      "type": "collapsible_tab",
      "name": "Collapsible Tab",
      "settings": [
        { "type": "text", "id": "heading", "label": "Heading", "default": "Fabric & Care" },
        { "type": "richtext", "id": "content", "label": "Content (bind Dynamic Source)" },
        { "type": "checkbox", "id": "open_default", "label": "Open by default", "default": false }
      ]
    }
  ]
```

3. In the Theme Editor (**Products → Default product → VELORA Main Product**), click **Add block → Collapsible Tab**, click the **Dynamic Source** icon next to **Content**, and select `Fabric Care` (or `Fit Notes`).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Rendering an empty tab when a product doesn't have that metafield filled in.  
  **Fix:** Always wrap each `<details>` in `{% if product.metafields.custom.key != blank %}` (or check `block.settings.content != blank`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero schema or Liquid errors in `sections/velora-main-product.liquid`.
2. **Populated Product Test:** Preview a product with `fabric_care` and `fit_notes` filled in, click each `<summary>` to toggle open/closed, and confirm Rich Text formatting renders cleanly (no raw JSON).
3. **Blank-Metafield Guard Test:** Preview your 3rd product where both metafields are blank and confirm `.velora-pdp-tabs` renders zero empty `<details>` elements.
4. **Theme Editor Dynamic Source Check:** In **Customize → Products → Default product**, confirm you can bind a `collapsible_tab` block to `Fit Notes` via the Dynamic Source icon.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Merchandisers want to store fabric care, fit notes, and shipping details in clean per-product Metafields rather than cramming them into one giant description—and they expect empty tabs to hide automatically when a product doesn't need them.
- **3-Question Quick Quiz:**
  1. Why should you use `| metafield_tag` when rendering a Rich Text metafield in Liquid?
  2. What happens if you omit the `{% if product.metafields.custom.fit_notes != blank %}` check around a `<details>` tab?
  3. How do Dynamic Source-enabled `collapsible_tab` blocks benefit merchants compared to hardcoded Liquid tabs?

<details>
<summary>Check Quiz Answers</summary>

1. `| metafield_tag` converts Shopify's Rich Text JSON structure into safe, formatted `<p>`, `<ul>`, and `<strong>` HTML automatically.
2. Products without that metafield populated will render an empty, clickable `<details>` accordion with nothing inside.
3. Merchants can add, reorder, rename, and bind tabs to any metafield directly in the Theme Editor without editing Liquid code.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Product metafield tabs (Fabric, Care, Fit) render and toggle cleanly on PDP at `1280px`. | Open and close each `<details>` tab on a populated product at `1280px`. |
| Mobile (`375px`) | Tab headers have comfortable tap height and long metafield text wraps cleanly at `375px`. | Test metafield tabs on a `375px` viewport. |
| Edge / Error Case: Product with blank `custom.fit_notes` or blank care metafield | Any tab backed by an empty metafield hides automatically instead of rendering an empty accordion. | View a product with `custom.fit_notes` empty and verify the Fit tab is omitted. |

```bash
git status
git add .
git commit -m "Day 54: add product metafield tabs with empty-state hiding"
```

#### 6. End-of-Day Checklist
- [ ] Created `custom.fit_notes` metafield and populated test products.
- [ ] Collapsible PDP tabs hide automatically if a metafield is blank.

---

### Day 55 — Product Recommendations & Frequently Bought Together (FBT)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand **Product List** metafields (`custom.fbt_products.value`) and Shopify's `/cart/add.js` multi-item payload `{ items: [{ id, quantity }] }`.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Cart API `/cart/add.js`* multi-item documentation.
- **01:00–02:40 (100m) — Build:** Create `custom.fbt_products` (List of products) in Shopify Admin, link 2 complementary items, and build `sections/velora-fbt.liquid`.
- **02:40–03:20 (40m) — Solo Practice:** Add a live total price counter above `"Add Selected to Cart"` that recalculates whenever checkboxes are toggled.
- **03:20–03:45 (25m) — Debug & Test:** Uncheck 1 item, click `"Add Selected to Cart"`, and verify only the checked items are added in a single `/cart/add.js` request.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 55 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-fbt.liquid` (create), `templates/product.json` (edit via Theme Editor)
- **Shopify Admin:** **Settings → Custom data → Products** (create `custom.fbt_products`), **Products** (link 2 complementary products), **Customize → Products → Default product**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Network** tab filtered by `add.js`)
- **Docs URL:** https://shopify.dev/docs/api/ajax/reference/cart

#### 1. Plain-English Explanation & Key Terms Glossary
**Cross-selling** raises Average Order Value (AOV).
- **Product Recommendations:** Shopify's `/recommendations/products` endpoint uses store order history to suggest *"You May Also Like"* items.
- **Frequently Bought Together (FBT):** Lets shoppers check 2–3 complementary items (e.g., Linen Shirt + Linen Trousers) and click **one button** (`"Add Selected to Cart"`) to add all of them in a single API call!

**Key Terms Glossary:**
- **Product List Metafield:** A metafield type storing a list of `product` objects, accessed via `.value` in Liquid.
- **`/cart/add.js` Multi-Item Payload:** JSON body `{ items: [{ id: 123, quantity: 1 }, { id: 456, quantity: 1 }] }` that adds multiple variants atomically.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Metafield: custom.fbt_products] ──► [Render Checkboxes with Variant IDs]
                                                │
[Click "Add Selected to Cart"] ──► [fetch('/cart/add.js', { items: [...] })] ──► [Redirect /cart]
```
Think of **Frequently Bought Together** like a combo-meal order slip: instead of ordering a shirt, waiting, and then ordering matching trousers separately, checking both boxes bundles their variant IDs into one `{ items: [...] }` envelope and drops them into `/cart/add.js` in a single trip.

#### 2. Real Example / Code / Exact Clicks
**FBT Multi-Add Form (`sections/velora-fbt.liquid`):**
```liquid
{% assign fbt_products = product.metafields.custom.fbt_products.value %}
{% if fbt_products != blank %}
  <section class="velora-fbt page-width" data-fbt-section>
    <h2>Frequently Bought Together</h2>
    <div class="velora-fbt__list">
      {% for item in fbt_products %}
        {% assign v = item.selected_or_first_available_variant %}
        <label class="velora-fbt__item">
          <input type="checkbox" value="{{ v.id }}" data-price="{{ v.price }}" checked data-fbt-checkbox {% unless v.available %}disabled{% endunless %}>
          {{ item.featured_image | image_url: width: 140 | image_tag: loading: 'lazy' }}
          <div>
            <strong>{{ item.title | escape }}</strong>
            <span>{{ v.price | money }}</span>
          </div>
        </label>
      {% endfor %}
    </div>
    <button type="button" class="velora-btn velora-btn--primary" data-fbt-submit>
      Add Selected to Cart
    </button>
  </section>

  <script>
    document.querySelector('[data-fbt-submit]')?.addEventListener('click', async () => {
      const ids = Array.from(document.querySelectorAll('[data-fbt-checkbox]:checked')).map((cb) => ({
        id: Number(cb.value),
        quantity: 1
      }));
      if (!ids.length) return;
      const root = window.Shopify?.routes?.root || '/';
      await fetch(`${root}cart/add.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: ids })
      });
      window.location.href = `${root}cart`;
    });
  </script>
{% endif %}

{% stylesheet %}
  .velora-fbt { padding-block: 2.5rem; border-top: 1px solid #eaeaea; }
  .velora-fbt__list { display: grid; gap: 0.75rem; margin-block: 1rem 1.25rem; }
  .velora-fbt__item {
    display: flex;
    align-items: center;
    gap: 0.85rem;
    padding: 0.75rem;
    border: 1px solid #e5e5e5;
    border-radius: 6px;
    cursor: pointer;
  }
  .velora-fbt__item img { width: 56px; height: 72px; object-fit: cover; border-radius: 4px; }
  .velora-fbt__item div { display: grid; gap: 0.2rem; }
  .velora-fbt__total { margin: 0 0 1rem; font-size: 1rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA FBT",
  "settings": [],
  "presets": [{ "name": "VELORA FBT" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{% assign fbt_products = product.metafields.custom.fbt_products.value %}`: Uses `.value` to unwrap a Product List metafield into a loopable array of `product` objects.
- `{% assign v = item.selected_or_first_available_variant %}`: Grabs the first in-stock variant of each complementary product so we have a valid variant ID and price.
- `<input type="checkbox" value="{{ v.id }}" ... checked {% unless v.available %}disabled{% endunless %}>`: Pre-checks in-stock items and disables sold-out items so they can't cause a `422` error.
- `Array.from(...).map((cb) => ({ id: Number(cb.value), quantity: 1 }))`: Builds the exact `{ items: [...] }` array expected by Shopify's multi-add Cart API.
- `fetch(\`${root}cart/add.js\`, { method: 'POST', ... })`: Sends all checked variants to Shopify in **1** HTTP request.
- `window.location.href = \`${root}cart\``: Redirects to the locale-aware `/cart` page once the items are added.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Settings → Custom data → Products → Add definition**, create `FBT Products` (`custom.fbt_products`), select type **Product → List of products**, and click **Save**.
2. Open your main test product in **Admin → Products**, scroll to **Product metafields → FBT Products**, link 2 complementary products, and click **Save**.
3. Create `sections/velora-fbt.liquid` and paste the complete section code (including `{% stylesheet %}` and `{% schema %}`) from Section 2 above.
4. In **Customize → Products → Default product**, click **Add section → VELORA FBT** and click **Save**. Test multi-adding both items in `shopify theme dev`.

**Expected Output / How to Verify It Worked:**
- Network tab shows a single `POST /cart/add.js` returning HTTP `200` with `items` containing the checked variant IDs.
- Navigating to `/cart` shows all selected items added.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Network (Filter: add.js)
POST /cart/add.js  200 OK
Request Payload:  {"items":[{"id":45891234567890,"quantity":1},{"id":45891234567999,"quantity":1}]}
Response JSON:    {"items":[{"id":45891234567890,...},{"id":45891234567999,...}]}
```
Navigating to `/cart` shows both checked FBT products in the cart with quantity `1` each.

#### 4. 40-Minute Solo Practice Challenge
Add a **live total price** counter above the `"Add Selected to Cart"` button that sums `Number(cb.dataset.price)` for all checked boxes whenever a checkbox changes.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `sections/velora-fbt.liquid`, add the total readout right above `<button type="button" ... data-fbt-submit>`:

```liquid
    <p class="velora-fbt__total">
      Selected Total: <strong data-fbt-total>{{ 0 | money }}</strong>
    </p>
```

2. Update the `<script>` in `sections/velora-fbt.liquid` to recalculate on load and on every checkbox `change`:

```html
  <script>
    (() => {
      const section = document.querySelector('[data-fbt-section]');
      if (!section) return;
      const totalEl = section.querySelector('[data-fbt-total]');
      const submitBtn = section.querySelector('[data-fbt-submit]');
      const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {
        style: 'currency',
        currency: {{ cart.currency.iso_code | json }}
      });

      const updateTotal = () => {
        const checked = Array.from(section.querySelectorAll('[data-fbt-checkbox]:checked'));
        const cents = checked.reduce((sum, cb) => sum + Number(cb.dataset.price || 0), 0);
        if (totalEl) totalEl.textContent = formatter.format(cents / 100);
        if (submitBtn) submitBtn.disabled = checked.length === 0;
      };

      section.addEventListener('change', (e) => {
        if (e.target.matches('[data-fbt-checkbox]')) updateTotal();
      });

      submitBtn?.addEventListener('click', async () => {
        const ids = Array.from(section.querySelectorAll('[data-fbt-checkbox]:checked')).map((cb) => ({
          id: Number(cb.value),
          quantity: 1
        }));
        if (!ids.length) return;
        const root = window.Shopify?.routes?.root || '/';
        await fetch(`${root}cart/add.js`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: ids })
        });
        window.location.href = `${root}cart`;
      });

      updateTotal();
    })();
  </script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Sending `items: [123, 456]` instead of `items: [{ id: 123, quantity: 1 }]` to `/cart/add.js`.  
  **Fix:** Shopify's `/cart/add.js` multi-item format requires an array of `{ id, quantity }` objects.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `sections/velora-fbt.liquid`.
2. **Live Total Check:** On your test PDP, uncheck 1 of the 2 FBT items and confirm `[data-fbt-total]` recalculates immediately; uncheck both and confirm `"Add Selected to Cart"` disables.
3. **Network Payload Check:** Re-check 1 item, open **DevTools → Network** (filter `add.js`), click `"Add Selected to Cart"`, and confirm **1** `POST /cart/add.js` request fires with HTTP `200` and only the checked item lands in `/cart`.
4. **Empty Metafield Check:** Visit a product without `custom.fbt_products` and confirm the FBT section stays hidden.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** "Frequently Bought Together" bundles are one of the highest-ROI features you can pitch to a Shopify client because they increase Average Order Value (AOV) on day one without a \$30/month upsell app.
- **3-Question Quick Quiz:**
  1. What exact JSON structure does Shopify's `/cart/add.js` endpoint require when adding multiple items in one request?
  2. Why should each FBT checkbox include `{% unless v.available %}disabled{% endunless %}`?
  3. How do you unwrap a **List of products** metafield (`custom.fbt_products`) in Liquid so you can loop over it?

<details>
<summary>Check Quiz Answers</summary>

1. `{ items: [{ id: 123, quantity: 1 }, { id: 456, quantity: 1 }] }` (an array of objects with `id` and `quantity`).
2. It prevents shoppers from checking an out-of-stock item that would cause `/cart/add.js` to fail with a `422` error.
3. Access `.value` (`product.metafields.custom.fbt_products.value`).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `sections/velora-fbt.liquid` renders `custom.fbt_products` and adds all checked items in a single `/cart/add.js` request. | Check 2+ FBT products at `1280px`, click multi-add, and verify Network tab `/cart/add.js` payload. |
| Mobile (`375px`) | FBT product rows, checkboxes, and total/multi-add button stack cleanly at `375px`. | Test unchecking/rechecking FBT items and clicking multi-add at `375px`. |
| Edge / Error Case: All FBT checkboxes unchecked or `custom.fbt_products` empty | Section hides when `fbt_products` is blank, and multi-add button disables/warns when 0 items are checked. | Uncheck all FBT items and verify no empty `/cart/add.js` request is sent. |

```bash
git status
git add .
git commit -m "Day 55: build Frequently Bought Together section with multi-add"
```

#### 6. End-of-Day Checklist
- [ ] Built `sections/velora-fbt.liquid` backed by `custom.fbt_products` metafield.
- [ ] Verified multi-add adds all checked variants in a single request.

---

### Day 56 — Week 08 Review: PDP Edge Cases & Resilience QA

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand defensive coding for edge-case catalog data (1-variant products, 0-image products, sold-out products, 80+ character titles).
- **00:40–01:00 (20m) — Official Docs:** Review Shopify's `product.selected_or_first_available_variant` and `placeholder_svg_tag` docs.
- **01:00–02:40 (100m) — Build:** Create/test the 4 edge-case products in Shopify Admin and harden `sections/velora-main-product.liquid` + `velora-variant-controller`.
- **02:40–03:20 (40m) — Solo Practice:** Test a 1-option product (Size only) and a 3-option product (Color + Size + Material) to verify `v.options` matching works for 1, 2, and 3 options.
- **03:20–03:45 (25m) — Debug & Test:** Run `shopify theme check` and verify 0 console errors across all 6 test products.
- **03:45–04:00 (15m) — Document & Git Commit:** Commit and push Week 08 to GitHub.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-main-product.liquid`, `snippets/velora-product-gallery.liquid`, `snippets/velora-variant-picker.liquid`
- **Shopify Admin:** **Products** (4 edge-case products + 1-option and 3-option test products)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, `git`, Chrome DevTools (**Console** + **Device Toolbar**)
- **Docs URL:** https://shopify.dev/docs/api/liquid/filters/placeholder_svg_tag

#### 1. Plain-English Explanation & Key Terms Glossary
Beginners only test the "happy path" (a product with 3 colors, 4 sizes, and 5 photos). Senior developers test **edge cases**—the weird products that break layouts and throw JavaScript `TypeError`s in production.

**Key Terms Glossary:**
- **Optional Chaining (`?.`):** JavaScript syntax (`el?.classList`) that safely returns `undefined` instead of crashing if `el` is `null`.
- **Default Variant (`has_only_default_variant`):** Every Shopify product has at least 1 variant, even if it has no Color/Size options.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[4 Edge-Case Products] ──► [1-Variant | Sold-Out | 80-Char Title | 0-Media]
                                        │
[Optional Chaining (?.) + Liquid Guards] ┴──► [0 Console Errors + 0 Theme Check Errors]
```
Testing only a "perfect" product is like test-driving a car only on a sunny, empty highway. Checking a 1-variant product, a sold-out product, a super-long title, and a 0-photo product—and guarding JS with `?.`—makes sure your PDP never crashes when a real merchant adds messy catalog data.

#### 2. Real Example / Code / Exact Clicks
Test these **4 mandatory edge cases** in Shopify Admin + `shopify theme dev`:
1. **1-Variant Product (`product.has_only_default_variant`):** Confirm the variant picker hides completely and Add-to-Cart still submits the default variant ID.
2. **Completely Sold-Out Product (`product.available == false`):** Confirm the Add-to-Cart button is `disabled` and reads `"Sold Out"`.
3. **Very Long Product Title (80+ characters):** Confirm it wraps cleanly without overlapping the price or gallery.
4. **Product with 0 Images:** Confirm a clean `placeholder_svg_tag` renders instead of a broken image icon.

**Line-by-Line Plain-English Walkthrough:**
- `product.has_only_default_variant`: Checks whether the product has zero Color/Size options so we don't render an unnecessary "Title: Default Title" picker.
- `product.available == false`: Returns `false` only when *every* variant is out of stock, letting Liquid render the button as `disabled` immediately on page load.
- `placeholder_svg_tag`: Built-in Shopify filter that outputs a crisp vector placeholder graphic whenever `product.media.size == 0` so there are no broken image icons.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Products**, create or duplicate test products covering all 4 edge cases above (1-variant, 0-inventory sold-out, 80+ char title, 0-media).
2. Open each product in `shopify theme dev` with **DevTools → Console** open, and fix any layout shifts, JS `TypeError`s, or broken buttons (for example, add `{% if product.media.size == 0 %}{{ 'product-1' | placeholder_svg_tag: 'velora-gallery__img placeholder-svg' }}{% endif %}` inside `snippets/velora-product-gallery.liquid`).
3. Run `shopify theme check` in your terminal and commit Week 08 to Git.

**Expected Output / How to Verify It Worked:**
- Browser Console shows **0 uncaught errors** on all 4 edge-case products.
- `shopify theme check` reports **0 errors**.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme check
Checking velora-theme ...
[✓] 0 offenses found

# Browser DevTools -> Console across all 4 edge-case products:
(0 errors, 0 uncaught TypeErrors)
```
On the 0-media product, `<svg class="velora-gallery__img placeholder-svg">` renders cleanly, and on the sold-out product, `<button data-add-to-cart disabled>Sold Out</button>` is unclickable.

#### 4. 40-Minute Solo Practice Challenge
Test a product that has **1 option (Size only)** and a product with **3 options (Color + Size + Material)** to verify your `velora-variant-controller` matches `v.options` accurately in both cases.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In **Shopify Admin → Products**, create:
   - **Product A (1 option):** Option `Size` with values `S`, `M`, `L`.
   - **Product B (3 options):** Options `Color` (`Ivory`, `Black`), `Size` (`S`, `M`), `Material` (`Linen`, `Cotton`).
2. Verify `getSelectedOptions()` and `onOptionChange()` in `sections/velora-main-product.liquid` handle 1, 2, or 3 options and missing/unavailable combinations cleanly:

```javascript
      getSelectedOptions() {
        return Array.from(this.querySelectorAll('.velora-option-radio:checked'))
          .sort((a, b) => Number(a.dataset.optionPosition) - Number(b.dataset.optionPosition))
          .map((input) => input.value);
      }

      onOptionChange() {
        const selected = this.getSelectedOptions();
        if (!selected.length) return;

        const variant = this.variants.find((v) =>
          v.options.length === selected.length &&
          v.options.every((opt, idx) => opt === selected[idx])
        );

        const submitBtn = this.querySelector('[data-add-to-cart]');
        if (!variant) {
          if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Unavailable';
          }
          return;
        }

        const idInput = this.querySelector('input[name="id"]');
        if (idInput) idInput.value = variant.id;

        const url = new URL(window.location.href);
        url.searchParams.set('variant', variant.id);
        window.history.replaceState({}, '', url.toString());

        const formatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {
          style: 'currency',
          currency: this.dataset.currency || 'USD'
        });
        const priceEl = this.querySelector('[data-product-price]');
        if (priceEl) priceEl.textContent = formatter.format(variant.price / 100);

        const stockEl = this.querySelector('[data-stock-status]');
        if (stockEl) {
          if (variant.inventory_management === 'shopify' && variant.inventory_quantity > 0 && variant.inventory_quantity <= 5) {
            stockEl.textContent = `Only ${variant.inventory_quantity} left!`;
            stockEl.hidden = false;
          } else {
            stockEl.hidden = true;
          }
        }

        if (submitBtn) {
          submitBtn.disabled = !variant.available;
          submitBtn.textContent = variant.available ? 'Add to Cart' : 'Sold Out';
        }

        if (variant.featured_media?.id) {
          this.querySelector('velora-product-gallery')?.showMedia(variant.featured_media.id);
        }
      }
```

3. Open both Product A and Product B in `shopify theme dev`, click every option combination, and verify `?variant=<id>` and the Add-to-Cart button update with 0 Console errors.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** JS crashing with `Cannot read properties of null` when `velora-variant-picker` is hidden on a 1-variant product.  
  **Fix:** Always use optional chaining (`?.`) and check `if (el)` before reading DOM properties.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Console Error Sweep:** Open **DevTools (`F12`) → Console** and load all 4 edge-case products (1-variant, sold-out, 80+ char title, 0-image) plus your 1-option and 3-option products. Confirm `0` red uncaught errors.
2. **Mobile Layout Check:** At `375px` width on the 80+ char title product, confirm the title wraps cleanly and `document.documentElement.scrollWidth <= window.innerWidth` returns `true`.
3. **CLI & Git Push:** Run `shopify theme check` (`0` errors), then `git status` and commit/push Week 08.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Real client catalogs are messy—some products have 1 variant, 0 images, or 90-character titles; testing edge cases before handoff prevents embarrassing production JavaScript crashes and broken layouts.
- **3-Question Quick Quiz:**
  1. Why can `velora-variant-controller` throw a `TypeError` on a 1-variant product if you don't use optional chaining (`?.`) or null checks?
  2. What Liquid filter prevents a broken image icon when `product.media.size == 0`?
  3. How does `v.options.length === selected.length && v.options.every(...)` protect variant matching across 1-option, 2-option, and 3-option products?

<details>
<summary>Check Quiz Answers</summary>

1. Because `velora-variant-picker` is hidden when `product.has_only_default_variant` is `true`, so DOM queries for option elements return `null`.
2. `placeholder_svg_tag` (e.g., `{{ 'product-1' | placeholder_svg_tag }}`).
3. It ensures the selected radio count and exact option order match the variant's `options` array regardless of how many options the product has.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | 1-variant, 1-option, 3-option, sold-out, long-title, and no-image products all render cleanly on PDP. | Test each edge-case product in `shopify theme dev` at `1280px` with Console open. |
| Mobile (`375px`) | Long product titles, 3-option pickers, and Sticky ATC fit within `375px` with zero horizontal overflow. | Inspect the long-title and 3-option products at `375px` in DevTools. |
| Edge / Error Case: Missing image, 0-stock variant, or Theme Check violations | Zero JS console errors across all test products and `shopify theme check` passes cleanly. | Run `shopify theme check` and verify 0 Console errors across all PDP edge-case products. |

```bash
git status
git add .
git commit -m "Day 56: complete Week 8 PDP edge-case and resilience QA"
```

#### 6. End-of-Day Checklist
- [ ] Tested 1-variant, sold-out, long-title, and no-image products on the VELORA PDP.
- [ ] Tested 1-option and 3-option variant matching.
- [ ] Zero console errors and `shopify theme check` passes.
