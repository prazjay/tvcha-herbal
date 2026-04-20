import { useEffect } from "react";
import { Navigate, Route, BrowserRouter as Router, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { BackendHealthBanner } from "./components/BackendHealthBanner";
import { CustomerRoute } from "./components/CustomerRoute";
import { ROUTES } from "./constants/routes";
import { CustomerAuthProvider } from "./contexts/CustomerAuthContext";
import { CartSidebarProvider } from "./contexts/CartSidebarContext";
import CartSidebar from "./components/CartSidebar";
import Cart from "./pages/Cart";
import BulkOrder from "./pages/BulkOrder";
import Checkout from "./pages/Checkout";
import CustomerLogin from "./pages/CustomerLogin";
import ForgotPasswordCustomer from "./pages/ForgotPasswordCustomer";
import CustomerProfile from "./pages/CustomerProfile";
import MyOrders from "./pages/MyOrders";
import ProductDetail from "./pages/ProductDetail";
import ProductList from "./pages/ProductList";
import Register from "./pages/Register";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Faq from "./pages/Faq";
import Policies from "./pages/Policies";
import { getSiteTitle } from "./config/site";

export default function App() {
  useEffect(() => {
    document.title = getSiteTitle();
  }, []);

  return (
    <div className="page-root">
      <Toaster position="top-center" richColors closeButton />
      <CustomerAuthProvider>
        <CartSidebarProvider>
          <BackendHealthBanner />
          <Router>
            <CartSidebar />
            <Routes>
            <Route path={ROUTES.STORE} element={<ProductList />} />
            <Route path={ROUTES.SHOP} element={<ProductList />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path={ROUTES.TRACK_ORDER} element={<Navigate to={ROUTES.MY_ORDERS} replace />} />
            <Route path="/orders" element={<Navigate to={ROUTES.MY_ORDERS} replace />} />
            <Route path={ROUTES.REGISTER} element={<Register />} />
            <Route path={ROUTES.CUSTOMER_LOGIN} element={<CustomerLogin />} />
            <Route path={ROUTES.CUSTOMER_FORGOT_PASSWORD} element={<ForgotPasswordCustomer />} />
            <Route path={ROUTES.ABOUT} element={<About />} />
            <Route path={ROUTES.CONTACT} element={<Contact />} />
            <Route path={ROUTES.FAQ} element={<Faq />} />
            <Route path={ROUTES.POLICIES} element={<Policies />} />
            <Route
              path={ROUTES.CART}
              element={
                <CustomerRoute>
                  <Cart />
                </CustomerRoute>
              }
            />
            <Route
              path={ROUTES.BULK_ORDER}
              element={
                <CustomerRoute>
                  <BulkOrder />
                </CustomerRoute>
              }
            />
            <Route
              path={ROUTES.CHECKOUT}
              element={
                <CustomerRoute>
                  <Checkout />
                </CustomerRoute>
              }
            />
            <Route
              path={ROUTES.MY_ORDERS}
              element={
                <CustomerRoute>
                  <MyOrders />
                </CustomerRoute>
              }
            />
            <Route
              path={ROUTES.CUSTOMER_PROFILE}
              element={
                <CustomerRoute>
                  <CustomerProfile />
                </CustomerRoute>
              }
            />
            <Route path="*" element={<Navigate to={ROUTES.STORE} replace />} />
            </Routes>
          </Router>
        </CartSidebarProvider>
      </CustomerAuthProvider>
    </div>
  );
}
