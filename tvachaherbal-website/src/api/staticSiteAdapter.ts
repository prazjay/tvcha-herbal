/**
 * Axios adapter when REACT_APP_STATIC_SITE=true — no network; catalog from
 * /static-site/catalog.json (or embedded fallback), cart/orders/reviews in localStorage.
 */

import type { AxiosResponse, InternalAxiosRequestConfig } from "axios";
import type {
  Cart,
  CartItem,
  HeroPoster,
  Order,
  OrderListData,
  PlaceOrderRequest,
  Product,
  ProductListData,
  ProductFaq,
  RegisterRequest,
  CustomerLoginRequest,
  Review,
  UserFromApi,
} from "../types/api";

const CART_ITEMS_KEY = "tvacha_static_cart_items_v1";
const ORDERS_KEY = "tvacha_static_orders_v1";
const REVIEWS_OVERRIDE_KEY = "tvacha_static_reviews_override_v1";
const CUSTOMER_USER_JSON = "customer_user";

interface CatalogFile {
  heroPosters: HeroPoster[];
  products: Product[];
  faqsByProductId?: Record<string, ProductFaq[]>;
}

function ok<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return {
    data,
    status,
    statusText: "OK",
    headers: {},
    config,
    request: {},
  };
}

function parseBody(raw: unknown): Record<string, unknown> {
  if (raw == null) return {};
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  if (typeof raw === "object" && !Array.isArray(raw)) return raw as Record<string, unknown>;
  return {};
}

function getPath(config: InternalAxiosRequestConfig): string {
  const u = config.url || "";
  if (u.startsWith("http")) {
    try {
      return new URL(u).pathname;
    } catch {
      return u.split("?")[0] || "";
    }
  }
  return u.split("?")[0] || "";
}

function getQuery(config: InternalAxiosRequestConfig): URLSearchParams {
  const u = config.url || "";
  if (u.includes("?")) {
    const q = u.slice(u.indexOf("?") + 1);
    return new URLSearchParams(q);
  }
  const p = config.params as Record<string, string | number | undefined> | undefined;
  const sp = new URLSearchParams();
  if (p) {
    Object.entries(p).forEach(([k, v]) => {
      if (v !== undefined && v !== null) sp.set(k, String(v));
    });
  }
  return sp;
}

function customerUserId(): string {
  try {
    const raw = sessionStorage.getItem(CUSTOMER_USER_JSON);
    if (!raw) return "guest";
    const o = JSON.parse(raw) as { id?: string };
    return typeof o.id === "string" ? o.id : "guest";
  } catch {
    return "guest";
  }
}

function readCartItems(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_ITEMS_KEY);
    if (!raw) return {};
    const o = JSON.parse(raw) as unknown;
    if (o != null && typeof o === "object" && !Array.isArray(o)) return o as Record<string, number>;
    return {};
  } catch {
    return {};
  }
}

function writeCartItems(items: Record<string, number>): void {
  localStorage.setItem(CART_ITEMS_KEY, JSON.stringify(items));
}

function readOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const a = JSON.parse(raw) as unknown;
    return Array.isArray(a) ? (a as Order[]) : [];
  } catch {
    return [];
  }
}

function writeOrders(orders: Order[]): void {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function readReviewOverrides(): Record<string, Review[]> {
  try {
    const raw = localStorage.getItem(REVIEWS_OVERRIDE_KEY);
    if (!raw) return {};
    const o = JSON.parse(raw) as unknown;
    if (o != null && typeof o === "object" && !Array.isArray(o)) return o as Record<string, Review[]>;
    return {};
  } catch {
    return {};
  }
}

function writeReviewOverrides(o: Record<string, Review[]>): void {
  localStorage.setItem(REVIEWS_OVERRIDE_KEY, JSON.stringify(o));
}

function mergedReviews(productId: string, base: Review[]): Review[] {
  const o = readReviewOverrides();
  return o[productId] != null ? o[productId] : base;
}

function setMergedReviews(productId: string, reviews: Review[]): void {
  const o = readReviewOverrides();
  o[productId] = reviews;
  writeReviewOverrides(o);
}

function productMap(products: Product[]): Map<string, Product> {
  const m = new Map<string, Product>();
  products.forEach((p) => m.set(p._id, p));
  return m;
}

function effectivePrice(p: Product): number {
  return p.discountPrice != null && p.discountPrice < p.price ? p.discountPrice : p.price;
}

function buildCart(products: Product[], userId: string): Cart {
  const items = readCartItems();
  const pmap = productMap(products);
  const cartItems: CartItem[] = [];
  let total = 0;
  for (const [pid, qty] of Object.entries(items)) {
    if (qty <= 0) continue;
    const p = pmap.get(pid);
    if (!p) continue;
    total += effectivePrice(p) * qty;
    cartItems.push({ product: p, quantity: qty });
  }
  return {
    _id: "static-cart",
    user: userId,
    products: cartItems,
    totalPrice: total,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

function filterSortPaginateProducts(
  all: Product[],
  search: string,
  category: string,
  tag: string,
  sortBy: string,
  order: "asc" | "desc",
  page: number,
  limit: number
): ProductListData {
  let list = [...all];
  const s = search.trim().toLowerCase();
  if (s) {
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(s) ||
        (p.description ?? "").toLowerCase().includes(s) ||
        (p.tags ?? []).some((t) => t.toLowerCase().includes(s))
    );
  }
  if (category.trim()) {
    list = list.filter((p) => p.category.toLowerCase() === category.trim().toLowerCase());
  }
  if (tag.trim()) {
    list = list.filter((p) => (p.tags ?? []).includes(tag.trim()));
  }
  const mult = order === "desc" ? -1 : 1;
  if (sortBy === "price") {
    list.sort((a, b) => (effectivePrice(a) - effectivePrice(b)) * mult);
  } else if (sortBy === "title") {
    list.sort((a, b) => a.title.localeCompare(b.title) * mult);
  } else {
    list.sort((a, b) => (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * mult);
  }
  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const pg = Math.min(Math.max(1, page), totalPages);
  const start = (pg - 1) * limit;
  const slice = list.slice(start, start + limit);
  return {
    products: slice,
    pagination: { page: pg, limit, total, totalPages },
  };
}

function makeUser(fields: { name: string; mobile: string }): UserFromApi {
  const id = `u_${(fields.mobile || "").replace(/\D/g, "") || String(Date.now())}`;
  const email = `${id.replace(/[^a-z0-9]/gi, "")}@preview.local`;
  const now = new Date().toISOString();
  return {
    _id: id,
    name: fields.name || "Customer",
    email,
    createdAt: now,
    updatedAt: now,
  };
}

const FALLBACK_CATALOG: CatalogFile = {
  heroPosters: [
    {
      _id: "hp-fb",
      image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=1200&h=675&fit=crop",
      linkedProductId: null,
      title: "Tvacha Herbal",
      cta: "Shop",
      active: true,
      order: 0,
    },
  ],
  products: [
    {
      _id: "static-fallback",
      title: "Demo Product (offline catalog)",
      description: "Add public/static-site/catalog.json for full catalog.",
      brand: "Tvacha Herbal",
      category: "Face Care",
      price: 199,
      discountPrice: null,
      stock: 99,
      images: ["https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&h=800&fit=crop"],
      tags: ["demo"],
      ratings: 4.5,
      reviews: [],
      createdBy: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],
};

let catalogPromise: Promise<CatalogFile> | null = null;

function loadCatalog(): Promise<CatalogFile> {
  if (catalogPromise) return catalogPromise;
  catalogPromise = (async () => {
    const prefix = (process.env.PUBLIC_URL ?? "").replace(/\/$/, "");
    const url = `${prefix}/static-site/catalog.json`;
    try {
      const res = await fetch(url);
      if (!res.ok) return FALLBACK_CATALOG;
      const json = (await res.json()) as CatalogFile;
      if (!json || !Array.isArray(json.products) || json.products.length === 0) return FALLBACK_CATALOG;
      return {
        heroPosters: Array.isArray(json.heroPosters) ? json.heroPosters : [],
        products: json.products,
        faqsByProductId: json.faqsByProductId ?? {},
      };
    } catch {
      return FALLBACK_CATALOG;
    }
  })();
  return catalogPromise;
}

function cloneProduct(p: Product): Product {
  return {
    ...p,
    images: [...(p.images ?? [])],
    tags: [...(p.tags ?? [])],
    reviews: (p.reviews ?? []).map((r) => ({ ...r, user: { ...r.user } })),
  };
}

export async function staticSiteAdapter(
  config: InternalAxiosRequestConfig
): Promise<AxiosResponse> {
  const method = (config.method || "get").toLowerCase();
  const pathname = getPath(config);
  const qs = getQuery(config);
  const catalog = await loadCatalog();
  const products = catalog.products.map(cloneProduct);
  const pmap = productMap(products);

  if (method === "get" && pathname === "/health") {
    return ok(config, { ok: true, mode: "static" });
  }

  if (method === "get" && pathname === "/api/hero-posters") {
    const list = (catalog.heroPosters ?? []).filter((h) => h.active !== false);
    return ok(config, list);
  }

  if (method === "get" && pathname === "/api/products") {
    const page = Number(qs.get("page") ?? "1") || 1;
    const limit = Number(qs.get("limit") ?? "12") || 12;
    const search = qs.get("search") ?? "";
    const category = qs.get("category") ?? "";
    const tag = qs.get("tag") ?? "";
    const sortBy = qs.get("sortBy") ?? "createdAt";
    const order = (qs.get("order") === "asc" ? "asc" : "desc") as "asc" | "desc";
    const data = filterSortPaginateProducts(products, search, category, tag, sortBy, order, page, limit);
    return ok(config, data);
  }

  const productIdMatch = /^\/api\/products\/([^/]+)$/.exec(pathname);
  if (method === "get" && productIdMatch) {
    const id = productIdMatch[1];
    const p = pmap.get(id);
    if (!p) {
      const err = Object.assign(new Error("Not found"), { response: { status: 404, data: { message: "Not found" } } });
      return Promise.reject(err);
    }
    const clone = cloneProduct(p);
    clone.reviews = mergedReviews(id, clone.reviews ?? []);
    return ok(config, clone);
  }

  const faqsMatch = /^\/api\/products\/([^/]+)\/faqs$/.exec(pathname);
  if (method === "get" && faqsMatch) {
    const id = faqsMatch[1];
    const fromFile = catalog.faqsByProductId?.[id];
    return ok(config, Array.isArray(fromFile) ? fromFile : []);
  }

  const reviewSubmitMatch = /^\/api\/products\/([^/]+)\/reviews$/.exec(pathname);
  if (method === "post" && reviewSubmitMatch) {
    const id = reviewSubmitMatch[1];
    const body = parseBody(config.data);
    const p = pmap.get(id);
    const base = (p?.reviews ?? []).slice();
    const list = mergedReviews(id, base);
    const uid = customerUserId();
    const custJson = sessionStorage.getItem(CUSTOMER_USER_JSON);
    let name = "You";
    let email = "you@preview.local";
    try {
      if (custJson) {
        const u = JSON.parse(custJson) as { name?: string; email?: string };
        if (u.name) name = u.name;
        if (u.email) email = u.email;
      }
    } catch {
      /* ignore */
    }
    const newReview: Review = {
      _id: `rev-${Date.now()}`,
      user: { _id: uid, name, email },
      comment: String(body.comment ?? ""),
      rating: Number(body.rating) || 5,
    };
    setMergedReviews(id, [...list, newReview]);
    return ok(config, { success: true, message: "Posted" });
  }

  const reviewEditMatch = /^\/api\/products\/([^/]+)\/reviews\/([^/]+)$/.exec(pathname);
  if ((method === "put" || method === "delete") && reviewEditMatch) {
    const id = reviewEditMatch[1];
    const reviewId = reviewEditMatch[2];
    const p = pmap.get(id);
    const base = (p?.reviews ?? []).slice();
    let list = mergedReviews(id, base);
    if (method === "delete") {
      list = list.filter((r) => r._id !== reviewId);
    } else {
      const body = parseBody(config.data);
      list = list.map((r) =>
        r._id === reviewId
          ? { ...r, rating: Number(body.rating) ?? r.rating, comment: String(body.comment ?? r.comment) }
          : r
      );
    }
    setMergedReviews(id, list);
    return ok(config, { success: true, message: "OK" });
  }

  if (method === "post" && pathname === "/api/auth/register") {
    const b = parseBody(config.data) as unknown as RegisterRequest;
    const user = makeUser({ name: String(b.name ?? ""), mobile: String(b.mobile ?? "") });
    return ok(config, { token: "static-customer-token", user });
  }

  if (method === "post" && pathname === "/api/auth/customer/login") {
    const b = parseBody(config.data) as unknown as CustomerLoginRequest;
    const user = makeUser({ name: "Customer", mobile: String(b.mobile ?? "") });
    return ok(config, { token: "static-customer-token", user });
  }

  if (method === "post" && (pathname === "/api/auth/customer/forgot-password" || pathname === "/api/auth/customer/reset-password")) {
    return ok(config, { success: true, message: "ok" });
  }

  if (method === "get" && pathname === "/api/cart") {
    return ok(config, buildCart(products, customerUserId()));
  }

  if (method === "post" && pathname === "/api/cart") {
    const b = parseBody(config.data);
    const productId = String(b.productId ?? "");
    const quantity = Math.max(1, Number(b.quantity ?? 1) || 1);
    const items = { ...readCartItems() };
    items[productId] = (items[productId] ?? 0) + quantity;
    writeCartItems(items);
    return ok(config, buildCart(products, customerUserId()));
  }

  if (method === "put" && pathname === "/api/cart") {
    const b = parseBody(config.data);
    const productId = String(b.productId ?? "");
    const quantity = Math.max(0, Number(b.quantity ?? 0) || 0);
    const items = { ...readCartItems() };
    if (quantity === 0) delete items[productId];
    else items[productId] = quantity;
    writeCartItems(items);
    return ok(config, buildCart(products, customerUserId()));
  }

  const removeItemMatch = /^\/api\/cart\/items\/([^/]+)$/.exec(pathname);
  if (method === "delete" && removeItemMatch) {
    const items = { ...readCartItems() };
    delete items[removeItemMatch[1]];
    writeCartItems(items);
    return ok(config, buildCart(products, customerUserId()));
  }

  if (method === "delete" && pathname === "/api/cart") {
    writeCartItems({});
    return ok(config, buildCart(products, customerUserId()));
  }

  if (method === "get" && pathname === "/api/orders") {
    const page = Number(qs.get("page") ?? "1") || 1;
    const limit = Number(qs.get("limit") ?? "10") || 10;
    const uid = customerUserId();
    const mine = readOrders().filter((o) => {
      if (typeof o.user === "string") return o.user === uid;
      const u = o.user as UserFromApi;
      return u._id === uid;
    });
    mine.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    const total = mine.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const pg = Math.min(Math.max(1, page), totalPages);
    const start = (pg - 1) * limit;
    const slice = mine.slice(start, start + limit);
    const data: OrderListData = {
      orders: slice,
      pagination: { page: pg, limit, total, totalPages },
    };
    return ok(config, data);
  }

  if (method === "post" && pathname === "/api/orders") {
    const body = parseBody(config.data) as unknown as PlaceOrderRequest;
    const cart = buildCart(products, customerUserId());
    if (!cart.products?.length) {
      const err = Object.assign(new Error("Cart empty"), {
        response: { status: 400, data: { message: "Cart is empty" } },
      });
      return Promise.reject(err);
    }
    const uid = customerUserId();
    const now = new Date().toISOString();
    const orderId = `ord_${Date.now()}`;
    let userField: string | UserFromApi = uid;
    try {
      const raw = sessionStorage.getItem(CUSTOMER_USER_JSON);
      if (raw) {
        const cu = JSON.parse(raw) as { id?: string; name?: string; email?: string };
        userField = {
          _id: cu.id ?? uid,
          name: cu.name ?? "Customer",
          email: cu.email ?? "",
          createdAt: now,
          updatedAt: now,
        };
      }
    } catch {
      /* use uid */
    }
    const productsLine = cart.products.map((ci) => {
      const p = typeof ci.product === "object" && ci.product ? ci.product : pmap.get(String(ci.product));
      const pid = p?._id ?? String(ci.product);
      const price = p ? effectivePrice(p) : 0;
      return { product: pid, quantity: ci.quantity, price };
    });
    const totalAmount = cart.totalPrice;
    const order: Order = {
      _id: orderId,
      user: userField,
      products: productsLine,
      totalAmount,
      shippingAddress: body.shippingAddress,
      paymentStatus: "paid",
      orderStatus: "Processing",
      paymentMethod: body.paymentMethod ?? "cod",
      createdAt: now,
      updatedAt: now,
    };
    const orders = [order, ...readOrders()];
    writeOrders(orders);
    writeCartItems({});
    return ok(config, order);
  }

  if (method === "post" && (pathname === "/api/bulk-quote" || pathname === "/api/bulk-orders")) {
    return ok(config, { success: true, message: "Received (static demo)." });
  }

  const err = Object.assign(new Error(`Static mode: unhandled ${method} ${pathname}`), {
    response: { status: 501, data: { message: "Not implemented in static demo" } },
  });
  return Promise.reject(err);
}
