# Tvacha Herbal — Dummy backend

In-memory Express server with **no MongoDB**. Same route shapes as the real backend so the website and admin panel can run for UI and flow testing.

## Run

```bash
npm install --prefix dummy-backend
npm run dev --prefix dummy-backend
```

Default URL: `http://localhost:4002`

## Point frontends here

Set in `tvachaherbal-website/.env` and `tvachaherbal-admin/.env`:

```env
REACT_APP_BACKEND_URL=http://localhost:4002
```

Restart CRA dev servers after changing `.env`.

## Auth (demo)

- **Admin login** (`POST /api/auth/login`): any email + password with length ≥ 6 returns a demo admin and token.
- **Customer login** (`POST /api/auth/customer/login`): use mobile `9876543210` and password `Customer@123`, or register first.
- Tokens are opaque strings starting with `dummy.`; the server validates them in memory.

## Switch back to real backend

Point `REACT_APP_BACKEND_URL` at your real API (e.g. `http://localhost:1313`) and restart the frontends.
