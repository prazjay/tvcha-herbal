/**
 * Dynamic site configuration – driven by environment variables.
 * Set in .env, .env.store, or .env.local for different environments.
 */

function env(key: string, fallback: string): string {
  const v = process.env[key];
  return typeof v === "string" && v.trim() !== "" ? v.trim() : fallback;
}

/** Backend API base URL. Empty = use dev proxy; set for direct connection (e.g. http://localhost:4001). */
export const API_BASE_URL = env("REACT_APP_API_BASE_URL", "");

/**
 * When true (set at build time via REACT_APP_STATIC_SITE=true), all API traffic uses the
 * in-browser static adapter — no backend, MongoDB, or network API.
 */
export const STATIC_SITE = env("REACT_APP_STATIC_SITE", "").toLowerCase() === "true";

export const siteConfig = {
  /** Site/brand name shown in header, footer, meta */
  name: env("REACT_APP_SITE_NAME", "Tvacha Herbal"),
  /** Short tagline or description */
  tagline: env("REACT_APP_TAGLINE", "Natural Herbal Skincare"),
  /** Credit line (e.g. "Tvacha Herbal by Abstracted Technologies") */
  credit: env("REACT_APP_CREDIT", "Tvacha Herbal by Abstracted Technologies"),
  /** Base URL for canonical links, redirects, OAuth. Empty = use window.location.origin */
  baseUrl: env("REACT_APP_BASE_URL", ""),
  /** Default product brand for new products in admin */
  defaultBrand: env("REACT_APP_DEFAULT_BRAND", "Tvacha Herbal"),
  /** Admin panel URL (separate app). Empty = hide Admin link. */
  adminUrl: env("REACT_APP_ADMIN_URL", "http://localhost:5001"),
} as const;

/** Resolve full base URL (for redirects, canonical, etc.) */
export function getBaseUrl(): string {
  if (typeof window !== "undefined" && siteConfig.baseUrl === "") {
    return window.location.origin;
  }
  return siteConfig.baseUrl || (typeof window !== "undefined" ? window.location.origin : "");
}

/** Full site title for document/meta */
export function getSiteTitle(pageTitle?: string): string {
  if (pageTitle) {
    return `${pageTitle} — ${siteConfig.name}`;
  }
  return `${siteConfig.name} — ${siteConfig.tagline}`;
}
