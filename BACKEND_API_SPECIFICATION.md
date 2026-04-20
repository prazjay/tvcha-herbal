# Tvacha Herbal — Backend API Specification

This document describes all API endpoints required by the **Tvacha Herbal** frontend applications:
- **tvachaherbal-website** — Customer-facing store (React)
- **tvachaherbal-admin** — Admin panel (React)

**Base URL:** Backend runs on port `4001`. Frontends proxy `/api` and `/health` to `REACT_APP_API_URL` or `REACT_APP_BACKEND_URL` (default `http://127.0.0.1:4001`).

**Response wrapper:** The frontend expects successful responses in the form:
```json
{
  "success": true,
  "message": "Optional message",
  "data": { ... }
}
```
The frontend unwraps `data` automatically. If your backend returns the payload directly (no wrapper), that may also work depending on the client.

**Error response:**
```json
{
  "success": false,
  "message": "Error description"
}
```
Or: `{ "error": "...", "errors": ["..."] }`

---

## Authentication

| Client | Token key | Header |
|--------|-----------|--------|
| Admin panel | `tvacha-admin-token` (localStorage) | `Authorization: Bearer <token>` |
| Website (admin flows) | `admin_token` (localStorage) | `Authorization: Bearer <token>` |
| Website (customer) | `customer_token` (localStorage) | `Authorization: Bearer <token>` |

Return `401 Unauthorized` to trigger logout/redirect on the frontend.

---

## 1. Health Check

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check. Returns 200 if backend is up. Used to detect server/500 issues. |

---

## 2. Auth

### 2.1 Admin Login

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/login` | No | Admin login |

**Request body:**
```json
{
  "email": "admin@example.com",
  "password": "password123"
}
```

**Response (success):**
```json
{
  "success": true,
  "data": {
    "token": "jwt_or_session_token",
    "admin": {
      "_id": "...",
      "firstName": "...",
      "lastName": "...",
      "email": "...",
      "status": "active",
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

### 2.2 Customer Login

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/customer/login` | No | Customer login |

**Request body:**
```json
{
  "email": "user@example.com",
  "mobile": "9876543210",
  "password": "password123"
}
```
Note: `email` can be optional (empty string); `mobile` and `password` are required.

**Response (success):**
```json
{
  "success": true,
  "data": {
    "token": "jwt_or_session_token",
    "user": {
      "_id": "...",
      "name": "...",
      "email": "...",
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
```

### 2.3 Customer Register

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Customer registration |

**Request body:**
```json
{
  "name": "Customer Name",
  "email": "user@example.com",
  "mobile": "9876543210",
  "password": "password123"
}
```

**Response (success):** Same as Customer Login (`token` + `user`).

### 2.4 Customer Forgot Password (Send OTP)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/customer/forgot-password` | No | Send OTP to customer email |

**Request body:**
```json
{
  "email": "user@example.com"
}
```

### 2.5 Customer Reset Password

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/customer/reset-password` | No | Reset password with OTP |

**Request body:**
```json
{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "newpassword123"
}
```

---

## 3. Products

### 3.1 List Products (Public)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products` | No | Paginated product list |

**Query params:**
- `page` (number)
- `limit` (number)
- `sortBy` (string, e.g. `createdAt`, `price`)
- `order` (`asc` | `desc`)
- `search` (string, optional)
- `category` (string, optional)
- `tag` (string, optional)

**Response:**
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "_id": "...",
        "title": "...",
        "description": "...",
        "brand": "...",
        "category": "...",
        "price": 299,
        "discountPrice": 249,
        "stock": 50,
        "images": ["https://..."],
        "tags": ["tag1"],
        "ratings": 4.5,
        "reviews": [
          {
            "_id": "...",
            "user": { "_id": "...", "name": "...", "email": "..." },
            "comment": "...",
            "rating": 5
          }
        ],
        "createdBy": null,
        "createdAt": "...",
        "updatedAt": "..."
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 45,
      "totalPages": 4
    }
  }
}
```

### 3.2 Get Product by ID (Public)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products/:id` | No | Single product |

**Response:** Single product object (same shape as in list).

### 3.3 Create Product (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/products/create` | Admin | Create product |

**Request body:**
```json
{
  "title": "Product Title",
  "description": "Optional description",
  "brand": "Tvacha",
  "category": "Body Soap",
  "price": 299,
  "discountPrice": 249,
  "stock": 50,
  "images": ["https://..."],
  "tags": ["natural", "herbal"]
}
```

### 3.4 Update Product (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| PUT | `/api/products/:id` | Admin | Update product |

**Request body:** Same fields as create (all optional).

### 3.5 Delete Product (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| DELETE | `/api/products/:id` | Admin | Delete product |

---

## 4. Product Reviews / Feedback

### 4.1 Submit Product Review (Customer)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/products/:productId/reviews` | Customer | Submit product review/feedback |

**Request body:**
```json
{
  "rating": 5,
  "comment": "Great product!"
}
```

**Response:** `{ "success": true, "data": { ... } }` or updated product with new review.

---

## 5. Product FAQs

### 5.1 Get Product FAQs (Public)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products/:productId/faqs` | No | List FAQs for a product |

**Response:** Array of FAQs. If 404/empty, frontend falls back to dummy data.
```json
[
  {
    "_id": "...",
    "productId": "...",
    "question": "Is this suitable for sensitive skin?",
    "answer": "Yes...",
    "order": 1
  }
]
```

---

## 6. Hero Posters

### 6.1 Get Active Hero Posters (Public)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/hero-posters` | No | Returns only **active** posters for homepage carousel |

**Response:** Array of hero posters (active only).
```json
[
  {
    "_id": "...",
    "image": "https://...",
    "linkedProductId": "product_id_or_null",
    "title": "Summer Sale",
    "cta": "Shop Now",
    "active": true,
    "order": 1,
    "createdAt": "...",
    "updatedAt": "..."
  }
]
```

### 6.2 List All Hero Posters (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/hero-posters` | Admin | List all hero posters |

**Response:** Array of hero posters (all, including inactive).

### 6.3 Get Hero Poster by ID (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/hero-posters/:id` | Admin | Single poster |

### 6.4 Create Hero Poster (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/admin/hero-posters` | Admin | Create poster (max 3 recommended) |

**Request body:**
```json
{
  "image": "https://...",
  "linkedProductId": "product_id_or_null",
  "title": "Optional title",
  "cta": "Optional CTA text",
  "active": true,
  "order": 1
}
```

### 6.5 Update Hero Poster (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| PUT | `/api/admin/hero-posters/:id` | Admin | Update poster |

**Request body:** Same as create (all optional).

### 6.6 Delete Hero Poster (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| DELETE | `/api/admin/hero-posters/:id` | Admin | Delete poster |

---

## 7. Cart (Customer)

All cart endpoints require **Customer** auth.

### 7.1 Get Cart

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/cart` | Customer | Get current cart |

**Response:**
```json
{
  "_id": "...",
  "user": "user_id",
  "products": [
    {
      "_id": "...",
      "product": { "_id": "...", "title": "...", "price": 299, "images": [...] },
      "quantity": 2
    }
  ],
  "totalPrice": 598,
  "createdAt": "...",
  "updatedAt": "..."
}
```

### 7.2 Add to Cart

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/cart` | Customer | Add/update item in cart |

**Request body:**
```json
{
  "productId": "product_id",
  "quantity": 2
}
```

**Response:** Updated cart.

### 7.3 Update Cart Item Quantity

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| PUT | `/api/cart` | Customer | Update quantity |

**Request body:**
```json
{
  "productId": "product_id",
  "quantity": 3
}
```

### 7.4 Remove Item from Cart

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| DELETE | `/api/cart/items/:productId` | Customer | Remove one item |

**Response:** Updated cart.

### 7.5 Clear Cart

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| DELETE | `/api/cart` | Customer | Clear entire cart |

**Response:** Empty cart.

---

## 8. Bulk Orders

### 8.1 Submit Bulk Order (Customer)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/bulk-orders` | Customer | Submit bulk order request with cart snapshot |

Used when customer wants to place a bulk/wholesale order. Cart contents are sent as a snapshot. Backend should record the request and optionally trigger follow-up (e.g. admin contact).

**Request body:**
```json
{
  "name": "Customer Name",
  "address": "Full delivery address",
  "contactNumber": "+91 9876543210",
  "paymentMethod": "bank_transfer",
  "items": [
    {
      "productId": "product_id",
      "quantity": 5,
      "price": 249,
      "title": "Product Title"
    }
  ],
  "totalAmount": 1245
}
```

**Payment method values:** `bank_transfer` | `upi` | `cheque` | `cod`

**Response (success):**
```json
{
  "success": true,
  "message": "Bulk order request received",
  "data": {
    "_id": "bulk_order_id"
  }
}
```

---

## 9. Orders

### 9.1 Place Order (Customer)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/orders` | Customer | Place order from cart |

**Request body:**
```json
{
  "shippingAddress": {
    "street": "123 Main St",
    "city": "Mumbai",
    "state": "Maharashtra",
    "zip": "400001",
    "country": "India"
  },
  "paymentMethod": "cod"
}
```

**Payment method values:** `cod` | `card` | `upi` | `other`

**Response:** Created order or redirect to orders. Frontend navigates to `/my-orders` on success.

### 9.2 Get My Orders (Customer)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/orders` | Customer | List customer's orders |

**Query params:** `page`, `limit`

**Response:**
```json
{
  "orders": [
    {
      "_id": "...",
      "user": { "_id": "...", "name": "...", "email": "..." },
      "products": [
        {
          "product": { "_id": "...", "title": "...", "price": 299, "images": [...] },
          "quantity": 2,
          "price": 598
        }
      ],
      "totalAmount": 598,
      "shippingAddress": { "street": "...", "city": "...", "state": "...", "zip": "...", "country": "..." },
      "paymentStatus": "pending",
      "orderStatus": "Pending",
      "paymentMethod": "cod",
      "createdAt": "...",
      "updatedAt": "..."
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 5,
    "totalPages": 1
  }
}
```

**Order status values:** `Pending` | `Processing` | `Shipped` | `Delivered` | `Cancelled`  
**Payment status:** `pending` | `paid` | `failed` | `refunded`

### 9.3 List Orders (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin/orders` | Admin | List all orders |

**Query params:** `page`, `limit`, `status` (filter by orderStatus)

### 9.4 Update Order Status (Admin)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| PUT | `/api/admin/orders/:id/status` | Admin | Update order status |

**Request body:**
```json
{
  "orderStatus": "Shipped"
}
```

---

## 10. Admin Users (Optional)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/admin` | Admin | List admins |
| POST | `/api/admin/create` | Admin | Create admin |
| PUT | `/api/admin/:id` | Admin | Update admin |
| DELETE | `/api/admin/:id` | Admin | Delete admin |

**Create admin body:** `{ "firstName", "lastName", "email", "password" }`

---

## 11. Feedback Notification (Optional / Future)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products/:productId/feedback-notification?orderId=:orderId` | Customer | Check if customer can leave feedback (e.g. order delivered). Returns `{ eligible: boolean }`. |

*Frontend has this endpoint defined but does not call it yet. Can be used to show "Leave feedback" prompt only for delivered orders.*

---

## 12. Image Upload (Optional)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/upload/image` | Admin | Upload image, return URL |

**Request:** `multipart/form-data` with image file (field name `image`). Accept JPG, PNG, WebP; max 8MB recommended for hero posters.  
**Response:** `{ "success": true, "url": "https://..." }` or `{ "url": "..." }`. Frontend expects `url` in the response.

The admin hero poster form uploads images via this endpoint, then creates/updates the poster with the returned URL. See `backend-examples/upload-hero-posters.js` for an Express + Multer example saving to `/uploads/hero-posters`.

---

## Summary Table

| Category | Endpoints | Auth |
|----------|-----------|------|
| Health | `GET /health` | Public |
| Auth | Login, Register, Forgot/Reset password | Public |
| Products | List, Get, Create, Update, Delete | Public + Admin |
| Reviews | POST product review | Customer |
| FAQs | GET product FAQs | Public |
| Hero Posters | GET public, CRUD admin | Public + Admin |
| Cart | GET, POST, PUT, DELETE | Customer |
| Bulk Orders | POST submit bulk order | Customer |
| Orders | Place, My orders, Admin list, Update status | Customer + Admin |
| Admin | Admin CRUD (optional) | Admin |
| Upload | Image upload (optional) | Admin |

---

## Frontend Source References

- **Endpoints:** `tvachaherbal-website/src/api/endpoints.ts`
- **Types:** `tvachaherbal-website/src/types/api.ts`
- **API client:** `tvachaherbal-website/src/api/client.ts`
- **Admin API:** `tvachaherbal-admin/src/lib/api.js`

---

## Appendix: Admin Token Storage

- **Admin panel (tvachaherbal-admin):** Uses `tvacha-admin-token` in `localStorage`.
- **Website admin flows:** Uses `admin_token` in `localStorage` (if any).
- **Customer:** Uses `customer_token` in `localStorage`.

Ensure your backend accepts `Authorization: Bearer <token>` for protected routes.

---

*Generated from frontend codebase analysis. Last updated: March 2025.*
