import { useState, useCallback } from "react";
import { submitProductReview } from "../api/productFeedback";
import type { SubmitReviewRequest } from "../types/api";

interface UseProductFeedbackOptions {
  productId: string;
  onSuccess?: () => void;
  onError?: (message: string) => void;
}

export function useProductFeedback({
  productId,
  onSuccess,
  onError,
}: UseProductFeedbackOptions) {
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(
    async (payload: SubmitReviewRequest) => {
      setSubmitting(true);
      try {
        await submitProductReview(productId, payload);
        onSuccess?.();
      } catch (err: unknown) {
        const message =
          err && typeof err === "object" && "response" in err
            ? String((err as { response?: { data?: { message?: string } } }).response?.data?.message ?? "Failed to submit feedback")
            : "Failed to submit feedback";
        onError?.(message);
      } finally {
        setSubmitting(false);
      }
    },
    [productId, onSuccess, onError]
  );

  return { submit, submitting };
}
