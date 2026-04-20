# Tvacha Herbal — API connection setup

## Current setup

| App      | URL                      | Backend (proxy target)     |
|----------|--------------------------|----------------------------|
| Website  | http://localhost:3000    | http://192.168.29.205:4001 |
| Admin    | http://192.168.56.1:5001 | http://192.168.29.205:4001 |
| Backend  | —                        | http://192.168.29.205:4001 |

Both frontends use **Create React App (CRA)**. There is **no Vite** — CRA uses **setupProxy.js** to proxy `/api` and `/health` to the backend.

---

## 1. ENV files

### tvachaherbal-website/.env
```env
PORT=3000
REACT_APP_BACKEND_URL=http://192.168.29.205:4001
REACT_APP_API_BASE_URL=
# ... other REACT_APP_* vars
```

### tvachaherbal-admin/.env
```env
PORT=5001
REACT_APP_BACKEND_URL=http://192.168.29.205:4001
```

- **REACT_APP_BACKEND_URL** is read by the **dev server** (setupProxy.js) at startup. Restart the dev server after changing it.
- **REACT_APP_API_BASE_URL** (website): empty = use proxy; set to backend URL for direct calls from the browser (requires CORS).

---

## 2. Proxy (CRA — no vite.config.js)

Both projects use **setupProxy.js** (CRA). No Vite config exists.

- **Website**: `tvachaherbal-website/src/setupProxy.js`
- **Admin**: `tvachaherbal-admin/src/setupProxy.js`

Each proxies:
- `/api` → `REACT_APP_BACKEND_URL` (path preserved as `/api/...`)
- `/health` → `REACT_APP_BACKEND_URL/health`

So from the browser, requests go to the same origin (e.g. `http://localhost:3000/api/products`), and the CRA dev server forwards them to `http://192.168.29.205:4001/api/products`.

---

## 3. Backend CORS

If you ever use **direct** API calls (e.g. set `REACT_APP_API_BASE_URL` to the backend URL), the backend must allow the frontend origins.

Example (Express):

```js
const cors = require('cors')
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.56.1:5001'],
  credentials: true
}))
```

See **backend-examples/cors-server.example.js** for a drop-in CORS config.

---

## 4. API usage (both projects)

- **Website**: `src/api/client.ts` — axios with `baseURL` from `API_BASE_URL` (config/site.ts). Empty = same-origin requests (proxy). Paths include `/api` (e.g. `/api/products`).
- **Admin**: `src/lib/api.js` — fetch to relative `/api/...` (proxy). Auth header from `tvacha-admin-token`.

No change needed for normal proxy usage; just keep **REACT_APP_BACKEND_URL** set and restart dev servers after edits.

---

## 5. Test connection

In the **Admin** panel: **Hero Posters → Add/Edit** page has a **🧪 Test Backend Connection** button. It requests `/health` (proxied to the backend) and shows a success or error toast. Use it to confirm the proxy and backend are working.

---

## Quick checklist

1. Backend running at `http://192.168.29.205:4001`.
2. Both `.env` files have `REACT_APP_BACKEND_URL=http://192.168.29.205:4001`.
3. Dev servers restarted after any `.env` change.
4. Backend CORS allows `http://localhost:3000` and `http://192.168.56.1:5001` if using direct API URL.
5. Test button on Hero Poster edit page returns success.
