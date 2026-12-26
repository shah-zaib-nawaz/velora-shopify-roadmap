# VELORA Academy — Interactive Learning Portal

A premium, zero-dependency web portal for browsing all **12 Phases, 26 Weeks, and 182 Days** of your AI Shopify Full-Stack Developer Roadmap.

## How to Open
- **Option 1 (Fastest):** Double-click `index.html` in `d:\anti 2.0\Velora Roadmap\portal\index.html` (or serve with VS Code **Live Server**).
- **Option 2 (Local Server):**
  ```powershell
  npx serve "d:\anti 2.0\Velora Roadmap\portal"
  ```

## Rebuilding Data After Editing Markdown
If you ever edit any `Week-*.md` file, regenerate `data/curriculum.js`:
```powershell
node "d:\anti 2.0\Velora Roadmap\portal\build-data.mjs"
```
