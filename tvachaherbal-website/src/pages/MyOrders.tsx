import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Package, ChevronDown, ChevronUp } from "lucide-react";
import { customerApi, ORDERS_MY } from "../api";
import type { Order, OrderListData } from "../types/api";
import { ROUTES } from "../constants/routes";
import { siteConfig } from "../config/site";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { formatPrice, formatDate, formatDateTime } from "../utils/format";
import { LoadingFallback } from "../components/LoadingSpinner";
import { ErrorState } from "../components/ErrorState";
import { getApiErrorMessage } from "../utils/apiError";
import { StoreFooter } from "../components/StoreFooter";
import StoreHeader from "../components/StoreHeader";
import { useCustomerAuth } from "../contexts/CustomerAuthContext";

/** Order status steps (normal flow). Cancelled is handled separately. */
const STATUS_STEPS: { key: string; label: string }[] = [
  { key: "Pending", label: "Order placed" },
  { key: "Processing", label: "Preparing your order" },
  { key: "Shipped", label: "Shipped" },
  { key: "Delivered", label: "Delivered" },
];

function getStepIndex(status: string): number {
  const normalized = status?.trim() ?? "";
  const i = STATUS_STEPS.findIndex((s) => s.key.toLowerCase() === normalized.toLowerCase());
  return i >= 0 ? i : 0;
}

function OrderTrackingSteps({ order }: { order: Order }) {
  const currentStep = getStepIndex(order.orderStatus);
  const isCancelled = String(order.orderStatus).toLowerCase() === "cancelled";

  if (isCancelled) {
    return (
      <div className="order-tracking__cancelled">
        <p className="order-tracking__cancelled-msg">This order was cancelled.</p>
      </div>
    );
  }

  return (
    <div className="order-tracking__steps">
      {STATUS_STEPS.map((step, i) => {
        const isDone = i <= currentStep;
        const isCurrent = i === currentStep;
        return (
          <div
            key={step.key}
            className={`order-tracking__step ${isDone ? "order-tracking__step--done" : ""} ${isCurrent ? "order-tracking__step--current" : ""}`}
          >
            <div className="order-tracking__step-check">
              {isDone ? <Check className="w-4 h-4" strokeWidth={2.5} /> : <span className="order-tracking__step-num">{i + 1}</span>}
            </div>
            <div className="order-tracking__step-content">
              <span className="order-tracking__step-label">{step.label}</span>
              {isCurrent && <span className="order-tracking__step-current">Current</span>}
            </div>
            {i < STATUS_STEPS.length - 1 && <div className="order-tracking__step-connector" />}
          </div>
        );
      })}
    </div>
  );
}

function OrderCard({
  order,
  expanded,
  onToggle,
  isLatest,
}: {
  order: Order;
  expanded: boolean;
  onToggle: () => void;
  isLatest: boolean;
}) {
  return (
    <li key={order._id} className="order-card" id={isLatest ? "latest-order" : undefined}>
      <div className="order-card__head">
        <span className="order-card__id">#{order._id.slice(-8)}</span>
        <span className={`order-card__status order-card__status--${order.orderStatus.toLowerCase()}`}>{order.orderStatus}</span>
        <span className="order-card__date text-muted">{formatDate(order.createdAt)}</span>
      </div>
      <p className="order-card__total">Total: {formatPrice(order.totalAmount)}</p>
      <p className="text-muted order-card__address">
        {order.shippingAddress.street}, {order.shippingAddress.city}, {order.shippingAddress.zip}
      </p>
      <button
        type="button"
        onClick={onToggle}
        className="order-card__track-btn"
        aria-expanded={expanded}
      >
        <Package className="w-4 h-4" />
        {expanded ? "Hide tracking" : "Track order"}
        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {expanded && (
        <div className="order-tracking">
          <OrderTrackingSteps order={order} />
          <p className="order-tracking__updated">
            Last updated: {formatDateTime(order.updatedAt)}
          </p>
        </div>
      )}
    </li>
  );
}

export default function MyOrders() {
  const { isCustomerLoggedIn } = useCustomerAuth();
  const [data, setData] = useState<OrderListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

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

  useDocumentTitle("My Orders");

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const orders = data?.orders ?? [];
  const pagination = data?.pagination;
  const latestOrder = orders[0] ?? null;

  const handleTrackOrder = useCallback(() => {
    if (!isCustomerLoggedIn) {
      window.location.href = `${ROUTES.CUSTOMER_LOGIN}?redirect=${encodeURIComponent(ROUTES.MY_ORDERS)}`;
      return;
    }
    if (orders.length === 0) {
      return;
    }
    setExpandedOrderId(latestOrder!._id);
    setTimeout(() => {
      document.getElementById("latest-order")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 100);
  }, [isCustomerLoggedIn, orders.length, latestOrder]);

  if (loading && orders.length === 0) {
    return (
      <div className="page-layout app-container">
        <LoadingFallback message="Loading orders…" />
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="page-layout app-container">
        <ErrorState message={error} retryLabel="Retry" onRetry={fetchOrders} retrying={loading} />
        <Link to={ROUTES.STORE}>Back to store</Link>
      </div>
    );
  }

  return (
    <div className="store-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader />
      <div className="app-container page-layout">
        <h2 className="section-title">My orders</h2>

        <section className="track-order-inline" id="track-order">
          <h3 className="track-order-inline__title">Track your order</h3>
          <button
            type="button"
            onClick={handleTrackOrder}
            className="btn-primary track-order-btn"
            disabled={!isCustomerLoggedIn || orders.length === 0}
          >
            <Package className="w-5 h-5" />
            Track order
          </button>
          {!isCustomerLoggedIn && (
            <p className="track-order-hint">
              <Link to={ROUTES.CUSTOMER_LOGIN}>Log in</Link> to view and track your orders.
            </p>
          )}
          {isCustomerLoggedIn && orders.length === 0 && (
            <p className="track-order-hint">Place an order to track it here.</p>
          )}
        </section>

        <div id="order-list">
          {orders.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-msg">No orders yet.</p>
              <Link to={ROUTES.STORE} className="empty-state-action">Browse products</Link>
            </div>
          ) : (
            <>
              <ul className="order-list">
                {orders.map((order, i) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    expanded={expandedOrderId === order._id}
                    onToggle={() => setExpandedOrderId((id) => (id === order._id ? null : order._id))}
                    isLatest={i === 0}
                  />
                ))}
              </ul>
              {pagination && pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                  >
                    Previous
                  </button>
                  <span className="pagination-info">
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
            </>
          )}
        </div>

        <StoreFooter />
      </div>
    </div>
  );
}
