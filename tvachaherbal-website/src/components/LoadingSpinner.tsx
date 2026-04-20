interface LoadingSpinnerProps {
  /** Optional label for screen readers and when labelVisible */
  label?: string;
  /** Show label below spinner */
  labelVisible?: boolean;
  /** Size: small (inline), medium (default), large */
  size?: "small" | "medium" | "large";
}

const sizeClass = {
  small: "loading-spinner--small",
  medium: "loading-spinner--medium",
  large: "loading-spinner--large",
};

export function LoadingSpinner({
  label = "Loading",
  labelVisible = false,
  size = "medium",
}: LoadingSpinnerProps) {
  return (
    <div className={`loading-spinner-wrap loading-spinner-wrap--${size}`} role="status" aria-live="polite" aria-label={label}>
      <div className={`loading-spinner ${sizeClass[size]}`} aria-hidden />
      {labelVisible && <span className="loading-spinner-label text-muted">{label}</span>}
    </div>
  );
}

/** Full-page or section loading fallback (spinner + message). */
export function LoadingFallback({ message = "Loading…" }: { message?: string }) {
  return (
    <div className="loading-fallback">
      <LoadingSpinner label={message} labelVisible size="large" />
      <span className="loading-fallback-msg text-muted">{message}</span>
    </div>
  );
}
