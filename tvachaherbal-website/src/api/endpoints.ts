/**
 * API endpoint paths. Base URL is set in client.ts (REACT_APP_API_URL).
 * Backend runs on port 4001; same network: use LAN IP in .env (e.g. http://192.168.1.100:4001).
 */

export const HEALTH = "/health";

// ——— Hero posters (public + admin) ———
export const HERO_POSTERS = "/api/hero-posters";
export const ADMIN_HERO_POSTERS = "/api/admin/hero-posters";
export function adminHeroPosterById(id: string) {
  return `/api/admin/hero-posters/${id}`;
}

// ——— Admin users ———
export const ADMINS_LIST = "/api/admin";
export const ADMINS_CREATE = "/api/admin/create";
export function adminById(id: string) {
  return `/api/admin/${id}`;
}
export function adminUpdate(id: string) {
  return `/api/admin/${id}`;
}
export function adminDelete(id: string) {
  return `/api/admin/${id}`;
}

// ——— Auth ———
export const AUTH_ADMIN_LOGIN = "/api/auth/login";
export const AUTH_ADMIN_FORGOT_PASSWORD = "/api/auth/forgot-password";
export const AUTH_ADMIN_RESET_PASSWORD = "/api/auth/reset-password";
export const AUTH_REGISTER = "/api/auth/register";
export const AUTH_CUSTOMER_LOGIN = "/api/auth/customer/login";
export const AUTH_CUSTOMER_FORGOT_PASSWORD = "/api/auth/customer/forgot-password";
export const AUTH_CUSTOMER_RESET_PASSWORD = "/api/auth/customer/reset-password";

// ——— Products ———
export const PRODUCTS_LIST = "/api/products";
export function productById(id: string) {
  return `/api/products/${id}`;
}
export const PRODUCTS_CREATE = "/api/products/create";
export const UPLOAD_IMAGE = "/api/upload/image";
export function productUpdate(id: string) {
  return `/api/products/${id}`;
}
export function productDelete(id: string) {
  return `/api/products/${id}`;
}

// ——— Product reviews/feedback ———
export function productReviews(productId: string) {
  return `/api/products/${productId}/reviews`;
}
export function productReviewSubmit(productId: string) {
  return `/api/products/${productId}/reviews`;
}
export function productReviewUpdate(productId: string, reviewId: string) {
  return `/api/products/${productId}/reviews/${reviewId}`;
}
export function productReviewDelete(productId: string, reviewId: string) {
  return `/api/products/${productId}/reviews/${reviewId}`;
}
export function productFeedbackNotification(productId: string, orderId: string) {
  return `/api/products/${productId}/feedback-notification?orderId=${orderId}`;
}

// ——— Product FAQs ———
export function productFaqs(productId: string) {
  return `/api/products/${productId}/faqs`;
}

// ——— Cart (customer) ———
export const CART_GET = "/api/cart";
export const CART_ADD = "/api/cart";
export const CART_UPDATE = "/api/cart";
export const CART_CLEAR = "/api/cart";
export function cartRemoveItem(productId: string) {
  return `/api/cart/items/${productId}`;
}

// ——— Bulk orders / bulk quote ———
export const BULK_ORDER_SUBMIT = "/api/bulk-orders";
export const BULK_QUOTE_SUBMIT = "/api/bulk-quote";

// ——— Orders ———
export const ORDERS_PLACE = "/api/orders";
export const ORDERS_MY = "/api/orders";
export const ADMIN_ORDERS_LIST = "/api/admin/orders";
export function adminOrderStatus(orderId: string) {
  return `/api/admin/orders/${orderId}/status`;
}
