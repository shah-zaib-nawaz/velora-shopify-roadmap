# Zero-to-Setup Guide (Windows) — Do This Before Day 1

If you have never coded or set up developer tools before, follow these exact steps on **Windows 10/11** before starting **Day 1**.

---

## 1. Install Visual Studio Code (Your Code Editor)
1. Go to `https://code.visualstudio.com/` and click **Download for Windows**.
2. Run the installer. Check **"Add 'Open with Code' action to Windows Explorer"** and **"Add to PATH"**.
3. Open VS Code, click the **Extensions** icon (`Ctrl+Shift+X`), and install:
   - **Shopify Liquid** (official syntax highlighting for `.liquid` files)
   - **Live Server** (by Ritwick Dey — previews HTML/CSS/JS in 1 click)
   - **Prettier - Code formatter** (keeps code clean)
   - **Prisma** (syntax highlighting for `schema.prisma` in Phase 09)

---

## 2. Install Git & Connect GitHub (Saves Your Code Every Day)
1. Go to `https://git-scm.com/download/win` and install **Git for Windows** (keep default settings).
2. Open **PowerShell** or **VS Code Terminal** (`Ctrl + ~`) and set your name and email:
   ```powershell
   git --version
   git config --global user.name "Shahzaib Nawaz"
   git config --global user.email "your-email@example.com"
   ```
3. Create a free account at `https://github.com`. When you run `git push` the first time, GitHub will pop up a browser window—click **Authorize** and you're connected.

---

## 3. Install Node.js LTS (Runs JavaScript, Shopify CLI, Apps, WMS & AI)
1. Go to `https://nodejs.org/` and download the **LTS** (Long Term Support) Windows Installer (`.msi`).
2. Run the installer (accept defaults).
3. Close and reopen VS Code Terminal, then verify:
   ```powershell
   node -v
   npm -v
   ```
   Both should print version numbers (e.g., `v22.x.x` and `10.x.x`).

---

## 4. Install Shopify CLI (Needed Starting Day 22)
Run this in PowerShell/Terminal:
```powershell
npm install -g @shopify/cli@latest
shopify version
```
If Windows PowerShell blocks scripts (`running scripts is disabled`), run this once in PowerShell:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

---

## 5. PostgreSQL & `pgvector` (Needed Starting Phase 09 · Day 115)
You have two easy options:
- **Option A (Easiest — Cloud Free Tier):** Create a free PostgreSQL database at `https://neon.tech` or `https://railway.com` (Neon includes `pgvector` built-in!). Copy the `DATABASE_URL` into `.env`.
- **Option B (Local):** Install **Docker Desktop for Windows** (`https://www.docker.com/products/docker-desktop/`) and run:
  ```powershell
  docker run --name velora-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d pgvector/pgvector:pg16
  ```

---

## 6. Daily 15-Second Git Routine (End of Every Day)
At `3:45–4:00` every day, run these 3 commands in your project folder:
```powershell
git add .
git commit -m "Day X: short summary of what you built"
git push
```
