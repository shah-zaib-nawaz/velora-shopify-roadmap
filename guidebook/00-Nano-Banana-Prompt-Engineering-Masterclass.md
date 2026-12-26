# Nano Banana Prompt Engineering Masterclass for VELORA

Use this guide alongside [00-VELORA-30-Products-and-Nano-Banana-Guide.md](./00-VELORA-30-Products-and-Nano-Banana-Guide.md) to generate **consistent, luxury-grade fashion photography** for every product, collection, and hero banner in **VELORA**.

---

## 1. The 6-Part Nano Banana Fashion Prompt Formula

Every high-converting e-commerce image prompt follows this exact 6-part structure:

1. **Shot Type & Framing:** `Minimalist studio e-commerce photograph, centered full-garment front view, ghost mannequin` (or `flat-lay`, `macro close-up`, `editorial three-quarter on-model`).
2. **Garment & Fabric Texture:** Always name the exact fabric weight/weave so Nano Banana renders realistic texture (e.g., `280gsm heavyweight organic cotton`, `14oz Japanese selvedge denim`, `pebbled full-grain calfskin`, `ribbed merino wool`).
3. **Color & Silhouette:** Use specific fashion color names (`matte charcoal`, `warm camel`, `ivory`, `espresso brown`) and fit (`relaxed drop-shoulder`, `cropped boxy`, `tailored double-breasted`).
4. **Backdrop & Surface:** Keep **one** consistent studio backdrop across all 30 products: `seamless warm stone-grey studio backdrop (#F2EFE9), subtle natural ground shadow`.
5. **Lighting & Camera:** `soft diffused key light from 45 degrees, crisp micro-contrast, 85mm prime lens, f/5.6, sharp focus edge-to-edge`.
6. **Quality & Consistency Guardrails:** `no text, no watermarks, no extra logos, no props, clean commercial color grading, 3:4 vertical aspect ratio`.

---

## 2. Category-Specific Prompt Recipes

### A. Tops & Outerwear (Ghost Mannequin / Studio)
- **Best Framing:** `Centered front view, invisible ghost mannequin, garment hangs naturally with realistic shoulder structure`
- **Detail Shot:** `Macro close-up at 45-degree angle showing collar stitching, fabric weave, and matte horn buttons, shallow depth of field`

### B. Footwear (Pedestal Product Shot)
- **Best Framing:** `Three-quarter side profile on a low matte travertine stone block, slight reflection/shadow, pair angled cleanly`
- **Detail Shot:** `Close-up of heel counter, Vibram sole tread, and fine calfskin grain`

### C. Accessories (Bags, Belts, Beanies, Socks)
- **Best Framing:** `Standing upright on warm travertine surface` (bags) or `neat architectural flat-lay` (socks, belts, beanies)

---

## 3. VELORA Homepage Hero & 5 Collection Banner Prompts (`16:9` / `21:9`)

Use these for **Week 6 (Hero Banner & Featured Collections)** and **Week 7 (Mega Menu)**:

1. **Homepage Hero Banner (`16:9`):**
   `Wide editorial fashion campaign photograph for luxury minimalist brand VELORA, model wearing camel double-breasted wool trench coat over black oversized tee, walking past brutalist warm travertine architecture in soft golden-hour daylight, clean negative space on left for typography, 35mm film grain, muted neutral palette, no text`
2. **New Arrivals Collection Banner (`16:9`):**
   `Minimalist fashion lookbook wide shot, two models in relaxed sand linen shirt and charcoal pleated wide-leg trousers standing in sunlit concrete gallery, soft shadows, editorial luxury, no text`
3. **Outerwear Collection Banner (`16:9`):**
   `Architectural studio wide shot of tailored wool coats, cropped olive technical bomber, and selvedge chore jacket arranged on a sleek brushed-steel minimalist rack, warm stone wall, soft diffused light, no text`
4. **Essentials Collection Banner (`16:9`):**
   `Clean overhead studio flat-lay of folded heavyweight black, ivory, and olive organic cotton tees and French terry hoodies arranged in a neat grid on warm stone surface, soft directional lighting, no text`
5. **Footwear Collection Banner (`16:9`):**
   `Luxury footwear campaign wide shot, minimalist white leather sneakers, espresso suede Chelsea boots, and black penny loafers displayed on stepped travertine plinths, warm studio lighting, no text`
6. **Accessories Collection Banner (`16:9`):**
   `Minimalist still-life wide photograph of a black pebbled leather tote bag, ribbed cashmere beanie, and brass-buckle leather belt on warm marble table, soft morning window light, no text`

---

## 4. Fixing Common Nano Banana Issues

| Problem | Cause | Exact Fix |
|---|---|---|
| **Background color shifts between products** | Missing hex/color anchor | Always include `seamless warm stone-grey studio backdrop (#F2EFE9)` in every prompt |
| **Plastic/shiny looking cotton** | Missing fabric weight/lighting | Add `matte 280gsm organic cotton, soft diffused light, no harsh specular highlights` |
| **Random distorted text/logos** | Unconstrained generation | End every prompt with `no text, no watermarks, no printed logos` |
| **Image crops awkwardly in Horizon grid** | Wrong aspect ratio | Generate all product shots in **`3:4` vertical** and export at `1200×1600px` |
