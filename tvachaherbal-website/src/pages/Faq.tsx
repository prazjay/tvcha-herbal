import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import StoreHeader from "../components/StoreHeader";
import { StoreFooter } from "../components/StoreFooter";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { ROUTES } from "../constants/routes";

const FAQS = [
  { q: "Is this product suitable for sensitive skin?", a: "Yes, our products are formulated with natural ingredients and are free from parabens and SLS. We recommend a patch test if you have very sensitive skin." },
  { q: "How long does the product last?", a: "Depending on usage, a standard size typically lasts 2–3 months with daily use." },
  { q: "What is the return or refund policy?", a: "We offer a 14-day return window for unopened products. Contact our customer support with your order details." },
  { q: "Are the ingredients cruelty-free?", a: "Yes, all Tvacha Herbal products are cruelty-free and not tested on animals." },
];

export default function Faq() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openId, setOpenId] = useState<number | null>(0);
  useDocumentTitle("FAQs");

  return (
    <div className="store-page">
      <div className="trust-strip">
        <span>Enjoy Free Shipping On Prepaid Orders + Exciting Freebies</span>
      </div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
      <div className="app-container page-layout" style={{ paddingBlock: "var(--space-12)" }}>
        <h1 className="section-title">Frequently Asked Questions</h1>
        <div style={{ maxWidth: "48rem" }}>
          {FAQS.map((faq, i) => (
            <div key={i} style={{ borderBottom: "1px solid var(--color-border)", paddingBlock: "var(--space-4)" }}>
              <button
                type="button"
                onClick={() => setOpenId(openId === i ? null : i)}
                style={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-3)", background: "none", border: "none", fontFamily: "inherit", fontSize: "var(--text-base)", fontWeight: 500, color: "var(--color-text)", textAlign: "left", cursor: "pointer" }}
              >
                {faq.q}
                <ChevronDown size={20} style={{ flexShrink: 0, transform: openId === i ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>
              {openId === i && <p style={{ margin: "var(--space-3) 0 0", color: "var(--color-text-muted)", lineHeight: 1.7 }}>{faq.a}</p>}
            </div>
          ))}
        </div>
        <Link to={ROUTES.STORE} style={{ display: "inline-block", marginTop: "var(--space-8)", color: "var(--color-primary)", fontWeight: 500 }}>
          ← Back to Shop
        </Link>
      </div>
      <StoreFooter />
    </div>
  );
}
