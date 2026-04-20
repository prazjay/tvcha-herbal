import { memo, type ReactNode } from "react";

interface ErrorStateProps {
  message: string;
  /** Retry button label */
  retryLabel?: string;
  onRetry?: () => void;
  /** True while retry is in progress (disables button) */
  retrying?: boolean;
  /** Optional extra content below message */
  children?: ReactNode;
}

function ErrorStateComponent({
  message,
  retryLabel = "Try again",
  onRetry,
  retrying = false,
  children,
}: ErrorStateProps) {
  return (
    <div className="error-state" role="alert">
      <p className="error-state-msg">{message}</p>
      {onRetry != null && (
        <button
          type="button"
          className="error-state-retry"
          onClick={onRetry}
          disabled={retrying}
          aria-busy={retrying}
        >
          {retrying ? "Loading…" : retryLabel}
        </button>
      )}
      {children}
    </div>
  );
}

export const ErrorState = memo(ErrorStateComponent);
