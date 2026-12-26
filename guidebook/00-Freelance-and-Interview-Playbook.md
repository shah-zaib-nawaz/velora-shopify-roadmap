# Freelance, Outreach & Interview Playbook (Phases 01–12)

Use this playbook as you unlock services at the end of Phases 01, 03, 04, 06, 09, 10, and 11.

---

## 1. When to Start Applying (Don't Wait Until Week 26!)
| Milestone Reached | Service You Can Sell | Starter Price Target |
|---|---|---|
| After **Phase 01** (Week 1) | Store setup, collections, shipping, Horizon config | $50–$200 |
| After **Phase 03** (Week 6) | Liquid bug fixes, custom Horizon sections & `/blocks` | $50–$300 |
| After **Phase 04–05** (Week 11) | Full Horizon theme redesign & custom AJAX cart drawer | $300–$1,500 |
| After **Phase 06–08** (Week 16) | Core Web Vitals speed, SEO, Web Pixels, Flow & n8n | $200–$1,500 |
| After **Phase 09–10** (Week 22) | Custom React Router apps, Functions & WMS/API sync | $500–$3,000 |
| After **Phase 11–12** (Week 26) | Grounded AI Shopping & Merchant Assistants | $1,000–$5,000+ |

---

## 2. Copy-Paste Outreach Templates

### Template A: Small Theme / Speed Fix (Upwork / Freelance)
> Hi [Name], I noticed on [Store URL] that [specific observation, e.g., "your hero image has `loading="lazy"`, which slows down mobile LCP" or "your cart drawer reloads the page on quantity change"].
>
> I specialize in Shopify Horizon & Liquid performance. I recently built a custom Horizon fashion storefront (VELORA) hitting 90+ mobile Lighthouse scores with zero-reload AJAX cart updates.
>
> Happy to send a 60-second Loom showing the exact fix—would you like me to record one?

### Template B: Shopify Agency Partner Pitch (Email / LinkedIn)
> Hi [Founder/Tech Lead], I'm Shahzaib, a Full-Stack Shopify Developer specializing in **Horizon Theme Blocks**, **React Router v7+ Embedded Apps**, **GraphQL (`2026-10`)**, and **AI Shopping Assistants**.
>
> If your agency ever needs overflow engineering capacity for custom sections, speed optimization, or private Shopify apps/integrations, here are 7 live case studies & code demos: `https://shahzaibnawaz.dev`.

---

## 3. 10 Real Shopify Full-Stack Interview Questions & Crisp Answers
1. **Why use `{% render %}` instead of `{% include %}`?**
   - `render` isolates variable scope so snippets don't accidentally overwrite parent variables, and improves rendering performance. `include` is deprecated.
2. **How do Horizon Theme Blocks (`/blocks`) differ from Dawn section blocks?**
   - Horizon Theme Blocks are standalone reusable `.liquid` files in `/blocks/`, can be shared across sections via `{"type": "@theme"}` and `{% content_for 'blocks' %}`, and support nesting up to 8 levels.
3. **Why must AJAX Cart requests use `window.Shopify.routes.root`?**
   - Stores using Shopify Markets have locale subfolders (`/fr/`, `/en-gb/`). Hardcoding `/cart/add.js` breaks multi-currency/multi-language carts.
4. **How do you update cart drawer HTML without a full page reload?**
   - Pass `sections: ['cart-drawer', 'header']` to `/cart/add.js` (Section Rendering API) and swap the returned HTML into the DOM.
5. **Why did Shopify replace `checkout.liquid` script tags with Web Pixels?**
   - Web Pixels run in a secure sandbox under Customer Events, respecting `customerPrivacy` consent and preventing third-party scripts from breaking checkout or stealing PII.
6. **What replaced `@shopify/shopify-app-remix` in 2026?**
   - `@shopify/shopify-app-react-router` (React Router v7+) paired with **Polaris Web Components** (`<s-page>`, `<s-card>`, `<s-button>`) and App Bridge session tokens.
7. **Why do GraphQL mutations sometimes return HTTP `200` when they fail?**
   - Validation errors are returned inside `userErrors { field message }` in the JSON body—you must always inspect `userErrors`.
8. **What replaced Ruby Shopify Scripts?**
   - **Shopify Functions** compiled to WebAssembly (Wasm, 256 kB limit) written in Rust or JS/TS (Javy).
9. **How do you prevent duplicate webhook processing?**
   - Verify HMAC-SHA256 on the raw body, store `X-Shopify-Webhook-Id` in a unique DB column (idempotency key), respond `200` in `<5s`, and process via a background queue.
10. **How do you stop an AI shopping assistant from hallucinating prices or stock?**
    - Use strict function calling / hybrid RAG that queries live Shopify GraphQL or PostgreSQL inventory/price filters before generating the response, and require user confirmation before mutating the cart.
