require("dotenv").config();

const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");

const app = express();
const PORT = Number(process.env.PORT || 1313);
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/tvacha-herbal";
const JWT_SECRET = process.env.JWT_SECRET || "tvacha-customer-secret";
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || "tvacha-admin-secret";

const corsOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((x) => x.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || corsOrigins.length === 0 || corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

const uploadsDir = path.resolve(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir));

function ok(res, data, message = "Success", status = 200) {
  return res.status(status).json({ success: true, message, data });
}
function fail(res, message = "Request failed", status = 400, extra = {}) {
  return res.status(status).json({ success: false, message, ...extra });
}

const adminSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    status: { type: String, enum: ["active", "deleted"], default: "active" },
    resetOtp: { type: String, default: null },
    resetOtpExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true },
    resetOtp: { type: String, default: null },
    resetOtpExpiresAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, default: "" },
    email: { type: String, default: "" },
    comment: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    brand: { type: String, default: "Tvacha Herbal" },
    category: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, default: null, min: 0 },
    stock: { type: Number, required: true, min: 0 },
    images: { type: [String], default: [] },
    tags: { type: [String], default: [] },
    ratings: { type: Number, default: 0 },
    reviews: { type: [reviewSchema], default: [] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },
  },
  { timestamps: true }
);

const productFaqSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true, trim: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const heroPosterSchema = new mongoose.Schema(
  {
    image: { type: String, required: true, trim: true },
    linkedProductId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
    title: { type: String, default: "" },
    cta: { type: String, default: "" },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    products: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: 1 },
      },
    ],
    totalPrice: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    products: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },
    shippingAddress: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, default: "" },
      zip: { type: String, required: true },
      country: { type: String, required: true },
    },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed", "refunded"], default: "pending" },
    orderStatus: {
      type: String,
      enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
      default: "Pending",
    },
    paymentMethod: { type: String, enum: ["cod", "card", "upi", "other"], default: "cod" },
  },
  { timestamps: true }
);

const bulkOrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    contactNumber: { type: String, required: true },
    paymentMethod: { type: String, enum: ["bank_transfer", "upi", "cheque", "cod"], required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true, min: 0 },
        title: { type: String, default: "" },
      },
    ],
    totalAmount: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const bulkQuoteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    quantityNeeded: { type: String, required: true, trim: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", default: null },
  },
  { timestamps: true }
);

const Admin = mongoose.model("Admin", adminSchema);
const User = mongoose.model("User", userSchema);
const Product = mongoose.model("Product", productSchema);
const ProductFaq = mongoose.model("ProductFaq", productFaqSchema);
const HeroPoster = mongoose.model("HeroPoster", heroPosterSchema);
const Cart = mongoose.model("Cart", cartSchema);
const Order = mongoose.model("Order", orderSchema);
const BulkOrder = mongoose.model("BulkOrder", bulkOrderSchema);
const BulkQuote = mongoose.model("BulkQuote", bulkQuoteSchema);

function signAdminToken(adminId) {
  return jwt.sign({ id: String(adminId), role: "admin" }, ADMIN_JWT_SECRET, { expiresIn: "7d" });
}
function signCustomerToken(userId) {
  return jwt.sign({ id: String(userId), role: "customer" }, JWT_SECRET, { expiresIn: "7d" });
}

async function requireAdmin(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token) return fail(res, "Unauthorized", 401);
    const payload = jwt.verify(token, ADMIN_JWT_SECRET);
    const admin = await Admin.findById(payload.id);
    if (!admin || admin.status !== "active") return fail(res, "Unauthorized", 401);
    req.admin = admin;
    next();
  } catch {
    return fail(res, "Unauthorized", 401);
  }
}

async function requireCustomer(req, res, next) {
  try {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
    if (!token) return fail(res, "Unauthorized", 401);
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return fail(res, "Unauthorized", 401);
    req.user = user;
    next();
  } catch {
    return fail(res, "Unauthorized", 401);
  }
}

function sanitizeAdmin(admin) {
  return {
    _id: String(admin._id),
    firstName: admin.firstName,
    lastName: admin.lastName,
    email: admin.email,
    status: admin.status,
    createdAt: admin.createdAt,
    updatedAt: admin.updatedAt,
  };
}
function sanitizeUser(user) {
  return {
    _id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function recalcCart(cart) {
  await cart.populate("products.product", "_id title price discountPrice images stock");
  let total = 0;
  cart.products.forEach((item) => {
    const p = item.product;
    const unitPrice = typeof p.discountPrice === "number" && p.discountPrice > 0 ? p.discountPrice : p.price;
    total += unitPrice * item.quantity;
  });
  cart.totalPrice = total;
  await cart.save();
  return cart;
}

async function ensureDefaultAdmin() {
  const email = (process.env.DEFAULT_ADMIN_EMAIL || "admin@tvachaherbal.com").toLowerCase();
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "Admin@123";
  const exists = await Admin.findOne({ email });
  if (!exists) {
    const passwordHash = await bcrypt.hash(password, 10);
    await Admin.create({
      firstName: "Super",
      lastName: "Admin",
      email,
      passwordHash,
      status: "active",
    });
    // eslint-disable-next-line no-console
    console.log(`Default admin created: ${email} / ${password}`);
  }
}

app.get("/health", (_req, res) => ok(res, { status: "ok", port: PORT }, "Backend healthy"));

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return fail(res, "Email and password are required");
    const admin = await Admin.findOne({ email: String(email).toLowerCase(), status: "active" });
    if (!admin) return fail(res, "Invalid email or password", 401);
    const valid = await bcrypt.compare(String(password), admin.passwordHash);
    if (!valid) return fail(res, "Invalid email or password", 401);
    const token = signAdminToken(admin._id);
    return ok(res, { token, admin: sanitizeAdmin(admin) }, "Admin login successful");
  } catch {
    return fail(res, "Unable to login");
  }
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body || {};
    if (!name || !email || !mobile || !password) return fail(res, "name, email, mobile, password are required");
    const existing = await User.findOne({ $or: [{ email: String(email).toLowerCase() }, { mobile: String(mobile) }] });
    if (existing) return fail(res, "User already exists with email or mobile", 409);
    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      mobile: String(mobile).trim(),
      passwordHash,
    });
    const token = signCustomerToken(user._id);
    return ok(res, { token, user: sanitizeUser(user) }, "Registration successful", 201);
  } catch {
    return fail(res, "Unable to register user");
  }
});

app.post("/api/auth/customer/login", async (req, res) => {
  try {
    const { mobile, email, password } = req.body || {};
    if (!password || (!mobile && !email)) return fail(res, "mobile/email and password are required");
    const query = mobile ? { mobile: String(mobile).trim() } : { email: String(email).toLowerCase().trim() };
    const user = await User.findOne(query);
    if (!user) return fail(res, "Invalid credentials", 401);
    const valid = await bcrypt.compare(String(password), user.passwordHash);
    if (!valid) return fail(res, "Invalid credentials", 401);
    const token = signCustomerToken(user._id);
    return ok(res, { token, user: sanitizeUser(user) }, "Customer login successful");
  } catch {
    return fail(res, "Unable to login");
  }
});

app.post("/api/auth/customer/forgot-password", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return fail(res, "Email is required");
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return ok(res, { sent: true }, "If account exists, OTP has been sent");
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.resetOtp = otp;
    user.resetOtpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save();
    return ok(res, { sent: true, otp }, "OTP generated for development");
  } catch {
    return fail(res, "Unable to process forgot password");
  }
});

app.post("/api/auth/customer/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword) return fail(res, "email, otp, newPassword are required");
    const user = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (!user) return fail(res, "Invalid request", 400);
    if (!user.resetOtp || user.resetOtp !== String(otp)) return fail(res, "Invalid OTP", 400);
    if (!user.resetOtpExpiresAt || user.resetOtpExpiresAt.getTime() < Date.now()) return fail(res, "OTP expired", 400);
    user.passwordHash = await bcrypt.hash(String(newPassword), 10);
    user.resetOtp = null;
    user.resetOtpExpiresAt = null;
    await user.save();
    return ok(res, { updated: true }, "Password reset successful");
  } catch {
    return fail(res, "Unable to reset password");
  }
});

app.post("/api/auth/forgot-password", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) return fail(res, "Email is required");
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim(), status: "active" });
    if (!admin) return ok(res, { sent: true }, "If account exists, OTP has been sent");
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    admin.resetOtp = otp;
    admin.resetOtpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await admin.save();
    return ok(res, { sent: true, otp }, "OTP generated for development");
  } catch {
    return fail(res, "Unable to process forgot password");
  }
});

app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body || {};
    if (!email || !otp || !newPassword) return fail(res, "email, otp, newPassword are required");
    const admin = await Admin.findOne({ email: String(email).toLowerCase().trim(), status: "active" });
    if (!admin) return fail(res, "Invalid request");
    if (!admin.resetOtp || admin.resetOtp !== String(otp)) return fail(res, "Invalid OTP");
    if (!admin.resetOtpExpiresAt || admin.resetOtpExpiresAt.getTime() < Date.now()) return fail(res, "OTP expired");
    admin.passwordHash = await bcrypt.hash(String(newPassword), 10);
    admin.resetOtp = null;
    admin.resetOtpExpiresAt = null;
    await admin.save();
    return ok(res, { updated: true }, "Password reset successful");
  } catch {
    return fail(res, "Unable to reset password");
  }
});

app.get("/api/products", async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 12)));
    const sortBy = String(req.query.sortBy || "createdAt");
    const order = String(req.query.order || "desc") === "asc" ? 1 : -1;
    const search = String(req.query.search || "").trim();
    const category = String(req.query.category || "").trim();
    const tag = String(req.query.tag || "").trim();
    const filter = {};
    if (search) filter.title = { $regex: search, $options: "i" };
    if (category) filter.category = category;
    if (tag) filter.tags = { $in: [tag] };
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .sort({ [sortBy]: order })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    return ok(res, {
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch {
    return fail(res, "Unable to fetch products", 500);
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) return fail(res, "Product not found", 404);
    return ok(res, product);
  } catch {
    return fail(res, "Invalid product id", 400);
  }
});

app.post("/api/products/create", requireAdmin, async (req, res) => {
  try {
    const payload = req.body || {};
    const product = await Product.create({
      title: payload.title,
      description: payload.description || "",
      brand: payload.brand || "Tvacha Herbal",
      category: payload.category,
      price: Number(payload.price || 0),
      discountPrice: payload.discountPrice ?? null,
      stock: Number(payload.stock || 0),
      images: Array.isArray(payload.images) ? payload.images : [],
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      createdBy: req.admin._id,
    });
    return ok(res, product, "Product created", 201);
  } catch {
    return fail(res, "Unable to create product");
  }
});

app.put("/api/products/:id", requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (Object.prototype.hasOwnProperty.call(updates, "price")) updates.price = Number(updates.price);
    if (Object.prototype.hasOwnProperty.call(updates, "stock")) updates.stock = Number(updates.stock);
    const product = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!product) return fail(res, "Product not found", 404);
    return ok(res, product, "Product updated");
  } catch {
    return fail(res, "Unable to update product");
  }
});

app.delete("/api/products/:id", requireAdmin, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return fail(res, "Product not found", 404);
    return ok(res, { deleted: true }, "Product deleted");
  } catch {
    return fail(res, "Unable to delete product");
  }
});

app.post("/api/products/:productId/reviews", requireCustomer, async (req, res) => {
  try {
    const { rating, comment } = req.body || {};
    const product = await Product.findById(req.params.productId);
    if (!product) return fail(res, "Product not found", 404);
    const existing = product.reviews.find((r) => String(r.user) === String(req.user._id));
    if (existing) {
      existing.rating = Number(rating);
      existing.comment = String(comment || "");
      existing.name = req.user.name;
      existing.email = req.user.email;
    } else {
      product.reviews.push({
        user: req.user._id,
        rating: Number(rating),
        comment: String(comment || ""),
        name: req.user.name,
        email: req.user.email,
      });
    }
    const avg = product.reviews.length
      ? product.reviews.reduce((acc, cur) => acc + Number(cur.rating || 0), 0) / product.reviews.length
      : 0;
    product.ratings = Math.round(avg * 10) / 10;
    await product.save();
    return ok(res, { success: true }, "Review submitted");
  } catch {
    return fail(res, "Unable to submit review");
  }
});

app.put("/api/products/:productId/reviews/:reviewId", requireCustomer, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return fail(res, "Product not found", 404);
    const review = product.reviews.id(req.params.reviewId);
    if (!review) return fail(res, "Review not found", 404);
    if (String(review.user) !== String(req.user._id)) return fail(res, "Forbidden", 403);
    review.rating = Number(req.body.rating);
    review.comment = String(req.body.comment || "");
    await product.save();
    return ok(res, { success: true }, "Review updated");
  } catch {
    return fail(res, "Unable to update review");
  }
});

app.delete("/api/products/:productId/reviews/:reviewId", requireCustomer, async (req, res) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return fail(res, "Product not found", 404);
    const review = product.reviews.id(req.params.reviewId);
    if (!review) return fail(res, "Review not found", 404);
    if (String(review.user) !== String(req.user._id)) return fail(res, "Forbidden", 403);
    review.deleteOne();
    await product.save();
    return ok(res, { success: true }, "Review deleted");
  } catch {
    return fail(res, "Unable to delete review");
  }
});

app.get("/api/products/:productId/faqs", async (req, res) => {
  try {
    const faqs = await ProductFaq.find({ productId: req.params.productId }).sort({ order: 1, createdAt: 1 }).lean();
    return res.status(200).json(faqs);
  } catch {
    return res.status(200).json([]);
  }
});

app.get("/api/products/:productId/feedback-notification", requireCustomer, async (req, res) => {
  try {
    const { orderId } = req.query || {};
    if (!orderId) return ok(res, { eligible: false });
    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
      orderStatus: "Delivered",
      "products.product": req.params.productId,
    }).lean();
    return ok(res, { eligible: Boolean(order), orderId, productId: req.params.productId });
  } catch {
    return ok(res, { eligible: false });
  }
});

app.get("/api/hero-posters", async (_req, res) => {
  try {
    const posters = await HeroPoster.find({ active: true }).sort({ order: 1, createdAt: -1 }).lean();
    return res.status(200).json(posters);
  } catch {
    return res.status(200).json([]);
  }
});

app.get("/api/admin/hero-posters", requireAdmin, async (_req, res) => {
  try {
    const posters = await HeroPoster.find({}).sort({ order: 1, createdAt: -1 }).lean();
    return ok(res, posters);
  } catch {
    return fail(res, "Unable to fetch hero posters");
  }
});

app.get("/api/admin/hero-posters/:id", requireAdmin, async (req, res) => {
  try {
    const poster = await HeroPoster.findById(req.params.id).lean();
    if (!poster) return fail(res, "Hero poster not found", 404);
    return ok(res, poster);
  } catch {
    return fail(res, "Invalid hero poster id", 400);
  }
});

app.post("/api/admin/hero-posters", requireAdmin, async (req, res) => {
  try {
    const poster = await HeroPoster.create(req.body || {});
    return ok(res, poster, "Hero poster created", 201);
  } catch {
    return fail(res, "Unable to create hero poster");
  }
});

app.put("/api/admin/hero-posters/:id", requireAdmin, async (req, res) => {
  try {
    const poster = await HeroPoster.findByIdAndUpdate(req.params.id, req.body || {}, { new: true });
    if (!poster) return fail(res, "Hero poster not found", 404);
    return ok(res, poster, "Hero poster updated");
  } catch {
    return fail(res, "Unable to update hero poster");
  }
});

app.delete("/api/admin/hero-posters/:id", requireAdmin, async (req, res) => {
  try {
    const poster = await HeroPoster.findByIdAndDelete(req.params.id);
    if (!poster) return fail(res, "Hero poster not found", 404);
    return ok(res, { deleted: true }, "Hero poster deleted");
  } catch {
    return fail(res, "Unable to delete hero poster");
  }
});

app.get("/api/cart", requireCustomer, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id }).populate("products.product", "_id title price discountPrice images stock");
    if (!cart) cart = await Cart.create({ user: req.user._id, products: [], totalPrice: 0 });
    cart = await recalcCart(cart);
    return ok(res, cart);
  } catch {
    return fail(res, "Unable to fetch cart");
  }
});

app.post("/api/cart", requireCustomer, async (req, res) => {
  try {
    const { productId, quantity } = req.body || {};
    if (!productId || !quantity) return fail(res, "productId and quantity are required");
    const product = await Product.findById(productId);
    if (!product) return fail(res, "Product not found", 404);
    const qty = Math.max(1, Number(quantity));
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, products: [] });
    const existing = cart.products.find((item) => String(item.product) === String(productId));
    if (existing) existing.quantity = qty;
    else cart.products.push({ product: productId, quantity: qty });
    await cart.save();
    await recalcCart(cart);
    await cart.populate("products.product", "_id title price discountPrice images stock");
    return ok(res, cart, "Cart updated");
  } catch {
    return fail(res, "Unable to update cart");
  }
});

app.put("/api/cart", requireCustomer, async (req, res) => {
  try {
    const { productId, quantity } = req.body || {};
    const qty = Number(quantity);
    if (!productId || !qty || qty < 1) return fail(res, "productId and valid quantity are required");
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return fail(res, "Cart not found", 404);
    const existing = cart.products.find((item) => String(item.product) === String(productId));
    if (!existing) return fail(res, "Cart item not found", 404);
    existing.quantity = qty;
    await cart.save();
    await recalcCart(cart);
    await cart.populate("products.product", "_id title price discountPrice images stock");
    return ok(res, cart, "Cart item updated");
  } catch {
    return fail(res, "Unable to update cart item");
  }
});

app.delete("/api/cart/items/:productId", requireCustomer, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return fail(res, "Cart not found", 404);
    cart.products = cart.products.filter((item) => String(item.product) !== String(req.params.productId));
    await cart.save();
    await recalcCart(cart);
    await cart.populate("products.product", "_id title price discountPrice images stock");
    return ok(res, cart, "Item removed from cart");
  } catch {
    return fail(res, "Unable to remove cart item");
  }
});

app.delete("/api/cart", requireCustomer, async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) cart = await Cart.create({ user: req.user._id, products: [], totalPrice: 0 });
    cart.products = [];
    cart.totalPrice = 0;
    await cart.save();
    return ok(res, cart, "Cart cleared");
  } catch {
    return fail(res, "Unable to clear cart");
  }
});

app.post("/api/orders", requireCustomer, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body || {};
    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.zip || !shippingAddress.country) {
      return fail(res, "Valid shippingAddress is required");
    }
    const cart = await Cart.findOne({ user: req.user._id }).populate("products.product");
    if (!cart || cart.products.length === 0) return fail(res, "Cart is empty", 400);
    const items = cart.products.map((item) => {
      const product = item.product;
      const unitPrice =
        typeof product.discountPrice === "number" && product.discountPrice > 0 ? product.discountPrice : product.price;
      return {
        product: product._id,
        quantity: item.quantity,
        price: unitPrice * item.quantity,
      };
    });
    const totalAmount = items.reduce((sum, it) => sum + it.price, 0);
    const order = await Order.create({
      user: req.user._id,
      products: items,
      totalAmount,
      shippingAddress: {
        street: shippingAddress.street,
        city: shippingAddress.city,
        state: shippingAddress.state || "",
        zip: shippingAddress.zip,
        country: shippingAddress.country,
      },
      paymentMethod: ["cod", "card", "upi", "other"].includes(paymentMethod) ? paymentMethod : "cod",
    });
    cart.products = [];
    cart.totalPrice = 0;
    await cart.save();
    return ok(res, order, "Order placed", 201);
  } catch {
    return fail(res, "Unable to place order");
  }
});

app.get("/api/orders", requireCustomer, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 10)));
    const filter = { user: req.user._id };
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate("user", "_id name email")
      .populate("products.product", "_id title price images")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    return ok(res, {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch {
    return fail(res, "Unable to fetch orders");
  }
});

app.get("/api/admin/orders", requireAdmin, async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page || 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit || 20)));
    const status = String(req.query.status || "").trim();
    const filter = {};
    if (status) filter.orderStatus = status;
    const total = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .populate("user", "_id name email")
      .populate("products.product", "_id title price images")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();
    return ok(res, {
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch {
    return fail(res, "Unable to fetch admin orders");
  }
});

app.put("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
  try {
    const { orderStatus } = req.body || {};
    const allowed = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(orderStatus)) return fail(res, "Invalid order status");
    const order = await Order.findByIdAndUpdate(req.params.id, { orderStatus }, { new: true });
    if (!order) return fail(res, "Order not found", 404);
    return ok(res, order, "Order status updated");
  } catch {
    return fail(res, "Unable to update order status");
  }
});

app.post("/api/bulk-orders", requireCustomer, async (req, res) => {
  try {
    const payload = req.body || {};
    if (!payload.name || !payload.address || !payload.contactNumber || !payload.paymentMethod) {
      return fail(res, "name, address, contactNumber, paymentMethod are required");
    }
    const order = await BulkOrder.create({
      user: req.user._id,
      name: payload.name,
      address: payload.address,
      contactNumber: payload.contactNumber,
      paymentMethod: payload.paymentMethod,
      items: Array.isArray(payload.items) ? payload.items : [],
      totalAmount: Number(payload.totalAmount || 0),
    });
    return ok(res, { _id: String(order._id) }, "Bulk order request received", 201);
  } catch {
    return fail(res, "Unable to submit bulk order");
  }
});

app.post("/api/bulk-quote", async (req, res) => {
  try {
    const payload = req.body || {};
    if (!payload.name || !payload.phone || !payload.email || !payload.message || !payload.quantityNeeded) {
      return fail(res, "name, phone, email, message, quantityNeeded are required");
    }
    await BulkQuote.create({
      name: payload.name,
      phone: payload.phone,
      email: payload.email,
      message: payload.message,
      quantityNeeded: payload.quantityNeeded,
      productId: payload.productId || null,
    });
    return ok(res, { success: true }, "Bulk quote request submitted", 201);
  } catch {
    return fail(res, "Unable to submit bulk quote");
  }
});

app.get("/api/admin", requireAdmin, async (_req, res) => {
  const admins = await Admin.find({}).sort({ createdAt: -1 }).lean();
  return ok(
    res,
    admins.map((a) => ({
      _id: String(a._id),
      firstName: a.firstName,
      lastName: a.lastName,
      email: a.email,
      status: a.status,
      createdAt: a.createdAt,
      updatedAt: a.updatedAt,
    }))
  );
});

app.post("/api/admin/create", requireAdmin, async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body || {};
    if (!firstName || !lastName || !email || !password) return fail(res, "firstName, lastName, email, password are required");
    const exists = await Admin.findOne({ email: String(email).toLowerCase().trim() });
    if (exists) return fail(res, "Admin already exists", 409);
    const passwordHash = await bcrypt.hash(String(password), 10);
    const admin = await Admin.create({
      firstName: String(firstName),
      lastName: String(lastName),
      email: String(email).toLowerCase().trim(),
      passwordHash,
      status: "active",
    });
    return ok(res, sanitizeAdmin(admin), "Admin created", 201);
  } catch {
    return fail(res, "Unable to create admin");
  }
});

app.put("/api/admin/:id", requireAdmin, async (req, res) => {
  try {
    const updates = { ...req.body };
    if (updates.email) updates.email = String(updates.email).toLowerCase().trim();
    if (updates.password) {
      updates.passwordHash = await bcrypt.hash(String(updates.password), 10);
      delete updates.password;
    }
    const admin = await Admin.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!admin) return fail(res, "Admin not found", 404);
    return ok(res, sanitizeAdmin(admin), "Admin updated");
  } catch {
    return fail(res, "Unable to update admin");
  }
});

app.delete("/api/admin/:id", requireAdmin, async (req, res) => {
  try {
    const admin = await Admin.findByIdAndUpdate(req.params.id, { status: "deleted" }, { new: true });
    if (!admin) return fail(res, "Admin not found", 404);
    return ok(res, { deleted: true }, "Admin deleted");
  } catch {
    return fail(res, "Unable to delete admin");
  }
});

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
      cb(null, `${Date.now()}-${safe}`);
    },
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
});

app.post("/api/upload/image", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) return fail(res, "No image file uploaded");
  const url = `/uploads/${req.file.filename}`;
  return res.status(201).json({ success: true, url, data: { url } });
});

app.use((_req, res) => fail(res, "Route not found", 404));

async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    await ensureDefaultAdmin();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Tvacha backend running on http://localhost:${PORT}`);
      // eslint-disable-next-line no-console
      console.log(`MongoDB connected: ${MONGODB_URI}`);
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Failed to start backend:", err);
    process.exit(1);
  }
}

start();
