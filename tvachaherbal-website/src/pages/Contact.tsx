import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, MapPin } from "lucide-react";
import StoreHeader from "../components/StoreHeader";
import { StoreFooter } from "../components/StoreFooter";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { ROUTES } from "../constants/routes";

const CONTACT_INFO = { email: "hello@tvachaherbal.com", phone: "+91 98765 43210", address: "123 Herbal Lane, Natural City, NC 560001" };

export default function Contact() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  useDocumentTitle("Contact Us");
  const handleSubmit = (e: FormEvent) => { e.preventDefault(); setSubmitted(true); };
  return (
    <div className="store-page">
      <div className="trust-strip"><span>Enjoy Free Shipping On Prepaid Orders</span></div>
      <StoreHeader menuOpen={menuOpen} onMenuToggle={() => setMenuOpen((o) => !o)} />
      <div className="app-container page-layout contact-page-layout">
        <h1 className="section-title">Contact Us</h1>
        <div className="contact-page-info">
          <p className="contact-page-info-item">
            <Mail size={18} aria-hidden />
            <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
          </p>
          <p className="contact-page-info-item">
            <Phone size={18} aria-hidden />
            <a href={`tel:${CONTACT_INFO.phone}`}>{CONTACT_INFO.phone}</a>
          </p>
          <p className="contact-page-info-item contact-page-info-item--address">
            <MapPin size={18} style={{ flexShrink: 0 }} aria-hidden />
            {CONTACT_INFO.address}
          </p>
        </div>
        {submitted ? (
          <p className="contact-form-success">Thank you. We will get back to you soon.</p>
        ) : (
          <form onSubmit={handleSubmit} className="contact-form">
            <h2 className="contact-form-title">Send a message</h2>
            <div className="contact-form-field">
              <label htmlFor="contact-name">Name *</label>
              <input id="contact-name" type="text" required placeholder="Your name" />
            </div>
            <div className="contact-form-field">
              <label htmlFor="contact-email">Email *</label>
              <input id="contact-email" type="email" required placeholder="your@email.com" />
            </div>
            <div className="contact-form-field">
              <label htmlFor="contact-phone">Phone</label>
              <input id="contact-phone" type="tel" placeholder="Your phone (optional)" />
            </div>
            <div className="contact-form-field">
              <label htmlFor="contact-message">Message *</label>
              <textarea id="contact-message" rows={4} required placeholder="How can we help?" />
            </div>
            <button type="submit" className="contact-form-submit">Send message</button>
          </form>
        )}
        <Link to={ROUTES.STORE} className="contact-page-back">Back to Shop</Link>
      </div>
      <StoreFooter />
    </div>
  );
}
