# Week 06 — Horizon Theme Architecture & 10 Custom Sections (Days 36–42)

**Phase 03 · Goal:** Master Shopify's modern **Horizon** `/blocks` architecture, **Theme Blocks** (nested up to 8 levels deep), **Metafields & Metaobjects**, and **Shopify Sidekick**, and build all **10 merchant-editable VELORA sections**.  
**Official Docs:** [Theme Blocks](https://shopify.dev/docs/storefronts/themes/architecture/blocks/theme-blocks) · [Metaobjects](https://shopify.dev/docs/apps/build/custom-data/metaobjects) · [Horizon GitHub](https://github.com/Shopify/horizon)

---

### Day 36 — Horizon `/blocks` Architecture, Nested Theme Blocks & Sections 1–2 (Hero Banner & Announcement Slider)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study Horizon's `/blocks` folder vs. legacy section-scoped blocks, `{% content_for 'blocks' %}`, `{"type": "@theme"}`, and `{{ block.shopify_attributes }}`.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Theme Blocks* documentation and inspect 2 native Horizon blocks (`blocks/text.liquid` and `blocks/group.liquid`) in your repo.
- **01:00–02:40 (100m) — Build:** Create `blocks/velora-cta-button.liquid`, Section 1 (`sections/velora-hero-banner.liquid`), and Section 2 (`sections/velora-announcement-slider.liquid`) and wire them into the Theme Editor.
- **02:40–03:20 (40m) — Solo Practice:** Build `blocks/velora-eyebrow-heading.liquid` with a configurable `heading_tag` (`h1` / `h2`) and nest it inside the Hero Banner.
- **03:20–03:45 (25m) — Debug & Test:** Test block selection, reordering, mobile vs. desktop hero images, and announcement slide autoplay in `shopify theme dev`.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check`, verify zero schema errors, and commit Day 36 work to Git.

**Files & Tools Needed Today:**
- **Repo folders:** `velora-theme/blocks/` (inspect `blocks/text.liquid`, `blocks/group.liquid`; create `velora-cta-button.liquid`, `velora-eyebrow-heading.liquid`) and `velora-theme/sections/` (create `velora-hero-banner.liquid`, `velora-announcement-slider.liquid`).
- **CLI tools:** `shopify theme dev --store your-dev-store.myshopify.com`, `shopify theme check`, and `git`.
- **Admin / Browser URLs:** Theme Editor (**Online Store → Themes → Customize** on your dev theme) and Chrome DevTools (`F12`).

#### 1. Plain-English Explanation & Key Terms Glossary
Imagine building with **LEGO bricks** instead of carving a statue out of a single rock:
- In older Shopify themes (like Dawn), a **Section** (like a Hero Banner) had its blocks trapped *inside* that one section's `{% schema %}`. If you built a great "Button" block for your Hero, you could not reuse it in an "Image with Text" section without copy-pasting the Liquid and JSON schema into both files.
- **Horizon** solves this with **Theme Blocks** stored in the top-level `/blocks` folder (for example, `blocks/velora-cta-button.liquid`). Any section—or even *another block*—can accept them!
- **Nesting up to 8 levels:** Just like putting a small box inside a medium box inside a big box, a Horizon section can hold a `group` block, which holds a `column` block, which holds a `heading`, `text`, and `button` block—up to **8 levels deep**.
- **`{% content_for 'blocks' %}`:** This special Liquid tag tells Shopify: *"Drop whatever theme blocks the merchant added in the Theme Editor right here, in the exact order they chose."*
- **`{"type": "@theme"}`:** Inside a section's or block's `{% schema %}`, adding `{"type": "@theme"}` to `"blocks"` unlocks **every** theme block in `/blocks` (plus `{"type": "@app"}` if you also allow Shopify App blocks) so merchants can drag, drop, and reorder them freely.

**Key Terms Glossary:**
- **Theme Block (`/blocks/*.liquid`):** A standalone, reusable Liquid + schema file that can be added to any section or container block that allows `"@theme"`.
- **Section (`/sections/*.liquid`):** A top-level page band (Hero, Carousel, FAQ) that merchants add, remove, and reorder on a template.
- **`{% content_for 'blocks' %}`:** The Liquid rendering tag used inside sections/container blocks that accept Theme Blocks (replaces `{% for block in section.blocks %}` for `@theme` blocks).
- **`{{ block.shopify_attributes }}`:** A required HTML attribute string injected onto a block's root element so the Shopify Theme Editor can highlight, select, and reorder that block when clicked.
- **Web Component (`customElements.define`):** Browser-native JavaScript class attached to a custom HTML tag (e.g., `<velora-announcement-slider>`) with automatic `connectedCallback` / `disconnectedCallback` lifecycle hooks.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[blocks/velora-cta-button.liquid] ──(dropped into)──► [sections/velora-hero-banner.liquid]
                                                             │
[Theme Editor Click] ◄──(block.shopify_attributes)───────────┘ ──► {% content_for 'blocks' %}
```
Think of Horizon Theme Blocks like universal LEGO bricks instead of glued-together wooden blocks. In older themes, a button was glued inside one Hero section; in Horizon, `blocks/velora-cta-button.liquid` sits in its own brick bin (`/blocks`), and `{% content_for 'blocks' %}` acts like a LEGO baseplate that lets the merchant snap that same button into *any* section!

#### 2. Real Example / Code / Exact Clicks
**A. Reusable Theme Block (`blocks/velora-cta-button.liquid`):**
```liquid
{% comment %} Reusable VELORA CTA Button Theme Block {% endcomment %}
<div class="velora-cta-wrap" {{ block.shopify_attributes }}>
  {% if block.settings.label != blank %}
    <a
      href="{{ block.settings.link | default: '#' }}"
      class="velora-btn velora-btn--{{ block.settings.style }}"
    >
      {{ block.settings.label | escape }}
    </a>
  {% endif %}
</div>

{% stylesheet %}
  .velora-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 0.75rem 1.5rem;
    border-radius: 4px;
    font-weight: 600;
    text-decoration: none;
    transition: opacity 0.2s ease, background-color 0.2s ease;
  }
  .velora-btn--primary {
    background: #ffffff;
    color: #111111;
    border: 1px solid #ffffff;
  }
  .velora-btn--outline {
    background: transparent;
    color: #ffffff;
    border: 1px solid currentColor;
  }
  .velora-btn:hover { opacity: 0.88; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA CTA Button",
  "settings": [
    {
      "type": "text",
      "id": "label",
      "label": "Button label",
      "default": "Shop New Arrivals"
    },
    {
      "type": "url",
      "id": "link",
      "label": "Button link"
    },
    {
      "type": "select",
      "id": "style",
      "label": "Button style",
      "default": "primary",
      "options": [
        { "value": "primary", "label": "Primary (Solid)" },
        { "value": "outline", "label": "Outline" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA CTA Button"
    }
  ]
}
{% endschema %}
```

**B. Section 1: Hero Banner accepting Theme Blocks (`sections/velora-hero-banner.liquid`):**
```liquid
{% liquid
  assign desktop_img = section.settings.image
  assign mobile_img = section.settings.mobile_image | default: desktop_img
%}

<section
  id="VeloraHero-{{ section.id }}"
  class="velora-hero velora-hero--{{ section.settings.height }}"
  style="--velora-overlay: {{ section.settings.overlay_opacity | divided_by: 100.0 }};"
>
  <div class="velora-hero__media">
    {% if desktop_img != blank %}
      <picture>
        <source media="(max-width: 749px)" srcset="{{ mobile_img | image_url: width: 1000 }}">
        {{
          desktop_img
          | image_url: width: 2000
          | image_tag:
            loading: 'eager',
            fetchpriority: 'high',
            sizes: '100vw',
            widths: '750, 1100, 1500, 2000',
            class: 'velora-hero__img',
            alt: desktop_img.alt | default: section.settings.heading_fallback
        }}
      </picture>
    {% else %}
      {{ 'lifestyle-1' | placeholder_svg_tag: 'velora-hero__img placeholder-svg' }}
    {% endif %}
    <div class="velora-hero__scrim" aria-hidden="true"></div>
  </div>

  <div class="velora-hero__content page-width velora-align--{{ section.settings.content_alignment }}">
    {% content_for 'blocks' %}
  </div>
</section>

{% stylesheet %}
  .velora-hero {
    position: relative;
    display: grid;
    align-items: center;
    overflow: hidden;
    color: #ffffff;
  }
  .velora-hero--medium { min-height: 65vh; }
  .velora-hero--large { min-height: 85vh; }
  .velora-hero__media,
  .velora-hero__scrim {
    position: absolute;
    inset: 0;
  }
  .velora-hero__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
  .velora-hero__scrim {
    background: rgba(15, 15, 15, var(--velora-overlay, 0.35));
  }
  .velora-hero__content {
    position: relative;
    z-index: 2;
    padding-block: 4rem;
    max-width: 44rem;
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  .velora-align--center { margin-inline: auto; text-align: center; align-items: center; }
  .velora-align--left { text-align: left; align-items: flex-start; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Hero Banner",
  "tag": "section",
  "class": "velora-section-hero",
  "blocks": [
    { "type": "@theme" },
    { "type": "@app" }
  ],
  "settings": [
    { "type": "image_picker", "id": "image", "label": "Desktop image" },
    { "type": "image_picker", "id": "mobile_image", "label": "Mobile image (optional)" },
    {
      "type": "range",
      "id": "overlay_opacity",
      "label": "Dark overlay opacity",
      "min": 0,
      "max": 80,
      "step": 5,
      "unit": "%",
      "default": 35
    },
    {
      "type": "select",
      "id": "height",
      "label": "Banner height",
      "default": "large",
      "options": [
        { "value": "medium", "label": "Medium (65vh)" },
        { "value": "large", "label": "Large (85vh)" }
      ]
    },
    {
      "type": "select",
      "id": "content_alignment",
      "label": "Content alignment",
      "default": "left",
      "options": [
        { "value": "left", "label": "Left" },
        { "value": "center", "label": "Center" }
      ]
    },
    {
      "type": "text",
      "id": "heading_fallback",
      "label": "Image alt fallback",
      "default": "VELORA Seasonal Collection"
    }
  ],
  "presets": [
    {
      "name": "VELORA Hero Banner",
      "blocks": [
        { "type": "velora-cta-button" }
      ]
    }
  ]
}
{% endschema %}
```

**C. Section 2: Announcement Slider (`sections/velora-announcement-slider.liquid`):**
```liquid
<section
  class="velora-announcement"
  style="background: {{ section.settings.bg_color }}; color: {{ section.settings.text_color }};"
  aria-label="Store announcements"
>
  <velora-announcement-slider
    class="velora-announcement__track"
    data-interval="{{ section.settings.autoplay_seconds | times: 1000 }}"
  >
    {% for block in section.blocks %}
      <div
        class="velora-announcement__slide {% if forloop.first %}is-active{% endif %}"
        {{ block.shopify_attributes }}
      >
        {% if block.settings.link != blank %}
          <a href="{{ block.settings.link }}" class="velora-announcement__link">
            {{ block.settings.message | escape }}
          </a>
        {% else %}
          <span>{{ block.settings.message | escape }}</span>
        {% endif %}
      </div>
    {% endfor %}
  </velora-announcement-slider>
</section>

<script>
  if (!customElements.get('velora-announcement-slider')) {
    customElements.define('velora-announcement-slider', class extends HTMLElement {
      connectedCallback() {
        const slides = Array.from(this.querySelectorAll('.velora-announcement__slide'));
        if (slides.length <= 1) return;
        let index = 0;
        const ms = Number(this.dataset.interval) || 4000;
        this.timer = setInterval(() => {
          slides[index].classList.remove('is-active');
          index = (index + 1) % slides.length;
          slides[index].classList.add('is-active');
        }, ms);
      }
      disconnectedCallback() {
        clearInterval(this.timer);
      }
    });
  }
</script>

{% stylesheet %}
  .velora-announcement { padding: 0.6rem 1rem; text-align: center; font-size: 0.875rem; }
  .velora-announcement__slide { display: none; }
  .velora-announcement__slide.is-active { display: block; }
  .velora-announcement__link { color: inherit; text-decoration: underline; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Announcement Slider",
  "settings": [
    { "type": "color", "id": "bg_color", "label": "Background", "default": "#111111" },
    { "type": "color", "id": "text_color", "label": "Text color", "default": "#FFFFFF" },
    { "type": "range", "id": "autoplay_seconds", "label": "Slide duration", "min": 2, "max": 10, "step": 1, "unit": "s", "default": 4 }
  ],
  "blocks": [
    {
      "type": "announcement",
      "name": "Announcement",
      "limit": 5,
      "settings": [
        { "type": "text", "id": "message", "label": "Message", "default": "Free shipping on orders over $120" },
        { "type": "url", "id": "link", "label": "Link (optional)" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA Announcement Slider",
      "blocks": [
        { "type": "announcement" },
        { "type": "announcement", "settings": { "message": "New Linen Drop — Shop Now" } }
      ]
    }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- **In `blocks/velora-cta-button.liquid`:**
  - `{{ block.shopify_attributes }}` on `<div class="velora-cta-wrap">` tells the Theme Editor which DOM element belongs to this block so clicking it in the preview selects it in the sidebar.
  - `{% if block.settings.label != blank %}` hides the button completely if the merchant clears the label text, preventing an empty clickable box.
  - `{{ block.settings.link | default: '#' }}` prevents a broken `href=""` if the merchant hasn't picked a link yet.
  - `"presets": [{ "name": "VELORA CTA Button" }]` is required for a `/blocks/*.liquid` file to appear in the **Add block** picker.
- **In `sections/velora-hero-banner.liquid`:**
  - `assign mobile_img = section.settings.mobile_image | default: desktop_img` automatically falls back to the desktop photo if no separate mobile photo is uploaded.
  - `<picture>` + `<source media="(max-width: 749px)" ...>` serves the mobile-cropped image on phones and the wide `2000px` image on desktop.
  - `loading: 'eager'` and `fetchpriority: 'high'` tell the browser to download this above-the-fold hero photo immediately for fast Largest Contentful Paint (LCP).
  - `--velora-overlay: {{ section.settings.overlay_opacity | divided_by: 100.0 }};` converts `35` (percentage) into `0.35` CSS opacity so the dark scrim keeps white text legible.
  - `{% content_for 'blocks' %}` + `"blocks": [{ "type": "@theme" }, { "type": "@app" }]` unlocks every Theme Block in `/blocks` inside this Hero section.
- **In `sections/velora-announcement-slider.liquid`:**
  - `data-interval="{{ section.settings.autoplay_seconds | times: 1000 }}"` converts the merchant's `4` seconds setting into `4000` milliseconds for JavaScript `setInterval`.
  - `if (!customElements.get('velora-announcement-slider'))` prevents a browser error if the section is reloaded dynamically by the Theme Editor.
  - `disconnectedCallback() { clearInterval(this.timer); }` stops the timer if the section is removed in the Theme Editor, preventing memory leaks.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your `velora-theme` Horizon repository in VS Code and open `blocks/text.liquid` and `blocks/group.liquid` to see how Horizon structures native Theme Blocks (`{{ block.shopify_attributes }}`, `{% stylesheet %}`, and `{% schema %}` with `"presets"`).
2. Create `blocks/velora-cta-button.liquid` and paste the **VELORA CTA Button** code from Section 2A above. Save the file.
3. Create `sections/velora-hero-banner.liquid` and paste the **VELORA Hero Banner** code from Section 2B above. Save the file.
4. Create `sections/velora-announcement-slider.liquid` and paste the **VELORA Announcement Slider** code from Section 2C above. Save the file.
5. In your terminal inside `velora-theme`, run:
   ```powershell
   shopify theme dev --store your-dev-store.myshopify.com
   ```
6. Open the **Customize** (Theme Editor) URL printed in the terminal:
   - Under **Header** (Header group), click **Add section → VELORA Announcement Slider**, then click **Save**.
   - Under **Template** (Homepage), click **Add section → VELORA Hero Banner**. Pick a **Desktop image**, then click **Add block** inside **VELORA Hero Banner** and verify both Horizon native blocks and **VELORA CTA Button** appear. Click **Save**.

**Expected Output / How to Verify It Worked:**
- In the Theme Editor sidebar, **VELORA Hero Banner** shows an **Add block** button listing both Horizon native blocks and **VELORA CTA Button**.
- Clicking the CTA button in the live preview highlights **VELORA CTA Button** in the left sidebar (confirming `{{ block.shopify_attributes }}` works).
- The Announcement bar cycles between *"Free shipping on orders over $120"* and *"New Linen Drop — Shop Now"* every 4 seconds without page reload.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme dev --store your-dev-store.myshopify.com
╭─ info ───────────────────────────────────────────────────────────╮
│ Preview your theme: http://127.0.0.1:9292                        │
│ Customize: https://your-dev-store.myshopify.com/admin/themes/... │
╰──────────────────────────────────────────────────────────────────╯
```
In Browser DevTools → **Elements**, `<velora-announcement-slider>` renders with `data-index="0"` cycling to `data-index="1"` every 4000ms, and clicking **VELORA CTA Button** in the preview highlights it in the Theme Editor sidebar.

#### 4. 40-Minute Solo Practice Challenge
Create a second theme block `blocks/velora-eyebrow-heading.liquid` that renders a small uppercase eyebrow label (e.g., `"SPRING / SUMMER 2026"`) above an `<h1>` or `<h2>` (configurable via a `heading_tag` select setting so merchants don't accidentally put two `<h1>` tags on one page). Include `{{ block.shopify_attributes }}` and a `"presets"` entry, then add it inside your **VELORA Hero Banner** above the CTA button.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Create `blocks/velora-eyebrow-heading.liquid` with the following complete code:

```liquid
<div class="velora-eyebrow-heading" {{ block.shopify_attributes }}>
  {% if block.settings.eyebrow != blank %}
    <p class="velora-eyebrow-heading__eyebrow">{{ block.settings.eyebrow | escape }}</p>
  {% endif %}

  {% if block.settings.heading != blank %}
    {% assign tag = block.settings.heading_tag | default: 'h2' %}
    <{{ tag }} class="velora-eyebrow-heading__title">
      {{ block.settings.heading | escape }}
    </{{ tag }}>
  {% endif %}
</div>

{% stylesheet %}
  .velora-eyebrow-heading__eyebrow {
    margin: 0 0 0.5rem;
    font-size: 0.75rem;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    opacity: 0.9;
  }
  .velora-eyebrow-heading__title {
    margin: 0;
    font-size: clamp(2rem, 4.5vw, 3.5rem);
    line-height: 1.1;
  }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Eyebrow Heading",
  "settings": [
    {
      "type": "text",
      "id": "eyebrow",
      "label": "Eyebrow label",
      "default": "SPRING / SUMMER 2026"
    },
    {
      "type": "text",
      "id": "heading",
      "label": "Heading",
      "default": "Effortless Linen Essentials"
    },
    {
      "type": "select",
      "id": "heading_tag",
      "label": "Heading HTML tag",
      "default": "h1",
      "options": [
        { "value": "h1", "label": "H1 (Main page title)" },
        { "value": "h2", "label": "H2 (Section heading)" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA Eyebrow Heading"
    }
  ]
}
{% endschema %}
```

2. In the Theme Editor (**Customize**), open **VELORA Hero Banner → Add block → VELORA Eyebrow Heading**.
3. Drag **VELORA Eyebrow Heading** above **VELORA CTA Button** in the left sidebar and click **Save**.
4. Right-click the heading in the preview → **Inspect** to verify it renders as `<h1>` (or `<h2>` when switched in settings).

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Forgetting `{{ block.shopify_attributes }}` on the root element of a block.  
  **Fix:** Without `{{ block.shopify_attributes }}`, clicking a block in the Theme Editor preview won't select it in the sidebar. Always put it on the block's outer wrapper!
- **Mistake:** Using `{% content_for 'blocks' %}` inside a `{% for block in section.blocks %}` loop.  
  **Fix:** `{% content_for 'blocks' %}` *replaces* the old `for` loop when using `@theme` blocks. Never put it inside a loop.
- **Mistake:** Using `loading: 'lazy'` on the Hero Banner's above-the-fold image.  
  **Fix:** Above-the-fold hero images are your Largest Contentful Paint (LCP). Always use `loading: 'eager'` and `fetchpriority: 'high'`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run Theme Check first:** In your terminal, run `shopify theme check` and confirm 0 schema or Liquid syntax errors in `blocks/velora-*.liquid` and `sections/velora-*.liquid`.
2. **Test Theme Editor block selection:** In **Customize**, click directly on the **VELORA CTA Button** and **VELORA Eyebrow Heading** in the center preview. If the left sidebar does not highlight that block, check that `{{ block.shopify_attributes }}` is on the outer `<div>`.
3. **Test responsive `<picture>` switching:** Open Chrome DevTools (`F12`) → **Toggle device toolbar** (`Ctrl+Shift+M`), switch between `1440px` and `375px`, and inspect the `<img>` inside `.velora-hero__media` (`img.currentSrc` in Console) to verify the mobile image loads below `750px`.
4. **Verify Announcement Slider timer:** Watch the announcement bar for 8–10 seconds in the live preview and confirm Console shows zero errors (`F12 → Console`).

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies and Shopify Plus brands pay top rates for Horizon-native sections and reusable `/blocks` because merchants can rearrange buttons, headings, and announcements in the Theme Editor without paying a developer for every layout tweak.
- **3-Question Quick Quiz:**
  1. What Liquid tag replaces `{% for block in section.blocks %}` when a section accepts `@theme` blocks from `/blocks`?
  2. Why is `{{ block.shopify_attributes }}` required on a block's root HTML element?
  3. Which two attributes should you set on an above-the-fold Hero Banner image (`image_tag`) to protect Largest Contentful Paint (LCP)?

<details>
<summary>Check Quiz Answers</summary>

1. `{% content_for 'blocks' %}` (paired with `{"type": "@theme"}` in the section's `{% schema %}`).
2. It lets the Shopify Theme Editor highlight, select, and reorder that specific block when a merchant clicks it in the live preview.
3. `loading: 'eager'` and `fetchpriority: 'high'`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-hero-banner` renders nested `@theme` blocks (`velora-cta-button`, `velora-eyebrow-heading`) and `velora-announcement-slider` rotates slides. | Inspect Hero Banner and Announcement Slider in `shopify theme dev` at `1280px`. |
| Mobile (`375px`) | Hero typography, CTA button, and announcement bar wrap cleanly without clipping at `375px`. | Test both sections at `375px` in DevTools and verify CTA remains above/within viewport. |
| Edge / Error Case: Missing `{{ block.shopify_attributes }}` or empty announcement blocks | Theme Editor selection highlights work on every block, and 0 blocks in slider does not throw JS errors. | Click blocks in Theme Editor to verify highlight box, and test slider with 0 or 1 block. |

```bash
git status
git add .
git commit -m "Day 36: build Horizon theme blocks, hero banner, and announcement slider"
```

#### 6. End-of-Day Checklist
- [ ] Explored Horizon's `blocks/` folder and understand `@theme` vs. local section blocks.
- [ ] Built `blocks/velora-cta-button.liquid` and `blocks/velora-eyebrow-heading.liquid` with `{{ block.shopify_attributes }}`.
- [ ] Built Section 1 (`sections/velora-hero-banner.liquid`) using `{% content_for 'blocks' %}`.
- [ ] Built Section 2 (`sections/velora-announcement-slider.liquid`) and tested rotation in `shopify theme dev`.
- [ ] Committed Day 36 changes to Git with green `shopify theme check`.

---

### Day 37 — Horizon CSS, Blocks vs. Snippets, Metafields & Sections 3–4 (Featured Collections & Product Carousel)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand when to use a Theme Block (`/blocks`) vs. a Snippet (`/snippets`), how Horizon's `{% stylesheet %}` tag bundles CSS per-section, and how Product Metafields work.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Metafields in Liquid* and *Section Stylesheet Tag* docs.
- **01:00–02:40 (100m) — Build:** Create `custom.fabric_care` metafield in Shopify Admin, then build Section 3 (`sections/velora-featured-collections.liquid`) and Section 4 (`sections/velora-product-carousel.liquid`).
- **02:40–03:20 (40m) — Solo Practice:** Upgrade `velora-product-carousel.liquid` to display the `custom.fabric_care` pill tag with a schema toggle (`"Show fabric tag"`).
- **03:20–03:45 (25m) — Debug & Test:** Test empty collection fallback placeholders, 2-column mobile grid, and horizontal scroll-snap on mobile width (`375px`).
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Sections 3–4.

**Files & Tools Needed Today:**
- **Repo folders:** `velora-theme/sections/` (`velora-featured-collections.liquid`, `velora-product-carousel.liquid`).
- **Admin pages:** **Settings → Custom data → Products** (create `custom.fabric_care`) and **Products** (edit 2 products).
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Theme Editor (**Customize**), and Chrome DevTools (`375px` mobile view).

#### 1. Plain-English Explanation & Key Terms Glossary
- **Theme Blocks vs. Snippets (`snippets/`):**
  - A **Snippet** (`{% render 'price' %}`) is a code-only helper: you pass it data in Liquid, and merchants *cannot* see, edit, or reorder it in the Theme Editor.
  - A **Theme Block** (`blocks/`) is merchant-facing: it appears in the Theme Editor sidebar with its own settings, can be reordered, and can contain nested blocks.
- **Horizon CSS (`{% stylesheet %}`):** Horizon puts section/block CSS inside `{% stylesheet %} ... {% endstylesheet %}` tags right inside the `.liquid` file. Shopify automatically extracts, bundles, and deduplicates it so CSS only loads when that section or block is actually used on the page!
- **Metafields:** Think of Metafields as **custom sticky notes** you attach to a Product, Collection, or Customer (e.g., `custom.fabric_care = "100% Organic Linen"`). Merchants fill them in on the Product page in Shopify Admin, and your Liquid code prints them automatically.

**Key Terms Glossary:**
- **Snippet (`snippets/*.liquid`):** A reusable Liquid partial rendered with `{% render 'name', param: value %}` inside an isolated variable scope.
- **`{% stylesheet %}`:** A Shopify Liquid tag that scopes and deduplicates CSS per section/block without needing external `.css` files for every component.
- **Metafield (`product.metafields.namespace.key`):** A typed custom field attached to a Shopify resource (Product, Variant, Collection, Order, Customer).
- **Scroll Snap (`scroll-snap-type: x mandatory`):** Pure CSS horizontal carousel behavior that snaps cards cleanly into alignment on touch/trackpad swipes with zero JavaScript.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Admin Metafield: custom.fabric_care] ──► [Liquid: {{ product.metafields.custom.fabric_care.value }}]
                                                         │
[{% stylesheet %} inside section] ──(Auto-deduplicated)──┴──► [CSS Scroll Snap Carousel]
```
A **Snippet** is like a secret kitchen recipe only the chef (developer) uses, while a **Theme Block** is like a menu item the customer (merchant) can customize. Putting CSS inside `{% stylesheet %}` is like packing each dish's sauce in its own pouch—Shopify only serves that CSS if the section is actually on the page!

#### 2. Real Example / Code / Exact Clicks
**A. Section 3: Featured Collections (`sections/velora-featured-collections.liquid`):**
```liquid
<section class="velora-collections page-width" style="padding-block: {{ section.settings.padding_y }}px;">
  {% if section.settings.heading != blank %}
    <h2 class="velora-section-title">{{ section.settings.heading | escape }}</h2>
  {% endif %}

  <div class="velora-collections__grid" style="--cols: {{ section.settings.columns }};">
    {% for block in section.blocks %}
      {% assign col = block.settings.collection %}
      <a
        href="{{ col.url | default: '#' }}"
        class="velora-collection-card"
        {{ block.shopify_attributes }}
      >
        <div class="velora-collection-card__media">
          {% assign card_img = block.settings.custom_image | default: col.featured_image %}
          {% if card_img != blank %}
            {{ card_img | image_url: width: 900 | image_tag: loading: 'lazy', class: 'velora-collection-card__img' }}
          {% else %}
            {{ 'collection-1' | placeholder_svg_tag: 'velora-collection-card__img placeholder-svg' }}
          {% endif %}
        </div>
        <h3 class="velora-collection-card__title">
          {{ block.settings.custom_title | default: col.title | default: 'Collection Title' | escape }}
        </h3>
      </a>
    {% endfor %}
  </div>
</section>

{% stylesheet %}
  .velora-section-title { margin-bottom: 1.5rem; font-size: 1.75rem; }
  .velora-collections__grid {
    display: grid;
    grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));
    gap: 1.5rem;
  }
  @media (max-width: 749px) {
    .velora-collections__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; }
  }
  .velora-collection-card { text-decoration: none; color: inherit; display: block; }
  .velora-collection-card__media { aspect-ratio: 3 / 4; overflow: hidden; border-radius: 6px; background: #f4f4f4; }
  .velora-collection-card__img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; display: block; }
  .velora-collection-card:hover .velora-collection-card__img { transform: scale(1.04); }
  .velora-collection-card__title { margin-top: 0.75rem; font-size: 1rem; font-weight: 500; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Featured Collections",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Shop by Category" },
    { "type": "range", "id": "columns", "label": "Desktop columns", "min": 2, "max": 4, "step": 1, "default": 3 },
    { "type": "range", "id": "padding_y", "label": "Vertical padding", "min": 16, "max": 96, "step": 8, "unit": "px", "default": 48 }
  ],
  "blocks": [
    {
      "type": "collection_card",
      "name": "Collection",
      "limit": 8,
      "settings": [
        { "type": "collection", "id": "collection", "label": "Collection" },
        { "type": "image_picker", "id": "custom_image", "label": "Override image (optional)" },
        { "type": "text", "id": "custom_title", "label": "Override title (optional)" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA Featured Collections",
      "blocks": [
        { "type": "collection_card" },
        { "type": "collection_card" },
        { "type": "collection_card" }
      ]
    }
  ]
}
{% endschema %}
```

**B. Section 4: Product Carousel (`sections/velora-product-carousel.liquid`):**
```liquid
<section class="velora-carousel-section page-width">
  <div class="velora-carousel__header">
    <h2>{{ section.settings.heading | escape }}</h2>
    {% if section.settings.collection != blank %}
      <a href="{{ section.settings.collection.url }}" class="velora-link-underline">View all</a>
    {% endif %}
  </div>

  <div class="velora-carousel__track" role="list">
    {% assign source_collection = section.settings.collection %}
    {% if source_collection != blank %}
      {% for product in source_collection.products limit: section.settings.products_to_show %}
        <div class="velora-carousel__item" role="listitem">
          <a href="{{ product.url }}" class="velora-product-card">
            <div class="velora-product-card__img-wrap">
              {% if product.featured_image %}
                {{ product.featured_image | image_url: width: 700 | image_tag: loading: 'lazy' }}
              {% else %}
                {{ 'product-1' | placeholder_svg_tag: 'placeholder-svg' }}
              {% endif %}
            </div>
            <p class="velora-product-card__title">{{ product.title | escape }}</p>
            <p class="velora-product-card__price">{{ product.price | money }}</p>
          </a>
        </div>
      {% endfor %}
    {% else %}
      {% for i in (1..4) %}
        <div class="velora-carousel__item" role="listitem">
          <div class="velora-product-card">
            {{ 'product-' | append: i | placeholder_svg_tag: 'placeholder-svg' }}
            <p class="velora-product-card__title">Sample VELORA Piece {{ i }}</p>
            <p class="velora-product-card__price">$85.00</p>
          </div>
        </div>
      {% endfor %}
    {% endif %}
  </div>
</section>

{% stylesheet %}
  .velora-carousel-section { padding-block: 3rem; }
  .velora-carousel__header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1.25rem; }
  .velora-link-underline { color: inherit; text-underline-offset: 4px; }
  .velora-carousel__track {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: calc(25% - 1rem);
    gap: 1.25rem;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    padding-bottom: 0.75rem;
  }
  @media (max-width: 749px) {
    .velora-carousel__track { grid-auto-columns: 72%; }
  }
  .velora-carousel__item { scroll-snap-align: start; }
  .velora-product-card { text-decoration: none; color: inherit; display: block; }
  .velora-product-card__img-wrap { aspect-ratio: 3 / 4; overflow: hidden; border-radius: 6px; background: #f6f6f6; }
  .velora-product-card__img-wrap img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .velora-product-card__title { margin: 0.6rem 0 0.2rem; font-weight: 500; }
  .velora-product-card__price { margin: 0; color: #555; font-size: 0.95rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Product Carousel",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Best Sellers" },
    { "type": "collection", "id": "collection", "label": "Collection" },
    { "type": "range", "id": "products_to_show", "label": "Products to show", "min": 4, "max": 12, "step": 1, "default": 8 }
  ],
  "presets": [{ "name": "VELORA Product Carousel" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- **In `sections/velora-featured-collections.liquid`:**
  - `style="--cols: {{ section.settings.columns }};"` passes the Theme Editor slider number (`2`, `3`, or `4`) straight into CSS as a custom property `--cols`.
  - `assign card_img = block.settings.custom_image | default: col.featured_image` lets the merchant override a collection's default photo without editing the collection in Admin.
  - `{{ 'collection-1' | placeholder_svg_tag: ... }}` renders a clean Shopify vector placeholder if the merchant hasn't picked a collection yet.
  - `grid-template-columns: repeat(var(--cols, 3), minmax(0, 1fr));` creates equal-width columns where `minmax(0, 1fr)` prevents long titles from stretching a column wider than its share.
- **In `sections/velora-product-carousel.liquid`:**
  - `{% if source_collection != blank %}` ... `{% else %}` shows 4 sample placeholder cards when the section is first added so the Theme Editor never looks empty.
  - `{{ product.price | money }}` automatically formats the number in cents into the store's active currency (e.g., `$85.00`).
  - `grid-auto-flow: column;` + `scroll-snap-type: x mandatory;` turns a normal CSS Grid into a horizontal swipeable track with zero JavaScript.
  - `grid-auto-columns: 72%;` on mobile (`<= 749px`) intentionally lets the next card peek in from the right edge so shoppers visually know they can swipe.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Settings → Custom data → Products**, click **Add definition**:
   - **Name:** `Fabric Care`
   - **Namespace and key:** `custom.fabric_care`
   - **Select type:** `Single line text` (ensure **Storefronts** access is enabled), then click **Save**.
2. Go to **Shopify Admin → Products**, open 2 VELORA products, scroll down to **Product metafields → Fabric Care**, enter `"100% European Flax Linen — Cold Wash"`, and click **Save** on each.
3. Create `sections/velora-featured-collections.liquid` and paste Section 2A above; create `sections/velora-product-carousel.liquid` and paste Section 2B above.
4. Run `shopify theme dev`, open **Customize**, and on the Homepage click **Add section → VELORA Featured Collections** (assign 3 collections to the 3 blocks) and **Add section → VELORA Product Carousel** (select a collection with at least 4 products). Click **Save**.

**Expected Output / How to Verify It Worked:**
- On desktop, **Featured Collections** renders 3 cards in a row (2 columns on mobile); hovering smoothly zooms the collection image (`scale(1.04)`).
- **Product Carousel** displays live product titles, prices, and a working `"View all"` link, and scrolls horizontally on mobile (`375px`) with snap alignment.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements (Mobile 375px viewport)
<section class="velora-carousel page-width">
  <div class="velora-carousel__track" style="scroll-snap-type: x mandatory;">
    <article class="velora-card">... 100% European Flax Linen — Cold Wash ...</article>
```
In DevTools → **Network → CSS**, Shopify serves the bundled `{% stylesheet %}` rules with `200 OK` and zero duplicate `<style>` tags.

#### 4. 40-Minute Solo Practice Challenge
Upgrade `sections/velora-product-carousel.liquid` so that if `section.settings.show_fabric_tag` is enabled and `product.metafields.custom.fabric_care != blank`, it displays a subtle pill tag (`{{ product.metafields.custom.fabric_care.value | escape }}`) right below the product title. Add the `"show_fabric_tag"` checkbox setting to the section schema.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In `sections/velora-product-carousel.liquid`, update the product card markup inside `{% for product in source_collection.products ... %}` to render the fabric pill right below `.velora-product-card__title`:

```liquid
            <p class="velora-product-card__title">{{ product.title | escape }}</p>
            {% if section.settings.show_fabric_tag and product.metafields.custom.fabric_care != blank %}
              <span class="velora-fabric-pill">
                {{ product.metafields.custom.fabric_care.value | escape }}
              </span>
            {% endif %}
            <p class="velora-product-card__price">{{ product.price | money }}</p>
```

2. Add the pill styling inside `{% stylesheet %} ... {% endstylesheet %}`:

```css
  .velora-fabric-pill {
    display: inline-block;
    margin: 0.25rem 0 0.35rem;
    padding: 0.2rem 0.55rem;
    font-size: 0.75rem;
    line-height: 1.2;
    color: #333333;
    background: #f3f1ed;
    border: 1px solid #e2ded7;
    border-radius: 999px;
  }
```

3. Add the `"show_fabric_tag"` checkbox to `"settings"` in `{% schema %}`:

```json
    {
      "type": "checkbox",
      "id": "show_fabric_tag",
      "label": "Show fabric tag",
      "default": true
    }
```

4. Save the file, refresh the Theme Editor, and verify the pill appears only on products where `custom.fabric_care` is filled in and disappears when **Show fabric tag** is unchecked.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Writing `{{ product.metafields.custom.fabric_care }}` and getting `{"value": ...}` or an empty output.  
  **Fix:** Always append `.value` when rendering a metafield value in Liquid (`product.metafields.custom.fabric_care.value`) or use `| metafield_tag`.
- **Mistake:** Putting CSS inside `<style>` tags without scoping it, accidentally breaking other sections.  
  **Fix:** Use `{% stylesheet %}` and prefix all classes with `.velora-`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Metafield Storefront access:** If the fabric pill doesn't appear, go to **Shopify Admin → Settings → Custom data → Products → Fabric Care** and confirm **Storefronts** access is enabled.
2. **Test empty-state placeholders:** In **Customize**, add a second **VELORA Product Carousel** without selecting a collection and confirm 4 placeholder cards render cleanly without Liquid errors.
3. **Test mobile scroll-snap:** In Chrome DevTools (`F12`) at `375px` width, drag/scroll `.velora-carousel__track` horizontally and confirm cards snap into place without causing the entire page to scroll sideways (`document.documentElement.scrollWidth <= window.innerWidth` in Console).
4. **Lint before commit:** Run `shopify theme check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Store owners love product carousels and collection grids that pull live Metafields (like fabric care or sustainability badges) automatically, saving hours of manual copy-pasting across hundreds of SKUs.
- **3-Question Quick Quiz:**
  1. When should you build a `/blocks/*.liquid` Theme Block instead of a `/snippets/*.liquid` file?
  2. How does Horizon's `{% stylesheet %}` tag help keep storefront CSS fast?
  3. If `product.metafields.custom.fabric_care` prints raw JSON or nothing on the storefront, what `.value` property or Admin permission should you check?

<details>
<summary>Check Quiz Answers</summary>

1. Use a Theme Block when the merchant needs to see, edit, and reorder it in the Theme Editor; use a Snippet for code-only partials rendered with `{% render %}`.
2. Shopify automatically extracts, bundles, and deduplicates `{% stylesheet %}` blocks so CSS only loads when that section or block is actually used on the page.
3. Append `.value` in Liquid (`product.metafields.custom.fabric_care.value`) and ensure **Storefronts** access is enabled on the Metafield definition in Shopify Admin.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-featured-collections` grid and `velora-product-carousel` horizontal scroll-snap render with `custom.fabric_care` tags. | Verify multi-column collection grid and carousel arrows/scroll at `1280px`. |
| Mobile (`375px`) | Product carousel snaps smoothly on touch/drag and collection cards stack cleanly at `375px`. | Test horizontal scroll-snap in DevTools `375px` touch mode and check card spacing. |
| Edge / Error Case: Product missing `custom.fabric_care` metafield or empty collection | Fabric tag hides cleanly when metafield is blank and empty collection shows fallback/empty state without Liquid error. | Assign a collection with 0 products or a product without `custom.fabric_care` and verify clean render. |

```bash
git status
git add .
git commit -m "Day 37: build featured collections and product carousel sections"
```

#### 6. End-of-Day Checklist
- [ ] Created `custom.fabric_care` Product Metafield in Shopify Admin and populated 2 products.
- [ ] Built Section 3 (`sections/velora-featured-collections.liquid`).
- [ ] Built Section 4 (`sections/velora-product-carousel.liquid`) with horizontal scroll-snap and fabric tag toggle.
- [ ] Verified both sections render cleanly on desktop and mobile in `shopify theme dev`.

---

### Day 38 — Nested Custom Theme Blocks & Sections 5–6 (Image with Text & Video Banner)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand **Container Theme Blocks** (`blocks/` that themselves render `{% content_for 'blocks' %}`), Horizon's 8-level nesting limit, and browser autoplay rules (`muted` + `playsinline`).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Theme Block Nesting* and *`video_tag` Liquid Filter* docs.
- **01:00–02:40 (100m) — Build:** Create `blocks/velora-content-stack.liquid`, Section 5 (`sections/velora-image-with-text.liquid`), and Section 6 (`sections/velora-video-banner.liquid`).
- **02:40–03:20 (40m) — Solo Practice:** Add an accessible Play/Pause toggle button (`<velora-video-control>`) to `sections/velora-video-banner.liquid` with `aria-pressed`.
- **03:20–03:45 (25m) — Debug & Test:** Test nesting `VELORA Content Stack` inside `Image with Text` with child blocks inside it, and verify mobile video playback/fallback poster.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 38 work.

**Files & Tools Needed Today:**
- **Repo folders:** `velora-theme/blocks/velora-content-stack.liquid`, `velora-theme/sections/velora-image-with-text.liquid`, `velora-theme/sections/velora-video-banner.liquid`.
- **Media:** 1 short MP4 video + 1 poster image uploaded in **Shopify Admin → Content → Files** (or Theme Editor picker).
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Theme Editor (**Customize**), Chrome DevTools (`375px` mobile emulation).

#### 1. Plain-English Explanation & Key Terms Glossary
Yesterday you learned that **Theme Blocks** live in `/blocks`. Today you'll build a **Container Theme Block**—a block that *itself* accepts child blocks inside it (`{% content_for 'blocks' %}` inside `/blocks`!).
- Why is this a superpower? Suppose you build `blocks/velora-content-stack.liquid`. You can drop it into **Image with Text**, **Video Banner**, or **Hero Banner**, and inside that stack the merchant can freely add headings, paragraphs, badges, and buttons in any order!
- **Autoplay Video Rules:** Modern browsers (Safari iOS, Chrome) refuse to autoplay any `<video>` that has sound. Passing `muted: true` and `playsinline: true` to Shopify's `video_tag` guarantees smooth silent background playback on both desktop and mobile.

**Key Terms Glossary:**
- **Container Theme Block:** A `/blocks/*.liquid` file whose own `{% schema %}` includes `"blocks": [{ "type": "@theme" }]` and renders `{% content_for 'blocks' %}`.
- **`video_tag`:** Shopify Liquid filter that generates an optimized HTML5 `<video>` element with Shopify CDN sources from a `video` setting.
- **`playsinline`:** HTML `<video>` attribute required on iOS Safari so videos play inline on the page instead of forcing full-screen mode.
- **`aria-pressed`:** Accessibility attribute (`"true"` / `"false"`) used on toggle buttons like Play/Pause so screen readers announce the current state.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Section: velora-image-with-text]
   └──► [Container Block: velora-content-stack] ({% content_for 'blocks' %})
           ├──► [velora-eyebrow-heading]
           └──► [velora-cta-button]
```
A **Container Theme Block** (`velora-content-stack`) is like a Russian nesting doll or a bento box: it's a block that holds *other* blocks inside it. You build the bento box once, and you can drop it into Image with Text, Video Banner, or Hero Banner so merchants can stack headings and buttons inside any of them.

#### 2. Real Example / Code / Exact Clicks
**A. Nested Container Block (`blocks/velora-content-stack.liquid`):**
```liquid
<div class="velora-content-stack velora-stack--{{ block.settings.gap }}" {{ block.shopify_attributes }}>
  {% content_for 'blocks' %}
</div>

{% stylesheet %}
  .velora-content-stack { display: flex; flex-direction: column; align-items: flex-start; }
  .velora-stack--tight { gap: 0.75rem; }
  .velora-stack--normal { gap: 1.25rem; }
  .velora-stack--airy { gap: 2rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Content Stack",
  "blocks": [{ "type": "@theme" }],
  "settings": [
    {
      "type": "select",
      "id": "gap",
      "label": "Vertical spacing",
      "default": "normal",
      "options": [
        { "value": "tight", "label": "Tight" },
        { "value": "normal", "label": "Normal" },
        { "value": "airy", "label": "Airy" }
      ]
    }
  ],
  "presets": [{ "name": "VELORA Content Stack" }]
}
{% endschema %}
```

**B. Section 5: Image with Text (`sections/velora-image-with-text.liquid`):**
```liquid
<section class="velora-iwt page-width">
  <div class="velora-iwt__grid {% if section.settings.image_position == 'right' %}is-reversed{% endif %}">
    <div class="velora-iwt__media">
      {% if section.settings.image != blank %}
        {{ section.settings.image | image_url: width: 1200 | image_tag: loading: 'lazy', class: 'velora-iwt__img' }}
      {% else %}
        {{ 'lifestyle-2' | placeholder_svg_tag: 'velora-iwt__img placeholder-svg' }}
      {% endif %}
    </div>
    <div class="velora-iwt__body">
      {% content_for 'blocks' %}
    </div>
  </div>
</section>

{% stylesheet %}
  .velora-iwt__grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; align-items: center; padding-block: 3rem; }
  .velora-iwt__grid.is-reversed .velora-iwt__media { order: 2; }
  @media (max-width: 749px) {
    .velora-iwt__grid { grid-template-columns: 1fr; gap: 1.5rem; }
    .velora-iwt__grid.is-reversed .velora-iwt__media { order: 0; }
  }
  .velora-iwt__img { width: 100%; height: auto; border-radius: 8px; display: block; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Image with Text",
  "blocks": [{ "type": "@theme" }],
  "settings": [
    { "type": "image_picker", "id": "image", "label": "Image" },
    {
      "type": "select",
      "id": "image_position",
      "label": "Desktop image position",
      "default": "left",
      "options": [
        { "value": "left", "label": "Left" },
        { "value": "right", "label": "Right" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA Image with Text",
      "blocks": [
        {
          "type": "velora-content-stack",
          "blocks": [{ "type": "velora-cta-button" }]
        }
      ]
    }
  ]
}
{% endschema %}
```

**C. Section 6: Video Banner (`sections/velora-video-banner.liquid`):**
```liquid
<section class="velora-video-banner">
  <div class="velora-video-banner__media">
    {% if section.settings.video != blank %}
      {{ section.settings.video | video_tag: autoplay: true, loop: true, muted: true, playsinline: true, class: 'velora-video-banner__video' }}
    {% elsif section.settings.poster_image != blank %}
      {{ section.settings.poster_image | image_url: width: 1800 | image_tag: loading: 'lazy', class: 'velora-video-banner__video' }}
    {% endif %}
    <div class="velora-video-banner__scrim" aria-hidden="true"></div>
  </div>
  <div class="velora-video-banner__content page-width">
    {% content_for 'blocks' %}
  </div>
</section>

{% stylesheet %}
  .velora-video-banner { position: relative; min-height: 70vh; display: grid; align-items: center; color: #fff; overflow: hidden; }
  .velora-video-banner__media, .velora-video-banner__scrim { position: absolute; inset: 0; }
  .velora-video-banner__video { width: 100%; height: 100%; object-fit: cover; display: block; }
  .velora-video-banner__scrim { background: rgba(0, 0, 0, 0.4); }
  .velora-video-banner__content { position: relative; z-index: 2; padding-block: 4rem; display: flex; flex-direction: column; gap: 1rem; align-items: flex-start; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Video Banner",
  "blocks": [{ "type": "@theme" }],
  "settings": [
    { "type": "video", "id": "video", "label": "Shopify-hosted MP4 video" },
    { "type": "image_picker", "id": "poster_image", "label": "Fallback poster image" }
  ],
  "presets": [{ "name": "VELORA Video Banner" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- **In `blocks/velora-content-stack.liquid`:**
  - `{% content_for 'blocks' %}` inside a `/blocks/*.liquid` file plus `"blocks": [{ "type": "@theme" }]` in its schema turns this block into a **container** that can hold other Theme Blocks inside it.
  - `velora-stack--{{ block.settings.gap }}` swaps the CSS `gap` (`0.75rem`, `1.25rem`, `2rem`) based on the merchant's dropdown choice.
- **In `sections/velora-image-with-text.liquid`:**
  - `.is-reversed .velora-iwt__media { order: 2; }` flips the image to the right side on desktop using CSS Flexbox/Grid `order`, without duplicating HTML.
  - `@media (max-width: 749px)` resets `order: 0` so on phones the image always stays on top above the text.
  - In `"presets"`, nesting `"blocks": [{ "type": "velora-cta-button" }]` inside `"type": "velora-content-stack"` pre-populates a 2-level nested structure the moment the merchant adds the section!
- **In `sections/velora-video-banner.liquid`:**
  - `autoplay: true, loop: true, muted: true, playsinline: true` are all four flags required so Chrome and iOS Safari allow silent background video autoplay.
  - `{% elsif section.settings.poster_image != blank %}` displays a static photo if no video has been chosen yet.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `blocks/velora-content-stack.liquid` with the code from Section 2A above.
2. Create `sections/velora-image-with-text.liquid` (Section 2B) and `sections/velora-video-banner.liquid` (Section 2C).
3. Run `shopify theme dev` and open **Customize**:
   - On the Homepage, click **Add section → VELORA Image with Text**. Expand the section in the sidebar to verify `VELORA Content Stack` → `VELORA CTA Button` are nested automatically. Click **Add block** inside `VELORA Content Stack` to add `VELORA Eyebrow Heading` above the button.
   - Toggle **Desktop image position** between `Left` and `Right`.
   - Click **Add section → VELORA Video Banner**, upload or select a short MP4 under **Shopify-hosted MP4 video** (and a **Fallback poster image**), and add `VELORA Eyebrow Heading` + `VELORA CTA Button` inside it. Click **Save**.

**Expected Output / How to Verify It Worked:**
- In the Theme Editor tree, `VELORA Image with Text` expands to show `VELORA Content Stack` indented beneath it, which expands to show `VELORA Eyebrow Heading` and `VELORA CTA Button`.
- Toggling `Desktop image position` to `Right` moves the image to the right on desktop while keeping the image on top on mobile (`<= 749px`).
- The Video Banner autoplays silently in a loop with readable white text over the dark scrim.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements
<section class="velora-video-banner">
  <video autoplay loop muted playsinline preload="metadata" poster="...">
    <source src="https://cdn.shopify.com/videos/c/o/v/..." type="video/mp4">
  </video>
  <div class="velora-content-stack ...">...</div>
</section>
```
In the Theme Editor left tree, `VELORA Image with Text` expands cleanly to show `VELORA Content Stack` → `VELORA Eyebrow Heading` + `VELORA CTA Button` nested inside.

#### 4. 40-Minute Solo Practice Challenge
Add a **Play/Pause toggle button** to `sections/velora-video-banner.liquid` (so users who prefer reduced motion can pause the background video). Wrap the section in `<velora-video-control>`, query the `<video>`, toggle `video.paused ? video.play() : video.pause()`, and update `aria-pressed` and button text (`"Pause video"` / `"Play video"`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace the contents of `sections/velora-video-banner.liquid` with this complete version:

```liquid
<velora-video-control class="velora-video-banner">
  <div class="velora-video-banner__media">
    {% if section.settings.video != blank %}
      {{ section.settings.video | video_tag: autoplay: true, loop: true, muted: true, playsinline: true, class: 'velora-video-banner__video' }}
    {% elsif section.settings.poster_image != blank %}
      {{ section.settings.poster_image | image_url: width: 1800 | image_tag: loading: 'lazy', class: 'velora-video-banner__video' }}
    {% endif %}
    <div class="velora-video-banner__scrim" aria-hidden="true"></div>
  </div>

  <div class="velora-video-banner__content page-width">
    {% content_for 'blocks' %}
  </div>

  {% if section.settings.video != blank %}
    <button
      type="button"
      class="velora-video-toggle"
      aria-pressed="false"
      data-video-toggle
    >
      Pause video
    </button>
  {% endif %}
</velora-video-control>

<script>
  if (!customElements.get('velora-video-control')) {
    customElements.define('velora-video-control', class extends HTMLElement {
      connectedCallback() {
        const video = this.querySelector('video');
        const btn = this.querySelector('[data-video-toggle]');
        if (!video || !btn) return;

        btn.addEventListener('click', () => {
          if (video.paused) {
            video.play();
            btn.setAttribute('aria-pressed', 'false');
            btn.textContent = 'Pause video';
          } else {
            video.pause();
            btn.setAttribute('aria-pressed', 'true');
            btn.textContent = 'Play video';
          }
        });
      }
    });
  }
</script>

{% stylesheet %}
  .velora-video-banner { position: relative; min-height: 70vh; display: grid; align-items: center; color: #fff; overflow: hidden; }
  .velora-video-banner__media, .velora-video-banner__scrim { position: absolute; inset: 0; }
  .velora-video-banner__video { width: 100%; height: 100%; object-fit: cover; display: block; }
  .velora-video-banner__scrim { background: rgba(0, 0, 0, 0.4); }
  .velora-video-banner__content { position: relative; z-index: 2; padding-block: 4rem; display: flex; flex-direction: column; gap: 1rem; align-items: flex-start; }
  .velora-video-toggle {
    position: absolute;
    right: 1.25rem;
    bottom: 1.25rem;
    z-index: 3;
    min-height: 44px;
    padding: 0.5rem 1rem;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.7);
    background: rgba(17, 17, 17, 0.75);
    color: #ffffff;
    font-size: 0.875rem;
    cursor: pointer;
  }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Video Banner",
  "blocks": [{ "type": "@theme" }],
  "settings": [
    { "type": "video", "id": "video", "label": "Shopify-hosted MP4 video" },
    { "type": "image_picker", "id": "poster_image", "label": "Fallback poster image" }
  ],
  "presets": [{ "name": "VELORA Video Banner" }]
}
{% endschema %}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Autoplay video doesn't play on iPhone or Chrome.  
  **Fix:** Browsers block autoplay unless `muted: true` AND `playsinline: true` are both passed to `video_tag`.
- **Mistake:** Nesting a block inside itself endlessly.  
  **Fix:** Horizon enforces a maximum of **8 nesting levels**. Keep your structure clean (`Section → Content Stack → Leaf Block`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify nested block tree:** In **Customize**, expand **VELORA Image with Text** → **VELORA Content Stack** and confirm you can drag child blocks up and down inside the stack.
2. **Test `<video>` attributes in DevTools:** Right-click the Video Banner → **Inspect**, find `<video>`, and confirm it has `autoplay`, `muted`, `loop`, and `playsinline` attributes.
3. **Test Play/Pause accessibility:** Click **Pause video**, verify `aria-pressed="true"` in Elements, and verify the video stops moving; click **Play video** and confirm `aria-pressed="false"`.
4. **Lint:** Run `shopify theme check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Fashion and lifestyle clients frequently ask for flexible editorial split sections and autoplaying video banners; delivering container blocks and accessible Play/Pause controls avoids expensive third-party page-builder apps.
- **3-Question Quick Quiz:**
  1. What two things turn a `/blocks/*.liquid` file into a Container Theme Block that can hold child blocks?
  2. Which two `video_tag` parameters are required for silent background autoplay on both Chrome and iOS Safari?
  3. What is the maximum block nesting depth enforced by Horizon?

<details>
<summary>Check Quiz Answers</summary>

1. Including `{% content_for 'blocks' %}` in its Liquid markup and `"blocks": [{ "type": "@theme" }]` in its `{% schema %}`.
2. `muted: true` and `playsinline: true` (alongside `autoplay: true`).
3. 8 nesting levels deep.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-content-stack` nests `@theme` child blocks inside `velora-image-with-text` (with left/right flip), and `velora-video-banner` plays muted. | Toggle left/right flip in Theme Editor and test Play/Pause button on Video Banner at `1280px`. |
| Mobile (`375px`) | Image with Text stacks image above copy cleanly, and Video Banner keeps Play/Pause control reachable at `375px`. | Inspect both sections at `375px` and verify tap target and aspect ratio. |
| Edge / Error Case: No video selected or autoplay blocked by browser | Video Banner falls back to poster/placeholder without throwing `play()` unhandled promise rejections. | Test `velora-video-banner` with no video assigned and check Console for 0 errors. |

```bash
git status
git add .
git commit -m "Day 38: build velora-content-stack block, image-with-text, and video banner"
```

#### 6. End-of-Day Checklist
- [ ] Built `blocks/velora-content-stack.liquid` accepting `@theme` child blocks.
- [ ] Built Section 5 (`sections/velora-image-with-text.liquid`) with left/right flip.
- [ ] Built Section 6 (`sections/velora-video-banner.liquid`) with muted/playsinline video and Play/Pause control.

---

### Day 39 — Metaobjects in Shopify Admin & Sections 7–8 (Testimonials & FAQ Accordion)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand the difference between Metafields (fields on existing resources) and **Metaobjects** (custom structured data tables), plus native `<details>`/`<summary>` accessibility.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Metaobjects in Liquid* (`shop.metaobjects`) documentation.
- **01:00–02:40 (100m) — Build:** Create the `velora_testimonial` Metaobject definition + 3 active entries in Shopify Admin, then build Section 7 (`sections/velora-testimonials.liquid`) and Section 8 (`sections/velora-faq-accordion.liquid`).
- **02:40–03:20 (40m) — Solo Practice:** Add a `metaobject_list` setting to `velora-testimonials.liquid` so merchants can hand-pick specific testimonials or fall back to all entries.
- **03:20–03:45 (25m) — Debug & Test:** Verify keyboard (`Tab`, `Enter`, `Space`) open/close on `<details>` FAQ items and confirm Active status + Storefront access on Metaobjects.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Sections 7–8.

**Files & Tools Needed Today:**
- **Admin pages:** **Settings → Custom data → Metaobjects** (create `velora_testimonial`) and **Content → Metaobjects** (create 3 Active entries).
- **Repo folders:** `velora-theme/sections/velora-testimonials.liquid` and `velora-theme/sections/velora-faq-accordion.liquid`.
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Theme Editor (**Customize**), and keyboard testing (`Tab`, `Enter`, `Space`).

#### 1. Plain-English Explanation & Key Terms Glossary
- **Metafield vs. Metaobject:**
  - A **Metafield** is a single sticky note on an existing thing (like `fabric_care` on a Product).
  - A **Metaobject** is your own *brand-new data type* (like a mini database table!). For example, a **Customer Testimonial** Metaobject has 4 fields: `customer_name`, `quote`, `rating`, and `verified_item`. You create entries once in **Admin → Content → Metaobjects**, and any page can display them.
- **Zero-JS Accordion (`<details>` + `<summary>`):** Browsers have a built-in accordion tag! `<details>` handles keyboard `Enter`/`Space` toggling and screen-reader `expanded`/`collapsed` announcements automatically without writing a single line of JavaScript.

**Key Terms Glossary:**
- **Metaobject (`shop.metaobjects.<type>.values`):** A reusable custom data structure defined in Shopify Admin with multiple typed fields.
- **Storefront API Access (Metaobject option):** A permission toggle on a Metaobject definition that allows Liquid themes and the Storefront API to read its entries.
- **`<details>` & `<summary>`:** Native HTML disclosure elements that expand/collapse content accessibly without JavaScript.
- **Richtext Schema Setting (`"type": "richtext"`):** A Theme Editor setting allowing bold, italic, and link formatting, rendered directly (`{{ block.settings.answer }}`) without `| escape`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Admin Metaobject: velora_testimonial] ──► [shop.metaobjects.velora_testimonial.values]
                                                     │
[HTML <details> + <summary>] ──(Zero JS)──► [Keyboard-Accessible FAQ Accordion]
```
If a **Metafield** is a single sticky note on a product, a **Metaobject** is a whole spreadsheet tab you invent yourself (with columns for `customer_name`, `quote`, and `rating`). Meanwhile, `<details>` and `<summary>` are like a pop-up greeting card built right into HTML—clicking or pressing `Enter` opens and closes it with zero JavaScript!

#### 2. Real Example / Code / Exact Clicks
**Exact Clicks in Shopify Admin to create the `velora_testimonial` Metaobject:**
1. Go to **Settings → Custom data → Metaobjects → Add definition**.
2. Name it `VELORA Testimonial` (Type will auto-generate as `velora_testimonial`).
3. Ensure **Storefront API** access is checked under **Options**.
4. Add 4 fields:
   - `customer_name` (Single line text, Required)
   - `quote` (Multi-line text, Required)
   - `rating` (Integer, min `1`, max `5`)
   - `verified_item` (Single line text)
5. Go to **Content → Metaobjects → VELORA Testimonial → Add entry** and create 3 sample customer reviews with status **Active**.

**A. Section 7: Testimonials backed by Metaobjects (`sections/velora-testimonials.liquid`):**
```liquid
<section class="velora-testimonials page-width">
  <h2>{{ section.settings.heading | escape }}</h2>
  <div class="velora-testimonials__grid">
    {% assign entries = section.settings.selected_testimonials | default: shop.metaobjects.velora_testimonial.values %}
    {% for entry in entries limit: section.settings.limit %}
      <article class="velora-testimonial-card">
        <div class="velora-stars" aria-label="{{ entry.rating.value | default: 5 }} out of 5 stars">
          {% assign stars = entry.rating.value | default: 5 %}
          {% for i in (1..stars) %}★{% endfor %}
        </div>
        <blockquote class="velora-testimonial-card__quote">
          “{{ entry.quote.value | escape }}”
        </blockquote>
        <p class="velora-testimonial-card__author">
          <strong>{{ entry.customer_name.value | escape }}</strong>
          {% if entry.verified_item.value != blank %}
            <span> · Verified {{ entry.verified_item.value | escape }}</span>
          {% endif %}
        </p>
      </article>
    {% endfor %}
  </div>
</section>

{% stylesheet %}
  .velora-testimonials { padding-block: 3.5rem; }
  .velora-testimonials__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.5rem; margin-top: 1.5rem; }
  .velora-testimonial-card { padding: 1.5rem; border: 1px solid #e5e5e5; border-radius: 8px; background: #fafafa; }
  .velora-stars { color: #111; letter-spacing: 2px; margin-bottom: 0.75rem; }
  .velora-testimonial-card__quote { margin: 0 0 1rem; font-size: 1rem; line-height: 1.55; }
  .velora-testimonial-card__author { margin: 0; font-size: 0.875rem; color: #555; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Testimonials",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Loved by the VELORA Community" },
    { "type": "metaobject_list", "id": "selected_testimonials", "label": "Hand-pick testimonials (optional)", "metaobject_type": "velora_testimonial" },
    { "type": "range", "id": "limit", "label": "Max testimonials", "min": 3, "max": 9, "step": 1, "default": 3 }
  ],
  "presets": [{ "name": "VELORA Testimonials" }]
}
{% endschema %}
```

**B. Section 8: FAQ Accordion (`sections/velora-faq-accordion.liquid`):**
```liquid
<section class="velora-faq page-width">
  <h2>{{ section.settings.heading | escape }}</h2>
  <div class="velora-faq__list">
    {% for block in section.blocks %}
      <details class="velora-faq__item" {{ block.shopify_attributes }} {% if forloop.first and section.settings.open_first %}open{% endif %}>
        <summary class="velora-faq__question">
          <span>{{ block.settings.question | escape }}</span>
          <span class="velora-faq__icon" aria-hidden="true">+</span>
        </summary>
        <div class="velora-faq__answer">
          {{ block.settings.answer }}
        </div>
      </details>
    {% endfor %}
  </div>
</section>

{% stylesheet %}
  .velora-faq { padding-block: 3.5rem; max-width: 52rem; margin-inline: auto; }
  .velora-faq__item { border-bottom: 1px solid #e2e2e2; }
  .velora-faq__question {
    display: flex; justify-content: space-between; align-items: center;
    padding-block: 1.15rem; font-weight: 600; cursor: pointer; list-style: none;
  }
  .velora-faq__question::-webkit-details-marker { display: none; }
  .velora-faq__item[open] .velora-faq__icon { transform: rotate(45deg); }
  .velora-faq__icon { transition: transform 0.2s ease; font-size: 1.25rem; }
  .velora-faq__answer { padding-bottom: 1.25rem; color: #444; line-height: 1.6; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA FAQ Accordion",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Frequently Asked Questions" },
    { "type": "checkbox", "id": "open_first", "label": "Open first question by default", "default": true }
  ],
  "blocks": [
    {
      "type": "faq_item",
      "name": "Question",
      "settings": [
        { "type": "text", "id": "question", "label": "Question", "default": "What is your return policy?" },
        { "type": "richtext", "id": "answer", "label": "Answer", "default": "<p>We offer free 30-day returns on all unworn items with tags attached.</p>" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA FAQ Accordion",
      "blocks": [{ "type": "faq_item" }, { "type": "faq_item" }]
    }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- **In `sections/velora-testimonials.liquid`:**
  - `assign entries = section.settings.selected_testimonials | default: shop.metaobjects.velora_testimonial.values` uses the merchant's hand-picked list if they chose any, or falls back to *all* active `velora_testimonial` entries automatically.
  - `{% for i in (1..stars) %}★{% endfor %}` repeats the `★` character `1` to `5` times based on the integer `rating` field.
  - `{{ entry.quote.value | escape }}` reads the `.value` of the Metaobject field and escapes special HTML characters safely.
- **In `sections/velora-faq-accordion.liquid`:**
  - `{% if forloop.first and section.settings.open_first %}open{% endif %}` adds the HTML `open` attribute only to the 1st FAQ item when the checkbox is enabled.
  - `.velora-faq__question::-webkit-details-marker { display: none; }` hides the browser's default triangle arrow so our `+` icon is the only indicator.
  - `.velora-faq__item[open] .velora-faq__icon { transform: rotate(45deg); }` turns `+` into `×` smoothly whenever the `<details>` element is open.
  - `{{ block.settings.answer }}` is printed **without** `| escape` because `richtext` outputs safe `<p>` and `<a>` tags.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Follow the exact Shopify Admin clicks in Section 2 to create the `velora_testimonial` Metaobject definition (with **Storefront API** access enabled) and publish 3 **Active** entries.
2. Create `sections/velora-testimonials.liquid` (Section 2A) and `sections/velora-faq-accordion.liquid` (Section 2B).
3. Run `shopify theme dev`, open **Customize**, and add both **VELORA Testimonials** and **VELORA FAQ Accordion** to the Homepage. Edit the 2 default FAQ items with real shipping/return questions and click **Save**.
4. In the live preview, click through the FAQ items using both mouse clicks and keyboard (`Tab`, `Enter`, `Space`).

**Expected Output / How to Verify It Worked:**
- **VELORA Testimonials** renders 3 cards showing star ratings, quotes, customer names, and verified items pulled live from Shopify Admin Metaobjects.
- **VELORA FAQ Accordion** opens the first question on load; clicking or pressing `Enter`/`Space` on any question rotates `+` to `×` and reveals the answer.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements
<details class="velora-faq__item" open>
  <summary class="velora-faq__q">How long does shipping take?</summary>
  <div class="velora-faq__a"><p>Orders ship within 24 hours...</p></div>
</details>
```
And in **VELORA Testimonials**, 3 cards render with star ratings and quotes pulled directly from `shop.metaobjects.velora_testimonial.values`.

#### 4. 40-Minute Solo Practice Challenge
Add a **Schema.org `FAQPage` JSON-LD** `<script type="application/ld+json">` block at the bottom of `sections/velora-faq-accordion.liquid` that loops over `section.blocks` and outputs structured `Question` / `acceptedAnswer` JSON (using `| strip_html | json`) so Google can show rich FAQ snippets in search results!

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Add this Liquid block inside `sections/velora-faq-accordion.liquid` right after `</section>` (before `{% stylesheet %}`):

```liquid
{% if section.blocks.size > 0 %}
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {% for block in section.blocks %}
          {
            "@type": "Question",
            "name": {{ block.settings.question | json }},
            "acceptedAnswer": {
              "@type": "Answer",
              "text": {{ block.settings.answer | strip_html | strip | json }}
            }
          }{% unless forloop.last %},{% endunless %}
        {% endfor %}
      ]
    }
  </script>
{% endif %}
```

To verify it:
1. Open the page in `shopify theme dev`, right-click → **View Page Source**, and search for `FAQPage`.
2. Copy the JSON inside `<script type="application/ld+json">` and paste it into a JSON validator (or Google Rich Results Test) to confirm there are no trailing comma syntax errors.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Metaobject entries don't show up on the storefront.  
  **Fix:** Check that **Storefront API access** is enabled on the Metaobject definition in **Settings → Custom data → Metaobjects**, and that each entry's status is **Active** (not Draft).
- **Mistake:** Escaping `block.settings.answer` with `| escape` when it is a `richtext` field.  
  **Fix:** `| escape` prints literal `<p>` tags on screen! Only escape plain `text` settings; output `richtext` directly.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Debug missing Metaobjects:** If `VELORA Testimonials` renders 0 cards, open **Admin → Content → Metaobjects → VELORA Testimonial** and verify each entry is **Active** (not Draft), and check **Settings → Custom data → Metaobjects → VELORA Testimonial** to verify **Storefronts** access is checked.
2. **Test FAQ keyboard accessibility:** Click just above the FAQ section, press `Tab` to focus the first `<summary>`, and press `Enter` or `Space` to toggle it open/closed.
3. **Validate JSON-LD:** Right-click the page → **View Page Source**, search for `FAQPage`, and run `JSON.parse(...)` on its contents in **DevTools → Console** to confirm valid JSON.
4. **Lint:** Run `shopify theme check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Clients often manage testimonials, store locations, or size charts across multiple pages; Metaobjects let them update an entry once in Shopify Admin and have it sync everywhere, while native `<details>` FAQs boost SEO with `FAQPage` JSON-LD.
- **3-Question Quick Quiz:**
  1. How is a Shopify **Metaobject** different from a **Metafield**?
  2. Why should you NOT pipe a `richtext` schema setting through `| escape`?
  3. What two Shopify Admin checks must pass for `shop.metaobjects.velora_testimonial.values` to appear on the live storefront?

<details>
<summary>Check Quiz Answers</summary>

1. A Metafield is a custom field attached to an existing resource (like a Product), whereas a Metaobject is a standalone structured data type with multiple fields managed in **Content → Metaobjects**.
2. `richtext` already outputs safe `<p>` and `<a>` HTML tags; `| escape` would print literal `<p>` tags on screen.
3. **Storefront API** access must be enabled on the Metaobject definition, and each entry's status must be **Active** (not Draft).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-testimonials` renders `velora_testimonial` Metaobject entries and `velora-faq-accordion` expands/collapses `<details>` items. | Verify 3 testimonial cards and click FAQ `<summary>` items at `1280px`. |
| Mobile (`375px`) | Testimonial cards stack into a single readable column and FAQ summaries wrap without clipping chevron icons. | Inspect both sections at `375px` and toggle multiple FAQ items. |
| Edge / Error Case: Draft/unpublished Metaobject entry or empty `metaobject_list` | Only Active metaobject entries render, and an empty `metaobject_list` override falls back or hides cleanly. | Unpublish 1 `velora_testimonial` entry (set to Draft) and confirm it disappears without Liquid error. |

```bash
git status
git add .
git commit -m "Day 39: build testimonials metaobject section and FAQ accordion"
```

#### 6. End-of-Day Checklist
- [ ] Created `velora_testimonial` Metaobject in Shopify Admin with 3 Active entries.
- [ ] Built Section 7 (`sections/velora-testimonials.liquid`) with optional `metaobject_list` override.
- [ ] Built Section 8 (`sections/velora-faq-accordion.liquid`) using accessible `<details>`/`<summary>`.

---

### Day 40 — Customer Forms, Countdown Web Component & Sections 9–10 (Newsletter & Promotional Countdown)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand Shopify's built-in `{% form 'customer' %}` tag (`contact[email]`, `contact[tags]`, `form.posted_successfully?`) and isolated `<velora-countdown>` Web Components.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Customer Form Tag* (`{% form 'customer' %}`) documentation.
- **01:00–02:40 (100m) — Build:** Create Section 9 (`sections/velora-newsletter.liquid`) and Section 10 (`sections/velora-countdown.liquid`), completing all 10 VELORA sections.
- **02:40–03:20 (40m) — Solo Practice:** Enhance `<velora-countdown>` to show a configurable `"expired_message"` or hide the section when `diff <= 0`.
- **03:20–03:45 (25m) — Debug & Test:** Submit a test email in the Newsletter form, verify the new customer appears in **Admin → Customers** tagged `newsletter`, and test Countdown with both future and past ISO dates.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Sections 9–10.

**Files & Tools Needed Today:**
- **Repo folders:** `velora-theme/sections/velora-newsletter.liquid` and `velora-theme/sections/velora-countdown.liquid`.
- **Admin pages:** **Shopify Admin → Customers** (verify `newsletter` tag after test submission).
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Theme Editor (**Customize**), and Chrome DevTools (`F12`).

#### 1. Plain-English Explanation & Key Terms Glossary
- **`{% form 'customer' %}`:** You never build a custom backend just to collect email signups! Shopify's built-in `customer` form tag automatically saves subscribers into **Shopify Admin → Customers** with the `newsletter` tag, handles spam protection, and returns `form.posted_successfully?` or `form.errors`.
- **Countdown Timer Custom Element:** Using a lightweight `<velora-countdown>` Web Component lets you drop multiple countdowns on a page, each reading its own `data-deadline` from the Theme Editor without colliding global variables.

**Key Terms Glossary:**
- **`{% form 'customer' %}`:** Liquid form tag that creates or updates a Shopify Customer record on submission.
- **`contact[tags]`:** Hidden input name used inside `{% form 'customer' %}` to tag new subscribers (e.g., `value="newsletter"`).
- **ISO 8601 Date String:** Standard date/time format (`2026-12-31T23:59:59Z`) parsed reliably across all browsers by `new Date(...)`.
- **`role="status"` / `role="alert"`:** ARIA live-region attributes so screen readers automatically announce form success or error messages after page reload.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[{% form 'customer' %}] ──► [POST /contact] ──► [Admin -> Customers (tag: newsletter)]
                                                        │
[<velora-countdown data-deadline="2026-12-31...">] ─────┴──► [setInterval 1000ms Tick]
```
You don't need to build a custom email server to collect signups—`{% form 'customer' %}` is like a built-in Shopify mailbox that drops every subscriber straight into **Admin → Customers** with a `newsletter` tag. And `<velora-countdown>` is a self-contained digital stopwatch that reads its target date from `data-deadline` and ticks every second.

#### 2. Real Example / Code / Exact Clicks
**A. Section 9: Newsletter (`sections/velora-newsletter.liquid`):**
```liquid
<section class="velora-newsletter" style="background: {{ section.settings.bg_color }};">
  <div class="page-width velora-newsletter__inner">
    <h2>{{ section.settings.heading | escape }}</h2>
    <p>{{ section.settings.subheading | escape }}</p>

    {% form 'customer', class: 'velora-newsletter__form' %}
      <input type="hidden" name="contact[tags]" value="newsletter">
      {% if form.posted_successfully? %}
        <p class="velora-newsletter__success" role="status">
          Thank you for subscribing! Check your inbox for 10% off.
        </p>
      {% elsif form.errors %}
        <div class="velora-newsletter__error" role="alert">
          {{ form.errors | default_errors }}
        </div>
      {% endif %}

      <div class="velora-newsletter__fields">
        <label for="VeloraEmail-{{ section.id }}" class="visually-hidden">Email address</label>
        <input
          id="VeloraEmail-{{ section.id }}"
          type="email"
          name="contact[email]"
          value="{{ form.email }}"
          placeholder="Enter your email"
          autocomplete="email"
          required
        >
        <button type="submit" class="velora-btn velora-btn--primary">
          {{ section.settings.button_label | escape }}
        </button>
      </div>
    {% endform %}
  </div>
</section>

{% stylesheet %}
  .velora-newsletter { padding-block: 4rem; text-align: center; }
  .velora-newsletter__inner { max-width: 36rem; margin-inline: auto; }
  .velora-newsletter__fields { display: flex; gap: 0.5rem; margin-top: 1.25rem; }
  .velora-newsletter__fields input { flex: 1; padding: 0.75rem 1rem; border: 1px solid #ccc; border-radius: 4px; min-height: 44px; }
  .velora-newsletter__fields .velora-btn--primary { background: #111111; color: #ffffff; border-color: #111111; }
  .velora-newsletter__success { color: #166534; font-weight: 600; }
  .velora-newsletter__error { color: #b91c1c; }
  @media (max-width: 599px) { .velora-newsletter__fields { flex-direction: column; } }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Newsletter",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Join the VELORA List" },
    { "type": "text", "id": "subheading", "label": "Subheading", "default": "Early access to drops and 10% off your first order." },
    { "type": "text", "id": "button_label", "label": "Button label", "default": "Subscribe" },
    { "type": "color", "id": "bg_color", "label": "Background", "default": "#f5f3ef" }
  ],
  "presets": [{ "name": "VELORA Newsletter" }]
}
{% endschema %}
```

**B. Section 10: Promotional Countdown (`sections/velora-countdown.liquid`):**
```liquid
<section class="velora-countdown page-width">
  <div class="velora-countdown__box">
    <div>
      <p class="velora-countdown__eyebrow">{{ section.settings.eyebrow | escape }}</p>
      <h2>{{ section.settings.heading | escape }}</h2>
    </div>

    <velora-countdown
      class="velora-countdown__timer"
      data-deadline="{{ section.settings.end_date | escape }}"
    >
      <div class="velora-time-unit"><strong data-days>00</strong><span>Days</span></div>
      <div class="velora-time-unit"><strong data-hours>00</strong><span>Hrs</span></div>
      <div class="velora-time-unit"><strong data-mins>00</strong><span>Min</span></div>
      <div class="velora-time-unit"><strong data-secs>00</strong><span>Sec</span></div>
    </velora-countdown>

    {% if section.settings.cta_label != blank %}
      <a href="{{ section.settings.cta_link | default: '#' }}" class="velora-btn velora-btn--primary">
        {{ section.settings.cta_label | escape }}
      </a>
    {% endif %}
  </div>
</section>

<script>
  if (!customElements.get('velora-countdown')) {
    customElements.define('velora-countdown', class extends HTMLElement {
      connectedCallback() {
        const target = new Date(this.dataset.deadline).getTime();
        if (Number.isNaN(target)) return;
        const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');
        const tick = () => {
          const diff = target - Date.now();
          if (diff <= 0) {
            clearInterval(this.timer);
            return;
          }
          this.querySelector('[data-days]').textContent = pad(diff / 86400000);
          this.querySelector('[data-hours]').textContent = pad((diff % 86400000) / 3600000);
          this.querySelector('[data-mins]').textContent = pad((diff % 3600000) / 60000);
          this.querySelector('[data-secs]').textContent = pad((diff % 60000) / 1000);
        };
        tick();
        this.timer = setInterval(tick, 1000);
      }
      disconnectedCallback() { clearInterval(this.timer); }
    });
  }
</script>

{% stylesheet %}
  .velora-countdown { padding-block: 2.5rem; }
  .velora-countdown__box {
    display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
    gap: 1.5rem; padding: 2rem; border-radius: 10px; background: #141414; color: #fff;
  }
  .velora-countdown__eyebrow { margin: 0 0 0.25rem; font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; color: #d4af37; }
  .velora-countdown__timer { display: flex; gap: 1rem; }
  .velora-time-unit { text-align: center; min-width: 3.25rem; padding: 0.5rem; background: rgba(255,255,255,0.08); border-radius: 6px; }
  .velora-time-unit strong { display: block; font-size: 1.5rem; line-height: 1.1; }
  .velora-time-unit span { font-size: 0.75rem; opacity: 0.8; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Promo Countdown",
  "settings": [
    { "type": "text", "id": "eyebrow", "label": "Eyebrow", "default": "LIMITED TIME" },
    { "type": "text", "id": "heading", "label": "Heading", "default": "Archive Sale Ends Soon" },
    { "type": "text", "id": "end_date", "label": "End date (ISO format)", "default": "2026-12-31T23:59:59Z", "info": "Example: 2026-12-31T23:59:59Z" },
    { "type": "text", "id": "cta_label", "label": "Button label", "default": "Shop the Sale" },
    { "type": "url", "id": "cta_link", "label": "Button link" }
  ],
  "presets": [{ "name": "VELORA Promo Countdown" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- **In `sections/velora-newsletter.liquid`:**
  - `{% form 'customer', class: 'velora-newsletter__form' %}` generates a `<form>` with Shopify's hidden security token so submissions go straight to **Admin → Customers**.
  - `<input type="hidden" name="contact[tags]" value="newsletter">` automatically tags the customer with `newsletter` so you can filter subscribers later.
  - `for="VeloraEmail-{{ section.id }}"` links the screen-reader `<label>` uniquely to this section's `<input>`, even if two newsletter sections exist on the same page.
- **In `sections/velora-countdown.liquid`:**
  - `const target = new Date(this.dataset.deadline).getTime();` converts the ISO date string into milliseconds since 1970 so we can subtract `Date.now()`.
  - `if (Number.isNaN(target)) return;` stops safely if a merchant types an invalid date in the Theme Editor.
  - `pad(n)` uses `.padStart(2, '0')` so single digits like `5` always display as `05` (preventing layout jitter).
  - `86400000`, `3600000`, `60000`, `1000` are the exact number of milliseconds in 1 day, 1 hour, 1 minute, and 1 second.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `sections/velora-newsletter.liquid` (Section 2A) and `sections/velora-countdown.liquid` (Section 2B).
2. Run `shopify theme dev`, open **Customize**, and add both **VELORA Newsletter** and **VELORA Promo Countdown** to the Homepage. Click **Save**.
3. On the live preview, enter a test email (e.g. `test-velora@example.com`) in **VELORA Newsletter** and click **Subscribe**, then check **Shopify Admin → Customers** to confirm the new customer record has the `newsletter` tag.
4. In **VELORA Promo Countdown**, set **End date** to a future ISO date (e.g. `2026-12-31T23:59:59Z`) and verify the seconds tick down live.

**Expected Output / How to Verify It Worked:**
- Submitting the newsletter form displays *"Thank you for subscribing! Check your inbox for 10% off."* and creates a customer in Shopify Admin with the `newsletter` tag.
- The Countdown box updates `Sec` every 1,000ms without layout shift.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser URL after Newsletter submit:
http://127.0.0.1:9292/?customer_posted=true#contact_form

# Browser DevTools -> Elements inside <velora-countdown>
<span data-days>249</span>d : <span data-hours>14</span>h : <span data-mins>32</span>m : <span data-secs>09</span>s
```
In **Shopify Admin → Customers**, `test-velora@example.com` appears with the `newsletter` tag applied.

#### 4. 40-Minute Solo Practice Challenge
Enhance `<velora-countdown>` so that when `diff <= 0`, it replaces the timer with a merchant-configurable `"expired_message"` (e.g., `"This offer has ended"`), or hides the entire section if a `"hide_when_expired"` checkbox is enabled.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `sections/velora-countdown.liquid` with this complete updated version:

```liquid
<section class="velora-countdown page-width" data-countdown-section>
  <div class="velora-countdown__box">
    <div>
      <p class="velora-countdown__eyebrow">{{ section.settings.eyebrow | escape }}</p>
      <h2>{{ section.settings.heading | escape }}</h2>
    </div>

    <velora-countdown
      class="velora-countdown__timer"
      data-deadline="{{ section.settings.end_date | escape }}"
      data-expired-message="{{ section.settings.expired_message | escape }}"
      data-hide-expired="{{ section.settings.hide_when_expired }}"
    >
      <div class="velora-time-unit"><strong data-days>00</strong><span>Days</span></div>
      <div class="velora-time-unit"><strong data-hours>00</strong><span>Hrs</span></div>
      <div class="velora-time-unit"><strong data-mins>00</strong><span>Min</span></div>
      <div class="velora-time-unit"><strong data-secs>00</strong><span>Sec</span></div>
    </velora-countdown>

    {% if section.settings.cta_label != blank %}
      <a href="{{ section.settings.cta_link | default: '#' }}" class="velora-btn velora-btn--primary">
        {{ section.settings.cta_label | escape }}
      </a>
    {% endif %}
  </div>
</section>

<script>
  if (!customElements.get('velora-countdown')) {
    customElements.define('velora-countdown', class extends HTMLElement {
      connectedCallback() {
        const target = new Date(this.dataset.deadline).getTime();
        if (Number.isNaN(target)) return;
        const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, '0');

        const handleExpired = () => {
          clearInterval(this.timer);
          if (this.dataset.hideExpired === 'true') {
            const section = this.closest('[data-countdown-section]');
            if (section) section.hidden = true;
            return;
          }
          const msg = this.dataset.expiredMessage || 'This offer has ended';
          this.innerHTML = `<p class="velora-countdown__expired" role="status">${msg}</p>`;
        };

        const tick = () => {
          const diff = target - Date.now();
          if (diff <= 0) {
            handleExpired();
            return;
          }
          this.querySelector('[data-days]').textContent = pad(diff / 86400000);
          this.querySelector('[data-hours]').textContent = pad((diff % 86400000) / 3600000);
          this.querySelector('[data-mins]').textContent = pad((diff % 3600000) / 60000);
          this.querySelector('[data-secs]').textContent = pad((diff % 60000) / 1000);
        };
        tick();
        this.timer = setInterval(tick, 1000);
      }
      disconnectedCallback() { clearInterval(this.timer); }
    });
  }
</script>

{% stylesheet %}
  .velora-countdown { padding-block: 2.5rem; }
  .velora-countdown__box {
    display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
    gap: 1.5rem; padding: 2rem; border-radius: 10px; background: #141414; color: #fff;
  }
  .velora-countdown__eyebrow { margin: 0 0 0.25rem; font-size: 0.75rem; letter-spacing: 0.1em; text-transform: uppercase; color: #d4af37; }
  .velora-countdown__timer { display: flex; gap: 1rem; }
  .velora-countdown__expired { margin: 0; font-weight: 600; color: #d4af37; }
  .velora-time-unit { text-align: center; min-width: 3.25rem; padding: 0.5rem; background: rgba(255,255,255,0.08); border-radius: 6px; }
  .velora-time-unit strong { display: block; font-size: 1.5rem; line-height: 1.1; }
  .velora-time-unit span { font-size: 0.75rem; opacity: 0.8; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Promo Countdown",
  "settings": [
    { "type": "text", "id": "eyebrow", "label": "Eyebrow", "default": "LIMITED TIME" },
    { "type": "text", "id": "heading", "label": "Heading", "default": "Archive Sale Ends Soon" },
    { "type": "text", "id": "end_date", "label": "End date (ISO format)", "default": "2026-12-31T23:59:59Z", "info": "Example: 2026-12-31T23:59:59Z" },
    { "type": "text", "id": "expired_message", "label": "Expired message", "default": "This offer has ended" },
    { "type": "checkbox", "id": "hide_when_expired", "label": "Hide entire section when expired", "default": false },
    { "type": "text", "id": "cta_label", "label": "Button label", "default": "Shop the Sale" },
    { "type": "url", "id": "cta_link", "label": "Button link" }
  ],
  "presets": [{ "name": "VELORA Promo Countdown" }]
}
{% endschema %}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Putting `name="email"` instead of `name="contact[email]"` in the newsletter input.  
  **Fix:** Shopify's `customer` form requires `name="contact[email]"` and `name="contact[tags]"`.
- **Mistake:** Using a non-ISO date like `"12/31/2026"` which fails in Safari.  
  **Fix:** Always use ISO 8601 format (`2026-12-31T23:59:59Z`).

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Newsletter customer creation:** Submit `test-velora@example.com`, then open **Shopify Admin → Customers**, search `test-velora`, and confirm the customer exists with the `newsletter` tag.
2. **Test Countdown future vs. past dates:** In **Customize → VELORA Promo Countdown**, temporarily set **End date** to `2020-01-01T00:00:00Z`. Verify `"This offer has ended"` appears, then toggle **Hide entire section when expired** and verify the section disappears. Restore a future date before saving.
3. **Check Console for `NaN`:** Open `F12 → Console` and confirm zero errors or `NaN` values inside `.velora-time-unit`.
4. **Lint:** Run `shopify theme check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** High-converting Shopify stores rely on native email capture and urgency countdowns for product drops; building them with `{% form 'customer' %}` and lightweight Web Components saves clients $20–$50/month on app subscriptions.
- **3-Question Quick Quiz:**
  1. What `name` attributes are required inside `{% form 'customer' %}` to save a subscriber's email and apply the `newsletter` tag?
  2. Why should merchants enter countdown deadlines in ISO 8601 format (e.g., `2026-12-31T23:59:59Z`) instead of `12/31/2026`?
  3. Why should `<velora-countdown>` call `clearInterval(this.timer)` inside `disconnectedCallback()`?

<details>
<summary>Check Quiz Answers</summary>

1. `name="contact[email]"` for the email input and `name="contact[tags]"` (with `value="newsletter"`) for the hidden tag input.
2. Non-ISO date strings like `12/31/2026` fail to parse consistently across browsers (especially Safari), resulting in `NaN`.
3. It cleans up the interval timer if the section is removed or reloaded in the Theme Editor, preventing memory leaks.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-newsletter` submits `{% form 'customer' %}` and `<velora-countdown>` ticks down live every second. | Inspect both sections at `1280px` and watch countdown digits update. |
| Mobile (`375px`) | Newsletter email input + submit button and countdown timer tiles fit within `375px` without overflow. | Check `velora-newsletter` and `velora-countdown` at `375px` in DevTools. |
| Edge / Error Case: Past target date in `<velora-countdown>` or invalid email in newsletter | Expired countdown displays `00:00:00:00` (or expired message) without negative numbers; invalid email triggers native/Shopify validation. | Set countdown date to yesterday and submit an invalid email to verify both guards. |

```bash
git status
git add .
git commit -m "Day 40: build newsletter form and countdown web component sections"
```

#### 6. End-of-Day Checklist
- [ ] Built Section 9 (`sections/velora-newsletter.liquid`) with `{% form 'customer' %}`.
- [ ] Built Section 10 (`sections/velora-countdown.liquid`) with `<velora-countdown>`.
- [ ] All 10 VELORA sections are now built!

---

### Day 41 — Shopify Sidekick Block Generation & Dynamic Source Testing

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand how **Shopify Sidekick** generates `/blocks/*.liquid` files, how **Dynamic Sources** connect settings to Metafields/Metaobjects, and how to audit AI-generated Liquid.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Dynamic Sources* documentation.
- **01:00–02:40 (100m) — Build:** Generate/audit a trust-badge block with Sidekick (or author `blocks/velora-trust-badges.liquid` if Sidekick is unavailable), then test all 10 VELORA sections on Desktop + Mobile with Dynamic Sources.
- **02:40–03:20 (40m) — Solo Practice:** Add consistent `padding_top` and `padding_bottom` range settings to any of your 10 `velora-*.liquid` sections that are missing them.
- **03:20–03:45 (25m) — Debug & Test:** Verify Dynamic Source bindings on at least 2 settings and test adding every section to a blank template.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 41 updates.

**Files & Tools Needed Today:**
- **Repo folders:** `velora-theme/blocks/velora-trust-badges.liquid` and all 10 `velora-theme/sections/velora-*.liquid` files.
- **Admin / Theme Editor:** **Customize** (Home page and **Products → Default product** templates), Shopify Sidekick (if enabled on dev store), and the **Dynamic Source** (stacked coins) button.
- **CLI:** `shopify theme dev` and `shopify theme check`.

#### 1. Plain-English Explanation & Key Terms Glossary
**Shopify Sidekick** can generate custom Theme Blocks directly inside the Theme Editor! However, AI-generated Liquid can sometimes forget accessibility attributes, `| escape` filters, or Horizon CSS conventions. A senior developer uses Sidekick for **speed**, then **audits** the generated `/blocks/*.liquid` file line-by-line before committing it.
Meanwhile, **Dynamic Sources** (the stacked-coins icon next to Theme Editor inputs) let merchants bind any section/block setting directly to a Product, Collection, or Shop Metafield without writing code.

**Key Terms Glossary:**
- **Shopify Sidekick:** Shopify's built-in AI assistant inside Admin and Theme Editor that can draft custom Theme Blocks.
- **Dynamic Source:** A Theme Editor binding that links a setting (like Text or Image) to a Metafield or resource attribute dynamically.
- **Liquid Audit:** Reviewing generated code for XSS escaping (`| escape`), `{{ block.shopify_attributes }}`, `image_tag`, and scoped `{% stylesheet %}`.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Sidekick Prompt] ──► [Draft blocks/velora-trust-badges.liquid]
                             │
[Developer Audit] ◄──────────┘ (Check | escape, shopify_attributes, {% stylesheet %})
                             │
[Theme Editor Dynamic Source Icon] ──► [Binds Live Product Metafields]
```
Using Shopify Sidekick is like having a fast junior assistant sketch a rough draft in seconds—it saves tons of typing, but *you* are still the senior inspector who checks that `| escape` and `{{ block.shopify_attributes }}` aren't missing before it goes to production.

#### 2. Real Example / Code / Exact Clicks
1. Open the Theme Editor (`shopify theme dev` → Customize URL).
2. Click **Add block → Generate with Sidekick** (where available on dev stores) and prompt:
   > *"Create a minimal trust-badge row block with 3 icon+label pairs, responsive 3-column grid, and customizable text color."*
3. Save, then open the newly created file in VS Code under `blocks/` and audit it against this checklist:
   - Are text outputs escaped with `| escape`?
   - Does the root element have `{{ block.shopify_attributes }}`?
   - Are images using `image_url` + `image_tag` (not raw `<img>` without `width`/`height`)?
   - Is CSS inside `{% stylesheet %}` and scoped?

**Line-by-Line Plain-English Walkthrough:**
- **Prompting Sidekick:** Asking specifically for *"responsive 3-column grid, and customizable text color"* nudges Sidekick to generate `{% schema %}` color settings and `@media` CSS rather than hardcoded styles.
- **Audit Step 1 (`| escape`):** Any plain `text` setting printed inside HTML should be piped through `| escape` so special characters like `&` or `<` can never break the page layout.
- **Audit Step 2 (`{{ block.shopify_attributes }}`):** Ensures clicking the AI-generated block in the Theme Editor selects it properly.
- **Audit Step 3 (`image_url` + `image_tag`):** Prevents `ImgWidthAndHeight` warnings in `shopify theme check` and avoids Cumulative Layout Shift (CLS).

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In the Theme Editor (`shopify theme dev` → Customize), generate a trust-badge block with Sidekick (if enabled on your dev store), **or** create `blocks/velora-trust-badges.liquid` directly with the complete, audited code below:
   ```liquid
   {%- comment -%} blocks/velora-trust-badges.liquid {%- endcomment -%}
   <div
     class="velora-trust-badges"
     style="color: {{ block.settings.text_color }};"
     {{ block.shopify_attributes }}
   >
     {%- for i in (1..3) -%}
       {%- assign label_key = 'badge_' | append: i | append: '_text' -%}
       {%- assign icon_key = 'badge_' | append: i | append: '_icon' -%}
       {%- assign badge_text = block.settings[label_key] -%}
       {%- assign badge_icon = block.settings[icon_key] -%}
       {%- if badge_text != blank -%}
         <div class="velora-trust-badges__item">
           <span class="velora-trust-badges__icon" aria-hidden="true">{{ badge_icon | escape }}</span>
           <span class="velora-trust-badges__label">{{ badge_text | escape }}</span>
         </div>
       {%- endif -%}
     {%- endfor -%}
   </div>

   {% stylesheet %}
     .velora-trust-badges {
       display: grid;
       grid-template-columns: repeat(3, minmax(0, 1fr));
       gap: 1rem;
       padding-block: 1rem;
       text-align: center;
     }
     @media (max-width: 649px) {
       .velora-trust-badges {
         grid-template-columns: 1fr;
         gap: 0.75rem;
       }
     }
     .velora-trust-badges__item {
       display: inline-flex;
       align-items: center;
       justify-content: center;
       gap: 0.5rem;
       font-size: 0.875rem;
       font-weight: 500;
     }
   {% endstylesheet %}

   {% schema %}
   {
     "name": "VELORA Trust Badges",
     "settings": [
       { "type": "color", "id": "text_color", "label": "Text color", "default": "#111111" },
       { "type": "text", "id": "badge_1_icon", "label": "Badge 1 icon/emoji", "default": "✓" },
       { "type": "text", "id": "badge_1_text", "label": "Badge 1 label", "default": "Free Shipping Over $120" },
       { "type": "text", "id": "badge_2_icon", "label": "Badge 2 icon/emoji", "default": "↺" },
       { "type": "text", "id": "badge_2_text", "label": "Badge 2 label", "default": "30-Day Easy Returns" },
       { "type": "text", "id": "badge_3_icon", "label": "Badge 3 icon/emoji", "default": "★" },
       { "type": "text", "id": "badge_3_text", "label": "Badge 3 label", "default": "100% Organic Fabrics" }
     ],
     "presets": [{ "name": "VELORA Trust Badges" }]
   }
   {% endschema %}
   ```
   Audit every line in VS Code against the Section 2 checklist (`| escape`, `{{ block.shopify_attributes }}`, scoped `{% stylesheet %}`).
2. Open a **Product** template in the Theme Editor (top center dropdown → **Products → Default product**), add a **VELORA Image with Text** section, click the **Dynamic Source** (stacked coins) icon next to the heading/text input, and bind it to `custom.fabric_care` (or `Product title`). Repeat for a second setting (such as `Image` bound to `Product featured image`).
3. Switch back to the **Home page** template, toggle **Desktop** vs. **Mobile** preview (top-right device icon), and inspect all **10 VELORA sections** to verify every section has sensible defaults.

**Expected Output / How to Verify It Worked:**
- All 10 `VELORA` sections appear cleanly in the Theme Editor **Add section** picker, render sensible defaults immediately, and adapt smoothly between Desktop and Mobile preview.
- At least 2 settings show the purple/blue **Dynamic Source** badge connected to live store data.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme check blocks/velora-trust-badges.liquid
Checking blocks/velora-trust-badges.liquid ...
[✓] 0 offenses found
```
In the Theme Editor on **Default product**, the **VELORA Image with Text** heading field shows a purple **Dynamic Source** pill (`Fabric Care`), and switching between Desktop and Mobile preview shows all 10 VELORA sections adapting cleanly.

#### 4. 40-Minute Solo Practice Challenge
Open every one of your 10 sections in `sections/velora-*.liquid` and add consistent `padding_top` and `padding_bottom` range settings (`0` to `96px`, step `8`) so merchants have uniform vertical spacing control across the entire homepage.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Apply this exact pattern to each of your 10 `sections/velora-*.liquid` files (`velora-hero-banner.liquid`, `velora-announcement-slider.liquid`, `velora-featured-collections.liquid`, `velora-product-carousel.liquid`, `velora-image-with-text.liquid`, `velora-video-banner.liquid`, `velora-testimonials.liquid`, `velora-faq-accordion.liquid`, `velora-newsletter.liquid`, `velora-countdown.liquid`):

1. On the outer `<section>` (or root element) of each file, add inline padding variables or styles (combining with any existing `style="..."` attribute):

```liquid
<section
  class="velora-faq page-width"
  style="padding-top: {{ section.settings.padding_top }}px; padding-bottom: {{ section.settings.padding_bottom }}px;"
>
```

2. Inside `{% schema %}` → `"settings"` of each file, append these two range settings:

```json
    {
      "type": "range",
      "id": "padding_top",
      "label": "Top padding",
      "min": 0,
      "max": 96,
      "step": 8,
      "unit": "px",
      "default": 48
    },
    {
      "type": "range",
      "id": "padding_bottom",
      "label": "Bottom padding",
      "min": 0,
      "max": 96,
      "step": 8,
      "unit": "px",
      "default": 48
    }
```

3. Run `shopify theme check` in your terminal to confirm all 10 JSON schemas remain valid with zero trailing commas.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Blindly trusting AI-generated blocks without running `shopify theme check`.  
  **Fix:** Always audit and lint Sidekick-generated Liquid before pushing to Git.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Verify Dynamic Sources across products:** In **Customize → Products → Default product**, switch the **Preview** product in the top-left bar between 2 different products and confirm the Dynamic Source text/image updates for each product.
2. **Test `padding_top` / `padding_bottom`:** Drag the padding sliders on 2 sections in **Customize** and verify the spacing updates live without breaking section backgrounds.
3. **Mobile preview sweep:** Toggle the Theme Editor device icon to **Mobile** and scroll all 10 sections from top to bottom.
4. **Lint:** Run `shopify theme check` and confirm 0 errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Using Shopify Sidekick speeds up prototype delivery, but clients pay *you* as the developer to audit AI-generated Liquid for security, accessibility, and Dynamic Source bindings so nothing breaks in production.
- **3-Question Quick Quiz:**
  1. What four items should you check when auditing a Sidekick-generated `/blocks/*.liquid` file?
  2. What does a **Dynamic Source** (stacked-coins icon) allow a merchant to do in the Theme Editor?
  3. Why is adding consistent `padding_top` and `padding_bottom` range settings across all custom sections a best practice?

<details>
<summary>Check Quiz Answers</summary>

1. Plain text outputs escaped with `| escape`, `{{ block.shopify_attributes }}` on the root element, `image_url` + `image_tag` for images, and scoped CSS inside `{% stylesheet %}`.
2. Bind any compatible section or block setting directly to a live Product, Collection, or Shop Metafield without writing code.
3. It gives merchants uniform vertical spacing control across the entire page without needing custom CSS edits.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | All 10 VELORA sections and Sidekick/audited trust-badge `/blocks` render cleanly in the Theme Editor. | Open all 10 sections on the homepage in Theme Editor at `1280px`. |
| Mobile (`375px`) | All 10 sections stack and scale cleanly at `375px` with zero horizontal scrollbar. | Scroll the full homepage at `375px` in DevTools and check `scrollWidth <= 375`. |
| Edge / Error Case: Dynamic Source bound to an empty metafield or invalid Sidekick schema | Bound settings degrade gracefully and audited `/blocks` schema passes Theme Check. | Run `shopify theme check` and test at least 2 Dynamic Source bindings with blank values. |

```bash
git status
git add .
git commit -m "Day 41: audit Sidekick block and verify all 10 sections with dynamic sources"
```

#### 6. End-of-Day Checklist
- [ ] Tested Sidekick block generation (or audited a generated trust-badge block) in `/blocks`.
- [ ] Verified all 10 VELORA sections on both Desktop and Mobile in the Theme Editor.
- [ ] Tested Dynamic Sources binding on at least 2 section settings.

---

### Day 42 — Phase 03 Review: Theme Check Pass & Git Commit

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Review Shopify's `shopify theme check` rules (`ImgWidthAndHeight`, `MissingTemplate`, `LiquidSyntaxError`, JSON schema validation).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Theme Check* CLI reference.
- **01:00–02:40 (100m) — Build:** Run `shopify theme check`, fix every error and warning across `blocks/velora-*.liquid` and `sections/velora-*.liquid`, and verify clean JSON schemas.
- **02:40–03:20 (40m) — Solo Practice:** Write a concise merchant handoff guide / README section explaining how to add, reorder, and customize all 10 VELORA sections without code.
- **03:20–03:45 (25m) — Debug & Test:** Re-run `shopify theme check` until 0 errors, then test a fresh homepage load in `shopify theme dev`.
- **03:45–04:00 (15m) — Document & Git Commit:** Commit and push Phase 03 to GitHub and verify green CI.

**Files & Tools Needed Today:**
- **Repo files:** All `blocks/velora-*.liquid`, `sections/velora-*.liquid`, and `docs/phase-03-merchant-guide.md`.
- **CLI & GitHub:** `shopify theme check`, `shopify theme dev`, `git status`, `git add`, `git commit`, `git push`, and **GitHub → Actions** tab.

#### 1. Plain-English Explanation & Key Terms Glossary
Before moving to Phase 04 (full storefront pages), we run **Theme Check**—Shopify's automated code inspector—to catch missing `alt` attributes, unescaped strings, deprecated tags, or invalid JSON schemas across all 10 sections and our `/blocks`. Shipping clean, warning-free Liquid is what separates professional Shopify developers from hobbyists.

**Key Terms Glossary:**
- **`shopify theme check`:** Official Shopify CLI linter that checks Liquid, JSON schemas, performance, and accessibility best practices.
- **Trailing Comma (JSON Error):** An extra comma after the last item in a JSON object/array, which breaks `{% schema %}` parsing.
- **CI (Continuous Integration):** Automated GitHub Actions workflow (`Shopify/theme-check-action`) that runs `theme check` on every push.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[10 Custom Sections + /blocks] ──► [shopify theme check (0 errors)]
                                           │
[git push origin main] ──► [GitHub Actions Green ✓] ──► [Phase 03 Complete!]
```
Running `shopify theme check` before finishing Phase 03 is like doing a full pre-flight instrument check before takeoff. It scans all 10 sections and `/blocks` for missing `alt` tags, unescaped text, or stray commas in JSON schemas so you enter Phase 04 with a rock-solid foundation.

#### 2. Real Example / Code / Exact Clicks
Run Theme Check in your terminal:
```powershell
shopify theme check
```
Fix any reported warnings or errors until it exits cleanly, then commit and push:
```powershell
git status
git add blocks/ sections/
git commit -m "feat(phase-03): add 10 merchant-editable VELORA sections and Horizon theme blocks"
git push origin main
```

**Line-by-Line Plain-English Walkthrough:**
- `shopify theme check`: Scans every `.liquid` and `.json` file in your theme and prints the exact file, line number, and rule name for any syntax error, missing `alt`, or JSON schema mistake.
- `git status`: Lists modified and untracked files so you can double-check you aren't committing temporary files or secrets.
- `git add blocks/ sections/`: Stages only your custom `blocks/` and `sections/` folders for the commit.
- `git commit -m "..."` & `git push origin main`: Saves your Phase 03 milestone permanently and triggers the GitHub Actions CI check.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open your terminal inside `velora-theme` and run:
   ```powershell
   shopify theme check
   ```
2. Fix every reported error or warning in `blocks/velora-*.liquid` and `sections/velora-*.liquid`, then re-run `shopify theme check` until it reports `0 errors`.
3. Stage, commit, and push your Phase 03 changes:
   ```powershell
   git status
   git add blocks/ sections/
   git commit -m "feat(phase-03): add 10 merchant-editable VELORA sections and Horizon theme blocks"
   git push origin main
   ```
4. Open your GitHub repository → **Actions** tab and verify `Shopify/theme-check-action` passes green.

**Expected Output / How to Verify It Worked:**
- `shopify theme check` outputs `0 errors` across your VELORA blocks and sections.
- GitHub Actions shows a green checkmark on your Phase 03 commit.

#### 3b. Exact Expected Terminal / Browser Output
```text
$ shopify theme check
Checking velora-theme ...
[✓] 0 offenses found

$ git commit -m "feat(phase-03): add 10 merchant-editable VELORA sections and Horizon theme blocks"
[main 8a4f21c] feat(phase-03): add 10 merchant-editable VELORA sections and Horizon theme blocks
 14 files changed, 980 insertions(+)
```
In GitHub → **Actions**, `Shopify Theme Check` finishes with a green `✓` on commit `8a4f21c`.

#### 4. 40-Minute Solo Practice Challenge
Record a 2-minute screen capture (or write a clear `docs/phase-03-merchant-guide.md`) demonstrating how a non-technical merchant can add, reorder, and customize all 10 VELORA sections on the homepage without touching a single line of code.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `docs/phase-03-merchant-guide.md` in your repo with this complete merchant handoff guide:

```markdown
# VELORA Theme — Merchant Section Guide (Phase 03)

You can build and rearrange your entire homepage from **Shopify Admin → Online Store → Themes → Customize** without editing code.

## How to Add, Reorder, and Edit Sections
1. Click **Add section** in the left sidebar and search for **VELORA**.
2. Drag the `⋮⋮` handle next to any section name to reorder it on the page.
3. Click any section (or nested block) to edit its text, images, colors, and `Top/Bottom padding` in the right panel.
4. Click **Save** in the top right when finished.

## All 10 Custom VELORA Sections
1. **VELORA Hero Banner:** Full-width banner with separate Desktop/Mobile images, overlay opacity, and nested `@theme` blocks (`VELORA Eyebrow Heading`, `VELORA CTA Button`).
2. **VELORA Announcement Slider:** Top-bar rotating messages (up to 5) with configurable slide duration and colors.
3. **VELORA Featured Collections:** 2–4 column category grid with optional custom image and title overrides.
4. **VELORA Product Carousel:** Horizontal scroll-snap showcase of any collection with optional `custom.fabric_care` pill tags.
5. **VELORA Image with Text:** 50/50 editorial split with Left/Right desktop image toggle and nested `VELORA Content Stack`.
6. **VELORA Video Banner:** Autoplaying muted MP4 hero with poster fallback, dark scrim, and accessible Play/Pause toggle.
7. **VELORA Testimonials:** Customer review cards powered by **Content → Metaobjects → VELORA Testimonial** (with optional hand-picking).
8. **VELORA FAQ Accordion:** Expandable Q&A rows with automatic Google `FAQPage` structured data.
9. **VELORA Newsletter:** Email signup form that saves subscribers directly to **Customers** tagged `newsletter`.
10. **VELORA Promo Countdown:** Live countdown timer using ISO dates (e.g., `2026-12-31T23:59:59Z`) with expired message or auto-hide options.
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Pushing broken JSON in `{% schema %}` (like a trailing comma after the last property).  
  **Fix:** JSON does **not** allow trailing commas. `shopify theme check` catches this immediately.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Run full Theme Check:** Execute `shopify theme check` and confirm `0 errors` (fix any `JSONSyntaxError` or `LiquidSyntaxError` first).
2. **Verify homepage load:** Open `shopify theme dev` in a fresh Incognito tab, open `F12 → Console`, and confirm 0 JS errors across all 10 sections.
3. **Confirm GitHub Actions CI:** After `git push origin main`, open your repo's **Actions** tab on GitHub and wait for the green checkmark.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Agencies require zero-error `shopify theme check` runs and clean merchant documentation before accepting a theme milestone, because broken JSON schemas or missing `alt` attributes block deployments and hurt SEO.
- **3-Question Quick Quiz:**
  1. Which JSON mistake most commonly breaks a section's `{% schema %}` tag?
  2. What does `shopify theme check` inspect in your repository?
  3. Why should you include a short merchant handoff guide when delivering custom sections?

<details>
<summary>Check Quiz Answers</summary>

1. A trailing comma after the last property in a JSON object or array.
2. Liquid syntax, JSON schema validity, performance issues (like missing image dimensions), and accessibility best practices.
3. It empowers non-technical clients to add, reorder, and customize sections themselves, reducing support tickets and increasing client satisfaction.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | All 10 custom VELORA sections are merchant-editable in Theme Editor and render cleanly at `1280px`. | Verify every section in Theme Editor and confirm 0 Console errors. |
| Mobile (`375px`) | Full homepage with all 10 sections passes mobile layout and tap-target checks at `375px`. | Inspect full page in DevTools `375px` mode from top to bottom. |
| Edge / Error Case: Theme Check warnings/errors on Phase 03 blocks or sections | `shopify theme check` reports 0 errors and GitHub Actions CI passes green. | Run `shopify theme check` locally and verify CI status after push. |

```bash
git status
git add .
git commit -m "Day 42: pass Theme Check and complete Phase 03 custom sections"
```

#### 6. End-of-Day Checklist
- [ ] `shopify theme check` passes with 0 errors.
- [ ] All 10 VELORA sections are 100% merchant-editable in the Theme Editor.
- [ ] Phase 03 committed and pushed to GitHub with green CI.
