/**
 * API types aligned with API_DOCUMENTATION_FOR_FRONTEND.md
 * Backend returns _id; we use id in frontend and normalize in validation.
 */

// ========== Hero posters ==========
export interface HeroPoster {
  _id: string;
  image: string;
  linkedProductId?: string | null;
  title?: string;
  cta?: string;
  active: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateHeroPosterRequest {
  image: string;
  linkedProductId?: string | null;
  title?: string;
  cta?: string;
  active?: boolean;
  order?: number;
}

export interface UpdateHeroPosterRequest {
  image?: string;
  linkedProductId?: string | null;
  title?: string;
  cta?: string;
  active?: boolean;
  order?: number;
}

/** Success wrapper from backend */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

/** Error wrapper from backend */
export interface ApiErrorBody {
  success?: false;
  message?: string;
  error?: string;
  errors?: string[];
}

// ========== Auth ==========
export interface AdminFromApi {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: "active" | "deleted";
  createdAt: string;
  updatedAt: string;
}

export interface UserFromApi {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

/** POST /api/auth/login request */
export interface AdminLoginRequest {
  email: string;
  mobile: string;
  password: string;
}

/** POST /api/auth/login success – data shape */
export interface AdminLoginData {
  token: string;
  admin: AdminFromApi;
}

/** Generic login response user (id, email, name) for dummy auth */
export interface LoginResponseUser {
  id: string;
  email: string;
  name: string;
}

/** POST /api/auth/register request */
export interface RegisterRequest {
  name: string;
  mobile: string;
  password: string;
}

/** POST /api/auth/register or customer/login – data shape */
export interface CustomerAuthData {
  token: string;
  user: UserFromApi;
}

/** POST /api/auth/customer/login request — mobile + password only */
export interface CustomerLoginRequest {
  mobile: string;
  password: string;
}

// ========== Admin (CRUD) ==========
export interface CreateAdminRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface UpdateAdminRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  status?: "active" | "deleted";
}

// ========== Product ==========
export interface Review {
  _id: string;
  user: { _id: string; name?: string; email?: string };
  comment: string;
  rating: number;
}

export interface Product {
  _id: string;
  title: string;
  description: string;
  brand: string;
  category: string;
  price: number;
  discountPrice: number | null;
  stock: number;
  images: string[];
  tags?: string[];
  ratings: number;
  reviews: Review[];
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProductListData {
  products: Product[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface CreateProductRequest {
  title: string;
  description?: string;
  brand?: string;
  category: string;
  price: number;
  discountPrice?: number;
  stock: number;
  images?: string[];
  tags?: string[];
}

export interface UpdateProductRequest {
  title?: string;
  description?: string;
  brand?: string;
  category?: string;
  price?: number;
  discountPrice?: number;
  stock?: number;
  images?: string[];
  tags?: string[];
}

// ========== Product feedback / reviews ==========
export interface SubmitReviewRequest {
  rating: number;
  comment: string;
}
export interface FeedbackNotificationResponse {
  eligible: boolean;
  orderId?: string;
  productId?: string;
}

// ========== Product FAQs ==========
export interface ProductFaq {
  _id: string;
  productId?: string;
  question: string;
  answer: string;
  order?: number;
}

// ========== Cart ==========
export interface CartItem {
  _id?: string;
  product: Product | string;
  quantity: number;
}

export interface Cart {
  _id: string;
  user: string;
  products: CartItem[];
  totalPrice: number;
  createdAt?: string;
  updatedAt?: string;
}

// ========== Order ==========
export type OrderStatus = "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type PaymentMethod = "cod" | "card" | "upi" | "other";

export interface ShippingAddress {
  street: string;
  city: string;
  state?: string;
  zip: string;
  country: string;
}

export interface OrderProduct {
  product: string | { _id: string; title?: string; price?: number; images?: string[] };
  quantity: number;
  price: number;
}

export interface Order {
  _id: string;
  user: string | UserFromApi;
  products: OrderProduct[];
  totalAmount: number;
  shippingAddress: ShippingAddress;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  createdAt: string;
  updatedAt: string;
}

export interface OrderListData {
  orders: Order[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface PlaceOrderRequest {
  shippingAddress: ShippingAddress;
  paymentMethod?: PaymentMethod;
}

// ========== Bulk orders ==========
export type BulkOrderPaymentMethod = "bank_transfer" | "upi" | "cheque" | "cod";

export interface BulkOrderItem {
  productId: string;
  quantity: number;
  price: number;
  title?: string;
}

export interface BulkOrderSubmitRequest {
  name: string;
  address: string;
  contactNumber: string;
  paymentMethod: BulkOrderPaymentMethod;
  items: BulkOrderItem[];
  totalAmount: number;
}

/** Request bulk quote (contact form: name, phone, email, message, quantity). */
export interface BulkQuoteRequest {
  name: string;
  phone: string;
  email: string;
  message: string;
  quantityNeeded: string;
  productId?: string;
}
