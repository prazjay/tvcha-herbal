import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PackageCheck } from "lucide-react";
import { api, customerApi, CART_GET, CART_ADD, CART_UPDATE, CART_CLEAR, cartRemoveItem, PRODUCTS_LIST } from "../api";
import type { Cart as CartType, CartItem, Product, ProductListData } from "../types/api";
import { ROUTES } from "../constants/routes";
import { siteConfig } from "../config/site";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice } from "../utils/format";
import { LoadingFallback } from "../components/LoadingSpinner";
import { ErrorState } from "../components/ErrorState";
import { getApiErrorMessage } from "../utils/apiError";
import { StoreFooter } from "../components/StoreFooter";
import StoreHeader from "../components/StoreHeader";

function stockUrgency(stock: number): string {
  if (stock <= 15) return `Hurry! Only ${stock} Left`;
  if (stock <= 50) return `Only ${stock} Left`;
  return "";
}

function CartSimilarProducts({
  cartProductIds,
  onAddToCart,
  onCartUpdate,
}: {
  cartProductIds: string[];
  onAddToCart: () => void;
  onCartUpdate?: () => void;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [addingId, setAddingId] = useState<string | null>(null);
  useEffect(() => {
    api.get<ProductListData>(PRODUCTS_LIST, { params: { limit: 12 } }).then(
      (res) => {
        const list = res.data?.products ?? [];
        const exclude = new Set(cartProductIds);
        setProducts(list.filter((p) => !exclude.has(p._id)).slice(0, 8));
      }
    ).catch(() => setProducts([]));
  }, [cartProductIds.join(",")]);

  const handleAdd = async (p: Product) => {
    setAddingId(p._id);
    try {
      await customerApi.post(CART_ADD, { productId: p._id, quantity: 1 });
      onAddToCart();
      onCartUpdate?.();
    } finally {
      setAddingId(null);
    }
  };

  if (products.length === 0) return null;
  return (
    <section className="cart-similar">
      <h3 className="cart-similar__title">Similar Products</h3>
      <div className="cart-similar__scroll">
        {products.map((p) => {
          const avgRating = p.reviews?.length
            ? (p.reviews.reduce((s, r) => s + (r.rating ?? 0), 0) / p.reviews.length).toFixed(1)
            : (p.ratings ?? 0).toFixed(1);
          const discountPct = p.discountPrice != null && p.discountPrice < p.price
            ? Math.round(((p.price - p.discountPrice) / p.price) * 100)
            : 0;
          const urgency = stockUrgency(p.stock ?? 999);
          return (
            <article key={p._id} className="cart-similar-card">
              <Link to={ROUTES.PRODUCT_DETAIL(p._id)} className="cart-similar-card__link">
                <div className="cart-similar-card__img">
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.title} />
                  ) : (
                    <div className="cart-similar-card__placeholder">No image</div>
                  )}
                </div>
                <h4 className="cart-similar-card__title">{p.title}</h4>
                <div className="cart-similar-card__price">
                  {p.discountPrice != null && p.discountPrice < p.price ? (
                    <>
                      <span className="cart-similar-card__old">{formatPrice(p.price)}</span>
                      <span className="cart-similar-card__current">{formatPrice(p.discountPrice)}</span>
                      <span className="cart-similar-card__off">({discountPct}% OFF)</span>
                    </>
                  ) : (
                    <span className="cart-similar-card__current">{formatPrice(p.price)}</span>
                  )}
                </div>
                <div className="cart-similar-card__meta">
                  <span className="cart-similar-card__rating">{avgRating} ★</span>
                  {urgency && <span className="cart-similar-card__urgency">| {urgency}</span>}
                </div>
              </Link>
              <button
                type="button"
                className="cart-similar-card__add"
                onClick={() => handleAdd(p)}
                disabled={addingId === p._id}
              >
                {addingId === p._id ? "Adding…" : "Add to Cart"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function isProduct(p: Product | string): p is Product {
  return typeof p === "object" && p != null && "_id" in p;
}

export default function Cart() {
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useDocumentTitle("Cart");

  const fetchCart = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await customerApi.get<CartType>(CART_GET);
      setCart(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to load cart"));
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const updateQty = async (productId: string, quantity: number) => {
    setUpdatingId(productId);
    try {
      const { data } = await customerApi.put<CartType>(CART_UPDATE, { productId, quantity });
      setCart(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to update"));
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (productId: string) => {
    setUpdatingId(productId);
    try {
      const { data } = await customerApi.delete<CartType>(cartRemoveItem(productId));
      setCart(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to remove"));
    } finally {
      setUpdatingId(null);
    }
  };

  const clearCart = async () => {
    if (!window.confirm("Clear entire cart?")) return;
    setLoading(true);
    try {
      const { data } = await customerApi.delete<CartType>(CART_CLEAR);
      setCart(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to clear cart"));
    } finally {
      setLoading(false);
    }
  };

  const items = cart?.products ?? [];
  const isEmpty = items.length === 0;
  const totalItemCount = items.reduce((sum, i) => sum + (i.quantity ?? 0), 0);

  if (loading && !cart) {
    return (
      <div className="store-page">
        <div className="trust-strip"><span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span></div>
        <StoreHeader />
        <div className="app-container page-layout">
          <LoadingFallback message="Loading cart…" />
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="store-page">
        <div className="trust-strip"><span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span></div>
        <StoreHeader />
        <div className="app-container page-layout">
          <ErrorState message={error} retryLabel="Retry" onRetry={fetchCart} retrying={loading} />
          <Link to={ROUTES.STORE}>Back to store</Link>
        </div>
      </div>
    );
  }

  const cartProductIds = items.map((i) => (typeof i.product === "object" ? i.product?._id : i.product)).filter(Boolean) as string[];

  return (
    <div className="store-page cart-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
      <div className="app-container cart-container">
        <h2 className="cart-page-title">Cart ({totalItemCount})</h2>

        <div className="cart-freebie-msg">
          {totalItemCount >= 3
            ? "You've unlocked your 1st freebie!"
            : `You are ${3 - totalItemCount} product(s) away from 1st freebie`}
        </div>

        <div className="cart-layout">
          <div className="cart-main">
            {isEmpty ? (
              <p className="cart-empty-text">Your cart is empty. Add products from below.</p>
            ) : (
              <>
                {!isEmpty && (
                  <div className="cart-toolbar">
                    <button type="button" className="cart-clear-btn" onClick={clearCart} disabled={loading}>
                      Clear cart
                    </button>
                  </div>
                )}
                <ul className="cart-list">
                  {items.map((item: CartItem) => {
                    const product = isProduct(item.product) ? item.product : null;
                    const pid = product?._id ?? (typeof item.product === "string" ? item.product : "");
                    const title = product?.title ?? "Product";
                    const price = product?.discountPrice != null && product.discountPrice < product.price
                      ? product.discountPrice
                      : product?.price ?? 0;
                    const img = product?.images?.[0];
                    return (
                      <li key={pid} className="cart-item">
                        <Link to={ROUTES.PRODUCT_DETAIL(pid)} className="cart-item__img">
                          {img ? <img src={img} alt={title} /> : <div className="cart-item__img-placeholder">—</div>}
                        </Link>
                        <div className="cart-item__info">
                          <Link to={ROUTES.PRODUCT_DETAIL(pid)} className="cart-item__title">{title}</Link>
                          <span className="cart-item__price text-muted">{formatPrice(price)} × {item.quantity}</span>
                        </div>
                        <div className="cart-item__qty">
                          <button
                            type="button"
                            disabled={updatingId === pid || item.quantity <= 1}
                            onClick={() => updateQty(pid, item.quantity - 1)}
                            aria-label="Decrease"
                          >
                            −
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            disabled={updatingId === pid || Boolean(product && item.quantity >= product.stock)}
                            onClick={() => updateQty(pid, item.quantity + 1)}
                            aria-label="Increase"
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cart-item__remove"
                          disabled={updatingId === pid}
                          onClick={() => removeItem(pid)}
                          aria-label="Remove"
                        >
                          Remove
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <CartSimilarProducts
              cartProductIds={cartProductIds}
              onAddToCart={fetchCart}
              onCartUpdate={fetchCart}
            />
          </div>

          <aside className="cart-sidebar">
            <p className="cart-sidebar__shipping">Free Shipping on all Orders</p>
            <h3 className="cart-sidebar__total-label">Grand Total</h3>
            <p className="cart-sidebar__total">{formatPrice(cart?.totalPrice ?? 0)}</p>
            <p className="cart-sidebar__tax">(Inc. All Taxes)</p>
            {isEmpty ? (
              <span className="cart-sidebar__buy-btn cart-sidebar__buy-btn--disabled">BUY NOW</span>
            ) : (
              <>
                <Link to={ROUTES.CHECKOUT} className="cart-sidebar__buy-btn">BUY NOW</Link>
                <Link to={ROUTES.BULK_ORDER} className="cart-sidebar__bulk-btn">
                  <PackageCheck size={18} strokeWidth={2} />
                  Bulk Order
                </Link>
              </>
            )}
            <p className="cart-sidebar__payment">Google Pay | Phone Pe | UPI</p>
            <p className="cart-sidebar__freebie">
              You are {Math.max(0, 3 - totalItemCount)} product(s) away from first freebie
            </p>
            <p className="cart-sidebar__count">
              {formatPrice(cart?.totalPrice ?? 0)} · {totalItemCount} item(s)
            </p>
          </aside>
        </div>
      <StoreFooter />
      </div>
    </div>
  );
}
