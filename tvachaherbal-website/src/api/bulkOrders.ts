/**
 * Bulk order API – submit bulk order request.
 * Bulk quote API – submit bulk quote request (contact form).
 */

import { customerApi, api, BULK_ORDER_SUBMIT, BULK_QUOTE_SUBMIT } from "./index";
import type { BulkOrderSubmitRequest, BulkQuoteRequest } from "../types/api";

/** Submit bulk order. Requires customer auth. */
export async function submitBulkOrder(payload: BulkOrderSubmitRequest): Promise<{ success: boolean; message?: string }> {
  const { data } = await customerApi.post(BULK_ORDER_SUBMIT, payload);
  return data;
}

/** Submit bulk quote request (contact form). No auth required. */
export async function submitBulkQuote(payload: BulkQuoteRequest): Promise<{ success: boolean; message?: string }> {
  const { data } = await api.post(BULK_QUOTE_SUBMIT, payload);
  return data;
}
