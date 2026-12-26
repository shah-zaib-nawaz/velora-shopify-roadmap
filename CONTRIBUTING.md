# Contributing to VELORA Shopify Roadmap

Thank you for helping improve this 182-day AI Shopify Full-Stack Developer curriculum!

## How to Contribute
1. Fork the repository and create a feature branch (`git checkout -b feat/improve-day-42`).
2. Keep all lessons beginner-friendly, zero-assumption, and aligned with **2026 official documentation** (`shopify.dev`, `ai.google.dev`, `platform.openai.com`).
3. If you edit any `guidebook/weeks/Week-*.md` file, rebuild the portal data index:
   ```bash
   node portal/build-data.mjs
   ```
4. Verify JavaScript syntax:
   ```bash
   node --check portal/app.js
   node --check portal/build-data.mjs
   ```
5. Open a Pull Request describing what you improved.
