import type { ShippingAddress } from "../types/api";

const ADDRESSES_PREFIX = "saved_addresses_";

export function getSavedAddresses(userId: string): ShippingAddress[] {
  try {
    const raw = localStorage.getItem(ADDRESSES_PREFIX + userId);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (a): a is ShippingAddress =>
        a &&
        typeof a === "object" &&
        typeof (a as ShippingAddress).street === "string" &&
        typeof (a as ShippingAddress).city === "string" &&
        typeof (a as ShippingAddress).zip === "string" &&
        typeof (a as ShippingAddress).country === "string"
    );
  } catch {
    return [];
  }
}

export function saveAddresses(userId: string, addresses: ShippingAddress[]): void {
  try {
    localStorage.setItem(ADDRESSES_PREFIX + userId, JSON.stringify(addresses));
  } catch {
    /* ignore */
  }
}
