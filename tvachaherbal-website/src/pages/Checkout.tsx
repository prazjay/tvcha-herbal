import { useState, useEffect, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { customerApi, CART_GET, ORDERS_PLACE } from "../api";
import type { Cart as CartType, PlaceOrderRequest } from "../types/api";
import { ROUTES } from "../constants/routes";
import { siteConfig } from "../config/site";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice } from "../utils/format";
import { LoadingFallback } from "../components/LoadingSpinner";
import { getApiErrorMessage } from "../utils/apiError";
import StoreHeader from "../components/StoreHeader";

export default function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<PlaceOrderRequest>({
    shippingAddress: {
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "India",
    },
    paymentMethod: "cod",
  });

  const fetchCart = async () => {
    try {
      const { data } = await customerApi.get<CartType>(CART_GET);
      setCart(data);
      if (!data.products?.length) {
        setError("Your cart is empty.");
      }
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to load cart"));
    } finally {
      setLoading(false);
    }
  };

  useDocumentTitle("Checkout");

  useEffect(() => {
    fetchCart();
  }, []);

  const updateAddress = (field: keyof typeof form.shippingAddress, value: string) => {
    setForm((prev) => ({
      ...prev,
      shippingAddress: { ...prev.shippingAddress, [field]: value },
    }));
    setError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const body: PlaceOrderRequest = {
        shippingAddress: {
          street: form.shippingAddress.street.trim(),
          city: form.shippingAddress.city.trim(),
          zip: form.shippingAddress.zip.trim(),
          country: form.shippingAddress.country.trim() || "India",
          state: form.shippingAddress.state?.trim() || undefined,
        },
        paymentMethod: form.paymentMethod,
      };
      await customerApi.post(ORDERS_PLACE, body);
      navigate(ROUTES.MY_ORDERS, { replace: true });
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to place order"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !cart) {
    return (
      <div className="store-page">
        <div className="trust-strip"><span>🌿 Natural ingredients · Cruel-free · Secure checkout</span></div>
        <StoreHeader />
        <div className="app-container page-layout">
          <LoadingFallback message="Loading…" />
        </div>
      </div>
    );
  }

  if (error && !cart?.products?.length) {
    return (
      <div className="store-page">
        <div className="trust-strip"><span>🌿 Natural ingredients · Cruel-free · Secure checkout</span></div>
        <StoreHeader />
        <div className="app-container page-layout">
          <p className="login-error" role="alert">{error}</p>
          <Link to={ROUTES.STORE}>Browse products</Link>
          {" · "}
          <Link to={ROUTES.CART}>Cart</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="store-page">
      <div className="trust-strip">
        <span>🌿 Natural ingredients · Cruel-free · Secure checkout</span>
      </div>
      <StoreHeader />
      <div className="app-container page-layout">
      <h2 className="section-title">Checkout</h2>

      <div className="checkout-layout">
        <form onSubmit={handleSubmit} className="checkout-form">
          <h3>Shipping address</h3>
          <div className="admin-form-fields">
            <div className="admin-form-field">
              <label htmlFor="street">Street</label>
              <input
                id="street"
                value={form.shippingAddress.street}
                onChange={(e) => updateAddress("street", e.target.value)}
                required
                disabled={submitting}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="city">City</label>
              <input
                id="city"
                value={form.shippingAddress.city}
                onChange={(e) => updateAddress("city", e.target.value)}
                required
                disabled={submitting}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="state">State</label>
              <input
                id="state"
                value={form.shippingAddress.state ?? ""}
                onChange={(e) => updateAddress("state", e.target.value)}
                disabled={submitting}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="zip">ZIP</label>
              <input
                id="zip"
                value={form.shippingAddress.zip}
                onChange={(e) => updateAddress("zip", e.target.value)}
                required
                disabled={submitting}
              />
            </div>
            <div className="admin-form-field">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                value={form.shippingAddress.country}
                onChange={(e) => updateAddress("country", e.target.value)}
                required
                disabled={submitting}
              />
            </div>
          </div>
          <div className="admin-form-field">
            <label htmlFor="payment">Payment method</label>
            <select
              id="payment"
              value={form.paymentMethod}
              onChange={(e) => setForm((prev) => ({ ...prev, paymentMethod: e.target.value as PlaceOrderRequest["paymentMethod"] }))}
              disabled={submitting}
            >
              <option value="cod">Cash on delivery</option>
              <option value="upi">UPI</option>
              <option value="card">Card</option>
              <option value="other">Other</option>
            </select>
          </div>
          {error != null && (
            <div className="admin-form-error" role="alert">{error}</div>
          )}
          <button type="submit" className="login-submit" disabled={submitting || !cart?.products?.length}>
            {submitting ? "Placing order…" : "Place order"}
          </button>
        </form>
        <div className="checkout-summary">
          <h3>Order summary</h3>
          <p className="cart-total">Total: {formatPrice(cart?.totalPrice ?? 0)}</p>
          <p className="text-muted">{cart?.products?.length ?? 0} item(s)</p>
        </div>
      </div>
      <footer className="store-footer">
        <div className="store-footer__inner">
          <div>
            <div className="store-footer__brand">{siteConfig.name}</div>
            <p className="store-footer__tagline">Natural herbal skincare for every skin type.</p>
          </div>
        </div>
        <p className="store-footer__credit">{siteConfig.credit}</p>
      </footer>
      </div>
    </div>
  );
}
