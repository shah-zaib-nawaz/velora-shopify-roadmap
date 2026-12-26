# VELORA Theme Starter (Phases 03–06 · Weeks 4–13)

1. Clone Shopify's official **Horizon** theme:
   ```bash
   git clone https://github.com/Shopify/horizon.git velora-theme
   cd velora-theme
   shopify theme dev --store=velora-fashion-dev.myshopify.com
   ```
2. Copy the starter files in this folder into your cloned `velora-theme/` directory:
   - `sections/velora-hero.liquid` (Horizon `@theme` blocks + `{% content_for 'blocks' %}`)
   - `blocks/velora-badge.liquid` (Horizon Theme Block)
   - `.github/workflows/theme-check.yml` (`Shopify/theme-check-action`)
3. Run `shopify theme check` before every commit.
