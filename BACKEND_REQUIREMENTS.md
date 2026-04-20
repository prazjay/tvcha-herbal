# Tvacha Herbal — Backend Requirements for Developer

This document lists **all APIs the backend must implement** for the Tvacha Herbal e-commerce platform. Use it as a requirements checklist. For full request/response schemas, see **BACKEND_API_SPECIFICATION.md**.

---

## Environment

| Setting | Value |
|---------|-------|
| **Port** | 4001 |
| **Base path** | `/api` for API routes, `/health` for health check |
| **CORS** | Allow frontend origins (localhost:3000, etc.) |

---

## Response Format

**Success:**
```json
{ "success": true, "message": "Optional", "data": { ... } }
```

**Error:**
```json
{ "success": false, "message": "Error description" }
```
Return `401` for unauthorized requests.

---

## Authentication

- **Header:** `Authorization: Bearer <token>`
- **Admin token:** Stored as `tvacha-admin-token` (admin panel) or `admin_token` (website)
- **Customer token:** Stored as `customer_token`

---

## API Requirements Checklist

### Core (Required)

| # | Method | Path | Auth | Purpose |
|---|--------|------|------|---------|
| 1 | GET | `/health` | — | Health check (200 OK) |
| 2 | POST | `/api/auth/login` | — | Admin login |
| 3 | POST | `/api/auth/customer/login` | — | Customer login |
| 4 | POST | `/api/auth/register` | — | Customer registration |
| 5 | GET | `/api/products` | — | List products (paginated, filterable) |
| 6 | GET | `/api/products/:id` | — | Get single product |
| 7 | POST | `/api/products/create` | Admin | Create product |
| 8 | PUT | `/api/products/:id` | Admin | Update product |
| 9 | DELETE | `/api/products/:id` | Admin | Delete product |
| 10 | GET | `/api/cart` | Customer | Get cart |
| 11 | POST | `/api/cart` | Customer | Add to cart |
| 12 | PUT | `/api/cart` | Customer | Update cart item quantity |
| 13 | DELETE | `/api/cart/items/:productId` | Customer | Remove cart item |
| 14 | DELETE | `/api/cart` | Customer | Clear cart |
| 15 | POST | `/api/orders` | Customer | Place order |
| 16 | GET | `/api/orders` | Customer | Get my orders |
| 17 | GET | `/api/admin/orders` | Admin | List all orders |
| 18 | PUT | `/api/admin/orders/:id/status` | Admin | Update order status |

### Bulk Orders (Required)

| # | Method | Path | Auth | Purpose |
|---|--------|------|------|---------|
| 19 | POST | `/api/bulk-orders` | Customer | Submit bulk order request |

### Product Reviews & FAQs (Required)

| # | Method | Path | Auth | Purpose |
|---|--------|------|------|---------|
| 20 | POST | `/api/products/:productId/reviews` | Customer | Submit product review |
| 21 | GET | `/api/products/:productId/faqs` | — | Get product FAQs (404 = frontend uses dummy) |

### Hero Posters (Required)

| # | Method | Path | Auth | Purpose |
|---|--------|------|------|---------|
| 22 | GET | `/api/hero-posters` | — | Get active posters (homepage carousel) |
| 23 | GET | `/api/admin/hero-posters` | Admin | List all posters |
| 24 | GET | `/api/admin/hero-posters/:id` | Admin | Get single poster |
| 25 | POST | `/api/admin/hero-posters` | Admin | Create poster |
| 26 | PUT | `/api/admin/hero-posters/:id` | Admin | Update poster |
| 27 | DELETE | `/api/admin/hero-posters/:id` | Admin | Delete poster |

### Optional / Later

| # | Method | Path | Auth | Purpose |
|---|--------|------|------|---------|
| — | POST | `/api/auth/customer/forgot-password` | — | Send OTP to email |
| — | POST | `/api/auth/customer/reset-password` | — | Reset password with OTP |
| — | GET | `/api/admin` | Admin | List admins |
| — | POST | `/api/admin/create` | Admin | Create admin |
| — | POST | `/api/upload/image` | Admin | Upload image, return URL |
| — | GET | `/api/products/:productId/feedback-notification` | Customer | Check feedback eligibility |

---

## Data Models (Summary)

### Product
`_id`, `title`, `description`, `brand`, `category`, `price`, `discountPrice`, `stock`, `images[]`, `tags[]`, `ratings`, `reviews[]`, timestamps

### Order
`_id`, `user`, `products[]`, `totalAmount`, `shippingAddress`, `paymentStatus`, `orderStatus`, `paymentMethod`, timestamps

### Hero Poster
`_id`, `image`, `linkedProductId`, `title`, `cta`, `active`, `order`, timestamps

### Bulk Order
`_id`, `name`, `address`, `contactNumber`, `paymentMethod`, `items[]`, `totalAmount`, `user` (from token), timestamps

---

## Suggested Implementation Order

1. **Phase 1 — Auth & Products**
   - Health, Admin login, Customer login/register
   - Products CRUD, Products list (public)

2. **Phase 2 — Cart & Orders**
   - Cart (get, add, update, remove, clear)
   - Place order, My orders
   - Admin orders list & status update

3. **Phase 3 — Bulk Orders**
   - POST `/api/bulk-orders`

4. **Phase 4 — Reviews, FAQs, Hero Posters**
   - Product reviews, Product FAQs
   - Hero posters (public + admin CRUD)

5. **Phase 5 — Optional**
   - Forgot/Reset password
   - Admin CRUD, Image upload

---

## Reference

- **Full API spec:** `BACKEND_API_SPECIFICATION.md`
- **Frontend endpoints:** `tvachaherbal-website/src/api/endpoints.ts`
- **TypeScript types:** `tvachaherbal-website/src/types/api.ts`

---

*For backend developer. Last updated: March 2025.*
