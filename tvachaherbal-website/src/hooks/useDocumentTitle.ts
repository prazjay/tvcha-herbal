import { useEffect } from "react";
import { getSiteTitle } from "../config/site";

/**
 * Sets document.title dynamically per page.
 * @param pageTitle - Optional page-specific title (e.g. "Product Name", "Cart")
 */
export function useDocumentTitle(pageTitle?: string | null): void {
  useEffect(() => {
    document.title = getSiteTitle(pageTitle ?? undefined);
  }, [pageTitle]);
}
