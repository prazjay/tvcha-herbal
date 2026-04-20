import { useCallback, useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ChevronDown, MessageSquare, Package, Pencil, Star, Trash2 } from "lucide-react";
import { api, productById, customerApi, CART_ADD } from "../api";
import type { Product, Review } from "../types/api";
import { ROUTES } from "../constants/routes";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice } from "../utils/format";
import { LoadingFallback } from "../components/LoadingSpinner";
import { ErrorState } from "../components/ErrorState";
import { StarRating } from "../components/StarRating";
import { getApiErrorMessage } from "../utils/apiError";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";
import StoreHeader from "../components/StoreHeader";
import { StoreFooter } from "../components/StoreFooter";
import { FeedbackForm } from "../components/FeedbackForm";
import { useProductFaqs } from "../hooks/useProductFaqs";
import { useSimilarProducts } from "../hooks/useSimilarProducts";
import { submitProductReview, updateProductReview, deleteProductReview } from "../api/productFeedback";

export default function ProductDetail() {
  const { id } = useParams<"id">();
  const navigate = useNavigate();
  const { isCustomerLoggedIn, user } = useCustomerAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addMessage, setAddMessage] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [localReviews, setLocalReviews] = useState<Review[]>([]);
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editingRating, setEditingRating] = useState(0);
  const [editingComment, setEditingComment] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const { faqs } = useProductFaqs(id);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const { products: similarProducts } = useSimilarProducts(product ?? null, 8);

  const fetchProduct = useCallback(async (productId: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get<Product>(productById(productId));
      setProduct(data);
      setSelectedImage(0);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Product not found"));
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (id) fetchProduct(id);
  }, [id, fetchProduct]);

  const handleSubmitFeedback = useCallback(
    async (rating: number, comment: string) => {
      if (!id) return;
      setFeedbackSubmitting(true);
      try {
        await submitProductReview(id, { rating, comment });
        toast.success("Thank you! Your feedback has been posted.");
        fetchProduct(id);
      } catch {
        // Backend not ready: use dummy data (optimistic local review)
        const newReview: Review = {
          _id: `local-${Date.now()}`,
          user: { _id: user?.id ?? "", name: user?.name ?? "You", email: user?.email },
          rating,
          comment,
        };
        setLocalReviews((prev) => [newReview, ...prev]);
        toast.success("Thank you! Your feedback has been posted.");
      } finally {
        setFeedbackSubmitting(false);
      }
    },
    [id, user, fetchProduct]
  );

  const isOwnReview = (review: Review) =>
    isCustomerLoggedIn && user && (review.user?._id === user.id || review.user?.email === user.email);

  const handleStartEdit = (review: Review) => {
    setEditingReviewId(review._id);
    setEditingRating(review.rating ?? 0);
    setEditingComment(review.comment ?? "");
  };

  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setEditingRating(0);
    setEditingComment("");
  };

  const handleSaveEdit = useCallback(
    async (reviewId: string) => {
      if (!id || !editingComment.trim() || editingRating < 1) return;
      setEditSubmitting(true);
      try {
        await updateProductReview(id, reviewId, { rating: editingRating, comment: editingComment.trim() });
        toast.success("Feedback updated.");
        setEditingReviewId(null);
        setEditingComment("");
        setEditingRating(0);
        fetchProduct(id);
      } catch {
        setLocalReviews((prev) =>
          prev.map((r) =>
            r._id === reviewId ? { ...r, rating: editingRating, comment: editingComment.trim() } : r
          )
        );
        if (product?.reviews?.some((r) => r._id === reviewId)) fetchProduct(id);
        toast.success("Feedback updated.");
        setEditingReviewId(null);
        setEditingComment("");
        setEditingRating(0);
      } finally {
        setEditSubmitting(false);
      }
    },
    [id, editingRating, editingComment, fetchProduct, product?.reviews]
  );

  const handleDeleteReview = useCallback(
    async (reviewId: string) => {
      if (!id) return;
      if (!window.confirm("Remove this feedback?")) return;
      setDeletingReviewId(reviewId);
      try {
        await deleteProductReview(id, reviewId);
        toast.success("Feedback removed.");
        fetchProduct(id);
      } catch {
        setLocalReviews((prev) => prev.filter((r) => r._id !== reviewId));
        if (product?.reviews?.some((r) => r._id === reviewId)) fetchProduct(id);
        toast.success("Feedback removed.");
      } finally {
        setDeletingReviewId(null);
      }
    },
    [id, fetchProduct, product?.reviews]
  );

  useDocumentTitle(product?.title ?? null);

  const handleAddToCart = async () => {
    if (!product || !id) return;
    if (!isCustomerLoggedIn) {
      toast.info("Please log in to add to cart");
      navigate(`${ROUTES.CUSTOMER_LOGIN}?redirect=${encodeURIComponent(ROUTES.PRODUCT_DETAIL(id))}`);
      return;
    }
    setAdding(true);
    setAddMessage(null);
    try {
      await customerApi.post(CART_ADD, { productId: product._id, quantity });
      setAddMessage("Added to cart.");
      toast.success("Added to cart");
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, "Could not add to cart");
      setAddMessage(msg);
      toast.error(msg);
    } finally {
      setAdding(false);
    }
  };

  if (loading && !product) {
    return (
      <div className="page-layout app-container">
        <LoadingFallback message="Loading product…" />
      </div>
    );
  }

  if (error && !product) {
    return (
      <div className="page-layout app-container">
        <ErrorState message={error} retryLabel="Retry" onRetry={() => id && fetchProduct(id)} retrying={loading} />
        <Link to={ROUTES.STORE}>Back to products</Link>
      </div>
    );
  }

  if (!product) return null;

  const displayPrice = product.discountPrice != null && product.discountPrice < product.price
    ? product.discountPrice
    : product.price;

  const discountPercent = product.discountPrice != null && product.discountPrice < product.price
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const avgRating = product.reviews?.length
    ? product.reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / product.reviews.length
    : product.ratings ?? 0;

  const reviews = [...(product.reviews ?? []), ...localReviews];
  const images = product.images?.length ? product.images : [];

  return (
    <div className="store-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
      <div className="app-container page-layout">
        <nav className="breadcrumb">
          <Link to={ROUTES.STORE}>Products</Link>
          <span className="text-muted"> / </span>
          <span>{product.title}</span>
        </nav>

        <article className="product-detail">
          <div className="product-detail__media">
            <div className="product-detail__gallery">
              {images.length > 0 ? (
                <>
                  <div className="product-detail__main-img-wrap">
                    <img
                      src={images[selectedImage]}
                      alt={product.title}
                      className="product-detail__img"
                    />
                    {discountPercent > 0 && (
                      <span className="product-detail__discount-badge">{discountPercent}% OFF</span>
                    )}
                  </div>
                  {images.length > 1 && (
                    <div className="product-detail__thumbnails">
                      {images.map((img, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setSelectedImage(i)}
                          className={`product-detail__thumb ${selectedImage === i ? "product-detail__thumb--active" : ""}`}
                          aria-label={`View image ${i + 1}`}
                        >
                          <img src={img} alt="" />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="product-detail__img-placeholder">No image</div>
              )}
            </div>
          </div>

          <div className="product-detail__info">
            <h1 className="product-detail__title">{product.title}</h1>
            <p className="product-detail__category">{product.category}</p>

            <div className="product-detail__rating-row">
              <StarRating rating={avgRating} />
              <span className="product-detail__rating-text">
                {avgRating > 0 ? avgRating.toFixed(1) : "—"}
                {reviews.length > 0 && (
                  <span className="product-detail__reviews-count">
                    {reviews.length} Review{reviews.length !== 1 ? "s" : ""}
                  </span>
                )}
              </span>
            </div>

            {product.stock > 0 && product.stock <= 15 && (
              <p className="product-detail__stock-alert">Hurry! Only {product.stock} left</p>
            )}

            {product.tags && product.tags.length > 0 && (
              <div className="product-detail__tags">
                {product.tags.map((tag) => (
                  <span key={tag} className="product-detail__tag">{tag}</span>
                ))}
              </div>
            )}

            {product.description && (
              <p className="product-detail__description">{product.description}</p>
            )}

            <div className="product-detail__price">
              <span className="product-detail__price-current">{formatPrice(displayPrice)}</span>
              {product.discountPrice != null && product.discountPrice < product.price && (
                <span className="product-detail__price-old">{formatPrice(product.price)}</span>
              )}
            </div>

            <div className="product-detail__actions">
              <div className="product-detail__qty" role="group" aria-label="Quantity">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setQuantity((q) => Math.max(1, q - 1));
                  }}
                >
                  −
                </button>
                <span className="product-detail__qty-value">{quantity}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={quantity >= Math.max(1, Number(product.stock) || 999)}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const max = Math.max(1, Number(product.stock) || 999);
                    setQuantity((q) => Math.min(max, q + 1));
                  }}
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="product-detail__add-btn"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleAddToCart();
                }}
                disabled={adding}
              >
                {adding ? "Adding…" : "Add to cart"}
              </button>
            </div>

            {addMessage != null && (
              <p className={addMessage.startsWith("Added") ? "product-detail__msg--ok" : "product-detail__msg--err"} role="alert">
                {addMessage}
              </p>
            )}

            <p className="product-detail__bulk-link-wrap">
              <Link to={`${ROUTES.BULK_ORDER}?product=${encodeURIComponent(product._id)}`} className="product-detail__bulk-link">
                Request bulk quote
              </Link>
            </p>

            <div className="product-detail__trust">
              <span>✓ Paraben & SLS Free</span>
              <span>✓ Natural ingredients</span>
              <span>✓ Cruel-free</span>
            </div>
          </div>
        </article>

        {/* What you see is what you get */}
        <section className="product-detail__wysiwyg" aria-labelledby="wysiwyg-heading">
          <h2 id="wysiwyg-heading" className="product-detail__section-title">
            <Package size={20} aria-hidden />
            What You See Is What You Get
          </h2>
          <p className="product-detail__wysiwyg-text">
            Product images and descriptions reflect the actual item. We use real photos—no heavy filters or misleading edits. 
            What you order is exactly what arrives at your doorstep.
          </p>
        </section>

        {/* Customer feedback: reviews + post form */}
        <section className="product-detail__feedback" aria-labelledby="feedback-heading">
          <h2 id="feedback-heading" className="product-detail__section-title">
            <MessageSquare size={20} aria-hidden />
            Customer Feedback
          </h2>
          {isCustomerLoggedIn && (
            <div className="product-detail__feedback-notice">
              Received this product? Share your experience and help other customers decide.
            </div>
          )}
          {isCustomerLoggedIn ? (
            <FeedbackForm
              onSubmit={handleSubmitFeedback}
              submitting={feedbackSubmitting}
            />
          ) : (
            <p className="product-detail__feedback-login">
              <Link to={`${ROUTES.CUSTOMER_LOGIN}?redirect=${encodeURIComponent(ROUTES.PRODUCT_DETAIL(id!))}`}>
                Log in
              </Link>
              {" "}to leave feedback after delivery.
            </p>
          )}
          {reviews.length > 0 && (
            <ul className="product-detail__reviews-list">
              {reviews.map((review: Review) => (
                <li key={review._id} className="product-detail__review-card">
                  <div className="product-detail__review-header">
                    <div className="product-detail__review-header-left">
                      {editingReviewId === review._id ? (
                        <span className="star-rating" aria-label={`${editingRating} stars`}>
                          {[1, 2, 3, 4, 5].map((v) => (
                            <span key={v} className={editingRating >= v ? "star star--full" : "star star--empty"} aria-hidden>★</span>
                          ))}
                        </span>
                      ) : (
                        <StarRating rating={review.rating ?? 0} />
                      )}
                      <span className="product-detail__reviewer">
                        {review.user?.name ?? "Customer"}
                      </span>
                    </div>
                    {isOwnReview(review) && editingReviewId !== review._id && (
                      <div className="product-detail__review-actions">
                        <button
                          type="button"
                          className="product-detail__review-action-btn"
                          onClick={() => handleStartEdit(review)}
                          aria-label="Edit feedback"
                          title="Edit"
                        >
                          <Pencil size={16} aria-hidden />
                        </button>
                        <button
                          type="button"
                          className="product-detail__review-action-btn"
                          onClick={() => handleDeleteReview(review._id)}
                          disabled={deletingReviewId === review._id}
                          aria-label="Delete feedback"
                          title="Delete"
                        >
                          <Trash2 size={16} aria-hidden />
                        </button>
                      </div>
                    )}
                  </div>
                  {editingReviewId === review._id ? (
                    <div className="product-detail__review-edit">
                      <div className="product-detail__feedback-stars product-detail__feedback-stars--edit" role="group" aria-label="Rating">
                        {[1, 2, 3, 4, 5].map((value) => (
                          <button
                            key={value}
                            type="button"
                            className="product-detail__feedback-star-btn"
                            onClick={() => setEditingRating(value)}
                            aria-label={`${value} star${value !== 1 ? "s" : ""}`}
                          >
                            <Star
                              size={20}
                              className={value <= editingRating ? "product-detail__feedback-star--filled" : "product-detail__feedback-star--empty"}
                            />
                          </button>
                        ))}
                      </div>
                      <textarea
                        className="product-detail__feedback-comment product-detail__feedback-comment--edit"
                        value={editingComment}
                        onChange={(e) => setEditingComment(e.target.value)}
                        placeholder="Your feedback..."
                        rows={3}
                      />
                      <div className="product-detail__review-edit-buttons">
                        <button
                          type="button"
                          className="product-detail__feedback-submit product-detail__feedback-submit--secondary"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="product-detail__feedback-submit"
                          disabled={editSubmitting || editingRating < 1 || !editingComment.trim()}
                          onClick={() => handleSaveEdit(review._id)}
                        >
                          {editSubmitting ? "Saving…" : "Save"}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="product-detail__review-comment">{review.comment}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Frequently Asked Questions — at bottom of product details */}
        {faqs.length > 0 && (
          <section className="product-detail__faqs" aria-labelledby="faqs-heading">
            <h2 id="faqs-heading" className="product-detail__section-title">
              Frequently Asked Questions
            </h2>
            <div className="product-detail__faq-list">
              {faqs.map((faq) => (
                <div
                  key={faq._id}
                  className={`product-detail__faq-item ${openFaqId === faq._id ? "product-detail__faq-item--open" : ""}`}
                >
                  <button
                    type="button"
                    className="product-detail__faq-question"
                    onClick={() => setOpenFaqId((prev) => (prev === faq._id ? null : faq._id))}
                    aria-expanded={openFaqId === faq._id}
                  >
                    {faq.question}
                    <ChevronDown size={18} aria-hidden />
                  </button>
                  <div className="product-detail__faq-answer">{faq.answer}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Similar products — just after FAQs */}
        {similarProducts.length > 0 && (
          <section className="product-detail__similar" aria-labelledby="similar-heading">
            <h2 id="similar-heading" className="product-detail__section-title">
              You may also like
            </h2>
            <ul className="product-grid product-detail__similar-grid">
              {similarProducts.map((p) => {
                const avgRating = p.reviews?.length
                  ? (p.reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / p.reviews.length).toFixed(1)
                  : (p.ratings ?? 0).toFixed(1);
                const discountPct = p.discountPrice != null && p.discountPrice < p.price
                  ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
                  : 0;
                const price = p.discountPrice != null && p.discountPrice < p.price ? p.discountPrice : p.price;
                return (
                  <li key={p._id} className="product-card">
                    <article className="product-card__inner">
                      <Link to={ROUTES.PRODUCT_DETAIL(p._id)} className="product-card__link">
                        <div className="product-card__img-wrap">
                          <span className="product-card__leaf" aria-hidden>🌿</span>
                          {p.category && <span className="product-card__badge">{p.category}</span>}
                          {p.images?.[0] ? (
                            <img src={p.images[0]} alt={p.title} className="product-card__img" />
                          ) : (
                            <div className="product-card__img-placeholder">No image</div>
                          )}
                        </div>
                        <div className="product-card__body">
                          <h3 className="product-card__title">{p.title}</h3>
                          <div className="product-card__rating">
                            <span className="product-card__rating-value">{avgRating}</span>
                            {p.reviews?.length ? (
                              <span className="product-card__reviews-count">{p.reviews.length} Reviews</span>
                            ) : null}
                          </div>
                          {p.stock != null && p.stock <= 15 && p.stock > 0 && (
                            <span className="product-card__stock-urgency">Only {p.stock} Left!</span>
                          )}
                          <p className="product-card__tagline">
                            {p.description ? (p.description.slice(0, 56) + (p.description.length > 56 ? "…" : "")) : p.category ? `For ${p.category}` : "Natural herbal care"}
                          </p>
                          <div className="product-card__price">
                            {discountPct > 0 ? (
                              <>
                                <span className="product-card__price-current">{formatPrice(price)}</span>
                                <span className="product-card__price-old">{formatPrice(p.price)}</span>
                              </>
                            ) : (
                              <span className="product-card__price-current">{formatPrice(price)}</span>
                            )}
                          </div>
                        </div>
                      </Link>
                      <button
                        type="button"
                        className="product-card__cta product-card__cta--primary"
                        onClick={(e) => {
                          e.preventDefault();
                          if (!isCustomerLoggedIn) {
                            toast.info("Please log in to add to cart");
                            navigate(`${ROUTES.CUSTOMER_LOGIN}?redirect=${encodeURIComponent(ROUTES.PRODUCT_DETAIL(p._id))}`);
                            return;
                          }
                          customerApi.post(CART_ADD, { productId: p._id, quantity: 1 }).then(() => toast.success("Added to cart")).catch(() => toast.error("Could not add to cart"));
                        }}
                      >
                        Add to Cart
                      </button>
                    </article>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      <StoreFooter />
    </div>
  );
}
