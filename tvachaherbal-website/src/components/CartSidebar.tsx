import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { customerApi, CART_GET, CART_UPDATE, cartRemoveItem } from "../api";
import type { Cart as CartType, CartItem, Product } from "../types/api";
import { ROUTES } from "../constants/routes";
import { useCartSidebar } from "../contexts/CartSidebarContext";
import { formatPrice } from "../utils/format";
import { getApiErrorMessage } from "../utils/apiError";
import { toast } from "sonner";

function isProduct(p: Product | string): p is Product {
  return typeof p === "object" && p != null && "_id" in p;
}

export default function CartSidebar() {
  const { isOpen, closeCart } = useCartSidebar();
  const [cart, setCart] = useState<CartType | null>(null);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await customerApi.get<CartType>(CART_GET);
      setCart(data);
    } catch {
      setCart(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) fetchCart();
  }, [isOpen, fetchCart]);

  const updateQty = async (productId: string, quantity: number) => {
    setUpdatingId(productId);
    try {
      const { data } = await customerApi.put<CartType>(CART_UPDATE, { productId, quantity });
      setCart(data);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not update"));
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (productId: string) => {
    setUpdatingId(productId);
    try {
      const { data } = await customerApi.delete<CartType>(cartRemoveItem(productId));
      setCart(data);
      toast.success("Removed from cart");
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Could not remove"));
    } finally {
      setUpdatingId(null);
    }
  };

  const items = cart?.products ?? [];
  const totalPrice = cart?.totalPrice ?? 0;
  const totalCount = items.reduce((s, i) => s + (i.quantity ?? 0), 0);

  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      <div className="cart-sidebar-overlay" aria-hidden="true" onClick={closeCart} />
      <aside className="cart-sidebar-panel">
        <div className="cart-sidebar-panel__head">
          <h2 className="cart-sidebar-panel__title">Cart ({totalCount})</h2>
          <button type="button" className="cart-sidebar-panel__close" aria-label="Close" onClick={closeCart}>
            <X size={24} />
          </button>
        </div>
        <div className="cart-sidebar-panel__body">
          {loading && items.length === 0 ? (
            <p className="cart-sidebar-panel__loading">Loading…</p>
          ) : items.length === 0 ? (
            <p className="cart-sidebar-panel__empty">Your cart is empty</p>
          ) : (
            <ul className="cart-sidebar-panel__list">
              {items.map((item: CartItem) => {
                const product = isProduct(item.product) ? item.product : null;
                const pid = product?._id ?? (typeof item.product === "string" ? item.product : "");
                const title = product?.title ?? "Product";
                const price = product?.discountPrice != null && product.discountPrice < (product.price ?? 0)
                  ? product.discountPrice
                  : product?.price ?? 0;
                const img = product?.images?.[0];
                return (
                  <li key={pid} className="cart-sidebar-panel__item">
                    <Link to={ROUTES.PRODUCT_DETAIL(pid)} className="cart-sidebar-panel__item-img" onClick={closeCart}>
                      {img ? <img src={img} alt={title} /> : <div className="cart-sidebar-panel__item-placeholder">—</div>}
                    </Link>
                    <div className="cart-sidebar-panel__item-info">
                      <Link to={ROUTES.PRODUCT_DETAIL(pid)} className="cart-sidebar-panel__item-title" onClick={closeCart}>{title}</Link>
                      <span className="cart-sidebar-panel__item-price">{formatPrice(price)} × {item.quantity}</span>
                      <div className="cart-sidebar-panel__item-actions">
                        <div className="cart-sidebar-panel__item-qty">
                          <button
                            type="button"
                            disabled={updatingId === pid || item.quantity <= 1}
                            onClick={() => updateQty(pid, item.quantity - 1)}
                            aria-label="Decrease"
                          >−</button>
                          <span>{item.quantity}</span>
                          <button
                            type="button"
                            disabled={updatingId === pid || Boolean(product && item.quantity >= (product.stock ?? 999))}
                            onClick={() => updateQty(pid, item.quantity + 1)}
                            aria-label="Increase"
                          >+</button>
                        </div>
                        <button
                          type="button"
                          className="cart-sidebar-panel__item-remove"
                          disabled={updatingId === pid}
                          onClick={() => removeItem(pid)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="cart-sidebar-panel__foot">
          <div className="cart-sidebar-panel__subtotal">
            <span>Subtotal</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          <Link to={ROUTES.CHECKOUT} className="cart-sidebar-panel__buy-btn" onClick={closeCart}>
            Proceed to Buy
          </Link>
          <Link to={ROUTES.CART} className="cart-sidebar-panel__view-cart" onClick={closeCart}>
            View full cart
          </Link>
        </div>
      </aside>
    </>
  );
}
