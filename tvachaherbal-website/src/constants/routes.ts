/** Application route paths – single source of truth for navigation. */

export const ROUTES = {
  CUSTOMER_LOGIN: "/customer-login",
  CUSTOMER_FORGOT_PASSWORD: "/customer-login/forgot-password",
  CUSTOMER_PROFILE: "/profile",
  REGISTER: "/register",
  STORE: "/",
  SHOP: "/shop",
  PRODUCT_DETAIL: (id: string) => `/product/${id}`,
  CART: "/cart",
  BULK_ORDER: "/bulk-order",
  CHECKOUT: "/checkout",
  MY_ORDERS: "/my-orders",
  TRACK_ORDER: "/track-order",
  ABOUT: "/about",
  CONTACT: "/contact",
  FAQ: "/faq",
  POLICIES: "/policies",
} as const;
