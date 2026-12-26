# VELORA — 2026 Quick Reference Cheatsheet

## 1. Shopify CLI & Horizon Theme
```bash
git clone https://github.com/Shopify/horizon.git velora-theme
cd velora-theme
shopify theme dev --store=velora-fashion-dev.myshopify.com
shopify theme check
shopify theme push --unpublished
```
- **Horizon Theme Blocks:** Live in `/blocks/*.liquid`, support up to **8 levels of nesting**, rendered via `{% content_for 'blocks' %}`, targeted via `{"type": "@theme"}` in section schemas.
- **Snippets:** Always use `{% render 'snippet-name', product: product %}` (never `include`).
- **Responsive Images:** `{{ image | image_url: width: 1200 | image_tag: widths: '400, 800, 1200', sizes: '(min-width: 750px) 50vw, 100vw', loading: 'lazy' }}` (use `fetchpriority: 'high'` + `loading: 'eager'` on LCP hero/PDP image).

## 2. Storefront AJAX & Section Rendering API
```javascript
const root = window.Shopify?.routes?.root || '/';

// Add to cart + refresh cart drawer & header badge in 1 request
const res = await fetch(`${root}cart/add.js`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    items: [{ id: variantId, quantity: 1 }],
    sections: ['cart-drawer', 'header-cart-icon'],
  }),
});
const data = await res.json();
```

## 3. Shopify App Stack (2026 Official)
```bash
npm init @shopify/app@latest   # Select React Router + TypeScript
shopify app dev
shopify app generate extension # Theme App Extension or Shopify Function
shopify app deploy
```
- **Auth & GraphQL (`2026-10`):**
  ```ts
  const { admin } = await authenticate.admin(request);
  const res = await admin.graphql(`#graphql
    query { products(first: 10) { nodes { id title } } }
  `);
  ```
- **Polaris Web Components:** `<s-page>`, `<s-layout>`, `<s-layout-section>`, `<s-card>`, `<s-stack>`, `<s-button>`, `<s-text>`.
- **Shopify Functions (Wasm):** 256 kB compiled binary limit via `@shopify/shopify_function` (JS/Javy) or `shopify_function` (Rust).

## 4. Web Pixels API (Customer Events)
```javascript
analytics.subscribe('product_added_to_cart', (event) => {
  console.log('Added:', event.data.cartLine?.merchandise?.product?.title);
});
```

## 5. 2026 AI SDKs & Shopify MCP
- **Gemini (`@google/genai`):** `const ai = new GoogleGenAI({ apiKey });` → `ai.models.generateContent(...)` / `ai.models.embedContent(...)`
- **OpenAI (Responses API):** `client.responses.parse({ model, input, text_format: ZodSchema })`
- **Storefront MCP:** `POST https://{shop}.myshopify.com/api/mcp` (JSON-RPC 2.0)
