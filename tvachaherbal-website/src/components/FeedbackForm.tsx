import { useState, useCallback } from "react";
import { Star } from "lucide-react";

interface FeedbackFormProps {
  onSubmit: (rating: number, comment: string) => void | Promise<void>;
  submitting: boolean;
}

export function FeedbackForm({ onSubmit, submitting }: FeedbackFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const c = comment.trim();
      if (rating < 1) return;
      if (!c) return;
      onSubmit(rating, c);
      setRating(0);
      setHoverRating(0);
      setComment("");
    },
    [rating, comment, onSubmit]
  );

  const displayRating = hoverRating || rating;

  return (
    <form className="product-detail__feedback-form" onSubmit={handleSubmit}>
      <div className="product-detail__feedback-rating" role="group" aria-label="Rate this product">
        <span className="product-detail__feedback-rating-label">Your rating:</span>
        <div className="product-detail__feedback-stars">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              className="product-detail__feedback-star-btn"
              onClick={() => setRating(value)}
              onMouseEnter={() => setHoverRating(value)}
              onMouseLeave={() => setHoverRating(0)}
              aria-label={`${value} star${value !== 1 ? "s" : ""}`}
            >
              <Star
                size={24}
                className={value <= displayRating ? "product-detail__feedback-star--filled" : "product-detail__feedback-star--empty"}
              />
            </button>
          ))}
        </div>
      </div>
      <label className="product-detail__feedback-comment-label" htmlFor="feedback-comment">
        Your feedback
      </label>
      <textarea
        id="feedback-comment"
        className="product-detail__feedback-comment"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share your experience with this product..."
        rows={4}
        required
      />
      <button
        type="submit"
        className="product-detail__feedback-submit"
        disabled={submitting || rating < 1 || !comment.trim()}
      >
        {submitting ? "Posting…" : "Post feedback"}
      </button>
    </form>
  );
}
