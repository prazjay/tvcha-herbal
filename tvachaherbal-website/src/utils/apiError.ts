import type { AxiosError } from "axios";
import type { ApiErrorBody } from "../types/api";

const ERR_NETWORK = "ERR_NETWORK";
const ECONNABORTED = "ECONNABORTED";

function isAxiosError(err: unknown): err is AxiosError<ApiErrorBody> {
  return (
    err !== null &&
    typeof err === "object" &&
    "isAxiosError" in err &&
    (err as AxiosError).isAxiosError === true
  );
}

function isAxiosErrorWithData(err: unknown): err is AxiosError<ApiErrorBody> {
  if (!isAxiosError(err)) return false;
  return (
    err.response != null &&
    typeof err.response.data === "object" &&
    err.response.data !== null
  );
}

/** True if the error is due to network failure or timeout (no response from server). */
export function isNetworkError(err: unknown): boolean {
  if (!isAxiosError(err)) return false;
  if (err.response != null) return false;
  const code = (err as AxiosError & { code?: string }).code;
  return code === ERR_NETWORK || code === ECONNABORTED;
}

/** True if the error is a 5xx server error. */
export function isServerError(err: unknown): boolean {
  if (!isAxiosError(err) || err.response == null) return false;
  const status = err.response.status;
  return status >= 500 && status < 600;
}

/** Max length for error messages shown in UI (avoids XSS/DoS from huge API messages). */
const MAX_ERROR_MESSAGE_LENGTH = 500;

function truncateForDisplay(s: string): string {
  if (s.length <= MAX_ERROR_MESSAGE_LENGTH) return s;
  return s.slice(0, MAX_ERROR_MESSAGE_LENGTH) + "…";
}

/** Extract first meaningful message from data.errors array */
function extractErrorsMessage(data: ApiErrorBody): string | null {
  const errors = data.errors;
  if (!Array.isArray(errors) || errors.length === 0) return null;
  const first = errors[0];
  if (typeof first === "string" && first.length > 0) return first;
  if (first != null && typeof first === "object" && typeof (first as { message?: string }).message === "string") {
    return (first as { message: string }).message;
  }
  return null;
}

/**
 * Returns a user-facing message for an API error.
 * Handles: network/timeout, 5xx, 4xx with body message/error/errors, and fallback.
 * Result is truncated to avoid overly long or malicious payloads in the UI.
 */
export function getApiErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  let message: string;

  if (isNetworkError(err)) {
    message =
      (err as AxiosError & { code?: string }).code === ECONNABORTED
        ? "Request timed out. Please try again."
        : "Connection failed. Is the backend running? Start it on port 4001, or set REACT_APP_API_URL in .env (e.g. http://localhost:4001).";
    return message;
  }

  if (isServerError(err)) {
    if (isAxiosErrorWithData(err) && err.response?.data != null) {
      const data = err.response.data as ApiErrorBody;
      if (typeof data.message === "string" && data.message.length > 0) {
        return truncateForDisplay(data.message);
      }
      if (typeof data.error === "string" && data.error.length > 0) {
        return truncateForDisplay(data.error);
      }
      const fromErrors = extractErrorsMessage(data);
      if (fromErrors) return truncateForDisplay(fromErrors);
    }
    return "Server error (500). Check that the backend is running on port 4001 and review backend logs.";
  }

  if (isAxiosErrorWithData(err) && err.response?.data != null) {
    const data = err.response.data as ApiErrorBody;
    if (typeof data.message === "string" && data.message.length > 0) {
      return truncateForDisplay(data.message);
    }
    if (typeof data.error === "string" && data.error.length > 0) {
      return truncateForDisplay(data.error);
    }
    const fromErrors = extractErrorsMessage(data);
    if (fromErrors) return truncateForDisplay(fromErrors);
  }

  /* 4xx with no body message: show a clearer reason using status */
  if (isAxiosError(err) && err.response != null) {
    const status = err.response.status;
    if (status === 404) {
      return "The API was not found. Make sure the backend is running and REACT_APP_API_URL is correct.";
    }
    if (status === 403) {
      return "You don’t have permission to create an admin.";
    }
    if (status === 401) {
      return "Session expired. Please log in again.";
    }
    if (status === 400 || status === 422) {
      return "Invalid data. Check the form and try again.";
    }
  }

  return truncateForDisplay(fallback);
}
