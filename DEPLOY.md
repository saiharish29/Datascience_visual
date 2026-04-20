# 🚀 Deploying DataSci Visual to Render

## Prerequisites
- A [Render.com](https://render.com) account (free tier works)
- This project pushed to a GitHub repository

---

## Step 1 — Push to GitHub

```bash
cd datasci-visual
git init
git add .
git commit -m "Initial commit — DataSci Visual app"
git remote add origin https://github.com/YOUR_USERNAME/datasci-visual.git
git push -u origin main
```

---

## Step 2 — Create a New Render Static Site

1. Go to [https://dashboard.render.com](https://dashboard.render.com)
2. Click **"New +"** → **"Static Site"**
3. Connect your GitHub account and select your `datasci-visual` repository

---

## Step 3 — Configure Build Settings

| Setting           | Value              |
|-------------------|--------------------|
| **Name**          | datasci-visual     |
| **Branch**        | main               |
| **Build Command** | `npm install && npm run build` |
| **Publish Dir**   | `dist`             |

---

## Step 4 — Deploy

Click **"Create Static Site"**. Render will:
1. Clone your repo
2. Run `npm install` to install dependencies
3. Run `npm run build` (Vite builds optimised assets into `/dist`)
4. Serve the `/dist` folder as a static site

Your app will be live at:
```
https://datasci-visual.onrender.com
```

---

## Step 5 — Auto-Deploy on Push (Optional but recommended)

Render auto-deploys whenever you push to `main`.
To push an update:

```bash
git add .
git commit -m "feat: update KNN module"
git push
```

Render picks it up automatically within ~2 minutes.

---

## Local Development

```bash
# Install dependencies
npm install

# Start dev server (hot reload)
npm run dev
# → http://localhost:5173

# Build for production
npm run build

# Preview production build locally
npm run preview
# → http://localhost:3000
```

---

## Environment Variables

This app uses no external APIs, so no environment variables are needed.

If you add an AI backend later (e.g., OpenAI for live explanations), add keys in Render:
- Dashboard → Your Service → **Environment** tab → Add Key

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| Build fails | Run `npm install && npm run build` locally first to check |
| Blank page after deploy | Check that **Publish Dir** is `dist` not `build` |
| 404 on refresh | Add a `_redirects` file in `/public` with `/* /index.html 200` |
| Charts not loading | Recharts is bundled — no CDN needed, check for console errors |

---

## Performance Notes

- Vite tree-shakes unused code → final bundle is usually ~300KB gzipped
- Framer Motion animations use GPU-accelerated transforms only
- Chart.js (in standalone HTML) loaded from cdnjs CDN
- React version uses Recharts which is bundle-included

---

## File for SPA routing fix on Render

Create `/public/_redirects`:
```
/* /index.html 200
```

This ensures React Router handles all routes correctly on Render's CDN.
