# API Endpoints Reference (Backend)

All endpoints are relative to the backend base URL (e.g. `http://localhost:4001`).  
Used by **tvachaherbal-website** (store) and **tvachaherbal-admin** (admin panel).

---

## Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | Public | Health check (used by store’s BackendHealthBanner). |

---

## Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | Public | Customer registration. |
| POST | `/api/auth/customer/login` | Public | Customer login. Returns token. |
| POST | `/api/auth/customer/forgot-password` | Public | Send reset email (body: `{ email }`). |
| POST | `/api/auth/customer/reset-password` | Public | Reset password with token (body: token + new password). |
| POST | `/api/auth/login` | Public | Admin login. Returns token. |
| POST | `/api/auth/forgot-password` | Public | Admin forgot password. |
| POST | `/api/auth/reset-password` | Public | Admin reset password. |

---

## Hero posters

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/hero-posters` | Public | List hero carousel posters (store). |
| GET | `/api/admin/hero-posters` | Admin | List hero posters (admin). |
| GET | `/api/admin/hero-posters/:id` | Admin | Get one poster by id. |
| POST | `/api/admin/hero-posters` | Admin | Create hero poster. |
| PUT | `/api/admin/hero-posters/:id` | Admin | Update hero poster. |
| DELETE | `/api/admin/hero-posters/:id` | Admin | Delete hero poster. |

---

## Products

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products` | Public | List products. Query: `page`, `limit`, `sortBy`, `order`, `search`, `category`, `tag`. |
| GET | `/api/products/:id` | Public | Get single product by id. |
| POST | `/api/products/create` | Admin | Create product. |
| PUT | `/api/products/:id` | Admin | Update product. |
| DELETE | `/api/products/:id` | Admin | Delete product. |

---

## Product reviews / feedback

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products/:productId/reviews` | Public | List reviews for a product. |
| POST | `/api/products/:productId/reviews` | Customer | Submit a review (body: rating, comment). |
| PUT | `/api/products/:productId/reviews/:reviewId` | Customer | Update own review. |
| DELETE | `/api/products/:productId/reviews/:reviewId` | Customer | Delete own review. |
| GET | `/api/products/:productId/feedback-notification?orderId=:orderId` | Customer | Check if user can leave feedback (post-order). |

---

## Product FAQs

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products/:productId/faqs` | Public | List FAQs for a product. |

---

## Upload

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/upload/image` | Admin | Upload image (multipart/form-data). Returns `{ url }` or `{ data: { url } }`. |

---

## Cart (customer)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/cart` | Customer | Get current cart. |
| POST | `/api/cart` | Customer | Add item (body: `{ productId, quantity }`). |
| PUT | `/api/cart` | Customer | Update item quantity (body: `{ productId, quantity }`). |
| DELETE | `/api/cart` | Customer | Clear cart. |
| DELETE | `/api/cart/items/:productId` | Customer | Remove one item from cart. |

---

## Bulk orders / bulk quote

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/bulk-orders` | Customer | Submit bulk order (cart-based; legacy flow). Body: name, address, contactNumber, paymentMethod, items, totalAmount. |
| POST | `/api/bulk-quote` | Public | Submit bulk quote request (contact form). Body: `name`, `phone`, `email`, `message`, `quantityNeeded`, optional `productId`. |

---

## Orders

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/orders` | Customer | Place order (body: shippingAddress, paymentMethod, etc.). |
| GET | `/api/orders` | Customer | List my orders. Query: `page`, `limit`. |
| GET | `/api/admin/orders` | Admin | List all orders. Query: `page`, `limit`, `status`. |
| PUT | `/api/admin/orders/:orderId/status` | Admin | Update order status (body: `{ orderStatus }`). |

---

## Admin users (if used)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin` | Admin | List admins. |
| POST | `/api/admin/create` | Admin | Create admin. |
| GET | `/api/admin/:id` | Admin | Get admin by id. |
| PUT | `/api/admin/:id` | Admin | Update admin. |
| DELETE | `/api/admin/:id` | Admin | Delete admin. |

---

## Auth headers

- **Customer:** `Authorization: Bearer <customer_token>`
- **Admin:** `Authorization: Bearer <admin_token>`

Tokens are returned from the respective login endpoints and stored in the frontend (e.g. localStorage).

---

## Source of truth

- **Store (website):** `tvachaherbal-website/src/api/endpoints.ts`
- **Admin:** `tvachaherbal-admin/src/api/api.js` (paths relative to base `/api`)
