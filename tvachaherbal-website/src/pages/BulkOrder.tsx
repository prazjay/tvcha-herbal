import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { PackageCheck } from "lucide-react";
import { submitBulkQuote } from "../api/bulkOrders";
import { ROUTES } from "../constants/routes";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { getApiErrorMessage } from "../utils/apiError";
import { StoreFooter } from "../components/StoreFooter";
import StoreHeader from "../components/StoreHeader";

export default function BulkOrder() {
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("product") ?? undefined;

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [quantityNeeded, setQuantityNeeded] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useDocumentTitle("Bulk Order");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await submitBulkQuote({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        quantityNeeded: quantityNeeded.trim(),
        productId,
      });
      setSubmitted(true);
      toast.success("Bulk quote request submitted. We'll contact you shortly.");
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, "Failed to submit. Try again.");
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="store-page bulk-order-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />

      <div className="app-container bulk-order-container">
        <div className="bulk-order-header">
          <div className="bulk-order-icon-wrap">
            <PackageCheck size={32} strokeWidth={2} />
          </div>
          <h1 className="bulk-order-title">Bulk Order</h1>
          <p className="bulk-order-subtitle">Request a bulk quote — we&apos;ll reach out with pricing and details</p>
        </div>

        {submitted ? (
          <div className="bulk-order-success">
            <p><strong>Thank you!</strong> Your bulk quote request has been received.</p>
            <p>We will contact you shortly at <strong>{phone || email}</strong>.</p>
            <Link to={ROUTES.SHOP} className="bulk-order-link">Back to shop</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bulk-order-form bulk-order-form--standalone">
            <h2 className="bulk-order-form-title">Request bulk quote</h2>
            {error && (
              <div className="bulk-order-error" role="alert">
                {error}
              </div>
            )}
            <div className="bulk-order-field">
              <label htmlFor="bulk-name">Name *</label>
              <input
                id="bulk-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
                disabled={submitting}
              />
            </div>
            <div className="bulk-order-field">
              <label htmlFor="bulk-phone">Phone *</label>
              <input
                id="bulk-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 9876543210"
                required
                disabled={submitting}
              />
            </div>
            <div className="bulk-order-field">
              <label htmlFor="bulk-email">Email *</label>
              <input
                id="bulk-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                disabled={submitting}
              />
            </div>
            <div className="bulk-order-field">
              <label htmlFor="bulk-quantity">Quantity needed *</label>
              <input
                id="bulk-quantity"
                type="text"
                value={quantityNeeded}
                onChange={(e) => setQuantityNeeded(e.target.value)}
                placeholder="e.g. 100 units, 5 boxes"
                required
                disabled={submitting}
              />
            </div>
            <div className="bulk-order-field">
              <label htmlFor="bulk-message">Message</label>
              <textarea
                id="bulk-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Product details, delivery timeline, or any questions"
                rows={4}
                disabled={submitting}
              />
            </div>
            <button type="submit" className="bulk-order-submit" disabled={submitting}>
              {submitting ? "Submitting…" : "Submit request"}
            </button>
          </form>
        )}
      </div>

      <StoreFooter />
    </div>
  );
}
