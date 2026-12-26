# VELORA Academy — Interactive Learning Portal

A zero-dependency web portal for browsing all **12 Phases, 26 Weeks, and 182 Days** of the AI Shopify Full-Stack Developer Roadmap.

## Features
- **182 Daily Lessons** with 12 structured sections, syntax-colored code blocks, 1-click Copy, collapsible solutions & quizzes, and persisted checklists.
- **Lesson-Connected Code Playground** (HTML/CSS/JS with Desktop, Tablet, and Mobile previews + per-day autosave & reset).
- **12-Phase Dashboard** & **Watch VELORA Grow** milestone journey.
- **30-Product Catalog & Nano Banana Prompt Copier**.
- **Full JSON Progress Backup & Restore** (completed days, checklists, bookmarks, notes, and playground code).

## Run Locally
```bash
npx serve .
```
Or open `index.html` directly in your browser.

## Deploy to Vercel
From the repository root:
```bash
npx vercel --prod
```

## Rebuild Data After Editing Markdown
```bash
node portal/build-data.mjs
```
