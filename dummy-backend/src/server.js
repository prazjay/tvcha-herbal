/**
 * Tvacha Herbal — dummy in-memory API (no database).
 * Matches route patterns expected by tvachaherbal-website and tvachaherbal-admin.
 */
require("dotenv").config();

const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const PORT = Number(process.env.PORT || 4002);
const corsOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const app = express();
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || corsOrigins.length === 0 || corsOrigins.includes(origin)) cb(null, true);
      else cb(null, false);
    },
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

function ok(res, data, message = "Success", status = 200) {
  return res.status(status).json({ success: true, message, data });
}
function fail(res, message = "Error", status = 400, extra = {}) {
  return res.status(status).json({ success: false, message, ...extra });
}

function oid() {
  return crypto.randomBytes(12).toString("hex");
}

function makeToken(payload) {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `dummy.${body}`;
}
function readToken(raw) {
  if (!raw || typeof raw !== "string" || !raw.startsWith("dummy.")) return null;
  try {
    const json = Buffer.from(raw.slice(6), "base64url").toString("utf8");
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function bearer(req) {
  const h = req.headers.authorization || "";
  if (!h.startsWith("Bearer ")) return null;
  return h.slice(7).trim();
}

function requireAdmin(req, res, next) {
  const t = bearer(req);
  const p = readToken(t);
  if (!p || p.role !== "admin") return fail(res, "Unauthorized", 401);
  req.auth = p;
  next();
}

function requireCustomer(req, res, next) {
  const t = bearer(req);
  const p = readToken(t);
  if (!p || p.role !== "customer") return fail(res, "Unauthorized", 401);
  req.auth = p;
  next();
}

const now = () => new Date().toISOString();

/** @type {Map<string, any>} */
const customersByMobile = new Map();
/** @type {Map<string, any>} */
const customersById = new Map();

function seedCustomer() {
  const id = "cccccccccccccccccccccccc";
  const u = {
    _id: id,
    name: "Demo Customer",
    email: "customer@example.com",
    mobile: "9876543210",
    password: "Customer@123",
    createdAt: now(),
    updatedAt: now(),
  };
  customersByMobile.set(u.mobile, u);
  customersById.set(id, u);
}
seedCustomer();

const demoAdmin = {
  _id: "aaaaaaaaaaaaaaaaaaaaaaaa",
  firstName: "Demo",
  lastName: "Admin",
  email: "admin@tvachaherbal.com",
  status: "active",
  createdAt: now(),
  updatedAt: now(),
};

/** @type {any[]} */
let products = [
  {
    _id: "111111111111111111111111",
    title: "Neem Herbal Face Wash",
    description: "Gentle daily cleanser with neem and aloe.",
    brand: "Tvacha Herbal",
    category: "Face Care",
    price: 299,
    discountPrice: 249,
    stock: 80,
    images: ["https://placehold.co/600x600/2d5a4a/fff?text=Face+Wash"],
    tags: ["herbal", "neem"],
    ratings: 4.5,
    reviews: [],
    createdBy: null,
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: "222222222222222222222222",
    title: "Turmeric Body Soap",
    description: "Natural soap bar with turmeric and coconut oil.",
    brand: "Tvacha Herbal",
    category: "Body Soap",
    price: 149,
    discountPrice: null,
    stock: 200,
    images: ["https://placehold.co/600x600/8b7355/fff?text=Soap"],
    tags: ["turmeric", "natural"],
    ratings: 4.2,
    reviews: [],
    createdBy: null,
    createdAt: now(),
    updatedAt: now(),
  },
];

/** @type {Map<string, { products: { product: string; quantity: number }[]; totalPrice: number }>} */
const carts = new Map();

/** @type {any[]} */
let orders = [];

/** @type {any[]} */
let heroPosters = [
  {
    _id: "bbbbbbbbbbbbbbbbbbbbbbbb",
    image: "https://placehold.co/1200x400/2d5a4a/fff?text=Welcome+to+Tvacha",
    linkedProductId: "111111111111111111111111",
    title: "Natural skincare",
    cta: "Shop now",
    active: true,
    order: 1,
    createdAt: now(),
    updatedAt: now(),
  },
];

/** @type {Map<string, { question: string; answer: string; order: number; _id: string }[]>} */
const faqsByProduct = new Map();

function defaultFaqs(pid) {
  return [
    { _id: "faq1", productId: pid, question: "Is it suitable for sensitive skin?", answer: "Yes; patch test recommended.", order: 1 },
    { _id: "faq2", productId: pid, question: "How long does one bottle last?", answer: "About 2–3 months with daily use.", order: 2 },
  ];
}

/** @type {any[]} */
let bulkOrders = [];
/** @type {any[]} */
let bulkQuotes = [];

// ——— Health ———
app.get("/health", (_req, res) => ok(res, { status: "ok", port: PORT }, "Dummy backend healthy"));

// ——— Auth ———
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password || String(password).length < 6) {
    return fail(res, "Valid email and password (min 6 chars) required");
  }
  const token = makeToken({ role: "admin", sub: demoAdmin._id, email: String(email).toLowerCase() });
  return ok(res, { token, admin: demoAdmin }, "Admin login successful");
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, mobile, password } = req.body || {};
  if (!name || !email || !mobile || !password) return fail(res, "name, email, mobile, password required");
  if (customersByMobile.has(String(mobile))) return fail(res, "User already exists", 409);
  const id = oid();
  const u = {
    _id: id,
    name: String(name).trim(),
    email: String(email).toLowerCase().trim(),
    mobile: String(mobile).trim(),
    password: String(password),
    createdAt: now(),
    updatedAt: now(),
  };
  customersByMobile.set(u.mobile, u);
  customersById.set(id, u);
  const token = makeToken({ role: "customer", sub: id, name: u.name, email: u.email });
  return ok(
    res,
    {
      token,
      user: { _id: id, name: u.name, email: u.email, createdAt: u.createdAt, updatedAt: u.updatedAt },
    },
    "Registration successful",
    201
  );
});

app.post("/api/auth/customer/login", (req, res) => {
  const { mobile, email, password } = req.body || {};
  if (!password || (!mobile && !email)) return fail(res, "mobile/email and password required");
  let u;
  if (mobile) u = customersByMobile.get(String(mobile).trim());
  else u = [...customersByMobile.values()].find((x) => x.email === String(email).toLowerCase().trim());
  if (!u || u.password !== String(password)) return fail(res, "Invalid credentials", 401);
  const token = makeToken({ role: "customer", sub: u._id, name: u.name, email: u.email });
  return ok(res, {
    token,
    user: { _id: u._id, name: u.name, email: u.email, createdAt: u.createdAt, updatedAt: u.updatedAt },
  });
});

app.post("/api/auth/customer/forgot-password", (_req, res) => ok(res, { sent: true, otp: "123456" }, "Dev OTP"));
app.post("/api/auth/customer/reset-password", (req, res) => {
  const { email, otp, newPassword } = req.body || {};
  if (!email || !otp || !newPassword) return fail(res, "email, otp, newPassword required");
  const u = [...customersByMobile.values()].find((x) => x.email === String(email).toLowerCase().trim());
  if (!u || String(otp) !== "123456") return fail(res, "Invalid OTP", 400);
  u.password = String(newPassword);
  u.updatedAt = now();
  return ok(res, { updated: true }, "Password reset (dummy)");
});

app.post("/api/auth/forgot-password", (_req, res) => ok(res, { sent: true, otp: "123456" }, "Dev OTP"));
app.post("/api/auth/reset-password", (req, res) => {
  const { otp } = req.body || {};
  if (String(otp) !== "123456") return fail(res, "Invalid OTP", 400);
  return ok(res, { updated: true }, "Password reset (dummy)");
});

// ——— Products ———
app.get("/api/products", (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 12)));
  const search = String(req.query.search || "").toLowerCase();
  const category = String(req.query.category || "");
  const tag = String(req.query.tag || "");
  let list = [...products];
  if (search) list = list.filter((p) => p.title.toLowerCase().includes(search));
  if (category) list = list.filter((p) => p.category === category);
  if (tag) list = list.filter((p) => (p.tags || []).includes(tag));
  const total = list.length;
  const slice = list.slice((page - 1) * limit, page * limit);
  return ok(res, {
    products: slice,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

app.get("/api/products/:id", (req, res) => {
  const p = products.find((x) => x._id === req.params.id);
  if (!p) return fail(res, "Product not found", 404);
  return ok(res, p);
});

app.post("/api/products/create", requireAdmin, (req, res) => {
  const b = req.body || {};
  const doc = {
    _id: oid(),
    title: b.title || "Untitled",
    description: b.description || "",
    brand: b.brand || "Tvacha Herbal",
    category: b.category || "General",
    price: Number(b.price || 0),
    discountPrice: b.discountPrice ?? null,
    stock: Number(b.stock || 0),
    images: Array.isArray(b.images) ? b.images : [],
    tags: Array.isArray(b.tags) ? b.tags : [],
    ratings: 0,
    reviews: [],
    createdBy: req.auth.sub,
    createdAt: now(),
    updatedAt: now(),
  };
  products.push(doc);
  return ok(res, doc, "Product created", 201);
});

app.put("/api/products/:id", requireAdmin, (req, res) => {
  const i = products.findIndex((x) => x._id === req.params.id);
  if (i < 0) return fail(res, "Product not found", 404);
  products[i] = { ...products[i], ...req.body, updatedAt: now() };
  return ok(res, products[i], "Product updated");
});

app.delete("/api/products/:id", requireAdmin, (req, res) => {
  const i = products.findIndex((x) => x._id === req.params.id);
  if (i < 0) return fail(res, "Product not found", 404);
  products.splice(i, 1);
  return ok(res, { deleted: true }, "Product deleted");
});

// ——— Reviews ———
app.post("/api/products/:productId/reviews", requireCustomer, (req, res) => {
  const p = products.find((x) => x._id === req.params.productId);
  if (!p) return fail(res, "Product not found", 404);
  const { rating, comment } = req.body || {};
  const existing = p.reviews.find((r) => String(r.user?._id) === String(req.auth.sub));
  const entry = {
    _id: existing?._id || oid(),
    user: { _id: req.auth.sub, name: req.auth.name, email: req.auth.email },
    comment: String(comment || ""),
    rating: Number(rating || 5),
    createdAt: existing?.createdAt || now(),
    updatedAt: now(),
  };
  if (existing) {
    const idx = p.reviews.indexOf(existing);
    p.reviews[idx] = entry;
  } else {
    p.reviews.push(entry);
  }
  const sum = p.reviews.reduce((a, r) => a + Number(r.rating), 0);
  p.ratings = Math.round((sum / p.reviews.length) * 10) / 10;
  p.updatedAt = now();
  return ok(res, { success: true }, "Review saved");
});

app.put("/api/products/:productId/reviews/:reviewId", requireCustomer, (req, res) => {
  const p = products.find((x) => x._id === req.params.productId);
  if (!p) return fail(res, "Product not found", 404);
  const r = p.reviews.find((x) => x._id === req.params.reviewId);
  if (!r || String(r.user._id) !== String(req.auth.sub)) return fail(res, "Forbidden", 403);
  r.rating = Number(req.body.rating);
  r.comment = String(req.body.comment || "");
  r.updatedAt = now();
  return ok(res, { success: true }, "Review updated");
});

app.delete("/api/products/:productId/reviews/:reviewId", requireCustomer, (req, res) => {
  const p = products.find((x) => x._id === req.params.productId);
  if (!p) return fail(res, "Product not found", 404);
  const i = p.reviews.findIndex((x) => x._id === req.params.reviewId);
  if (i < 0) return fail(res, "Review not found", 404);
  if (String(p.reviews[i].user._id) !== String(req.auth.sub)) return fail(res, "Forbidden", 403);
  p.reviews.splice(i, 1);
  return ok(res, { success: true }, "Review deleted");
});

app.get("/api/products/:productId/faqs", (req, res) => {
  let list = faqsByProduct.get(req.params.productId);
  if (!list) {
    list = defaultFaqs(req.params.productId);
    faqsByProduct.set(req.params.productId, list);
  }
  return res.status(200).json(list);
});

app.get("/api/products/:productId/feedback-notification", requireCustomer, (req, res) => {
  const { orderId } = req.query || {};
  const eligible = Boolean(orderId && orders.some((o) => o._id === orderId && o.user?._id === req.auth.sub));
  return ok(res, { eligible, orderId, productId: req.params.productId });
});

// ——— Hero posters ———
app.get("/api/hero-posters", (_req, res) => {
  const active = heroPosters.filter((h) => h.active).sort((a, b) => (a.order || 0) - (b.order || 0));
  return res.status(200).json(active);
});

app.get("/api/admin/hero-posters", requireAdmin, (_req, res) => ok(res, [...heroPosters]));
app.get("/api/admin/hero-posters/:id", requireAdmin, (req, res) => {
  const h = heroPosters.find((x) => x._id === req.params.id);
  if (!h) return fail(res, "Not found", 404);
  return ok(res, h);
});
app.post("/api/admin/hero-posters", requireAdmin, (req, res) => {
  const b = req.body || {};
  const doc = {
    _id: oid(),
    image: b.image || "https://placehold.co/1200x400",
    linkedProductId: b.linkedProductId || null,
    title: b.title || "",
    cta: b.cta || "",
    active: b.active !== false,
    order: Number(b.order || 0),
    createdAt: now(),
    updatedAt: now(),
  };
  heroPosters.push(doc);
  return ok(res, doc, "Created", 201);
});
app.put("/api/admin/hero-posters/:id", requireAdmin, (req, res) => {
  const i = heroPosters.findIndex((x) => x._id === req.params.id);
  if (i < 0) return fail(res, "Not found", 404);
  heroPosters[i] = { ...heroPosters[i], ...req.body, updatedAt: now() };
  return ok(res, heroPosters[i]);
});
app.delete("/api/admin/hero-posters/:id", requireAdmin, (req, res) => {
  heroPosters = heroPosters.filter((x) => x._id !== req.params.id);
  return ok(res, { deleted: true });
});

// ——— Cart ———
function getCartDoc(userId) {
  if (!carts.has(userId)) carts.set(userId, { products: [], totalPrice: 0 });
  return carts.get(userId);
}

function populateCart(cart) {
  let total = 0;
  const lines = cart.products.map((line) => {
    const p = products.find((x) => x._id === line.product);
    if (!p) return null;
    const unit = p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;
    total += unit * line.quantity;
    return { _id: oid(), product: { ...p }, quantity: line.quantity };
  }).filter(Boolean);
  cart.totalPrice = total;
  return {
    _id: `cart_${userId}`,
    user: userId,
    products: lines,
    totalPrice: total,
    createdAt: now(),
    updatedAt: now(),
  };
}

app.get("/api/cart", requireCustomer, (req, res) => {
  const cart = getCartDoc(req.auth.sub);
  return ok(res, populateCart(cart));
});

app.post("/api/cart", requireCustomer, (req, res) => {
  const { productId, quantity } = req.body || {};
  const cart = getCartDoc(req.auth.sub);
  const qty = Math.max(1, Number(quantity || 1));
  const i = cart.products.findIndex((x) => x.product === productId);
  if (i >= 0) cart.products[i].quantity = qty;
  else cart.products.push({ product: productId, quantity: qty });
  return ok(res, populateCart(cart), "Cart updated");
});

app.put("/api/cart", requireCustomer, (req, res) => {
  const { productId, quantity } = req.body || {};
  const cart = getCartDoc(req.auth.sub);
  const qty = Number(quantity);
  const i = cart.products.findIndex((x) => x.product === productId);
  if (i < 0) return fail(res, "Item not found", 404);
  cart.products[i].quantity = Math.max(1, qty);
  return ok(res, populateCart(cart));
});

app.delete("/api/cart/items/:productId", requireCustomer, (req, res) => {
  const cart = getCartDoc(req.auth.sub);
  cart.products = cart.products.filter((x) => x.product !== req.params.productId);
  return ok(res, populateCart(cart));
});

app.delete("/api/cart", requireCustomer, (req, res) => {
  const cart = getCartDoc(req.auth.sub);
  cart.products = [];
  return ok(res, populateCart(cart));
});

// ——— Orders ———
app.post("/api/orders", requireCustomer, (req, res) => {
  const cart = getCartDoc(req.auth.sub);
  if (!cart.products.length) return fail(res, "Cart is empty", 400);
  const { shippingAddress, paymentMethod } = req.body || {};
  if (!shippingAddress?.street || !shippingAddress?.city || !shippingAddress?.zip || !shippingAddress?.country) {
    return fail(res, "shippingAddress required", 400);
  }
  const u = customersById.get(req.auth.sub);
  const userObj = { _id: req.auth.sub, name: u?.name || req.auth.name, email: u?.email || req.auth.email };
  const lines = [];
  let total = 0;
  for (const line of cart.products) {
    const p = products.find((x) => x._id === line.product);
    if (!p) continue;
    const unit = p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;
    const price = unit * line.quantity;
    total += price;
    lines.push({
      product: { _id: p._id, title: p.title, price: p.price, images: p.images },
      quantity: line.quantity,
      price,
    });
  }
  const order = {
    _id: oid(),
    user: userObj,
    products: lines,
    totalAmount: total,
    shippingAddress,
    paymentStatus: "pending",
    orderStatus: "Pending",
    paymentMethod: paymentMethod || "cod",
    createdAt: now(),
    updatedAt: now(),
  };
  orders.unshift(order);
  cart.products = [];
  return ok(res, order, "Order placed", 201);
});

app.get("/api/orders", requireCustomer, (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 10)));
  const mine = orders.filter((o) => o.user._id === req.auth.sub);
  const total = mine.length;
  const slice = mine.slice((page - 1) * limit, page * limit);
  return ok(res, {
    orders: slice,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

app.get("/api/admin/orders", requireAdmin, (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
  const status = String(req.query.status || "");
  let list = [...orders];
  if (status) list = list.filter((o) => o.orderStatus === status);
  const total = list.length;
  const slice = list.slice((page - 1) * limit, page * limit);
  return ok(res, {
    orders: slice,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  });
});

app.put("/api/admin/orders/:id/status", requireAdmin, (req, res) => {
  const o = orders.find((x) => x._id === req.params.id);
  if (!o) return fail(res, "Order not found", 404);
  o.orderStatus = req.body.orderStatus || o.orderStatus;
  o.updatedAt = now();
  return ok(res, o);
});

// ——— Bulk ———
app.post("/api/bulk-orders", requireCustomer, (req, res) => {
  const b = req.body || {};
  const doc = { _id: oid(), user: req.auth.sub, ...b, createdAt: now() };
  bulkOrders.push(doc);
  return ok(res, { _id: doc._id }, "Bulk order received", 201);
});

app.post("/api/bulk-quote", (req, res) => {
  bulkQuotes.push({ ...req.body, _id: oid(), createdAt: now() });
  return ok(res, { success: true }, "Quote received", 201);
});

// ——— Admin users (minimal) ———
app.get("/api/admin", requireAdmin, (_req, res) =>
  ok(res, [demoAdmin])
);
app.post("/api/admin/create", requireAdmin, (_req, res) =>
  ok(res, { _id: oid(), ...demoAdmin, email: "newadmin@example.com" }, "Created", 201)
);
app.put("/api/admin/:id", requireAdmin, (req, res) => ok(res, { ...demoAdmin, _id: req.params.id }, "Updated"));
app.delete("/api/admin/:id", requireAdmin, (_req, res) => ok(res, { deleted: true }));

// ——— Upload (fake URL) ———
app.post("/api/upload/image", requireAdmin, (_req, res) =>
  res.status(201).json({ success: true, url: "https://placehold.co/800x800/2d5a4a/fff?text=Uploaded", data: { url: "https://placehold.co/800x800/2d5a4a/fff?text=Uploaded" } })
);

app.use((_req, res) => fail(res, "Not found", 404));

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Dummy backend http://localhost:${PORT} (in-memory, no MongoDB)`);
});
