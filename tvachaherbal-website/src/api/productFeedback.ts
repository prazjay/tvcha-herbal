/**
 * Product feedback and FAQ API – frontend service layer.
 * Uses customerApi for auth-required endpoints, api for public GETs.
 */

import { customerApi, api, productReviewSubmit, productReviewUpdate, productReviewDelete, productFaqs } from "./index";
import type { ProductFaq, SubmitReviewRequest } from "../types/api";

/** Submit a product review/feedback (customer must be logged in) */
export async function submitProductReview(
  productId: string,
  payload: SubmitReviewRequest
): Promise<{ success: boolean; message?: string }> {
  const { data } = await customerApi.post(productReviewSubmit(productId), payload);
  return data;
}

/** Update own review (customer must be logged in) */
export async function updateProductReview(
  productId: string,
  reviewId: string,
  payload: SubmitReviewRequest
): Promise<{ success: boolean; message?: string }> {
  const { data } = await customerApi.put(productReviewUpdate(productId, reviewId), payload);
  return data;
}

/** Delete own review (customer must be logged in) */
export async function deleteProductReview(
  productId: string,
  reviewId: string
): Promise<{ success: boolean; message?: string }> {
  const { data } = await customerApi.delete(productReviewDelete(productId, reviewId));
  return data;
}

/** Fetch product FAQs. Falls back to dummy data if API returns 404/empty. */
export async function fetchProductFaqs(productId: string): Promise<ProductFaq[]> {
  try {
    const { data } = await api.get<ProductFaq[]>(productFaqs(productId));
    return Array.isArray(data) ? data : [];
  } catch {
    return getDummyProductFaqs(productId);
  }
}

/** Dummy FAQs for product detail page (used when backend not ready) */
export function getDummyProductFaqs(_productId?: string): ProductFaq[] {
  return [
    {
      _id: "faq-1",
      question: "Is this product suitable for sensitive skin?",
      answer:
        "Yes, our products are formulated with natural ingredients and are free from parabens and SLS. However, we recommend doing a patch test if you have very sensitive skin.",
      order: 1,
    },
    {
      _id: "faq-2",
      question: "How long does the product last?",
      answer: "Depending on usage, a standard size product typically lasts 2–3 months with daily use.",
      order: 2,
    },
    {
      _id: "faq-3",
      question: "What is the return or refund policy?",
      answer:
        "We offer a 14-day return window for unopened products. Contact our customer support with your order details to initiate a return.",
      order: 3,
    },
    {
      _id: "faq-4",
      question: "Are the ingredients cruelty-free?",
      answer: "Yes, all Tvacha Herbal products are cruelty-free and not tested on animals.",
      order: 4,
    },
  ];
}
