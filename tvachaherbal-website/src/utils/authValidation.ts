/**
 * Shared validation for customer auth (login & registration).
 * Mobile: Indian 10-digit only (6–9 start). Password: strong rules.
 */

/** Indian mobile: exactly 10 digits, first digit 6–9. No letters or symbols. */
export const INDIAN_MOBILE_REGEX = /^[6-9][0-9]{9}$/;

/** Strong password: min 8 chars, at least 1 uppercase, 1 digit, 1 special character. */
export const STRONG_PASSWORD_REGEX = /^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

export const AUTH_VALIDATION = {
  mobileRequired: "Mobile number is required.",
  mobileInvalid: "Enter a valid 10-digit Indian mobile number (digits only, e.g. 9876543210).",
  passwordRequired: "Password is required.",
  passwordWeak:
    "Password must be at least 8 characters with 1 uppercase letter, 1 number, and 1 special character.",
  confirmPasswordMismatch: "Passwords do not match.",
  nameRequired: "Name is required.",
} as const;

/** Strip to digits only and enforce max length 10. */
export function normalizeMobileInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 10);
}

export function validateMobile(mobile: string): string | null {
  if (!mobile.trim()) return AUTH_VALIDATION.mobileRequired;
  if (!INDIAN_MOBILE_REGEX.test(mobile)) return AUTH_VALIDATION.mobileInvalid;
  return null;
}

export function validatePassword(password: string): string | null {
  if (!password) return AUTH_VALIDATION.passwordRequired;
  if (!STRONG_PASSWORD_REGEX.test(password)) return AUTH_VALIDATION.passwordWeak;
  return null;
}
