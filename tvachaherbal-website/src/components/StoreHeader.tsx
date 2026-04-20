import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, ShoppingCart, Package, PackageCheck, ClipboardList } from "lucide-react";
import { ROUTES } from "../constants/routes";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";
import { useCartSidebar } from "../contexts/CartSidebarContext";
import { useCartCount } from "../hooks/useCartCount";
import { PRODUCT_CATEGORIES, PRODUCT_TAGS } from "../constants/categories";
import TvachaLogo from "./TvachaLogo";

interface StoreHeaderProps {
  menuOpen?: boolean;
  onMenuToggle?: () => void;
  cartItemCount?: number;
}

function isProduct(p: unknown): p is { _id: string; title?: string; price?: number; images?: string[] } {
  return typeof p === "object" && p != null && "_id" in p;
}

export function ProfileDropdown() {
  const { isCustomerLoggedIn, user, logout, profilePhoto } = useCustomerAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", fn);
    return () => document.removeEventListener("click", fn);
  }, []);

  if (!isCustomerLoggedIn) {
    return (
      <Link to={ROUTES.CUSTOMER_LOGIN} className="store-header__icon-btn" aria-label="Log in" title="Log in">
        <User size={22} strokeWidth={2} />
      </Link>
    );
  }

  return (
    <div className="store-header__dropdown-wrap" ref={ref}>
      <button
        type="button"
        className="store-header__icon-btn"
        aria-label="Profile"
        title="Profile"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <User size={22} strokeWidth={2} />
      </button>
      {open && (
        <div className="store-header__profile-card">
          <div className="store-header__profile-card-info">
            {profilePhoto ? (
              <img src={profilePhoto} alt="" className="store-header__profile-avatar" />
            ) : (
              <span className="store-header__profile-initial">{user?.name?.trim().charAt(0).toUpperCase() ?? "?"}</span>
            )}
            <div>
              <p className="store-header__profile-name">{user?.name ?? "Customer"}</p>
              <p className="store-header__profile-email">{user?.email ?? ""}</p>
            </div>
          </div>
          <Link to={ROUTES.MY_ORDERS} className="store-header__profile-link" onClick={() => setOpen(false)}>
            My Orders
          </Link>
          <Link to={ROUTES.CUSTOMER_PROFILE} className="store-header__profile-link" onClick={() => setOpen(false)}>
            Profile
          </Link>
          <button type="button" className="store-header__profile-logout" onClick={() => { setOpen(false); logout(); }}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}

export function ProductDropdown() {
  const [open, setOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setCatsOpen(false);
        setTagsOpen(false);
      }
    };
    document.addEventListener("click", fn);
    return () => document.removeEventListener("click", fn);
  }, []);

  return (
    <div className="store-header__dropdown-wrap" ref={ref}>
      <button
        type="button"
        className="store-header__icon-btn"
        aria-label="Products"
        title="Products"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <Package size={22} strokeWidth={2} />
      </button>
      {open && (
        <div className="store-header__product-dropdown">
          <Link
            to={ROUTES.SHOP}
            className="store-header__product-item"
            onClick={() => { setOpen(false); setCatsOpen(false); setTagsOpen(false); }}
          >
            Shop All
          </Link>
          <div className="store-header__product-sub">
            <button type="button" onClick={() => setCatsOpen((o) => !o)} aria-expanded={catsOpen}>
              Categories
            </button>
            {catsOpen && (
              <div className="store-header__product-sublist">
                {PRODUCT_CATEGORIES.map((c) => (
                  <Link
                    key={c}
                    to={`${ROUTES.SHOP}?category=${encodeURIComponent(c)}`}
                    onClick={() => { setOpen(false); setCatsOpen(false); }}
                  >
                    {c}
                  </Link>
                ))}
              </div>
            )}
          </div>
          <div className="store-header__product-sub">
            <button type="button" onClick={() => setTagsOpen((o) => !o)} aria-expanded={tagsOpen}>
              Tags
            </button>
            {tagsOpen && (
              <div className="store-header__product-sublist">
                {PRODUCT_TAGS.map((t) => (
                  <Link
                    key={t}
                    to={`${ROUTES.SHOP}?tag=${encodeURIComponent(t)}`}
                    onClick={() => { setOpen(false); setTagsOpen(false); }}
                  >
                    {t}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function StoreHeader({ menuOpen: controlledMenuOpen, onMenuToggle, cartItemCount: propCartCount }: StoreHeaderProps) {
  const { openCart } = useCartSidebar();
  const [internalMenuOpen, setInternalMenuOpen] = useState(false);
  const isControlled = typeof controlledMenuOpen === "boolean";
  const menuOpen = isControlled ? controlledMenuOpen : internalMenuOpen;
  const handleMenuToggle = onMenuToggle ?? (() => setInternalMenuOpen((o) => !o));
  const cartCount = useCartCount();
  const cartItemCount = propCartCount ?? cartCount;
  const navigate = useNavigate();
  const { isCustomerLoggedIn } = useCustomerAuth();

  const handleCartClick = () => {
    if (isCustomerLoggedIn) {
      openCart();
    } else {
      navigate(`${ROUTES.CUSTOMER_LOGIN}?redirect=${encodeURIComponent(ROUTES.CART)}`);
    }
  };

  return (
    <header className={`store-header store-header--wide ${menuOpen ? "store-header--menu-open" : ""}`}>
      <Link to={ROUTES.STORE} className="store-header__brand">
        <TvachaLogo className="store-header__logo" />
      </Link>
      <button
        type="button"
        className="store-header__menu-btn"
        aria-expanded={menuOpen}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        title={menuOpen ? "Close menu" : "Open menu"}
        onClick={handleMenuToggle}
      >
        <span className="store-header__menu-icon" aria-hidden="true" />
      </button>
      <nav className="store-header__icons">
        <ProductDropdown />
        <Link to={ROUTES.ABOUT} className="store-header__nav-link">About Us</Link>
        <Link to={ROUTES.CONTACT} className="store-header__nav-link">Contact Us</Link>
        {isCustomerLoggedIn && (
          <>
            <Link
              to={ROUTES.MY_ORDERS}
              className="store-header__icon-btn"
              aria-label="My orders"
              title="Orders"
            >
              <ClipboardList size={22} strokeWidth={2} />
            </Link>
            <Link
              to={ROUTES.BULK_ORDER}
              className="store-header__icon-btn"
              aria-label="Bulk order"
              title="Bulk Order"
            >
              <PackageCheck size={22} strokeWidth={2} />
            </Link>
          </>
        )}
        <button type="button" className="store-header__icon-btn store-header__icon-btn--cart" aria-label="Cart" title="Cart" onClick={handleCartClick}>
          <ShoppingCart size={22} strokeWidth={2} />
          {cartItemCount > 0 && <span className="store-header__cart-badge">{cartItemCount}</span>}
        </button>
        <ProfileDropdown />
      </nav>
      {menuOpen && (
        <nav className="store-header__mobile-nav" aria-label="Mobile navigation">
          <Link to={ROUTES.SHOP} onClick={handleMenuToggle}>Shop All</Link>
          <Link to={ROUTES.ABOUT} onClick={handleMenuToggle}>About Us</Link>
          <Link to={ROUTES.CONTACT} onClick={handleMenuToggle}>Contact Us</Link>
          <Link to={ROUTES.CART} onClick={handleMenuToggle}>Cart</Link>
          {isCustomerLoggedIn ? (
            <>
              <Link to={ROUTES.MY_ORDERS} onClick={handleMenuToggle}>Orders</Link>
              <Link to={ROUTES.BULK_ORDER} onClick={handleMenuToggle}>Bulk Order</Link>
              <Link to={ROUTES.CUSTOMER_PROFILE} onClick={handleMenuToggle}>Profile</Link>
            </>
          ) : (
            <>
              <Link to={ROUTES.CUSTOMER_LOGIN} onClick={handleMenuToggle}>Log in</Link>
              <Link to={ROUTES.REGISTER} onClick={handleMenuToggle}>Register</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
