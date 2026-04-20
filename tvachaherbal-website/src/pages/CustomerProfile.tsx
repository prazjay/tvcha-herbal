import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, ChevronDown, ChevronUp, Package, Plus, Pencil, Trash2, User, Shield } from "lucide-react";
import { customerApi, ORDERS_MY } from "../api";
import type { OrderListData, ShippingAddress } from "../types/api";
import { ROUTES } from "../constants/routes";
import { siteConfig } from "../config/site";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice, formatDate } from "../utils/format";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";
import { LoadingFallback } from "../components/LoadingSpinner";
import { ErrorState } from "../components/ErrorState";
import { getApiErrorMessage } from "../utils/apiError";
import { getSavedAddresses, saveAddresses } from "../utils/savedAddresses";
import { StoreFooter } from "../components/StoreFooter";
import StoreHeader from "../components/StoreHeader";

const emptyAddress: ShippingAddress = {
  street: "",
  city: "",
  state: "",
  zip: "",
  country: "India",
};

export default function CustomerProfile() {
  const { user, logout, profilePhoto, setProfilePhoto } = useCustomerAuth();
  const [data, setData] = useState<OrderListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [addressesOpen, setAddressesOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [addresses, setAddressesState] = useState<ShippingAddress[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formAddress, setFormAddress] = useState<ShippingAddress>(emptyAddress);

  const userId = user?.id ?? "";
  const loadAddresses = useCallback(() => {
    if (userId) setAddressesState(getSavedAddresses(userId));
  }, [userId]);

  useDocumentTitle("Profile");

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data: res } = await customerApi.get<OrderListData>(ORDERS_MY, {
        params: { page, limit: 10 },
      });
      setData(res);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err, "Failed to load orders"));
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (dataUrl.length < 500000) setProfilePhoto(dataUrl);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSaveAddress = () => {
    if (!formAddress.street?.trim() || !formAddress.city?.trim() || !formAddress.zip?.trim()) return;
    let next = [...addresses];
    if (editingIndex !== null) {
      next[editingIndex] = { ...formAddress, country: formAddress.country || "India" };
    } else {
      next = [...next, { ...formAddress, country: formAddress.country || "India" }];
    }
    saveAddresses(userId, next);
    setAddressesState(next);
    setFormAddress(emptyAddress);
    setEditingIndex(null);
    setIsAdding(false);
  };

  const handleDeleteAddress = (i: number) => {
    const next = addresses.filter((_, idx) => idx !== i);
    saveAddresses(userId, next);
    setAddressesState(next);
    setEditingIndex(null);
    setIsAdding(false);
  };

  const initial = user?.name?.trim().charAt(0).toUpperCase() ?? "?";

  return (
    <div className="store-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader />

      <div className="profile-page">
        <div className="profile-card">
          {/* Top: avatar + basic info */}
          <header className="profile-card__header">
            <label className="profile-avatar-wrap profile-avatar-clickable">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="sr-only"
                aria-label="Change profile photo"
              />
              <div className="profile-avatar">
                {profilePhoto ? (
                  <img src={profilePhoto} alt="" className="profile-avatar__img" />
                ) : (
                  initial
                )}
              </div>
              <span className="profile-avatar-hint">Change photo</span>
            </label>
            <div className="profile-info">
              <h1 className="profile-name">{user?.name ?? "Customer"}</h1>
              <p className="profile-email">{user?.email}</p>
            </div>
          </header>

          {/* Personal information */}
          <section className="profile-card__section">
            <h2 className="profile-card__section-title">
              <User className="profile-card__section-icon" aria-hidden />
              Personal information
            </h2>
            <div className="profile-personal-fields">
              <div className="profile-field">
                <span className="profile-field__label">Name</span>
                <span className="profile-field__value">{user?.name ?? "—"}</span>
              </div>
              <div className="profile-field">
                <span className="profile-field__label">Email</span>
                <span className="profile-field__value">{user?.email ?? "—"}</span>
              </div>
            </div>
          </section>

          {/* My orders — first */}
          <section className="profile-card__section profile-card__section--orders">
            <h2 className="profile-card__section-title">
              <Package className="profile-card__section-icon" aria-hidden />
              My orders
            </h2>
            <button
              type="button"
              className="profile-addresses-toggle"
              onClick={() => setOrdersOpen((o) => !o)}
              aria-expanded={ordersOpen}
            >
              <span>View order history</span>
              {ordersOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {ordersOpen && (
              <div className="profile-addresses-content profile-orders-content">
                {loading && orders.length === 0 ? (
                  <div className="profile-loading">
                    <LoadingFallback message="Loading orders…" />
                  </div>
                ) : error && orders.length === 0 ? (
                  <ErrorState
                    message={error}
                    retryLabel="Retry"
                    onRetry={fetchOrders}
                    retrying={loading}
                  />
                ) : orders.length === 0 ? (
                  <div className="profile-empty">
                    <p className="profile-empty-msg">No orders yet.</p>
                    <Link to={ROUTES.STORE} className="profile-btn-primary">
                      Browse products
                    </Link>
                  </div>
                ) : (
                  <>
                    <ul className="profile-order-list">
                      {orders.map((order) => (
                        <li key={order._id} className="profile-order-card">
                          <div className="profile-order-head">
                            <span className="profile-order-id">#{order._id.slice(-8)}</span>
                            <span className="profile-order-status">{order.orderStatus}</span>
                            <span className="profile-order-date text-muted">
                              {formatDate(order.createdAt)}
                            </span>
                          </div>
                          <p className="profile-order-total">
                            Total: {formatPrice(order.totalAmount)}
                          </p>
                          <p className="text-muted profile-order-address">
                            {order.shippingAddress.street}, {order.shippingAddress.city},{" "}
                            {order.shippingAddress.zip}
                          </p>
                          <Link to={ROUTES.MY_ORDERS} className="profile-order-track">
                            Track order
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {pagination && pagination.totalPages > 1 && (
                      <div className="profile-pagination">
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() => setPage((p) => p - 1)}
                        >
                          Previous
                        </button>
                        <span className="profile-pagination-info">
                          Page {pagination.page} of {pagination.totalPages}
                        </span>
                        <button
                          type="button"
                          disabled={page >= pagination.totalPages}
                          onClick={() => setPage((p) => p + 1)}
                        >
                          Next
                        </button>
                      </div>
                    )}
                    <Link to={ROUTES.MY_ORDERS} className="profile-view-orders-btn">
                      View all orders
                    </Link>
                  </>
                )}
              </div>
            )}
          </section>

          {/* Saved addresses — second */}
          <section className="profile-card__section">
            <h2 className="profile-card__section-title">
              <MapPin className="profile-card__section-icon" aria-hidden />
              Addresses
              {addresses.length > 0 && (
                <span className="profile-addresses-count">({addresses.length})</span>
              )}
            </h2>
            <button
              type="button"
              className="profile-addresses-toggle"
              onClick={() => setAddressesOpen((o) => !o)}
              aria-expanded={addressesOpen}
            >
              <span>Saved addresses</span>
              {addressesOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {addressesOpen && (
              <div className="profile-addresses-content">
                {addresses.map((addr, i) => (
                  <div key={i} className="profile-address-card">
                    {editingIndex === i ? (
                      <div className="profile-address-form">
                        <input
                          type="text"
                          placeholder="Street"
                          value={formAddress.street}
                          onChange={(e) => setFormAddress((a) => ({ ...a, street: e.target.value }))}
                          className="profile-address-input"
                        />
                        <input
                          type="text"
                          placeholder="City"
                          value={formAddress.city}
                          onChange={(e) => setFormAddress((a) => ({ ...a, city: e.target.value }))}
                          className="profile-address-input"
                        />
                        <input
                          type="text"
                          placeholder="State"
                          value={formAddress.state ?? ""}
                          onChange={(e) => setFormAddress((a) => ({ ...a, state: e.target.value }))}
                          className="profile-address-input"
                        />
                        <input
                          type="text"
                          placeholder="ZIP"
                          value={formAddress.zip}
                          onChange={(e) => setFormAddress((a) => ({ ...a, zip: e.target.value }))}
                          className="profile-address-input"
                        />
                        <div className="profile-address-actions">
                          <button type="button" onClick={handleSaveAddress} className="profile-btn-save">
                            Save
                          </button>
                          <button type="button" onClick={() => { setEditingIndex(null); setFormAddress(emptyAddress); }}>
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="profile-address-text">
                          {addr.street}, {addr.city}
                          {addr.state ? `, ${addr.state}` : ""} {addr.zip}, {addr.country}
                        </p>
                        <div className="profile-address-actions">
                          <button
                            type="button"
                            onClick={() => {
                              setFormAddress({ ...addr, country: addr.country || "India" });
                              setEditingIndex(i);
                              setIsAdding(false);
                            }}
                            className="profile-address-edit"
                          >
                            <Pencil className="w-4 h-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(i)}
                            className="profile-address-delete"
                          >
                            <Trash2 className="w-4 h-4" />
                            Remove
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
                {isAdding ? (
                  <div className="profile-address-form">
                    <input
                      type="text"
                      placeholder="Street"
                      value={formAddress.street}
                      onChange={(e) => setFormAddress((a) => ({ ...a, street: e.target.value }))}
                      className="profile-address-input"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={formAddress.city}
                      onChange={(e) => setFormAddress((a) => ({ ...a, city: e.target.value }))}
                      className="profile-address-input"
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={formAddress.state ?? ""}
                      onChange={(e) => setFormAddress((a) => ({ ...a, state: e.target.value }))}
                      className="profile-address-input"
                    />
                    <input
                      type="text"
                      placeholder="ZIP"
                      value={formAddress.zip}
                      onChange={(e) => setFormAddress((a) => ({ ...a, zip: e.target.value }))}
                      className="profile-address-input"
                    />
                    <div className="profile-address-actions">
                      <button type="button" onClick={handleSaveAddress} className="profile-btn-save">
                        Save
                      </button>
                      <button type="button" onClick={() => { setIsAdding(false); setFormAddress(emptyAddress); }}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="profile-address-add"
                    onClick={() => {
                      setIsAdding(true);
                      setFormAddress(emptyAddress);
                      setEditingIndex(null);
                    }}
                  >
                    <Plus className="w-5 h-5" />
                    Add address
                  </button>
                )}
              </div>
            )}
          </section>

          {/* Security — last */}
          <section className="profile-card__section profile-card__section--last">
            <h2 className="profile-card__section-title">
              <Shield className="profile-card__section-icon" aria-hidden />
              Security
            </h2>
            <p className="profile-security-note">
              You are signed in securely. Sign out when using a shared device.
            </p>
            <button type="button" className="profile-logout" onClick={logout}>
              Log out
            </button>
          </section>
        </div>
      </div>

      <StoreFooter />
    </div>
  );
}
