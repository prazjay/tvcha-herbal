import { useEffect, useState } from "react";
import { api, HEALTH } from "../api";
import { STATIC_SITE } from "../config/site";

/**
 * Shows a banner when the backend returns 500 or is unreachable.
 */
export function BackendHealthBanner() {
  const [status, setStatus] = useState<"ok" | "error" | null>(null);

  useEffect(() => {
    if (STATIC_SITE) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      api
        .get(HEALTH, { timeout: 5000 })
        .then(() => {
          if (!cancelled) setStatus("ok");
        })
        .catch(() => {
          if (!cancelled) setStatus("error");
        });
    }, 800);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (STATIC_SITE) return null;
  if (status !== "error") return null;

  return (
    <div
      role="alert"
      className="backend-health-banner"
      style={{
        padding: "0.75rem 1rem",
        background: "#b91c1c",
        color: "white",
        textAlign: "center",
        fontSize: "0.875rem",
        fontWeight: 500,
      }}
    >
      Server connection issue. The backend may be down or returning errors. Check that your backend is running on port 4001, and review backend logs for 500 errors.
    </div>
  );
}
