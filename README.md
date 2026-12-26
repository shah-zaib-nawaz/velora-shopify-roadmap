# VELORA — AI Shopify Full-Stack Developer Roadmap (2026–2027)

A complete **26-week (182-day)**, zero-assumption, learn-by-building curriculum and interactive web portal for becoming an **AI Shopify Full-Stack Developer** by building **VELORA** — a production-grade fashion e-commerce brand.

---

## Architecture Overview

```mermaid
flowchart LR
  A[guidebook/weeks/Week-01..26.md] -->|node portal/build-data.mjs| B[portal/data/curriculum.js]
  B --> C[VELORA Academy Portal]
  D[data/velora-30-products.json] --> B
  C --> E[182-Day Reader + Playground + Dashboard + 30 Products]
  F[projects/*] --> G[7 Hands-On Starter Repos]
```

## What's Inside
- **Interactive Learning Portal (`portal/`):**
  - **182 Daily Lessons** (12 structured sections per day: Schedule, Plain-English + Glossary, Visual Flow, Complete Code + Walkthrough, Step-by-Step Build, Exact Output, 40-min Challenge + Solution, Mistakes, Debug Guide, 3-Question Quiz, Edge-Case Matrix, Checklist)
  - **Live Code Playground** (HTML/CSS/JS with Desktop/Tablet/Mobile preview)
  - **12-Phase Career Dashboard**, **Continue Learning**, **Lesson Bookmarks**, **Global Search**, **4-Hour Block Timer**, **Daily Notes**, and **JSON Backup**
  - **30-Product Catalog & Nano Banana Prompt Copier**
- **12 Real Client Simulations (`guidebook/00-Client-Simulations-12-Projects.md`):** Briefs, budgets, deadlines, acceptance criteria, and solutions.
- **Reference Guides (`guidebook/`):** Windows Zero-to-Setup, Troubleshooting Dictionary, Freelance & Interview Playbook, Nano Banana Masterclass.
- **Datasets (`data/`):** 30 products, collections, policies, WooCommerce migration export, test customers, 301 redirects, reviews, and 20 AI eval queries.
- **7 Starter Projects (`projects/`):** `velora-frontend`, `velora-theme-starter`, `velora-pixels-and-automations`, `velora-smart-inventory`, `velora-wms`, `velora-ai`, and `velora-portfolio`.

## Getting Started
1. Clone the repo:
   ```bash
   git clone https://github.com/shah-zaib-nawaz/velora-shopify-roadmap.git
   cd velora-shopify-roadmap
   ```
2. Open the interactive portal:
   ```bash
   npx serve portal
   ```
   Or open `portal/index.html` directly in your browser.

## Official 2026 Documentation References
- [Shopify Themes & Horizon](https://shopify.dev/docs/storefronts/themes) · [Shopify Apps (React Router)](https://shopify.dev/docs/api/shopify-app-react-router) · [GraphQL Admin API (`2026-10`)](https://shopify.dev/docs/api/admin-graphql)
- [Gemini API (`@google/genai`)](https://ai.google.dev/gemini-api/docs) · [OpenAI Responses API](https://platform.openai.com/docs/api-reference/responses)

## License
[MIT](./LICENSE)
