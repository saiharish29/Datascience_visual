# 🎓 DataSci Visual

**Interactive Machine Learning — Explained for Everyone**

> No math degree needed. Adjust sliders, click charts, and *feel* how ML algorithms think — from complete beginner to practitioner.

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com)

---

## 📸 What This App Covers

| Module | Real-World Scenario | Key Interaction |
|--------|--------------------|--------------------|
| 📈 Linear Regression | House Price Predictor | Sliders → live prediction + chart |
| 🌳 Decision Tree | Game Score Predictor | Depth slider → visual tree + step chart |
| 🌲 Random Forest | Stock Return Predictor | Trees + volatility → confidence bands |
| 🔧 Scikit-Learn | Code Playground | Click modules → see Python code |
| 📊 Logistic Regression | Spam Email Detector | Feature sliders → sigmoid S-curve |
| 🎯 KNN | Food Preference Classifier | Click canvas → classify + see neighbour lines |
| ⚖️ Bias vs Variance | Bullseye Targets | Complexity slider → error curve |
| 📈 Overfitting | Train vs Test Curves | Polynomial degree → gap visualiser |
| 🔁 SMOTE | Medical Diagnosis | Prevalence → before/after bar chart |
| 🧠 TensorFlow | Neural Net Visualiser | Layers + neurons → live loss curve |

---

## 🏗️ Tech Stack

| Tool | Purpose |
|------|---------|
| **React 18** | UI components and state |
| **Vite** | Fast dev server and production builds |
| **Tailwind CSS** | Utility-first styling |
| **Framer Motion** | Smooth animations and transitions |
| **Recharts** | Interactive, responsive charts |

---

## 📁 Project Structure

```
datasci-visual/
│
├── public/
│   └── _redirects              ← SPA routing fix for Render CDN
│
├── src/
│   ├── components/
│   │   ├── UI.jsx              ← Shared components: Card, Slider, Badge,
│   │   │                          ELI5Toggle, MetricCard, ProgressBar, Tabs...
│   │   ├── Nav.jsx             ← Fixed top navigation bar
│   │   ├── Hero.jsx            ← Animated landing hero with topic pills
│   │   ├── LinearRegression.jsx← House price predictor + scatter chart
│   │   ├── TreeModels.jsx      ← Decision Tree (visual tree) + Random Forest
│   │   ├── LogisticRegression.jsx ← Spam detector + sigmoid curve + confusion matrix
│   │   ├── KNN.jsx             ← Canvas-based interactive KNN classifier
│   │   ├── Concepts.jsx        ← Bias/Variance, Overfitting, SMOTE
│   │   └── TensorFlow.jsx      ← SVG neural net diagram + training loss curve
│   │
│   ├── App.jsx                 ← Root layout — wires all sections together
│   ├── main.jsx                ← React entry point
│   └── index.css               ← Tailwind directives + global CSS
│
├── index.html
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── package.json
└── README.md                   ← This file
```

---

## 💻 Local Development

### Prerequisites

- **Node.js** v18 or higher → [nodejs.org](https://nodejs.org)
- **npm** v9+ (comes with Node)

Check your versions:
```bash
node -v   # should be v18.x.x or higher
npm -v    # should be 9.x.x or higher
```

### 1. Extract the ZIP

```bash
unzip datasci-visual.zip
cd datasci-visual
```

### 2. Install Dependencies

```bash
npm install
```

This installs React, Vite, Tailwind, Framer Motion, and Recharts (~150MB in node_modules — completely normal).

### 3. Start the Dev Server

```bash
npm run dev
```

Open your browser at → **http://localhost:5173**

The dev server has **hot reload** — any file change appears instantly in the browser.

### 4. Build for Production (optional locally — Render does this automatically)

```bash
npm run build
# Output goes to /dist

npm run preview
# Preview the production build at http://localhost:3000
```

---

## 🚀 Deployment on Render (Free)

Render hosts this as a **Static Site** — no server needed, served from their global CDN.

### Step 1 — Create a GitHub Repository

1. Go to [github.com/new](https://github.com/new)
2. Name it `datasci-visual`
3. Set it to **Public**
4. Click **Create repository**

### Step 2 — Push Your Code to GitHub

Inside the `datasci-visual/` folder:

```bash
git init
git add .
git commit -m "Initial commit — DataSci Visual app"
git remote add origin https://github.com/YOUR_USERNAME/datasci-visual.git
git branch -M main
git push -u origin main
```

> Replace `YOUR_USERNAME` with your actual GitHub username.

### Step 3 — Create a Static Site on Render

1. Go to **[dashboard.render.com](https://dashboard.render.com)**
2. Click **"New +"** → Select **"Static Site"**
3. Click **"Connect a repository"** → Authorise GitHub if prompted
4. Find and select your `datasci-visual` repo → Click **"Connect"**

### Step 4 — Set Build Configuration

Fill in these fields exactly:

| Field | Value |
|-------|-------|
| **Name** | `datasci-visual` |
| **Branch** | `main` |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `dist` |

Leave all other settings as default.

### Step 5 — Deploy

Click **"Create Static Site"**.

Render will automatically:
1. Pull your code from GitHub
2. Run `npm install` to get all packages
3. Run `npm run build` → Vite compiles everything into `/dist`
4. Serve `/dist` globally from their CDN

**First deploy takes 2–3 minutes.**

Your live URL will be:
```
https://datasci-visual.onrender.com
```

The exact URL appears in your Render dashboard.

---

## 🔄 Updating After Deployment

Every push to GitHub triggers an automatic redeploy on Render:

```bash
# After making changes to any file:
git add .
git commit -m "feat: update sigmoid demo"
git push
```

Render picks it up and redeploys in ~2 minutes. No manual action needed.

---

## 🌐 Alternative Platforms

### Vercel

```bash
npm install -g vercel
vercel login
vercel --prod
```

Vercel auto-detects Vite — no config needed.

### Netlify

```bash
npm install -g netlify-cli
netlify login
npm run build
netlify deploy --prod --dir=dist
```

### GitHub Pages

1. In `vite.config.js` add `base: '/datasci-visual/'`
2. Run `npm run build`
3. Deploy the `/dist` folder to the `gh-pages` branch
   (use the [gh-pages](https://www.npmjs.com/package/gh-pages) npm package to automate this)

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| **Build fails on Render** | Run `npm install && npm run build` locally first to catch the error |
| **Blank page after deploy** | Confirm **Publish Directory** is `dist`, not `build` or `/` |
| **404 on page refresh** | Verify `/public/_redirects` exists and contains `/* /index.html 200` |
| **Charts not rendering** | Open DevTools → Console — Recharts is bundled, so it's usually a data/state issue |
| **npm install fails** | Delete `node_modules` and `package-lock.json`, then run `npm install` again |
| **Port 5173 already in use** | Change port in `vite.config.js`: `server: { port: 4000 }` |
| **Slow first load on Render free tier** | Free tier spins down after inactivity — first visit after idle takes ~30s. Upgrade to paid to eliminate this. |

---

## ⚙️ Scripts Reference

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start dev server at http://localhost:5173 with hot reload |
| `npm run build` | Build optimised production bundle into `/dist` |
| `npm run preview` | Serve the production build locally at http://localhost:3000 |

---

## 📦 Key Dependencies

```
react + react-dom    → UI framework
recharts             → LineChart, BarChart, ScatterChart, AreaChart
framer-motion        → Page animations, hover effects, stagger transitions
lucide-react         → Icon set (Info, ChevronDown, etc.)
tailwindcss          → Utility CSS framework
vite                 → Build tool (replaces Webpack — much faster)
```

---

## 🧩 How to Add a New ML Module

1. Create `src/components/YourTopic.jsx` — export your component
2. Import it in `src/App.jsx`
3. Add a `<Section id="s-yourtopic">` block in `App.jsx`
4. Add a nav link in `src/components/Nav.jsx`

All shared UI primitives (Card, Slider, ELI5Toggle, MetricCard, Annotation, Tabs, etc.) live in `src/components/UI.jsx` — reuse freely.

---

## 📄 License

MIT — free to use, modify, and deploy for personal or commercial projects.

---

*Built with ❤️ for data science learners everywhere.*
