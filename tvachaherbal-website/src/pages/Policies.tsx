import { useState } from "react";
import { Link } from "react-router-dom";
import StoreHeader from "../components/StoreHeader";
import { StoreFooter } from "../components/StoreFooter";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { ROUTES } from "../constants/routes";

export default function Policies() {
  const [menuOpen, setMenuOpen] = useState(false);
  useDocumentTitle("Policies");

  return (
    <div className="store-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
      <div className="app-container page-layout" style={{ paddingBlock: "var(--space-12)" }}>
        <h1 className="section-title">Policies</h1>
        <div style={{ maxWidth: "60ch" }}>
          <section style={{ marginBottom: "var(--space-8)" }}>
            <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "var(--space-2)" }}>Shipping</h2>
            <p style={{ color: "var(--color-text-muted)", lineHeight: 1.8 }}>Free shipping on prepaid orders. Delivery typically within 5–7 business days across India.</p>
          </section>
          <section style={{ marginBottom: "var(--space-8)" }}>
            <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "var(--space-2)" }}>Returns & Refunds</h2>
            <p style={{ color: "var(--color-text-muted)", lineHeight: 1.8 }}>14-day return window for unopened products. Contact us to initiate a return or refund.</p>
          </section>
          <section>
            <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 600, marginBottom: "var(--space-2)" }}>Privacy</h2>
            <p style={{ color: "var(--color-text-muted)", lineHeight: 1.8 }}>We respect your privacy. Your data is used only to process orders and improve your experience.</p>
          </section>
        </div>
        <Link to={ROUTES.STORE} style={{ display: "inline-block", marginTop: "var(--space-8)", color: "var(--color-primary)", fontWeight: 500 }}>
          ← Back to Shop
        </Link>
      </div>
      <StoreFooter />
    </div>
  );
}
