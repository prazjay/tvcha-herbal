import axios, {
  type AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { API_BASE_URL, STATIC_SITE } from "../config/site";
import { staticSiteAdapter } from "./staticSiteAdapter";

// Empty = use proxy (same-origin, proxy forwards to backend). Set = direct to backend (e.g. http://localhost:4001).
// All paths include /api prefix (e.g. /api/products, /api/hero-posters).
const BASE_URL =
  STATIC_SITE ? "" : API_BASE_URL !== "" ? API_BASE_URL.replace(/\/api\/?$/, "") : "";

const staticAdapterConfig = STATIC_SITE ? { adapter: staticSiteAdapter } : {};

const ADMIN_TOKEN_KEY = "admin_token";
const CUSTOMER_TOKEN_KEY = "customer_token";

const commonConfig = {
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
  ...staticAdapterConfig,
};

/** Unwrap backend { success, message, data } so response.data becomes the inner data */
function unwrapData(response: AxiosResponse): AxiosResponse {
  const d = response.data;
  if (d != null && typeof d === "object" && (d as { success?: boolean }).success === true && "data" in d) {
    response.data = (d as { data: unknown }).data;
  }
  return response;
}

/** Public API: no auth. Use for health, login, register, customer login, GET products. */
export const api = axios.create(commonConfig);
api.interceptors.response.use(unwrapData, (e) => Promise.reject(e));

/** Admin API: sends admin token. Use for admin CRUD, product CRUD, admin orders. */
export const adminApi = axios.create(commonConfig);
adminApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (e) => Promise.reject(e)
);
adminApi.interceptors.response.use(
  unwrapData,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      sessionStorage.removeItem("auth_user");
      const path = window.location.pathname;
      if (!path.startsWith("/login") && !path.startsWith("/customer-login") && !path.startsWith("/register")) {
        window.location.replace("/login");
      }
    }
    return Promise.reject(error);
  }
);

/** Customer API: sends customer token. Use for cart, place order, my orders. */
export const customerApi = axios.create(commonConfig);
customerApi.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(CUSTOMER_TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (e) => Promise.reject(e)
);
customerApi.interceptors.response.use(
  unwrapData,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem(CUSTOMER_TOKEN_KEY);
      sessionStorage.removeItem("customer_user");
      const path = window.location.pathname;
      if (
        !path.startsWith("/customer-login") &&
        !path.startsWith("/register") &&
        !path.startsWith("/admins") &&
        !path.startsWith("/login")
      ) {
        window.location.replace("/customer-login");
      }
    }
    return Promise.reject(error);
  }
);

// ——— Admin token ———
export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}
export function setAdminToken(token: string): void {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}
export function removeAdminToken(): void {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}
export function hasAdminToken(): boolean {
  return getAdminToken() != null;
}

// ——— Customer token ———
export function getCustomerToken(): string | null {
  return localStorage.getItem(CUSTOMER_TOKEN_KEY);
}
export function setCustomerToken(token: string): void {
  localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
}
export function removeCustomerToken(): void {
  localStorage.removeItem(CUSTOMER_TOKEN_KEY);
}
export function hasCustomerToken(): boolean {
  return getCustomerToken() != null;
}

