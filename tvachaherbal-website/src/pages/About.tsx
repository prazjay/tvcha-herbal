import { useState } from "react";
import { Link } from "react-router-dom";
import StoreHeader from "../components/StoreHeader";
import { StoreFooter } from "../components/StoreFooter";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { ROUTES } from "../constants/routes";

export default function About() {
  const [menuOpen, setMenuOpen] = useState(false);
  useDocumentTitle("About Us");
  return (
    <div className="store-page">
      <div className="trust-strip"><span>Enjoy Free Shipping On Prepaid Orders</span></div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
      <div className="app-container page-layout about-page-layout" style={{ paddingBlock: "var(--space-12)" }}>
        <h1 className="section-title">About Us</h1>
        <section className="about-section">
          <h2 className="about-section__title">Our Story</h2>
          <p className="about-section__text">
            Tvacha Herbal began with a simple belief: skincare should be pure, honest, and rooted in nature.
            We started as a small family-run venture, inspired by traditional herbal wisdom and a commitment
            to ingredients you can trust. Today we continue to craft every product with the same care—no
            shortcuts, no harsh chemicals—so your skin gets only what it deserves.
          </p>
        </section>
        <section className="about-section">
          <h2 className="about-section__title">Our Mission</h2>
          <p className="about-section__text">
            Our mission is to make natural, effective herbal skincare accessible to everyone. We aim to
            blend time-tested botanicals with thoughtful formulations, so you can enjoy healthy, radiant
            skin without compromising on quality or ethics. We are committed to transparency, sustainability,
            and putting people and the planet before profit.
          </p>
        </section>
        <section className="about-section">
          <h2 className="about-section__title">Our Ingredients Philosophy</h2>
          <p className="about-section__text">
            We believe in fewer, better ingredients. Every product is free from parabens, SLS, sulfates,
            and synthetic fragrances. We use plant-based actives, essential oils, and herbal extracts
            chosen for their proven benefits. When you choose Tvacha Herbal, you choose formulas that
            respect your skin and the environment—clean, traceable, and made with intention.
          </p>
        </section>
        <Link to={ROUTES.STORE} className="about-page-back">Back to Shop</Link>
      </div>
      <StoreFooter />
    </div>
  );
}
