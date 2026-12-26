# Week 07 — Homepage, Navigation & Accessibility Polish (Days 43–49)

**Phase 04 · Goal:** Build VELORA's custom responsive header, multi-column mega menu, mobile navigation drawer, live predictive search UI, merchandising blocks with `localStorage` recently viewed products, custom footer with Shopify Markets currency/country selector, and pass a full WCAG AA accessibility audit.  
**Official Docs:** [Storefront Themes](https://shopify.dev/docs/storefronts/themes) · [Accessibility](https://shopify.dev/docs/storefronts/themes/best-practices/accessibility)

---

### Day 43 — Custom Responsive Header, Sticky Behavior & Accessible Mega Menu

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study Shopify's `linklists` / `menu.links` 3-level hierarchy, sticky header positioning, and keyboard-accessible `<details>` mega menus (`Tab`, `Enter`, `Escape`).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Navigation* (`linklist`, `link`, `routes`) documentation.
- **01:00–02:40 (100m) — Build:** Configure a 3-level `main-menu` in Shopify Admin and build `sections/velora-header.liquid` with sticky behavior and mega menu promo image blocks.
- **02:40–03:20 (40m) — Solo Practice:** Add JS so opening one mega-menu `<details>` closes any other open mega-menu, and clicking outside the header closes all open mega menus.
- **03:20–03:45 (25m) — Debug & Test:** Test keyboard-only navigation (`Tab`, `Enter`, `Escape`), sticky scroll behavior, and responsive breakpoint (`<= 989px`) where the desktop nav switches to the hamburger button.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 43 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-header.liquid` (create), `sections/header-group.json` (edit via Theme Editor or JSON)
- **Shopify Admin:** **Content → Menus → Main menu (`main-menu`)** (for configuring 3-level links) and **Online Store → Themes → Customize → Header**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, `git`, and Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/linklist

#### 1. Plain-English Explanation & Key Terms Glossary
Your store's **Header** is the steering wheel of the whole website.
- **Sticky Header:** Stays pinned to the top when scrolling (`position: sticky; top: 0;`) so shoppers can always reach Search and Cart without scrolling back up.
- **Mega Menu:** Instead of a skinny single-column dropdown, opening a top-level link (like *Women*) reveals a full-width panel showing sub-categories **and** a featured collection photo.
- **Accessible Keyboard Navigation:** Not everyone uses a mouse! Using native `<details>`/`<summary>` + `Escape` key support ensures keyboard and screen-reader users can open, tab through, and close your mega menu effortlessly.

**Key Terms Glossary:**
- **`link.links`:** Liquid array of child navigation items nested beneath a parent menu item in Shopify Admin (up to 3 levels deep).
- **`routes.root_url` / `routes.cart_url`:** Dynamic Shopify URL helpers that automatically include the active market/language prefix (e.g., `/en-ca/cart`).
- **`position: sticky`:** CSS positioning that keeps the header at `top: 0` while scrolling without removing it from normal document flow.
- **44×44px Touch Target:** WCAG minimum interactive size so mobile users can tap buttons reliably without mis-tapping.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Admin Main Menu (link.links)] ──► [Sticky <header> (top: 0)]
                                          │
                  [Click/Enter <details>] ┴──► [Full-Width Mega Menu + Promo Card]
                                                        │
                                              [Press Escape] ──► [Closes Panel]
```
Think of a sticky header with a mega menu like a restaurant's overhead menu board that follows you down the aisle as you shop. When you tap a category like *Women*, a wide display tray slides open showing both the subcategories and a featured photo—and pressing `Escape` snaps the tray shut cleanly.

#### 2. Real Example / Code / Exact Clicks
**VELORA Header + Mega Menu (`sections/velora-header.liquid`):**
```liquid
<header
  class="velora-header {% if section.settings.sticky %}velora-header--sticky{% endif %}"
  data-velora-header
>
  <div class="page-width velora-header__bar">
    <button
      type="button"
      class="velora-header__menu-btn"
      aria-controls="VeloraMobileDrawer"
      aria-expanded="false"
      data-open-drawer
    >
      <span class="visually-hidden">Open menu</span>
      ☰
    </button>

    <a href="{{ routes.root_url }}" class="velora-header__logo">
      {% if section.settings.logo != blank %}
        {{ section.settings.logo | image_url: width: 320 | image_tag: alt: shop.name, class: 'velora-logo-img' }}
      {% else %}
        <span class="velora-logo-text">{{ shop.name | escape }}</span>
      {% endif %}
    </a>

    <nav class="velora-nav" aria-label="Main navigation">
      <ul class="velora-nav__list" role="list">
        {% for link in section.settings.menu.links %}
          <li class="velora-nav__item">
            {% if link.links != blank %}
              <details class="velora-mega-details" data-mega-menu>
                <summary class="velora-nav__link">
                  {{ link.title | escape }}
                </summary>
                <div class="velora-mega-panel">
                  <div class="page-width velora-mega-panel__grid">
                    {% for child_link in link.links %}
                      <div class="velora-mega-col">
                        <a href="{{ child_link.url }}" class="velora-mega-col__title">
                          {{ child_link.title | escape }}
                        </a>
                        {% if child_link.links != blank %}
                          <ul role="list" class="velora-mega-col__list">
                            {% for grandchild in child_link.links %}
                              <li><a href="{{ grandchild.url }}">{{ grandchild.title | escape }}</a></li>
                            {% endfor %}
                          </ul>
                        {% endif %}
                      </div>
                    {% endfor %}

                    {% for block in section.blocks %}
                      {% if block.type == 'mega_promo' and block.settings.menu_item == link.title %}
                        <a href="{{ block.settings.link | default: '#' }}" class="velora-mega-promo" {{ block.shopify_attributes }}>
                          {% if block.settings.image != blank %}
                            {{ block.settings.image | image_url: width: 600 | image_tag: loading: 'lazy' }}
                          {% endif %}
                          <span>{{ block.settings.caption | escape }}</span>
                        </a>
                      {% endif %}
                    {% endfor %}
                  </div>
                </div>
              </details>
            {% else %}
              <a href="{{ link.url }}" class="velora-nav__link">{{ link.title | escape }}</a>
            {% endif %}
          </li>
        {% endfor %}
      </ul>
    </nav>

    <div class="velora-header__actions">
      <button type="button" class="velora-icon-btn" aria-label="Search" data-open-search>🔍</button>
      <a href="{{ routes.cart_url }}" class="velora-icon-btn" aria-label="Cart">
        🛍 <span data-cart-count>{{ cart.item_count }}</span>
      </a>
    </div>
  </div>
</header>

<script>
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('[data-mega-menu][open]').forEach((d) => d.removeAttribute('open'));
    }
  });
</script>

{% stylesheet %}
  .velora-header { background: #fff; border-bottom: 1px solid #eaeaea; z-index: 40; }
  .velora-header--sticky { position: sticky; top: 0; }
  .velora-header__bar { display: flex; align-items: center; justify-content: space-between; min-height: 4.25rem; gap: 1rem; }
  .velora-header__menu-btn { display: none; background: none; border: 0; font-size: 1.5rem; min-width: 44px; min-height: 44px; cursor: pointer; }
  .velora-header__logo { text-decoration: none; color: #111; font-weight: 700; letter-spacing: 0.08em; }
  .velora-logo-img { max-height: 2.25rem; width: auto; display: block; }
  .velora-nav__list { display: flex; gap: 1.75rem; list-style: none; margin: 0; padding: 0; }
  .velora-nav__link { text-decoration: none; color: #111; font-weight: 500; cursor: pointer; list-style: none; }
  .velora-mega-panel { position: absolute; left: 0; right: 0; top: 100%; background: #fff; border-bottom: 1px solid #e5e5e5; padding-block: 2rem; box-shadow: 0 12px 24px rgba(0,0,0,0.08); }
  .velora-mega-panel__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 2rem; }
  .velora-mega-col__title { font-weight: 600; text-decoration: none; color: #111; display: block; margin-bottom: 0.5rem; }
  .velora-mega-col__list { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.35rem; }
  .velora-mega-col__list a { text-decoration: none; color: #444; }
  .velora-mega-promo { text-decoration: none; color: #111; display: grid; gap: 0.5rem; }
  .velora-mega-promo img { width: 100%; aspect-ratio: 4/3; object-fit: cover; border-radius: 6px; }
  .velora-header__actions { display: flex; align-items: center; gap: 0.75rem; }
  .velora-icon-btn { background: none; border: 0; text-decoration: none; color: #111; min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 0.25rem; cursor: pointer; }
  @media (max-width: 989px) {
    .velora-nav { display: none; }
    .velora-header__menu-btn { display: inline-flex; align-items: center; justify-content: center; }
  }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Header",
  "settings": [
    { "type": "image_picker", "id": "logo", "label": "Logo" },
    { "type": "link_list", "id": "menu", "label": "Main menu", "default": "main-menu" },
    { "type": "checkbox", "id": "sticky", "label": "Enable sticky header", "default": true }
  ],
  "blocks": [
    {
      "type": "mega_promo",
      "name": "Mega menu promo image",
      "settings": [
        { "type": "text", "id": "menu_item", "label": "Top-level menu title (exact match)", "default": "Women" },
        { "type": "image_picker", "id": "image", "label": "Promo image" },
        { "type": "text", "id": "caption", "label": "Caption", "default": "Shop Linen Edit" },
        { "type": "url", "id": "link", "label": "Link" }
      ]
    }
  ]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{% if section.settings.sticky %}velora-header--sticky{% endif %}`: Adds the sticky CSS class only when the merchant checks "Enable sticky header" in the Theme Editor.
- `aria-controls="VeloraMobileDrawer"` & `aria-expanded="false"`: Tells screen readers which mobile drawer this hamburger button controls and whether it is currently open or closed.
- `{{ routes.root_url }}` & `{{ routes.cart_url }}`: Uses Shopify's dynamic route helpers instead of `/` or `/cart` so multi-language URLs (like `/en-ca/cart`) work automatically.
- `{% if link.links != blank %}`: Checks whether a top-level menu link has nested child items. If yes, it renders a `<details>` mega menu; if no, it renders a simple `<a>` link.
- `{% for child_link in link.links %}` & `{% for grandchild in child_link.links %}`: Loops through level 2 (column headings like *Tops*) and level 3 (sub-links like *Linen Shirts*).
- `{% if block.type == 'mega_promo' and block.settings.menu_item == link.title %}`: Matches a merchant's promo image block to a specific top-level menu tab (e.g., `"Women"`) and renders it inside that dropdown's grid.
- `{{ block.shopify_attributes }}`: Required by Shopify so clicking a block in the Theme Editor highlights and selects it in the sidebar.
- `document.addEventListener('keydown', ...)`: Listens for the `Escape` key and strips the `open` attribute from any open `[data-mega-menu]` `<details>` element.
- `@media (max-width: 989px)`: Hides the desktop `.velora-nav` on tablets/phones and reveals the `44×44px` `.velora-header__menu-btn` hamburger button.
- `{% schema %}`: Registers the logo picker, `link_list` menu picker, sticky checkbox, and repeatable `mega_promo` blocks in the Theme Editor.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Content → Menus**, open **Main menu** (`main-menu`) and build a 3-level structure (for example: `Women` → `Tops` → `Linen Shirts`, plus `Men` → `Outerwear`). Click **Save menu**.
2. Create `sections/velora-header.liquid` and paste the complete code from Section 2 above.
3. Open `sections/header-group.json` (or in **Customize → Header**, click **Add section → VELORA Header** and hide/remove the default header section), then add a **Mega menu promo image** block with **Top-level menu title** set to `Women`, pick an image, and click **Save**.
4. Run `shopify theme dev` and test pressing `Tab`, `Enter`, and `Escape` on your keyboard on the storefront preview.

**Expected Output / How to Verify It Worked:**
- Clicking `"Women"` opens a full-width mega menu panel showing sub-categories and the promo image card.
- Pressing `Escape` immediately closes the open mega menu.
- Scrolling down keeps the header pinned to the top of the viewport.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements on http://127.0.0.1:9292
<header class="velora-header" data-velora-header style="position: sticky; top: 0;">
  <details class="velora-mega" data-mega-menu open>
    <summary aria-expanded="true">Women</summary>
    <div class="velora-mega__panel">...</div>
  </details>
```
Pressing `Escape` removes the `open` attribute from `<details>` immediately, and `getComputedStyle(header).position` returns `"sticky"`.

#### 4. 40-Minute Solo Practice Challenge
Add a small script to `velora-header.liquid` so that opening one mega-menu `<details>` automatically closes any other open `<details>` in the header (listen to `toggle` on `[data-mega-menu]`), and clicking anywhere outside `[data-velora-header]` closes all open mega menus.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace the `<script>` block inside `sections/velora-header.liquid` with this complete script:

```html
<script>
  (() => {
    const header = document.querySelector('[data-velora-header]');
    if (!header) return;
    const menus = header.querySelectorAll('[data-mega-menu]');

    menus.forEach((details) => {
      details.addEventListener('toggle', () => {
        if (!details.open) return;
        menus.forEach((other) => {
          if (other !== details) other.removeAttribute('open');
        });
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-velora-header]')) {
        menus.forEach((d) => d.removeAttribute('open'));
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        menus.forEach((d) => d.removeAttribute('open'));
      }
    });
  })();
</script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving `href="/"` hardcoded instead of `{{ routes.root_url }}`.  
  **Fix:** Always use `{{ routes.root_url }}` and `{{ routes.cart_url }}` so multi-language/multi-currency URLs (like `/en-ca`) don't break!
- **Mistake:** Typing `"women"` (lowercase) in `menu_item` when the menu link title is `"Women"`.  
  **Fix:** `==` in Liquid is case-sensitive. Use exact matching or compare `| downcase`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` in PowerShell and confirm `sections/velora-header.liquid` has `0` errors.
2. **Keyboard & Focus Test:** On your `shopify theme dev` preview, click the address bar and press `Tab` until `"Women"` is focused, press `Enter` to open the mega menu, `Tab` through the sub-links, and press `Escape` to confirm it closes cleanly.
3. **Sticky & Outside-Click Test:** Scroll down 500px and confirm the header stays pinned at `top: 0`; open `"Women"`, then click empty white space below the panel and confirm it closes (after Solo Practice).
4. **Responsive Breakpoint Check:** Open **Chrome DevTools (`F12`) → Device Toolbar (`Ctrl+Shift+M`)**, drag the width to `989px` and `990px`, and confirm the desktop `<nav>` hides at `<= 989px` while the `☰` button appears at `44×44px`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** A cluttered or keyboard-broken header directly kills storefront navigation; clients pay for sticky mega menus with promo imagery because they showcase flagship collections right inside navigation while staying WCAG-compliant.
- **3-Question Quick Quiz:**
  1. Why should you use `{{ routes.root_url }}` and `{{ routes.cart_url }}` instead of hardcoding `/` and `/cart`?
  2. Why is Liquid's `==` comparison between `block.settings.menu_item` and `link.title` prone to silent mismatches if a merchant types `"women"` instead of `"Women"`?
  3. How does `<details>`/`<summary>` paired with a `keydown` listener for `Escape` improve mega-menu accessibility?

<details>
<summary>Check Quiz Answers</summary>

1. `routes.*` helpers automatically include the active Shopify Markets locale/language prefix (such as `/en-ca/cart`), preventing broken links on international stores.
2. `==` in Liquid is case-sensitive, so `"women" == "Women"` evaluates to `false` unless you normalize both with `| downcase`.
3. Native `<details>` supports `Tab` and `Enter`/`Space` toggling out of the box, and listening for `Escape` lets keyboard users dismiss an open panel immediately.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `sections/velora-header.liquid` stays sticky on scroll and opens one 3-level mega menu at a time with promo image. | Hover/click top-level nav items at `1280px` and confirm single-open behavior + sticky header. |
| Mobile (`375px`) | Desktop mega menu hides cleanly below mobile breakpoint and header icons remain aligned without wrapping. | Resize to `375px` and verify header height, logo centering, and icon spacing. |
| Edge / Error Case: Pressing `Escape` or clicking outside an open mega menu | Open mega menu closes immediately and returns focus to the trigger button. | Open a mega menu via keyboard, press `Escape`, and verify `aria-expanded="false"` + focus restoration. |

```bash
git status
git add .
git commit -m "Day 43: build sticky velora-header and accessible 3-level mega menu"
```

#### 6. End-of-Day Checklist
- [ ] Built `sections/velora-header.liquid` with sticky option and 3-level mega menu.
- [ ] Mega menu supports collection promo images, single-open behavior, and `Escape` key closing.

---

### Day 44 — Mobile Navigation Drawer & Touch Targets

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study native HTML `<dialog>` (`showModal()`, `close()`, `::backdrop`, built-in `Escape` and focus trapping) vs. manual `<div>` drawers.
- **00:40–01:00 (20m) — Official Docs:** Review MDN `<dialog>` and Shopify's mobile touch-target guidelines (`44×44px`).
- **01:00–02:40 (100m) — Build:** Create `snippets/velora-mobile-drawer.liquid`, style its slide-in layout, and render it inside `sections/velora-header.liquid`.
- **02:40–03:20 (40m) — Solo Practice:** Add 3rd-level nested links (`child.links`) inside `.velora-drawer__sublist` plus a drawer footer with Account and Search links.
- **03:20–03:45 (25m) — Debug & Test:** Test in Chrome DevTools at `375px` width: verify tap targets, backdrop click-to-close, and `aria-expanded` state sync.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 44 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-mobile-drawer.liquid` (create), `sections/velora-header.liquid` (edit to render the snippet)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12` → Device Toolbar at `375px`)
- **Docs URL:** https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog

#### 1. Plain-English Explanation & Key Terms Glossary
On phones, hover doesn't exist and mega menus are too wide. Instead, tapping the `☰` button slides out a **Mobile Navigation Drawer**. Using the browser's native `<dialog>` element with `.showModal()` gives you backdrop dimming, keyboard focus trapping, and `Escape`-to-close automatically! Every clickable link or button needs a **44×44px minimum touch target** so thumbs don't mis-tap.

**Key Terms Glossary:**
- **`<dialog>` + `.showModal()`:** Native HTML modal/drawer element that places itself on the browser's top layer, traps Tab focus inside, and closes on `Escape`.
- **`100dvh`:** Dynamic viewport height unit that accounts for mobile browser address bars so drawers never get cut off on iOS/Android.
- **Backdrop Click-to-Close:** Checking `if (e.target === dialog) dialog.close()` so tapping the dimmed area outside the drawer closes it.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Tap ☰ Button (44×44px)] ──► [dialog.showModal()] ──► [100dvh Slide-Out Drawer + Focus Trap]
                                                                │
[Tap Backdrop / Press Escape / Tap ✕] ◄─────────────────────────┘ ──► [dialog.close()]
```
Imagine opening a sliding closet door on a phone screen: `<dialog>.showModal()` dims the rest of the room behind a curtain, keeps your keyboard `Tab` key from wandering behind the door, and automatically shuts the door if you press `Escape` or tap the dimmed curtain.

#### 2. Real Example / Code / Exact Clicks
**Mobile Drawer Snippet (`snippets/velora-mobile-drawer.liquid`):**
```liquid
<dialog id="VeloraMobileDrawer" class="velora-drawer" aria-label="Mobile menu">
  <div class="velora-drawer__header">
    <strong>Menu</strong>
    <button type="button" class="velora-icon-btn" aria-label="Close menu" data-close-drawer>✕</button>
  </div>

  <nav class="velora-drawer__nav" aria-label="Mobile navigation">
    <ul role="list" class="velora-drawer__list">
      {% for link in menu.links %}
        <li>
          {% if link.links != blank %}
            <details class="velora-drawer__details">
              <summary class="velora-drawer__link">{{ link.title | escape }} <span>›</span></summary>
              <ul role="list" class="velora-drawer__sublist">
                <li><a href="{{ link.url }}" class="velora-drawer__sublink">Shop All {{ link.title | escape }}</a></li>
                {% for child in link.links %}
                  <li>
                    <a href="{{ child.url }}" class="velora-drawer__sublink">{{ child.title | escape }}</a>
                  </li>
                {% endfor %}
              </ul>
            </details>
          {% else %}
            <a href="{{ link.url }}" class="velora-drawer__link">{{ link.title | escape }}</a>
          {% endif %}
        </li>
      {% endfor %}
    </ul>
  </nav>
</dialog>

<style>
  .velora-drawer {
    width: min(88vw, 360px);
    height: 100dvh;
    max-height: 100dvh;
    margin: 0;
    border: 0;
    padding: 1.25rem;
    background: #ffffff;
  }
  .velora-drawer::backdrop { background: rgba(0, 0, 0, 0.45); }
  .velora-drawer__header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eaeaea; padding-bottom: 0.75rem; margin-bottom: 0.75rem; }
  .velora-drawer__list, .velora-drawer__sublist { list-style: none; padding: 0; margin: 0; }
  .velora-drawer__sublist { padding-left: 1rem; border-left: 2px solid #f0f0f0; }
  .velora-drawer__link, .velora-drawer__sublink {
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-decoration: none;
    color: #111;
    cursor: pointer;
  }
</style>

<script>
  (() => {
    const drawer = document.getElementById('VeloraMobileDrawer');
    const openBtn = document.querySelector('[data-open-drawer]');
    if (!drawer || !openBtn) return;
    openBtn.addEventListener('click', () => {
      drawer.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
    });
    drawer.addEventListener('close', () => openBtn.setAttribute('aria-expanded', 'false'));
    drawer.querySelector('[data-close-drawer]')?.addEventListener('click', () => drawer.close());
    drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
  })();
</script>
```
Render it inside `sections/velora-header.liquid` with `{% render 'velora-mobile-drawer', menu: section.settings.menu %}`.

**Line-by-Line Plain-English Walkthrough:**
- `<dialog id="VeloraMobileDrawer">`: Uses the browser's built-in modal element so `Escape` closing and keyboard focus trapping work automatically without extra JS.
- `{% if link.links != blank %}`: If the menu item has child links, it wraps them in an expandable `<details>` accordion; otherwise it outputs a plain `<a>` link.
- `<li><a href="{{ link.url }}">Shop All {{ link.title | escape }}</a></li>`: Because `<summary>` only toggles the accordion open/closed, adding a "Shop All" link inside ensures mobile shoppers can still visit the parent collection.
- `width: min(88vw, 360px); height: 100dvh;`: Makes the drawer fill the mobile screen height (even with iOS/Android address bars) while leaving a 12% dimmed strip on the right to tap and close.
- `.velora-drawer::backdrop`: Styles the semi-transparent dark overlay behind the open `<dialog>`.
- `min-height: 44px;`: Enforces WCAG's 44px touch-target height on every link and accordion summary.
- `drawer.showModal()`: Opens the dialog in the top layer and sets `aria-expanded="true"` on the `☰` button.
- `drawer.addEventListener('close', ...)`: Runs whenever the drawer closes (via `✕`, `Escape`, or backdrop click) to reset `aria-expanded="false"`.
- `if (e.target === drawer) drawer.close()`: Detects clicks on the `::backdrop` area outside the drawer's inner box and closes it.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `snippets/velora-mobile-drawer.liquid` and paste the complete snippet from Section 2 above.
2. Open `sections/velora-header.liquid` and add `{% render 'velora-mobile-drawer', menu: section.settings.menu %}` right after `</header>`. Save both files.
3. Run `shopify theme dev`, open the preview in Chrome, press `F12` → click the **Toggle device toolbar** icon (`Ctrl+Shift+M`), and set the width to `375px`.
4. Click `☰`, expand a parent link, tap a child link, and test closing with `✕`, backdrop tap, and `Escape`.

**Expected Output / How to Verify It Worked:**
- Tapping `☰` opens the drawer on the left with a dimmed backdrop behind it.
- Every link and button measures at least `44px` tall in DevTools Computed box model.
- Pressing `Escape` or tapping the backdrop closes the drawer and resets `aria-expanded="false"`.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Elements (375px Mobile Toolbar)
<dialog id="VeloraMobileDrawer" class="velora-drawer" open>
  ...
  <a href="/collections/women" class="velora-drawer__link">Women</a>
</dialog>
```
In DevTools → **Computed**, `.velora-drawer__link` shows `height: 44px` (or larger), and `document.getElementById('VeloraMobileDrawer').open` switches from `true` to `false` on `Escape`.

#### 4. 40-Minute Solo Practice Challenge
Add a **3rd-level nested menu** inside `.velora-drawer__sublist` for `child.links` (using a nested `<details>`) and include a sticky footer bar inside the drawer with quick links to **Account** (`routes.account_url`) and **Search** (`routes.search_url`).

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Replace `snippets/velora-mobile-drawer.liquid` with this complete updated version:

```liquid
<dialog id="VeloraMobileDrawer" class="velora-drawer" aria-label="Mobile menu">
  <div class="velora-drawer__inner">
    <div class="velora-drawer__header">
      <strong>Menu</strong>
      <button type="button" class="velora-icon-btn" aria-label="Close menu" data-close-drawer>✕</button>
    </div>

    <nav class="velora-drawer__nav" aria-label="Mobile navigation">
      <ul role="list" class="velora-drawer__list">
        {% for link in menu.links %}
          <li>
            {% if link.links != blank %}
              <details class="velora-drawer__details">
                <summary class="velora-drawer__link">{{ link.title | escape }} <span>›</span></summary>
                <ul role="list" class="velora-drawer__sublist">
                  <li><a href="{{ link.url }}" class="velora-drawer__sublink">Shop All {{ link.title | escape }}</a></li>
                  {% for child in link.links %}
                    <li>
                      {% if child.links != blank %}
                        <details class="velora-drawer__details">
                          <summary class="velora-drawer__sublink">{{ child.title | escape }} <span>›</span></summary>
                          <ul role="list" class="velora-drawer__sublist">
                            <li><a href="{{ child.url }}" class="velora-drawer__sublink">All {{ child.title | escape }}</a></li>
                            {% for grandchild in child.links %}
                              <li><a href="{{ grandchild.url }}" class="velora-drawer__sublink">{{ grandchild.title | escape }}</a></li>
                            {% endfor %}
                          </ul>
                        </details>
                      {% else %}
                        <a href="{{ child.url }}" class="velora-drawer__sublink">{{ child.title | escape }}</a>
                      {% endif %}
                    </li>
                  {% endfor %}
                </ul>
              </details>
            {% else %}
              <a href="{{ link.url }}" class="velora-drawer__link">{{ link.title | escape }}</a>
            {% endif %}
          </li>
        {% endfor %}
      </ul>
    </nav>

    <div class="velora-drawer__footer">
      <a href="{{ routes.account_url }}" class="velora-drawer__footer-link">Account</a>
      <a href="{{ routes.search_url }}" class="velora-drawer__footer-link">Search</a>
    </div>
  </div>
</dialog>

<style>
  .velora-drawer {
    width: min(88vw, 360px);
    height: 100dvh;
    max-height: 100dvh;
    margin: 0;
    border: 0;
    padding: 0;
    background: #ffffff;
  }
  .velora-drawer::backdrop { background: rgba(0, 0, 0, 0.45); }
  .velora-drawer__inner {
    display: flex;
    flex-direction: column;
    height: 100%;
    padding: 1.25rem;
    box-sizing: border-box;
  }
  .velora-drawer__header { display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid #eaeaea; padding-bottom: 0.75rem; margin-bottom: 0.75rem; }
  .velora-drawer__nav { flex: 1; overflow-y: auto; }
  .velora-drawer__list, .velora-drawer__sublist { list-style: none; padding: 0; margin: 0; }
  .velora-drawer__sublist { padding-left: 1rem; border-left: 2px solid #f0f0f0; }
  .velora-drawer__link, .velora-drawer__sublink {
    min-height: 44px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    text-decoration: none;
    color: #111;
    cursor: pointer;
  }
  .velora-drawer__footer {
    position: sticky;
    bottom: 0;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    padding-top: 0.75rem;
    border-top: 1px solid #eaeaea;
    background: #ffffff;
  }
  .velora-drawer__footer-link {
    min-height: 44px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #d4d4d4;
    border-radius: 4px;
    text-decoration: none;
    color: #111;
    font-weight: 500;
  }
</style>

<script>
  (() => {
    const drawer = document.getElementById('VeloraMobileDrawer');
    const openBtn = document.querySelector('[data-open-drawer]');
    if (!drawer || !openBtn) return;
    openBtn.addEventListener('click', () => {
      drawer.showModal();
      openBtn.setAttribute('aria-expanded', 'true');
    });
    drawer.addEventListener('close', () => openBtn.setAttribute('aria-expanded', 'false'));
    drawer.querySelector('[data-close-drawer]')?.addEventListener('click', () => drawer.close());
    drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
  })();
</script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Building a custom `<div>` drawer and forgetting focus trapping or `Escape` support.  
  **Fix:** Using native `<dialog>` with `.showModal()` gives you backdrop, focus trapping, and `Escape` key closing for free!

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-mobile-drawer.liquid` and `sections/velora-header.liquid`.
2. **Touch-Target Inspection:** In Chrome DevTools (`F12`) at `375px` width, click `☰`, right-click a drawer link → **Inspect**, open the **Computed** tab, and confirm its height is `>= 44px`.
3. **ARIA State Sync Test:** In **DevTools → Elements**, select `[data-open-drawer]`, click `☰`, and confirm `aria-expanded` flips to `"true"`; then click the dimmed backdrop on the right and confirm `aria-expanded` flips back to `"false"`.
4. **3-Level Accordion Test:** Expand `Women` → `Tops` inside the drawer and confirm `Linen Shirts` (3rd level) is visible and clickable.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Over 70% of fashion store traffic is mobile, and clunky slide-out menus cause immediate bounce; delivering a native `<dialog>` drawer with 44×44px touch targets feels like a native app without heavy third-party JS libraries.
- **3-Question Quick Quiz:**
  1. What three accessibility and UX behaviors do you get automatically from `<dialog>` + `.showModal()`?
  2. Why use `height: 100dvh` instead of `100vh` on a mobile navigation drawer?
  3. Why should a `<details>` parent link inside the mobile drawer include a `"Shop All ..."` link in its sublist?

<details>
<summary>Check Quiz Answers</summary>

1. Top-layer rendering with a `::backdrop`, automatic keyboard focus trapping inside the drawer, and built-in `Escape`-to-close support.
2. `100dvh` (dynamic viewport height) adjusts for mobile browser address bars so the drawer footer isn't cut off on iOS/Android.
3. Because clicking `<summary>` toggles the accordion open/closed rather than navigating, shoppers need a dedicated link inside to visit the parent collection.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Mobile `<dialog>` drawer trigger is hidden on desktop and desktop nav remains accessible. | Verify mobile drawer toggle is hidden at `1280px` and no duplicate focusable elements exist. |
| Mobile (`375px`) | `snippets/velora-mobile-drawer.liquid` opens as a `<dialog>` modal with `>= 44x44px` tap targets. | Inspect drawer links/buttons at `375px` using DevTools Computed box model (`>= 44px`). |
| Edge / Error Case: Keyboard `Escape`, backdrop click, or nested submenu back-navigation | Closing via `Escape` or backdrop unlocks body scroll and returns focus to the hamburger button. | Open drawer, press `Escape`, and verify background page scrolls normally again. |

```bash
git status
git add .
git commit -m "Day 44: build accessible dialog mobile navigation drawer"
```

#### 6. End-of-Day Checklist
- [ ] Built `snippets/velora-mobile-drawer.liquid` using native `<dialog>`.
- [ ] Verified all tap targets are at least `44×44px` on `375px` mobile viewport.

---

### Day 45 — Predictive Search UI in Header

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand Shopify's `/search/suggest.json` Predictive Search API, query parameters (`resources[type]`, `resources[limit]`), and input **debouncing**.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Predictive Search API* documentation.
- **01:00–02:40 (100m) — Build:** Create `snippets/velora-predictive-search.liquid`, wire it to `[data-open-search]` in `sections/velora-header.liquid`, and style the search dialog.
- **02:40–03:20 (40m) — Solo Practice:** Extend results to also show matching **Collections** and **Pages** in a left column, plus a `"Search all results"` submit link at the bottom.
- **03:20–03:45 (25m) — Debug & Test:** Test typing `"linen"`, clearing input (`< 2` chars), and inspecting Network tab to confirm only 1 request fires after `250ms` pause.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 45 work.

**Files & Tools Needed Today:**
- **Theme files:** `snippets/velora-predictive-search.liquid` (create), `sections/velora-header.liquid` (edit to render snippet)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Network** tab filtered by `suggest`)
- **Docs URL:** https://shopify.dev/docs/api/ajax/reference/predictive-search

#### 1. Plain-English Explanation & Key Terms Glossary
When a shopper types `"lin"` into your search bar, **Predictive Search** immediately shows matching Products, Collections, and Pages *before* they even press Enter. Shopify provides a built-in endpoint `/search/suggest.json` that returns fast, relevant matches!
To avoid hammering Shopify's servers on every keystroke, we **debounce** the input—waiting `250ms` after the shopper pauses typing before firing `fetch`.

**Key Terms Glossary:**
- **`/search/suggest.json`:** Shopify's built-in Predictive Search JSON endpoint.
- **Debounce (`setTimeout` + `clearTimeout`):** Technique that delays an action until the user stops triggering events for N milliseconds (`250ms`).
- **`aria-live="polite"`:** Tells screen readers to announce updated search results without interrupting the user's typing.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[User Types "l-i-n-e-n"] ──► [250ms Debounce Timer] ──► [fetch('/search/suggest.json?q=linen')]
                                                                      │
[Screen Reader Announces Count] ◄── [aria-live="polite"] ◄── [Render Product Cards]
```
Debouncing is like a polite waiter who waits until you finish saying your whole order ("linen... shirt... medium") before walking to the kitchen, instead of running to the kitchen after every single word. That way, typing `"linen"` fires just **one** fast `/search/suggest.json` request instead of five!

#### 2. Real Example / Code / Exact Clicks
**Predictive Search Bar (`snippets/velora-predictive-search.liquid`):**
```liquid
<dialog id="VeloraSearchDialog" class="velora-search-dialog" aria-label="Search store">
  <form action="{{ routes.search_url }}" method="get" role="search" class="velora-search-form">
    <input
      type="search"
      name="q"
      placeholder="Search VELORA..."
      aria-label="Search products"
      autocomplete="off"
      data-predictive-input
    >
    <button type="button" class="velora-icon-btn" aria-label="Close search" data-close-search>✕</button>
  </form>
  <div id="VeloraSearchResults" class="velora-search-results" aria-live="polite"></div>
</dialog>

<style>
  .velora-search-dialog { width: min(92vw, 640px); border: 0; border-radius: 10px; padding: 1.25rem; }
  .velora-search-dialog::backdrop { background: rgba(0, 0, 0, 0.45); }
  .velora-search-form { display: flex; gap: 0.5rem; align-items: center; border-bottom: 1px solid #e5e5e5; padding-bottom: 0.75rem; }
  .velora-search-form input { flex: 1; border: 0; font-size: 1rem; padding: 0.5rem; outline: none; }
  .velora-search-results { display: grid; gap: 0.75rem; margin-top: 1rem; }
  .velora-search-hit { display: flex; align-items: center; gap: 0.75rem; text-decoration: none; color: #111; padding: 0.4rem; border-radius: 6px; }
  .velora-search-hit:hover { background: #f6f6f6; }
  .velora-search-hit img { object-fit: cover; border-radius: 4px; background: #f4f4f4; }
  .velora-search-hit div { display: grid; }
</style>

<script>
  (() => {
    const dialog = document.getElementById('VeloraSearchDialog');
    const input = dialog?.querySelector('[data-predictive-input]');
    const results = document.getElementById('VeloraSearchResults');
    if (!dialog || !input || !results) return;

    document.querySelector('[data-open-search]')?.addEventListener('click', () => {
      dialog.showModal();
      input.focus();
    });
    dialog.querySelector('[data-close-search]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) { results.innerHTML = ''; return; }
      timer = setTimeout(async () => {
        const root = window.Shopify?.routes?.root || '/';
        const url = `${root}search/suggest.json?q=${encodeURIComponent(q)}&resources[type]=product,collection,page&resources[limit]=4`;
        const res = await fetch(url);
        const data = await res.json();
        const products = data.resources.results.products || [];
        results.innerHTML = products.length
          ? products.map((p) => `
              <a href="${p.url}" class="velora-search-hit">
                <img src="${p.image || ''}" alt="" width="48" height="64">
                <div><strong>${p.title}</strong><span>${p.price}</span></div>
              </a>`).join('')
          : '<p>No matching products found.</p>';
      }, 250);
    });
  })();
</script>
```

**Line-by-Line Plain-English Walkthrough:**
- `action="{{ routes.search_url }}" method="get"`: Makes the form still work as a normal search page submission if the shopper presses `Enter`.
- `name="q"` & `autocomplete="off"`: Shopify's search endpoint expects the query parameter `q`, and `autocomplete="off"` prevents the browser's old search history dropdown from covering your live results.
- `aria-live="polite"`: Announces new results to screen-reader users once they pause typing.
- `dialog.showModal(); input.focus();`: Opens the search modal and immediately puts the cursor inside the search box so the shopper can type right away.
- `clearTimeout(timer)`: Cancels the previous 250ms countdown every time a new letter is typed (debouncing).
- `if (q.length < 2) { results.innerHTML = ''; return; }`: Avoids firing useless API requests for 0 or 1 character.
- `window.Shopify?.routes?.root || '/'`: Prefixes the API call with the active Market/locale path (e.g., `/en-ca/`) so localized results are returned.
- `encodeURIComponent(q)`: Safely encodes spaces and special characters (like `&` or `%`) in the URL query string.
- `data.resources.results.products`: Extracts the array of matched products from Shopify's JSON response and `.map(...).join('')` turns them into clickable HTML cards.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `snippets/velora-predictive-search.liquid` and paste the complete snippet from Section 2 above.
2. Open `sections/velora-header.liquid` and add `{% render 'velora-predictive-search' %}` right after `{% render 'velora-mobile-drawer', menu: section.settings.menu %}`. Save both files.
3. Run `shopify theme dev`, open the preview, open **DevTools → Network** (filter by `suggest`), and click the 🔍 icon in the header.
4. Type `"linen"` quickly and observe that only 1 `search/suggest.json` request fires after `250ms`.

**Expected Output / How to Verify It Worked:**
- Clicking 🔍 opens `#VeloraSearchDialog` and automatically focuses the search input.
- Typing `"linen"` triggers a single `search/suggest.json?q=linen...` request after `250ms` and renders product thumbnails, titles, and prices.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Network (Filter: suggest)
GET /search/suggest.json?q=linen&resources[type]=product&resources[limit]=6  200 OK  (42ms)
```
In DevTools → **Elements**, `#VeloraSearchResults` (`aria-live="polite"`) populates with matching `.velora-search-card` items showing product thumbnails, titles, and formatted prices.

#### 4. 40-Minute Solo Practice Challenge
Extend the results HTML to also display matching **Collections** (`data.resources.results.collections`) and **Pages** (`data.resources.results.pages`) in a left sidebar column next to the product grid, plus a `"Search all results for '...'"` link at the bottom that submits to `routes.search_url`.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Update `snippets/velora-predictive-search.liquid` with this complete 2-column layout and `"Search all results"` link:

```liquid
<dialog id="VeloraSearchDialog" class="velora-search-dialog" aria-label="Search store">
  <form action="{{ routes.search_url }}" method="get" role="search" class="velora-search-form">
    <input
      type="search"
      name="q"
      placeholder="Search VELORA..."
      aria-label="Search products"
      autocomplete="off"
      data-predictive-input
    >
    <button type="button" class="velora-icon-btn" aria-label="Close search" data-close-search>✕</button>
  </form>
  <div id="VeloraSearchResults" class="velora-search-results" aria-live="polite"></div>
</dialog>

<style>
  .velora-search-dialog { width: min(92vw, 720px); border: 0; border-radius: 10px; padding: 1.25rem; }
  .velora-search-dialog::backdrop { background: rgba(0, 0, 0, 0.45); }
  .velora-search-form { display: flex; gap: 0.5rem; align-items: center; border-bottom: 1px solid #e5e5e5; padding-bottom: 0.75rem; }
  .velora-search-form input { flex: 1; border: 0; font-size: 1rem; padding: 0.5rem; outline: none; }
  .velora-search-results { margin-top: 1rem; }
  .velora-search-columns { display: grid; grid-template-columns: 200px 1fr; gap: 1.25rem; }
  @media (max-width: 639px) { .velora-search-columns { grid-template-columns: 1fr; } }
  .velora-search-group__title { font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.08em; color: #666; margin: 0 0 0.5rem; }
  .velora-search-links { list-style: none; padding: 0; margin: 0 0 1rem; display: grid; gap: 0.35rem; }
  .velora-search-links a { color: #111; text-decoration: none; font-size: 0.925rem; }
  .velora-search-links a:hover { text-decoration: underline; }
  .velora-search-hit { display: flex; align-items: center; gap: 0.75rem; text-decoration: none; color: #111; padding: 0.4rem; border-radius: 6px; }
  .velora-search-hit:hover { background: #f6f6f6; }
  .velora-search-hit img { object-fit: cover; border-radius: 4px; background: #f4f4f4; }
  .velora-search-hit div { display: grid; }
  .velora-search-all { display: block; margin-top: 1rem; padding-top: 0.75rem; border-top: 1px solid #eaeaea; text-align: center; font-weight: 600; color: #111; }
</style>

<script>
  (() => {
    const dialog = document.getElementById('VeloraSearchDialog');
    const input = dialog?.querySelector('[data-predictive-input]');
    const results = document.getElementById('VeloraSearchResults');
    if (!dialog || !input || !results) return;

    document.querySelector('[data-open-search]')?.addEventListener('click', () => {
      dialog.showModal();
      input.focus();
    });
    dialog.querySelector('[data-close-search]')?.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

    const escapeHtml = (str) => String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    let timer;
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) { results.innerHTML = ''; return; }
      timer = setTimeout(async () => {
        const root = window.Shopify?.routes?.root || '/';
        const searchRoute = {{ routes.search_url | json }};
        const url = `${root}search/suggest.json?q=${encodeURIComponent(q)}&resources[type]=product,collection,page&resources[limit]=4`;
        const res = await fetch(url);
        const data = await res.json();
        const { products = [], collections = [], pages = [] } = data.resources.results;

        if (!products.length && !collections.length && !pages.length) {
          results.innerHTML = `<p>No matching results for "${escapeHtml(q)}".</p>`;
          return;
        }

        const collectionsHtml = collections.length
          ? `<h3 class="velora-search-group__title">Collections</h3><ul class="velora-search-links">${collections.map((c) => `<li><a href="${c.url}">${escapeHtml(c.title)}</a></li>`).join('')}</ul>`
          : '';
        const pagesHtml = pages.length
          ? `<h3 class="velora-search-group__title">Pages</h3><ul class="velora-search-links">${pages.map((p) => `<li><a href="${p.url}">${escapeHtml(p.title)}</a></li>`).join('')}</ul>`
          : '';
        const productsHtml = products.length
          ? `<h3 class="velora-search-group__title">Products</h3>${products.map((p) => `
              <a href="${p.url}" class="velora-search-hit">
                <img src="${p.image || ''}" alt="" width="48" height="64">
                <div><strong>${escapeHtml(p.title)}</strong><span>${escapeHtml(p.price)}</span></div>
              </a>`).join('')}`
          : '<p>No matching products.</p>';

        results.innerHTML = `
          <div class="velora-search-columns">
            <div>${collectionsHtml}${pagesHtml}</div>
            <div>${productsHtml}</div>
          </div>
          <a href="${searchRoute}?q=${encodeURIComponent(q)}" class="velora-search-all">
            Search all results for "${escapeHtml(q)}" →
          </a>
        `;
      }, 250);
    });
  })();
</script>
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Fetching on every single keystroke without waiting (`debounce`).  
  **Fix:** Wait `250ms` after the user stops typing (`setTimeout`) before calling `fetch`.
- **Mistake:** Hardcoding `/search/suggest.json` without `window.Shopify.routes.root`.  
  **Fix:** Always prefix with `window.Shopify?.routes?.root || '/'` for multi-market stores.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `snippets/velora-predictive-search.liquid`.
2. **Debounce Network Check:** Open **DevTools (`F12`) → Network**, type `suggest` in the filter box, click 🔍, and type `"linen"` quickly. Confirm only **1** `suggest.json` request fires after you pause for `250ms` and returns HTTP `200`.
3. **Empty & Short Query Test:** Delete characters until only `"l"` remains (`< 2` chars) and confirm `#VeloraSearchResults` clears immediately without firing a request.
4. **No-Match & Submit Test:** Type `"zzzzzz"` and confirm a clean empty-state message appears; then type `"linen"` and press `Enter` to confirm the form submits to `/search?q=linen`.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Shoppers who use site search convert 2–3× higher than browsers; building a fast, debounced Predictive Search modal using Shopify's native `/search/suggest.json` gives clients instant product/collection previews without paying monthly fees for third-party search apps.
- **3-Question Quick Quiz:**
  1. Why do we debounce the predictive search `input` listener with a `250ms` `setTimeout` + `clearTimeout`?
  2. Why should you prefix `/search/suggest.json` with `window.Shopify?.routes?.root || '/'`?
  3. What does `aria-live="polite"` on `#VeloraSearchResults` do for screen-reader users?

<details>
<summary>Check Quiz Answers</summary>

1. It prevents firing an API request on every single keystroke, waiting until the shopper pauses typing so we don't spam Shopify's servers or cause out-of-order UI flashes.
2. It preserves the active Market/locale path (e.g., `/en-ca/`) so localized products and prices are returned.
3. It instructs screen readers to announce updated search results once the user finishes typing without interrupting them mid-word.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Predictive search dropdown displays live products, collections, and pages as you type in the header. | Type a known product name in header search at `1280px` and click a result link. |
| Mobile (`375px`) | Predictive search input and results panel fit within `375px` without clipping or off-screen overflow. | Open search at `375px`, type a query, and verify results scroll cleanly inside viewport. |
| Edge / Error Case: Empty query, no-results query, or rapid typing (race condition) | Debounced fetch + `AbortController` prevents stale results; zero-match query shows a friendly empty state. | Type `zzzznonexistent` and rapidly backspace; confirm no console errors and clean empty message. |

```bash
git status
git add .
git commit -m "Day 45: add predictive search UI to velora-header"
```

#### 6. End-of-Day Checklist
- [ ] Integrated `snippets/velora-predictive-search.liquid` into the VELORA header.
- [ ] Live product, collection, and page suggestions appear as you type with working links.

---

### Day 46 — Promotional Banners & `localStorage` Recently Viewed Products

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Understand browser `localStorage`, JSON serialization (`JSON.stringify` / `JSON.parse`), and conditional Liquid (`{% if template.name == 'product' %}`).
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's `template` Liquid object documentation.
- **01:00–02:40 (100m) — Build:** Add the product-visit tracker to `layout/theme.liquid` and build `sections/velora-recently-viewed.liquid`.
- **02:40–03:20 (40m) — Solo Practice:** Build `sections/velora-promo-banner.liquid` with 2 side-by-side editorial promo cards.
- **03:20–03:45 (25m) — Debug & Test:** Clear `localStorage` in DevTools (`Application → Local Storage`) to verify the section stays `hidden` when empty, then visit 3 products and verify deduplication + ordering.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 46 work.

**Files & Tools Needed Today:**
- **Theme files:** `layout/theme.liquid` (edit), `sections/velora-recently-viewed.liquid` (create), `sections/velora-promo-banner.liquid` (create)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Theme Editor (**Customize → Home page**), Chrome DevTools (**Application → Local Storage**)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/template

#### 1. Plain-English Explanation & Key Terms Glossary
When a shopper browses 4 dresses and goes back to the homepage, showing **"Recently Viewed"** helps them pick up right where they left off. Since Shopify's server doesn't track anonymous visitors' page history for Liquid, we use the browser's **`localStorage`**—a tiny persistent notepad inside the shopper's browser—to remember the last 8 products they visited!

**Key Terms Glossary:**
- **`localStorage`:** Browser key-value storage that persists across page reloads and tab closes (stores strings only, so we use `JSON.stringify` / `JSON.parse`).
- **`template.name`:** Liquid variable returning the active template type (`'index'`, `'product'`, `'collection'`, `'cart'`).
- **`hidden` HTML Attribute:** Hides an element semantically until JavaScript removes `hidden` (`section.hidden = false`) when data exists.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Visit Product Page] ──► [Save to localStorage ('velora_recently_viewed', max 8)]
                                         │
[Return to Homepage] ──► [JSON.parse(localStorage)] ──► [Unhide & Render Grid]
```
Think of `localStorage` like a small sticky-note pad tucked inside the shopper's own browser. Every time they view a coat or dress, we jot down its title, image, and link at the top of the pad—so when they return to the homepage, we read their pad and unhide the **Recently Viewed** shelf without needing a database or login.

#### 2. Real Example / Code / Exact Clicks
**A. Record visits on Product pages (in `layout/theme.liquid` before `</body>`):**
```liquid
{% if template.name == 'product' %}
  <script>
    (() => {
      const key = 'velora_recently_viewed';
      const current = {
        handle: {{ product.handle | json }},
        title: {{ product.title | json }},
        url: {{ product.url | json }},
        image: {{ product.featured_image | image_url: width: 500 | json }},
        price: {{ product.price | money | json }}
      };
      const list = JSON.parse(localStorage.getItem(key) || '[]')
        .filter((item) => item.handle !== current.handle);
      list.unshift(current);
      localStorage.setItem(key, JSON.stringify(list.slice(0, 8)));
    })();
  </script>
{% endif %}
```

**B. Recently Viewed Section (`sections/velora-recently-viewed.liquid`):**
```liquid
<section class="velora-recent page-width" hidden data-recently-viewed>
  <h2>{{ section.settings.heading | escape }}</h2>
  <div class="velora-recent__grid" data-recent-grid></div>
</section>

<script>
  (() => {
    const section = document.querySelector('[data-recently-viewed]');
    const grid = section?.querySelector('[data-recent-grid]');
    const items = JSON.parse(localStorage.getItem('velora_recently_viewed') || '[]');
    if (!section || !grid || items.length === 0) return;

    section.hidden = false;
    grid.innerHTML = items.slice(0, {{ section.settings.limit }}).map((item) => `
      <a href="${item.url}" class="velora-product-card">
        <div class="velora-product-card__img-wrap">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
        </div>
        <p class="velora-product-card__title">${item.title}</p>
        <p class="velora-product-card__price">${item.price}</p>
      </a>
    `).join('');
  })();
</script>

{% stylesheet %}
  .velora-recent { padding-block: 3rem; }
  .velora-recent__grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.25rem; margin-top: 1.25rem; }
  @media (max-width: 749px) { .velora-recent__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Recently Viewed",
  "settings": [
    { "type": "text", "id": "heading", "label": "Heading", "default": "Recently Viewed" },
    { "type": "range", "id": "limit", "label": "Max items", "min": 2, "max": 8, "step": 1, "default": 4 }
  ],
  "presets": [{ "name": "VELORA Recently Viewed" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{% if template.name == 'product' %}`: Ensures the tracking script only runs on Product pages so `product` is guaranteed to exist.
- `{{ product.title | json }}`: Converts a Liquid string into a safe JavaScript string (handling quotes and special characters without syntax errors).
- `JSON.parse(localStorage.getItem(key) || '[]')`: Reads the saved string from `localStorage` and parses it into an array, or defaults to an empty array `[]` for first-time visitors.
- `.filter((item) => item.handle !== current.handle)`: Removes the current product if it was already in the list so you never get duplicates.
- `list.unshift(current)` & `list.slice(0, 8)`: Puts the newest product at the very front of the list and caps storage at 8 items.
- `<section ... hidden data-recently-viewed>`: Keeps the entire section invisible on load so first-time visitors with empty history don't see an awkward blank heading.
- `section.hidden = false`: Reveals the section only when `items.length > 0`.
- `items.slice(0, {{ section.settings.limit }})`: Respects the merchant's "Max items" slider from the Theme Editor.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `layout/theme.liquid`, scroll to just above `</body>`, and paste the `{% if template.name == 'product' %}` tracking `<script>` from Section 2A. Save.
2. Create `sections/velora-recently-viewed.liquid` and paste Section 2B. Save.
3. Run `shopify theme dev`, open **Customize**, and on the Homepage click **Add section → VELORA Recently Viewed**, then click **Save**.
4. Visit 3 different VELORA product pages, then return to the homepage and inspect **DevTools → Application → Local Storage**.

**Expected Output / How to Verify It Worked:**
- In **DevTools → Application → Local Storage**, `velora_recently_viewed` contains a JSON array of the 3 visited products with the most recently visited item first.
- Returning to the homepage displays those 3 products in a 4-column desktop / 2-column mobile grid.
- Clearing `velora_recently_viewed` and reloading hides the entire section cleanly.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Application -> Local Storage -> http://127.0.0.1:9292
Key:   velora_recently_viewed
Value: [{"handle":"velora-wool-trench","title":"VELORA Wool Trench","price":"$240.00",...}, ...]
```
In DevTools → **Elements**, `<section class="velora-recent" ...>` has its `hidden` attribute removed when items exist, and re-added when `localStorage.clear()` is run.

#### 4. 40-Minute Solo Practice Challenge
Build a **Promotional Split Banner** (`sections/velora-promo-banner.liquid`) with 2 side-by-side cards (e.g., `"New Outerwear"` and `"Weekend Essentials"`) that each accept an image, badge text, heading, and link via section blocks.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

Create `sections/velora-promo-banner.liquid` with this complete code:

```liquid
<section class="velora-promo-split page-width">
  <div class="velora-promo-split__grid">
    {% for block in section.blocks %}
      <a
        href="{{ block.settings.link | default: '#' }}"
        class="velora-promo-card"
        {{ block.shopify_attributes }}
      >
        <div class="velora-promo-card__media">
          {% if block.settings.image != blank %}
            {{ block.settings.image | image_url: width: 1000 | image_tag: loading: 'lazy', class: 'velora-promo-card__img' }}
          {% else %}
            {{ 'lifestyle-1' | placeholder_svg_tag: 'velora-promo-card__img placeholder-svg' }}
          {% endif %}
          <div class="velora-promo-card__scrim" aria-hidden="true"></div>
        </div>
        <div class="velora-promo-card__content">
          {% if block.settings.badge != blank %}
            <span class="velora-promo-card__badge">{{ block.settings.badge | escape }}</span>
          {% endif %}
          <h3 class="velora-promo-card__heading">{{ block.settings.heading | escape }}</h3>
        </div>
      </a>
    {% endfor %}
  </div>
</section>

{% stylesheet %}
  .velora-promo-split { padding-block: 3rem; }
  .velora-promo-split__grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem;
  }
  @media (max-width: 749px) {
    .velora-promo-split__grid { grid-template-columns: 1fr; }
  }
  .velora-promo-card {
    position: relative;
    display: flex;
    align-items: flex-end;
    min-height: 24rem;
    border-radius: 8px;
    overflow: hidden;
    text-decoration: none;
    color: #ffffff;
  }
  .velora-promo-card__media,
  .velora-promo-card__scrim {
    position: absolute;
    inset: 0;
  }
  .velora-promo-card__img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.35s ease;
  }
  .velora-promo-card:hover .velora-promo-card__img { transform: scale(1.03); }
  .velora-promo-card__scrim { background: linear-gradient(to top, rgba(0, 0, 0, 0.65), transparent 60%); }
  .velora-promo-card__content { position: relative; z-index: 2; padding: 1.75rem; }
  .velora-promo-card__badge {
    display: inline-block;
    margin-bottom: 0.5rem;
    padding: 0.25rem 0.6rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    background: rgba(255, 255, 255, 0.2);
    border-radius: 999px;
  }
  .velora-promo-card__heading { margin: 0; font-size: 1.5rem; }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Promo Split Banner",
  "blocks": [
    {
      "type": "promo_card",
      "name": "Promo Card",
      "limit": 2,
      "settings": [
        { "type": "image_picker", "id": "image", "label": "Image" },
        { "type": "text", "id": "badge", "label": "Badge", "default": "SEASONAL EDIT" },
        { "type": "text", "id": "heading", "label": "Heading", "default": "New Outerwear" },
        { "type": "url", "id": "link", "label": "Link" }
      ]
    }
  ],
  "presets": [
    {
      "name": "VELORA Promo Split Banner",
      "blocks": [
        { "type": "promo_card", "settings": { "heading": "New Outerwear" } },
        { "type": "promo_card", "settings": { "heading": "Weekend Essentials" } }
      ]
    }
  ]
}
{% endschema %}
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Leaving the section visible with an empty heading when `localStorage` is empty (for first-time visitors).  
  **Fix:** Start the `<section>` with the `hidden` attribute and only set `section.hidden = false` when `items.length > 0`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `layout/theme.liquid`, `sections/velora-recently-viewed.liquid`, and `sections/velora-promo-banner.liquid`.
2. **Empty-State Test:** Open **DevTools (`F12`) → Application → Local Storage → your store origin**, delete `velora_recently_viewed`, reload the homepage, and confirm `[data-recently-viewed]` stays `hidden`.
3. **Deduplication & Order Test:** Visit Product A → Product B → Product A again, then inspect `velora_recently_viewed` in **Application → Local Storage**. Confirm Product A appears only once and is at index `0` (first).
4. **Responsive Grid Check:** Return to the homepage and verify 4 columns on `1440px` desktop and 2 columns on `375px` mobile.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** "Recently Viewed" sections lift returning-session conversion by reminding shoppers of items they liked—and building it with `localStorage` instead of a paid app keeps the store fast and free of extra monthly scripts.
- **3-Question Quick Quiz:**
  1. Why do we guard the tracking script in `layout/theme.liquid` with `{% if template.name == 'product' %}`?
  2. Why should `sections/velora-recently-viewed.liquid` start with the `hidden` HTML attribute?
  3. How does `.filter((item) => item.handle !== current.handle)` followed by `list.unshift(current)` keep the recently viewed list clean?

<details>
<summary>Check Quiz Answers</summary>

1. So the script only runs on Product pages where the `product` Liquid object is guaranteed to exist.
2. So first-time visitors with an empty `localStorage` array never see an awkward blank section or orphaned heading.
3. It removes any previous entry for the current product (preventing duplicates) and places the current product at index `0` (most recent first).

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `velora-promo-banner` split layout renders cleanly and `velora-recently-viewed` displays visited products. | Visit 2+ products, return to homepage at `1280px`, and verify Recently Viewed cards. |
| Mobile (`375px`) | Promo banner stacks split panels cleanly and Recently Viewed cards scroll/stack without overflow at `375px`. | Inspect both sections at `375px` in DevTools. |
| Edge / Error Case: Empty `localStorage` (`velora_recently_viewed`) or duplicate product visits | Section hides completely when `localStorage` is empty and never stores duplicate product handles. | Clear `localStorage` in DevTools, reload homepage, and verify section is hidden; revisit same product twice and check array length. |

```bash
git status
git add .
git commit -m "Day 46: build promo banner and localStorage recently viewed section"
```

#### 6. End-of-Day Checklist
- [ ] Product visits are saved to `localStorage` (`velora_recently_viewed`) without duplicates.
- [ ] Built `sections/velora-recently-viewed.liquid` and verified it hides when empty.
- [ ] Built `sections/velora-promo-banner.liquid` split banner.

---

### Day 47 — Custom Footer, Policy Links & Shopify Markets Currency Selector

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study `shop.policies`, `localization.available_countries`, and Shopify's `{% form 'localization' %}` tag.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Localization Form* and *Markets* theme docs.
- **01:00–02:40 (100m) — Build:** Enable a 2nd Market in Shopify Admin, then build `sections/velora-footer.liquid` and wire it into `sections/footer-group.json`.
- **02:40–03:20 (40m) — Solo Practice:** Add a compact newsletter signup block inside the footer's brand column and style the footer with dark `#111111` background and `#E5E5E5` text.
- **03:20–03:45 (25m) — Debug & Test:** Switch country/currency in the footer dropdown and verify product prices update across the storefront.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 47 work.

**Files & Tools Needed Today:**
- **Theme files:** `sections/velora-footer.liquid` (create), `sections/footer-group.json` (edit via Theme Editor)
- **Shopify Admin:** **Settings → Markets** (enable 2+ countries), **Settings → Policies** (save Refund/Privacy policies), **Customize → Footer**
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (`F12`)
- **Docs URL:** https://shopify.dev/docs/api/liquid/objects/localization

#### 1. Plain-English Explanation & Key Terms Glossary
A trustworthy fashion store footer needs 3 things:
1. **Navigation columns** (Shop, Support, About).
2. **Policy links** (`shop.policies`—Refund, Privacy, Terms—automatically pulled from Shopify Admin).
3. **Country / Currency Selector (Shopify Markets):** Using `{% form 'localization' %}`, shoppers can switch between USD, EUR, CAD, etc., and Shopify updates every price and currency symbol across the site automatically!

**Key Terms Glossary:**
- **`shop.policies`:** Liquid array of store policies configured under **Shopify Admin → Settings → Policies**.
- **`{% form 'localization' %}`:** Special Shopify form tag that submits `country_code` (or `locale_code`) to switch the active Market currency/language.
- **`localization.available_countries`:** Liquid list of countries enabled in **Settings → Markets**.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Select Country in #VeloraCountrySelect] ──► [Submit {% form 'localization' %}]
                                                       │
[Shopify Markets] ──► [Reloads Page with Updated Currency & Language]
```
Think of `{% form 'localization' %}` like a currency-exchange booth built into the store's footer. When a shopper picks Canada (`CAD`) or France (`EUR`) from the dropdown, Shopify reloads the page and automatically converts every price tag and policy link across the entire storefront.

#### 2. Real Example / Code / Exact Clicks
**VELORA Footer (`sections/velora-footer.liquid`):**
```liquid
<footer class="velora-footer">
  <div class="page-width velora-footer__grid">
    <div class="velora-footer__brand">
      <h3>{{ shop.name | escape }}</h3>
      <p>{{ section.settings.tagline | escape }}</p>
    </div>

    {% for block in section.blocks %}
      <div class="velora-footer__col" {{ block.shopify_attributes }}>
        <h4>{{ block.settings.heading | escape }}</h4>
        <ul role="list">
          {% for link in block.settings.menu.links %}
            <li><a href="{{ link.url }}">{{ link.title | escape }}</a></li>
          {% endfor %}
        </ul>
      </div>
    {% endfor %}
  </div>

  <div class="page-width velora-footer__bottom">
    <div class="velora-footer__policies">
      <span>&copy; {{ 'now' | date: '%Y' }} {{ shop.name | escape }}</span>
      {% for policy in shop.policies %}
        {% if policy != blank %}
          <a href="{{ policy.url }}">{{ policy.title | escape }}</a>
        {% endif %}
      {% endfor %}
    </div>

    {% if localization.available_countries.size > 1 %}
      {% form 'localization', id: 'VeloraCountryForm' %}
        <label for="VeloraCountrySelect" class="visually-hidden">Country/Currency</label>
        <select id="VeloraCountrySelect" name="country_code" class="velora-country-select" onchange="this.form.submit()">
          {% for country in localization.available_countries %}
            <option value="{{ country.iso_code }}" {% if country.iso_code == localization.country.iso_code %}selected{% endif %}>
              {{ country.name }} ({{ country.currency.iso_code }} {{ country.currency.symbol }})
            </option>
          {% endfor %}
        </select>
      {% endform %}
    {% endif %}
  </div>
</footer>

{% stylesheet %}
  .velora-footer { background: #111111; color: #e5e5e5; padding-block: 3.5rem 2rem; }
  .velora-footer a { color: #e5e5e5; text-decoration: none; }
  .velora-footer a:hover { text-decoration: underline; }
  .velora-footer__grid { display: grid; grid-template-columns: 1.5fr repeat(auto-fit, minmax(160px, 1fr)); gap: 2rem; padding-bottom: 2.5rem; border-bottom: 1px solid #2b2b2b; }
  .velora-footer__col ul { list-style: none; padding: 0; margin: 0; display: grid; gap: 0.5rem; }
  .velora-footer__bottom { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 1rem; padding-top: 1.5rem; font-size: 0.875rem; }
  .velora-footer__policies { display: flex; flex-wrap: wrap; gap: 1rem; }
  .velora-country-select { background: #1c1c1c; color: #ffffff; border: 1px solid #3a3a3a; padding: 0.5rem 0.75rem; border-radius: 4px; min-height: 44px; }
  @media (max-width: 749px) { .velora-footer__grid { grid-template-columns: 1fr; } }
{% endstylesheet %}

{% schema %}
{
  "name": "VELORA Footer",
  "settings": [
    { "type": "text", "id": "tagline", "label": "Brand tagline", "default": "Thoughtfully crafted essentials for everyday wear." }
  ],
  "blocks": [
    {
      "type": "link_column",
      "name": "Link column",
      "limit": 4,
      "settings": [
        { "type": "text", "id": "heading", "label": "Column heading", "default": "Shop" },
        { "type": "link_list", "id": "menu", "label": "Menu" }
      ]
    }
  ],
  "presets": [{ "name": "VELORA Footer" }]
}
{% endschema %}
```

**Line-by-Line Plain-English Walkthrough:**
- `{% for block in section.blocks %}`: Loops through up to 4 merchant-configured link columns (such as *Shop*, *Support*, *Company*).
- `{{ 'now' | date: '%Y' }}`: Dynamically outputs the current 4-digit year for the copyright notice so you never have to update it every January.
- `{% for policy in shop.policies %}`: Automatically pulls Refund, Privacy, and Terms links from Shopify Admin without hardcoding URLs.
- `{% if localization.available_countries.size > 1 %}`: Hides the country/currency selector if the store only sells to 1 country.
- `{% form 'localization', id: 'VeloraCountryForm' %}`: Generates Shopify's hidden form inputs needed to switch the active Market.
- `name="country_code" ... onchange="this.form.submit()"`: Immediately submits the form as soon as a shopper picks a new country from the dropdown.
- `{% if country.iso_code == localization.country.iso_code %}selected{% endif %}`: Keeps the shopper's currently active country pre-selected in the dropdown.
- `grid-template-columns: 1.5fr repeat(auto-fit, minmax(160px, 1fr))`: Gives the brand column slightly more width than the link columns and wraps them automatically as needed.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. In **Shopify Admin → Settings → Markets**, click **Create market** (or activate an existing International/Canada market) so at least 2 countries/currencies are active and `localization.available_countries.size > 1`.
2. In **Shopify Admin → Settings → Policies**, ensure at least Refund Policy and Privacy Policy have content saved so `shop.policies` renders links.
3. Create `sections/velora-footer.liquid` and paste the complete code from Section 2 above.
4. Run `shopify theme dev`, open **Customize → Footer** (which edits `sections/footer-group.json`), click **Add section → VELORA Footer**, add 2–3 **Link column** blocks (`Shop`, `Support`), and click **Save**.
5. Test switching `#VeloraCountrySelect` in the storefront preview.

**Expected Output / How to Verify It Worked:**
- The footer displays brand tagline, link columns, current year copyright, and active store policies.
- Switching `#VeloraCountrySelect` submits the localization form and updates all storefront prices to the selected Market's currency.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Network (after changing #VeloraCountrySelect to Canada)
POST /localization   302 Found -> Redirect to /?country=CA
```
All product prices on the page update to `CA$` (or the selected Market's currency), and the footer's policy links (`Refund policy`, `Privacy policy`) render from `shop.policies`.

#### 4. 40-Minute Solo Practice Challenge
Add a compact newsletter form (`{% form 'customer' %}`) inside `.velora-footer__brand` so shoppers can subscribe right from the footer on any page.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Inside `.velora-footer__brand` in `sections/velora-footer.liquid`, add the compact `customer` form right after `<p>{{ section.settings.tagline | escape }}</p>`:

```liquid
      {% form 'customer', class: 'velora-footer__newsletter' %}
        <input type="hidden" name="contact[tags]" value="newsletter">
        <label for="VeloraFooterEmail-{{ section.id }}" class="visually-hidden">Email address</label>
        <div class="velora-footer__newsletter-row">
          <input
            id="VeloraFooterEmail-{{ section.id }}"
            type="email"
            name="contact[email]"
            placeholder="Email address"
            autocomplete="email"
            required
          >
          <button type="submit">Join</button>
        </div>
        {% if form.posted_successfully? %}
          <p class="velora-footer__note" role="status">Subscribed!</p>
        {% endif %}
      {% endform %}
```

2. Add these styles inside `{% stylesheet %} ... {% endstylesheet %}`:

```css
  .velora-footer__newsletter { margin-top: 1rem; max-width: 20rem; }
  .velora-footer__newsletter-row { display: flex; gap: 0.5rem; }
  .velora-footer__newsletter-row input {
    flex: 1;
    min-height: 44px;
    padding: 0.5rem 0.75rem;
    background: #1c1c1c;
    color: #ffffff;
    border: 1px solid #3a3a3a;
    border-radius: 4px;
  }
  .velora-footer__newsletter-row button {
    min-height: 44px;
    padding: 0 1rem;
    background: #ffffff;
    color: #111111;
    border: 0;
    border-radius: 4px;
    font-weight: 600;
    cursor: pointer;
  }
  .velora-footer__note { margin: 0.5rem 0 0; font-size: 0.875rem; color: #86efac; }
```

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Currency dropdown doesn't appear on your dev store.  
  **Fix:** Shopify hides `localization.available_countries` if you only have 1 Market enabled. Enable a second Market in **Settings → Markets**.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **CLI Check:** Run `shopify theme check` and confirm zero errors in `sections/velora-footer.liquid`.
2. **Markets Dropdown Check:** On `shopify theme dev`, scroll to the footer and confirm `#VeloraCountrySelect` is visible. Switch to a second country (e.g., Canada `CAD $`) and confirm the page reloads with `/en-ca` (or updated currency symbols on product prices).
3. **Policy Links Check:** Click each rendered policy link (`Refund policy`, `Privacy policy`) and confirm it opens a populated policy page instead of a 404.
4. **Mobile Stack Check:** In **DevTools (`F12`)** at `375px`, confirm `.velora-footer__grid` stacks into 1 clean column with `>= 44px` tall select/input controls.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** International brands expanding with Shopify Markets need a working country/currency selector and legally required `shop.policies` links in the footer; getting this right out of the box avoids compliance headaches and checkout currency surprises.
- **3-Question Quick Quiz:**
  1. Why might `#VeloraCountrySelect` not render at all on a brand-new development store?
  2. What does `{% form 'localization' %}` with `name="country_code"` do when submitted?
  3. Why use `{% for policy in shop.policies %}` instead of hardcoding `/policies/refund-policy`?

<details>
<summary>Check Quiz Answers</summary>

1. `localization.available_countries.size > 1` is `false` until at least two Markets/countries are enabled in **Settings → Markets**.
2. It switches the shopper's active Shopify Market country and currency across the entire storefront.
3. It dynamically renders only the policies actually populated in **Admin → Settings → Policies**, using locale-aware URLs.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `sections/velora-footer.liquid` renders dynamic menu columns, `shop.policies` links, and Shopify Markets selector. | Switch country/currency in `{% form 'localization' %}` at `1280px` and verify prices update. |
| Mobile (`375px`) | Footer columns stack cleanly and localization `<select>` / submit button remain `>= 44px` tall at `375px`. | Inspect footer and currency selector at `375px` in DevTools. |
| Edge / Error Case: Store with only 1 market/currency or missing footer menu | Empty menu columns are skipped safely and single-market stores do not render a broken selector. | Unassign one footer linklist in Theme Editor and verify clean layout without Liquid errors. |

```bash
git status
git add .
git commit -m "Day 47: build velora-footer with policies and Markets currency selector"
```

#### 6. End-of-Day Checklist
- [ ] Built `sections/velora-footer.liquid` with dynamic menu columns and `shop.policies`.
- [ ] Integrated Shopify Markets `{% form 'localization' %}` currency/country selector and verified price switching.

---

### Day 48 — Figma-to-Shopify Spacing, Typography Scale & Contrast Polish

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Study CSS design tokens (`:root`), fluid typography with `clamp()`, and WCAG AA color contrast ratios (`4.5:1` normal text, `3:1` large text).
- **00:40–01:00 (20m) — Official Docs:** Review web.dev's *Color Contrast* and *Fluid Typography* guides.
- **01:00–02:40 (100m) — Build:** Create `assets/velora-tokens.css`, load it in `layout/theme.liquid`, and unify section padding and heading sizes across VELORA sections.
- **02:40–03:20 (40m) — Solo Practice:** Test `375px`, `768px`, and `1440px` viewports in DevTools and verify zero horizontal overflow (`scrollWidth <= innerWidth`).
- **03:20–03:45 (25m) — Debug & Test:** Inspect every section in Chrome DevTools → **Elements → Accessibility** to verify contrast >= `4.5:1`.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Day 48 work.

**Files & Tools Needed Today:**
- **Theme files:** `assets/velora-tokens.css` (create), `layout/theme.liquid` (edit `<head>`), plus any `sections/velora-*.liquid` with low-contrast text
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Console**, **Elements → Contrast**, **Device Toolbar**)
- **Docs URL:** https://web.dev/articles/color-and-contrast-accessibility

#### 1. Plain-English Explanation & Key Terms Glossary
The difference between an "okay" theme and a **$1,500 custom theme** is **visual consistency**:
- **Spacing Scale:** Instead of random margins (`13px`, `27px`, `42px`), use CSS variables (`--velora-space-section: clamp(2.5rem, 5vw, 5rem)`).
- **Typography Scale:** Consistent `clamp()` sizes so headings scale smoothly from mobile to desktop without jerky jumps.
- **WCAG AA Contrast:** Text must have at least a **4.5:1** contrast ratio against its background (e.g., never put light grey `#999` text on a white `#FFF` background).

**Key Terms Glossary:**
- **Design Tokens (`:root` CSS Variables):** Named reusable values for colors, spacing, and font sizes shared across the entire theme.
- **`clamp(min, preferred, max)`:** CSS function that scales a value fluidly with viewport width (`vw`) while clamping it between safe minimum and maximum limits.
- **WCAG AA (`4.5:1`):** Web Content Accessibility Guidelines standard ensuring text is legible for users with low vision.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[assets/velora-tokens.css (:root variables)] ──► [clamp() Fluid Type & Spacing]
                                                         │
[DevTools Contrast & scrollWidth Audit] ◄────────────────┘ ──► [Zero Overflow + >= 4.5:1 Contrast]
```
Design tokens (`--velora-space-section`, `--velora-ink-muted`) are like a house's official paint swatches and ruler measurements. Instead of guessing random pixel sizes on every page, every section dips into the exact same paint cans—and `clamp()` smoothly stretches or shrinks the font size like an elastic band between phone and desktop.

#### 2. Real Example / Code / Exact Clicks
Add VELORA design tokens to `assets/velora-tokens.css` and link it in `layout/theme.liquid` inside `<head>`:
```liquid
{{ 'velora-tokens.css' | asset_url | stylesheet_tag }}
```
```css
:root {
  --velora-bg: #ffffff;
  --velora-surface: #f7f5f2;
  --velora-ink: #141414;
  --velora-ink-muted: #525252; /* Passes WCAG AA 4.5:1 on #ffffff */
  --velora-accent: #1c1917;
  --velora-space-section: clamp(2.5rem, 5vw, 5rem);
  --velora-h1: clamp(2rem, 4.5vw, 3.5rem);
  --velora-h2: clamp(1.5rem, 3vw, 2.25rem);
}

:focus-visible {
  outline: 2px solid var(--velora-ink);
  outline-offset: 2px;
}
```

**Line-by-Line Plain-English Walkthrough:**
- `{{ 'velora-tokens.css' | asset_url | stylesheet_tag }}`: Generates the `<link rel="stylesheet">` tag pointing to Shopify's CDN URL for `velora-tokens.css`.
- `:root { ... }`: Defines global CSS custom properties available to every section and snippet on the page.
- `--velora-ink-muted: #525252`: A dark-enough grey that passes WCAG AA `4.5:1` contrast against `#ffffff` (unlike `#999999`, which fails).
- `clamp(2.5rem, 5vw, 5rem)`: Sets section padding to `5%` of the viewport width, never shrinking below `2.5rem` on phones or growing past `5rem` on huge monitors.
- `:focus-visible`: Draws a crisp `2px` outline around buttons and links *only* when navigated via keyboard (`Tab`), keeping mouse clicks clean.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Create `assets/velora-tokens.css` with the CSS variables above.
2. Open `layout/theme.liquid` and add `{{ 'velora-tokens.css' | asset_url | stylesheet_tag }}` right before `</head>`. Save.
3. Inspect every homepage section in Chrome DevTools → **Elements → Accessibility / Contrast** (click the color swatch in the Styles pane to view the contrast ratio) and replace any text color lighter than `#595959` on white with `var(--velora-ink-muted)`.
4. Run `document.documentElement.scrollWidth <= window.innerWidth` in **DevTools → Console** at `375px`, `768px`, and `1440px`.

**Expected Output / How to Verify It Worked:**
- `velora-tokens.css` loads with HTTP `200` in Network tab.
- Running `document.documentElement.scrollWidth <= window.innerWidth` in Console returns `true` at `375px`, `768px`, and `1440px`.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Browser DevTools -> Console (tested at 375px, 768px, 1440px)
> document.documentElement.scrollWidth <= window.innerWidth
< true
```
In DevTools → **Elements → Styles**, clicking the color swatch on muted text displays `Contrast ratio: 7.0:1 (AA ✓, AAA ✓)` and **Network** shows `velora-tokens.css` `200 OK`.

#### 4. 40-Minute Solo Practice Challenge
Use Chrome DevTools **Device Toolbar** at `375px`, `768px`, and `1440px` to audit every homepage section, fixing any overflowing text, clipped buttons, or uneven vertical spacing.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. In Chrome DevTools (`F12`), toggle **Device Toolbar** (`Ctrl+Shift+M`) and test `375px`, `768px`, and `1440px`.
2. Paste this quick helper into **DevTools → Console** at each width to find any element wider than the viewport:

```javascript
Array.from(document.querySelectorAll('*'))
  .filter((el) => el.getBoundingClientRect().right > window.innerWidth + 1)
  .map((el) => ({ tag: el.tagName, class: el.className, right: el.getBoundingClientRect().right }));
```

3. If any grid/flex item or section overflows horizontally, add these universal safety rules to `assets/velora-tokens.css`:

```css
.velora-carousel__item,
.velora-collection-card,
.velora-hero__content {
  min-width: 0;
}

img,
video,
svg {
  max-width: 100%;
}
```

4. Re-run the Console check at `375px`, `768px`, and `1440px` until the returned array is `[]` and `document.documentElement.scrollWidth <= window.innerWidth` returns `true`.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** White text over a bright hero photo becomes unreadable.  
  **Fix:** Ensure `.velora-hero__scrim` has at least `0.35` dark overlay opacity.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Asset Load Check:** In **DevTools → Network** (filter by `velora-tokens`), reload the page and confirm `velora-tokens.css` returns HTTP `200`.
2. **Overflow Check:** At `375px`, `768px`, and `1440px` in **Device Toolbar**, run `document.documentElement.scrollWidth <= window.innerWidth` in **Console** and confirm it returns `true` at all three widths.
3. **Contrast Check:** In **Elements → Styles**, click any muted text's color square to open Chrome's Contrast Ratio checker and confirm `>= 4.5` (green checkmark).
4. **CLI Check:** Run `shopify theme check` and verify `0` errors.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** Designers and brand founders notice immediately when spacing, font scaling, or text contrast feels inconsistent; a centralized `tokens.css` file with `clamp()` scales and WCAG AA contrast makes a custom theme look like a \$5,000 agency build.
- **3-Question Quick Quiz:**
  1. What is the minimum WCAG AA contrast ratio for normal body text against its background?
  2. How does CSS `clamp(2.5rem, 5vw, 5rem)` prevent both cramped mobile spacing and oversized desktop gaps?
  3. Why is `:focus-visible` preferred over removing outlines (`outline: none`) or using `:focus`?

<details>
<summary>Check Quiz Answers</summary>

1. `4.5:1` (and `3:1` for large text).
2. It scales fluidly with `5vw` while clamping between a `2.5rem` minimum on small screens and a `5rem` maximum on wide monitors.
3. `:focus-visible` shows a clear keyboard focus ring when navigating with `Tab` without showing distracting focus boxes on mouse clicks.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | `assets/velora-tokens.css` applies consistent spacing, typography scale, and `:focus-visible` outlines at `1440px`. | Inspect headings, buttons, and `:focus-visible` rings across sections at `1440px`. |
| Mobile (`375px`) | Zero horizontal scroll at `375px` and `768px`, with fluid typography remaining legible. | Run `document.documentElement.scrollWidth <= window.innerWidth` at `375px` and `768px`. |
| Edge / Error Case: Low-contrast text/button combinations or missing `:focus-visible` | All text and interactive controls meet WCAG AA contrast (`>= 4.5:1` body, `>= 3:1` large/UI). | Audit contrast ratios in DevTools Accessibility/Lighthouse panel. |

```bash
git status
git add .
git commit -m "Day 48: add velora-tokens.css spacing, typography, and contrast polish"
```

#### 6. End-of-Day Checklist
- [ ] Created `assets/velora-tokens.css` with spacing, type, `:focus-visible`, and WCAG-safe colors.
- [ ] Verified zero horizontal scroll on `375px`, `768px`, and `1440px` viewports.

---

### Day 49 — Week 07 Review: Accessibility QA (Keyboard, Landmarks & Screen Readers)

#### 0. 4-Hour Daily Schedule
- **00:00–00:40 (40m) — Learn:** Review WCAG landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), Skip-to-content links, heading hierarchy (`h1` → `h2` → `h3`), and `:focus-visible`.
- **00:40–01:00 (20m) — Official Docs:** Read Shopify's *Theme Accessibility Checklist*.
- **01:00–02:40 (100m) — Build:** Add the Skip-to-content link in `layout/theme.liquid`, verify landmarks, and run Chrome Lighthouse Accessibility audits fixing every flagged item.
- **02:40–03:20 (40m) — Solo Practice:** Test 10 minutes with Windows Narrator (`Win + Ctrl + Enter`) or Mac VoiceOver (`Cmd + F5`) navigating header, mega menu, and product carousel.
- **03:20–03:45 (25m) — Debug & Test:** Complete a full mouse-free keyboard pass (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`) from top to bottom.
- **03:45–04:00 (15m) — Document & Git Commit:** Run `shopify theme check` and commit Week 07.

**Files & Tools Needed Today:**
- **Theme files:** `layout/theme.liquid` (edit), `assets/velora-tokens.css` (edit), `sections/velora-header.liquid` (audit)
- **CLI & Browser:** `shopify theme dev`, `shopify theme check`, Chrome DevTools (**Lighthouse → Accessibility**), Windows Narrator (`Win + Ctrl + Enter`) or macOS VoiceOver (`Cmd + F5`)
- **Docs URL:** https://shopify.dev/docs/storefronts/themes/best-practices/accessibility

#### 1. Plain-English Explanation & Key Terms Glossary
Today is **Quality Assurance Day**. Accessibility isn't optional—it protects merchants from lawsuits and increases conversion for *everyone*. You will test the entire VELORA homepage using **only your keyboard** (no mouse!).

**Key Terms Glossary:**
- **Skip Link:** Hidden-until-focused link (`Skip to content`) that lets keyboard users jump past the header straight to `#MainContent`.
- **ARIA Landmarks:** Semantic regions (`<header>`, `<nav aria-label="...">`, `<main id="MainContent">`, `<footer>`) used by screen readers to jump around a page.
- **`:focus-visible`:** CSS pseudo-class that shows a clear focus ring for keyboard users without showing ugly rings on mouse clicks.

#### 1b. Visual Flow & "Explain Like I'm 10" Mental Model
```text
[Press Tab on Page Load] ──► ["Skip to content" Link Appears] ──► [Jumps to #MainContent]
                                                                          │
[Lighthouse Accessibility Audit] ──► [Checks Landmarks, Labels, Alt, Contrast] ──► [Score 95-100]
```
A **Skip link** is like an express elevator button for keyboard users: instead of pressing `Tab` 25 times to walk past every menu link in the header, one press of `Tab` + `Enter` teleports them straight to `#MainContent`.

#### 2. Real Example / Code / Exact Clicks
1. Add a **Skip to content** link as the very first element inside `<body>` in `layout/theme.liquid`:
   ```liquid
   <a class="visually-hidden skip-to-content-link" href="#MainContent">Skip to content</a>
   ```
2. Verify landmarks: `<header>`, `<nav aria-label="...">`, `<main id="MainContent">`, `<footer>`.
3. Press `Tab` repeatedly from the top of the page:
   - Can you see a clear **focus outline** on every link, button, and input?
   - Can you open the Mega Menu, Search Dialog, and FAQ `<details>` with `Enter`/`Space` and close dialogs with `Escape`?

**Line-by-Line Plain-English Walkthrough:**
- `class="visually-hidden skip-to-content-link"`: Hides the skip link visually for mouse users while keeping it readable to screen readers and focusable via `Tab`.
- `href="#MainContent"`: Jumps keyboard focus straight to `<main id="MainContent">` when pressed, saving keyboard users from tabbing through 20 header links on every page load.
- `<nav aria-label="...">`: Distinguishes multiple `<nav>` regions (e.g., `"Main navigation"` vs. `"Mobile navigation"`) for screen readers.

#### 3. Step-by-Step Build in VELORA + Expected Output
1. Open `layout/theme.liquid`, verify `<a class="visually-hidden skip-to-content-link" href="#MainContent">Skip to content</a>` is the first child inside `<body>`, and verify `<main id="MainContent" role="main" tabindex="-1">` wraps `{{ content_for_layout }}`.
2. In `assets/velora-tokens.css`, ensure `.skip-to-content-link:focus` becomes visible when focused:
   ```css
   .skip-to-content-link:focus {
     position: fixed;
     top: 0.75rem;
     left: 0.75rem;
     z-index: 100;
     width: auto;
     height: auto;
     clip: auto;
     padding: 0.75rem 1rem;
     background: #141414;
     color: #ffffff;
     text-decoration: none;
   }
   ```
3. Open **Chrome DevTools → Lighthouse**, check **Accessibility**, select **Mobile** (and then **Desktop**), and click **Analyze page load** on your `shopify theme dev` URL.
4. Fix every flagged issue (missing `<label>`, missing `alt`, low contrast, skipped heading levels) and re-run Lighthouse.

**Expected Output / How to Verify It Worked:**
- Pressing `Tab` once on page load reveals `"Skip to content"`.
- **Lighthouse Accessibility score is 95–100** on the VELORA homepage.

#### 3b. Exact Expected Terminal / Browser Output
```text
# Chrome DevTools -> Lighthouse Report (Mobile & Desktop)
Accessibility: 98 / 100  (Passed audits: aria-allowed-attr, button-name, color-contrast, image-alt, landmark-one-main)
```
Pressing `Tab` once immediately after loading `http://127.0.0.1:9292` displays the high-contrast `Skip to content` pill in the top-left corner (`#141414` background, `#ffffff` text).

#### 4. 40-Minute Solo Practice Challenge
Use Windows Narrator (`Win + Ctrl + Enter`) or Mac VoiceOver (`Cmd + F5`) for 10 minutes and navigate your homepage header and product carousel with your eyes closed. Note and fix any confusing or unlabeled announcements.

<details>
<summary>Step-by-Step Solution (Try on your own for 40 minutes first!)</summary>

1. Turn on **Narrator** (`Win + Ctrl + Enter` on Windows) or **VoiceOver** (`Cmd + F5` on macOS) and press `Tab` from the top of your `shopify theme dev` homepage.
2. Listen for these 4 common announcements and apply the exact fixes if any are unclear:
   - **Cart link announces `"button 0"` instead of `"Cart, 0 items"`:** Update the cart link in `sections/velora-header.liquid` to:
     ```liquid
     <a href="{{ routes.cart_url }}" class="velora-icon-btn" aria-label="Cart ({{ cart.item_count }} items)">
       <span aria-hidden="true">🛍</span> <span data-cart-count>{{ cart.item_count }}</span>
     </a>
     ```
   - **Decorative emojis (`☰`, `🔍`, `✕`, `+`) are read aloud as `"trigram for heaven"` or `"magnifying glass"`:** Wrap emojis in `<span aria-hidden="true">...</span>` and ensure the `<button>` has `aria-label="..."` or a `.visually-hidden` label.
   - **Product Carousel announces `"list"` with no section name:** Add `aria-label="{{ section.settings.heading | escape }}"` to `<div class="velora-carousel__track" role="list">` in `sections/velora-product-carousel.liquid`.
3. Turn off the screen reader (`Win + Ctrl + Enter` or `Cmd + F5`), run `shopify theme check`, and commit Week 07 to Git.

</details>

#### 5. Common Beginner Mistakes & Fixes
- **Mistake:** Writing `outline: none;` in CSS to hide focus rings.  
  **Fix:** Never remove focus outlines! Use `:focus-visible { outline: 2px solid #141414; outline-offset: 2px; }`.

#### 5b. Step-by-Step Testing & Debugging Guide
1. **Skip Link Test:** Load the homepage, press `Tab` once, and confirm `"Skip to content"` appears in the top-left corner; press `Enter` and confirm focus moves to `#MainContent`.
2. **Lighthouse Audit:** Run **DevTools → Lighthouse → Accessibility** on both Mobile and Desktop and confirm a score of `95–100`.
3. **Mouse-Free Keyboard Pass:** Tab from header → mega menu → search modal → hero CTA → newsletter → footer country select, confirming every control is reachable and has a visible focus ring.
4. **CLI & Git Check:** Run `shopify theme check` (`0` errors) and `git status` before committing Week 07.

#### 5c. Quick Self-Test Quiz & Real-World Client Context
- **Why Clients Pay For This:** E-commerce accessibility lawsuits are common in the US and EU, and enterprise clients explicitly require a 95+ Lighthouse Accessibility score and full keyboard/screen-reader support before launch sign-off.
- **3-Question Quick Quiz:**
  1. What is the purpose of `<a class="visually-hidden skip-to-content-link" href="#MainContent">` at the top of `<body>`?
  2. Why should decorative emojis (like `🛍` or `☰`) inside icon buttons be wrapped in `<span aria-hidden="true">`?
  3. Which four semantic landmark tags help screen-reader users jump directly to key regions of a Shopify page?

<details>
<summary>Check Quiz Answers</summary>

1. It lets keyboard and screen-reader users bypass all header navigation links and jump straight to `#MainContent` with one `Tab` + `Enter`.
2. So screen readers don't read literal Unicode names like `"trigram for heaven"` aloud, relying instead on the button's `aria-label` or `.visually-hidden` text.
3. `<header>`, `<nav aria-label="...">`, `<main id="MainContent">`, and `<footer>`.

</details>

#### 5d. Edge-Case Matrix & "Before You Commit" Check

| Scenario | Expected Behavior | How to Test |
| :--- | :--- | :--- |
| Desktop (`1280px+`) | Full keyboard-only navigation (`Tab`, `Shift+Tab`, `Enter`, `Escape`) works from skip link through footer. | Unplug/ignore mouse and tab through header, search, sections, and footer at `1280px`. |
| Mobile (`375px`) | Mobile drawer, search, and footer landmarks remain keyboard/screen-reader navigable at `375px`. | Run Lighthouse Accessibility audit on mobile/desktop and confirm score `>= 95`. |
| Edge / Error Case: Duplicate landmark IDs, missing `<main>`, or focus trap leaks | Only one `<main>`, valid heading hierarchy (`h1` -> `h2`), and zero focus traps outside open `<dialog>`. | Check DOM landmarks and run Lighthouse Accessibility + `shopify theme check`. |

```bash
git status
git add .
git commit -m "Day 49: complete Week 7 accessibility QA and Lighthouse audit"
```

#### 6. End-of-Day Checklist
- [ ] Full keyboard-only navigation works from header to footer.
- [ ] Lighthouse Accessibility score is 95+ on the VELORA homepage.
- [ ] Week 07 committed and pushed to GitHub.
