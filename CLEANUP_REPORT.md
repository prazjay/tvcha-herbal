# Full Project Cleanup Report — TvachaHerbal Website + Admin

**Date:** Production cleanup  
**Scope:** Remove unused code, dead components, unused deps; optimize structure; verify builds.

---

## 1. Website (tvachaherbal-website) — Summary

### Deleted files (dead code)

| File | Reason |
|------|--------|
| `src/components/AdminListRow.tsx` | Never imported; admin UI not in store app |
| `src/components/ProductImageUpload.tsx` | Never imported |
| `src/components/EmptyState.tsx` | Never imported; pages use `className="empty-state"` directly |
| `src/components/ErrorBoundary.tsx` | Not used in `index.tsx` or `App.tsx` |
| `src/contexts/AuthContext.tsx` | Admin auth; store uses only `CustomerAuthContext` |
| `src/utils/responseValidation.ts` | Only used by removed `AuthContext` |
| `src/utils/imageUpload.ts` | Only used by removed `ProductImageUpload` |
| `src/types/admin.ts` | Only used by removed `AdminListRow` and `responseValidation` |

### Updated files

- **`src/contexts/index.ts`** — Exports only `CustomerAuthProvider` and `useCustomerAuth` (removed Auth exports).
- **`src/App.tsx`** — Bulk order route is now public (removed `CustomerRoute` wrapper so `/bulk-order` works without login).
- **`src/api/client.ts`** — Removed legacy `getAuthToken` / `setAuthToken` / `removeAuthToken` / `hasAuthToken` (unused).
- **`src/api/index.ts`** — Removed exports of the above auth token helpers.

### Console / debug

- **`ErrorBoundary.tsx`** — Removed (was the only file with `console.error`; boundary was unused).

### Kept (as requested)

- Customer login / register
- Profile page (fixed inputs)
- Product listing
- Bulk order section (contact form, public)
- Hero posters rotation
- Mint theme components
- All used components: `BackendHealthBanner`, `CustomerRoute`, `CartSidebar`, `StoreHeader`, `StoreFooter`, `TvachaLogo`, `HeroCarousel`, `LoadingSpinner` / `LoadingFallback`, `ErrorState`, `StarRating`, `FeedbackForm`, `CartSidebarContext`, `CustomerAuthContext`

---

## 2. Admin (tvachaherbal-admin) — Summary

### Removed npm packages (unused)

| Package | Reason |
|---------|--------|
| `@testing-library/dom` | No test files in project |
| `@testing-library/jest-dom` | No test files |
| `@testing-library/react` | No test files |
| `@testing-library/user-event` | No test files |
| `@types/jest` | No tests |
| `framer-motion` | Not imported anywhere |
| `web-vitals` | Not used in `index.tsx` or elsewhere |

### Lint fix

- **`src/pages/HeroPosterEdit.jsx`** — Removed unused `errors` destructure from `formState` to clear ESLint warning.

### All admin components/pages

- **Used:** `AdminLayout`, `AdminProfileCard`, `Login`, `Dashboard`, `Analytics`, `Products`, `ProductEdit`, `HeroPosters`, `HeroPosterEdit`, `Orders`, `exportUtils.js` (jspdf), api layer.

---

## 3. Package.json state

### Website

- **Dependencies:** Unchanged; all are used (axios, react, react-router-dom, sonner, lucide-react, etc.).
- **No unused packages removed** — already minimal.

### Admin

- **Removed:** 7 packages (testing libs, framer-motion, web-vitals) as above.
- **Kept:** react-query, react-hook-form, zod, @hookform/resolvers, recharts, jspdf, jspdf-autotable, axios, react-hot-toast, lucide-react, etc.

---

## 4. API endpoints / services

- **No API endpoints removed.** All entries in `tvachaherbal-website/src/api/endpoints.ts` are kept for backend reference; `productFeedbackNotification` is defined but not called from the app (reserved for future use).
- **Bulk order:** `/bulk-order` is public; form submits to `POST /api/bulk-quote`.

---

## 5. CSS / assets

- **No unused CSS or image deletions** in this pass. Global CSS and mint theme are shared and in use; Tailwind is only in admin. A future pass could audit class names if needed.
- **Unused folders:** No entire folders were removed; `components/`, `utils/`, `contexts/`, `api/`, `hooks/`, `pages/` all still contain used code.

---

## 6. npm audit

- **Website:** `npm audit fix` run; some transitive vulnerabilities remain in `react-scripts` (e.g. jsonpath, nth-check, postcss, serialize-javascript). Full fix would require `npm audit fix --force`, which can break react-scripts.
- **Admin:** `npm audit fix` run; 21 packages removed as part of dependency resolution. Same react-scripts-related advisories remain.
- **Recommendation:** Treat remaining issues as react-scripts/CRA-related; consider migrating to Vite or updating CRA when feasible for a proper fix.

---

## 7. Cache and production builds

- **Website**
  - `node_modules/.cache` cleared (if present).
  - **Production build:** **Success**
  - **Output (gzip):** `main.js` ~125.28 kB, `main.css` ~16.25 kB

- **Admin**
  - `node_modules/.cache` cleared (if present).
  - **Production build:** **Success** (after HeroPosterEdit lint fix)
  - **Output (gzip):** `main.js` ~404.76 kB, chunks (239, 455, 977), `main.css` ~5.22 kB

---

## 8. File structure (after cleanup)

### Website `src/`

```
api/           — client, endpoints, bulkOrders, heroPosters, productFeedback, index
components/    — BackendHealthBanner, CartSidebar, CustomerRoute, ErrorState, FeedbackForm,
                 LoadingSpinner, StarRating, StoreFooter, StoreHeader, TvachaLogo
config/        — site
constants/     — categories, routes
contexts/      — CartSidebarContext, CustomerAuthContext, index (exports CustomerAuth only)
hooks/         — useCartCount, useDocumentTitle, useHeroPosters, useProductFaqs, useSimilarProducts
pages/         — About, BulkOrder, Cart, Checkout, Contact, CustomerLogin, CustomerProfile,
                 Faq, ForgotPasswordCustomer, MyOrders, Policies, ProductDetail, ProductList, Register
utils/         — apiError, format, savedAddresses
types/         — api.ts (admin types kept for API contract; admin.ts removed)
App.tsx, index.tsx
```

### Admin `src/`

```
api/           — api.js
components/    — AdminLayout, AdminProfileCard
lib/           — exportUtils.js
pages/         — Analytics, Dashboard, HeroPosterEdit, HeroPosters, Login, Orders, ProductEdit, Products
App.jsx, index.tsx, index.css, admin.css
```

---

## 9. Final checklist

| Task | Done |
|------|------|
| Remove unused website components | ✅ (8 files) |
| Remove unused website utils/types | ✅ |
| Make bulk order route public | ✅ |
| Remove AuthContext and legacy auth exports | ✅ |
| Remove unused admin npm packages | ✅ (7) |
| Fix admin lint (HeroPosterEdit) | ✅ |
| npm audit fix (both) | ✅ |
| Clear node_modules/.cache | ✅ |
| Production build — website | ✅ |
| Production build — admin | ✅ |

**Result:** Production-ready clean codebase; only used code and dependencies retained; builds pass.
