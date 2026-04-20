/** Star rating display (0–5) — Ghar Soaps style */
export function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  const r = Math.min(max, Math.max(0, Number(rating) || 0));
  const full = Math.floor(r);
  const half = r - full >= 0.5 ? 1 : 0;
  const empty = max - full - half;

  return (
    <span className="star-rating" aria-label={`${r.toFixed(1)} out of ${max} stars`}>
      {Array.from({ length: full }, (_, i) => (
        <span key={`f-${i}`} className="star star--full" aria-hidden>★</span>
      ))}
      {half > 0 && <span className="star star--half" aria-hidden>★</span>}
      {Array.from({ length: empty }, (_, i) => (
        <span key={`e-${i}`} className="star star--empty" aria-hidden>☆</span>
      ))}
    </span>
  );
}
