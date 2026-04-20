# Tvacha Herbal — static (frontend-only) demo

This repository originally contained a full-stack setup (React customer site, React admin, Node/Express/MongoDB backend). For **college submission** or any **offline / static hosting** scenario, both React apps can run **without any backend, database, or API server**.

## What “static mode” means

- **No** running `backend/` or `dummy-backend/` processes.
- **No** MongoDB, JWT validation on a server, or real payment processing.
- **Customer site** (`tvachaherbal-website`): product catalog is loaded from `public/static-site/catalog.json` (with a small built-in fallback if that file is missing). Cart, orders, and review edits are simulated with **localStorage** in the browser.
- **Admin** (`tvachaherbal-admin`): products, hero posters, and orders are stored in **localStorage** under the key `tvacha_admin_static_v1`.

The UI, routes, and flows are unchanged; only the data layer is simulated in the browser.

## Prerequisites

- Node.js 18+ (LTS recommended)
- npm

## Install (frontend only — no backend)

From the repo root:

```bash
npm run install:frontend
```

This installs the root `devDependencies` (e.g. `concurrently`) plus both CRA apps. It does **not** install `backend/` or `dummy-backend/`.

## Run locally (static mode)

**Customer website** (default CRA port is **3000** unless `PORT` is set in `.env`):

```bash
npm run start:website:static
```

**Admin** (static script fixes **port 5001** so it does not clash with the website on 3000):

```bash
npm run start:admin:static
```

## Build static assets (for Netlify, GitHub Pages, ZIP upload, etc.)

From the repo root:

```bash
npm run build:static
```

Outputs:

- `tvachaherbal-website/build/`
- `tvachaherbal-admin/build/`

Each is a normal CRA production build with `homepage: "."` so asset URLs are relative.

### SPA routing on static hosts

Both apps use **React Router** (history API). Static file hosts must serve `index.html` for unknown paths. The customer site includes **`public/_redirects`** (copied into `build/` for Netlify) and **`vercel.json`** (for Vercel) so routes like `/product/static-p1` work after refresh.

---

## Put the customer static site live

Pick one host (all work with the static build; no backend required).

### Option A — Netlify (recommended, free tier)

1. Push this repo to **GitHub** (or GitLab / Bitbucket).
2. In [Netlify](https://www.netlify.com/), **Add new site** → **Import an existing project** → choose the repo.
3. Netlify reads **`netlify.toml`** at the repo root: it installs dependencies in `tvachaherbal-website`, runs **`npm run build:static`**, and publishes **`tvachaherbal-website/build`**.
4. Deploy. Your site URL will look like `https://random-name.netlify.app`.

**Manual deploy (no Git):** run `npm run build:static --prefix tvachaherbal-website`, then drag the folder `tvachaherbal-website/build` onto [Netlify Drop](https://app.netlify.com/drop). For Drop, SPA fallback is still included via `_redirects` inside that folder.

### Option B — Vercel

**Recommended (customer site only):** import the repo, set **Root Directory** to `tvachaherbal-website`, **Build Command** `npm run build:static`, **Output Directory** `build`. No monorepo install issues.

**If the Vercel project uses the repo root** (no Root Directory override): the root `package.json` includes a **`postinstall`** script so `npm install` also installs `tvachaherbal-website` and `tvachaherbal-admin` dependencies before `npm run build`. Without that, `react-scripts: command not found` can occur.

1. Import the repo in [Vercel](https://vercel.com/).
2. Either use root directory + default **Build Command** `npm run build`, or use `tvachaherbal-website` as above.
3. Deploy. `vercel.json` in `tvachaherbal-website` rewrites client routes to `index.html`.

### Option C — Cloudflare Pages

1. Connect the repo in **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → Connect Git.
2. **Build command:** `npm run build:static`  
   **Build output directory:** `build`  
   **Root path (advanced):** `tvachaherbal-website`
3. Add a **Pages** rule or `_routes.json` for SPA fallback if direct URLs 404 (Cloudflare often needs “Single Page Application” handling in project settings).

### After deploy

- Open your URL and test `/`, `/shop`, and a product URL (e.g. `/product/static-p1`).
- To change products, edit `tvachaherbal-website/public/static-site/catalog.json`, commit, and redeploy (or rebuild and re-upload if you use Drop).

### Admin panel (separate site)

Deploy `tvachaherbal-admin` as a **second** project: same idea, but build command `npm run build:static` with root `tvachaherbal-admin` and output `build`. Copy `tvachaherbal-website/public/_redirects` into `tvachaherbal-admin/public/` if you want Netlify SPA fallback for the admin too.

## Environment variable

| Variable | App | Effect |
|----------|-----|--------|
| `REACT_APP_STATIC_SITE=true` | Website & admin | Enables in-browser mock API (no network backend). |

Scripts `start:static` / `build:static` in each app set this automatically via `cross-env`.

## Admin demo login (static mode only)

| Field | Value |
|-------|--------|
| Email | `admin@demo.local` |
| Password | `demo1234` |

This is **not** secure and is only for local/college demos.

## Customer site (static mode)

- **Register / customer login**: Any values that pass existing client-side validation work; a demo user and token are created in the browser.
- **Forgot password**: Simulated success (no email is sent).
- **Catalog**: Edit `tvachaherbal-website/public/static-site/catalog.json` to change products (refresh the page after edits in dev; rebuild for production). The store home page uses a single static hero (no sliding posters).

## Full-stack mode (original behavior)

Omit `REACT_APP_STATIC_SITE` (or set it to anything other than `true`), run the backend from `backend/`, and use the proxy / `REACT_APP_BACKEND_URL` as described in `API_CONNECTION.md`.

## Checklist (what was added for static mode)

- Website: `STATIC_SITE` in `src/config/site.ts`, Axios adapter in `src/api/staticSiteAdapter.ts`, `public/static-site/catalog.json`, health banner skipped in static mode, `build:static` / `start:static` scripts.
- Admin: `apiHttp.js` (real HTTP), `staticApiMock.js` (localStorage demo), `api.js` router, Dashboard / Hero poster “test connection” messages in static mode, demo login credentials, same scripts.
- Root: `README.md`, `install:frontend`, `build:static`, `start:website:static`, `start:admin:static`.

The `backend/` and `dummy-backend/` folders are **unchanged** and optional; they are not required to run or build the static demo.

---

## Push this project to GitHub ([prazjay](https://github.com/prazjay))

This folder is a **Git** repo with an initial commit (no `node_modules` or `build/` folders are tracked).

1. Sign in at [github.com](https://github.com/) as **prazjay**.
2. **New repository** → choose a name (example: `abstracted-technologies`) → **Public** → create it **without** adding a README, `.gitignore`, or license (empty repo).
3. In PowerShell or Git Bash, from the project root:

```bash
cd "c:\ABSTRACTED TECHNOLOGIES\abstracted-technologies"
git remote add origin https://github.com/prazjay/YOUR-REPO-NAME.git
git push -u origin main
```

Replace `YOUR-REPO-NAME` with the exact name you created (e.g. `abstracted-technologies`).

If Git asks you to log in, use a [Personal Access Token](https://github.com/settings/tokens) as the password (HTTPS), or set up [SSH](https://docs.github.com/en/authentication/connecting-to-github-with-ssh) and use `git@github.com:prazjay/YOUR-REPO-NAME.git` instead.

**GitHub Desktop:** File → Add local repository → choose this folder → Publish repository → pick owner **prazjay** and name.
