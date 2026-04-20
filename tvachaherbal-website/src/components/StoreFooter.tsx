import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { ROUTES } from "../constants/routes";
import { siteConfig } from "../config/site";

/** Footer content — update as needed */
const CONTACT = {
  email: "hello@tvachaherbal.com",
  phone: "+91 98765 43210",
  whatsapp: "+919876543210",
  city: "Natural City",
  address: "123 Herbal Lane, NC 560001",
  social: {
    instagram: "https://instagram.com/tvachaherbal",
    facebook: "https://facebook.com/tvachaherbal",
    twitter: "https://twitter.com/tvachaherbal",
  },
};

/** Three-column footer: Explore | About Us | Contact Us */
export function StoreFooter() {
  return (
    <footer className="store-footer store-footer--three-col">
      <div className="store-footer__inner">
        {/* Left — Explore */}
        <div className="store-footer__col store-footer__explore">
          <h4 className="store-footer__heading">Explore</h4>
          <ul>
            <li><Link to={ROUTES.STORE}>Home</Link></li>
            <li><Link to={ROUTES.SHOP}>Shop</Link></li>
            <li><Link to={ROUTES.SHOP}>Products</Link></li>
            <li><Link to={ROUTES.FAQ}>FAQs</Link></li>
            <li><Link to={ROUTES.POLICIES}>Policies</Link></li>
          </ul>
        </div>

        {/* Middle — About Us */}
        <div className="store-footer__col store-footer__about">
          <h4 className="store-footer__heading">About Us</h4>
          <p className="store-footer__about-line">
            Natural, herbal skincare made with pure ingredients—no parabens, no SLS.
          </p>
          <Link to={ROUTES.ABOUT} className="store-footer__read-more">
            Read more
          </Link>
        </div>

        {/* Right — Contact Us */}
        <div className="store-footer__col store-footer__contact">
          <h4 className="store-footer__heading">Contact Us</h4>
          <div className="store-footer__contact-list">
            <a href={`mailto:${CONTACT.email}`} className="store-footer__contact-item">
              <Mail size={14} aria-hidden />
              {CONTACT.email}
            </a>
            <a href={`tel:${CONTACT.phone}`} className="store-footer__contact-item">
              <Phone size={14} aria-hidden />
              {CONTACT.phone}
            </a>
            <a
              href={`https://wa.me/${CONTACT.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="store-footer__contact-item"
            >
              WhatsApp
            </a>
            <span className="store-footer__contact-item">
              <MapPin size={14} aria-hidden />
              {CONTACT.address}, {CONTACT.city}
            </span>
          </div>
          <div className="store-footer__social">
            <a
              href={CONTACT.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="store-footer__social-link"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
            </a>
            <a
              href={CONTACT.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="store-footer__social-link"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
            <a
              href={CONTACT.social.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
              className="store-footer__social-link"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
          <Link to={ROUTES.CONTACT} className="store-footer__contact-link">
            Contact page →
          </Link>
        </div>
      </div>
      <p className="store-footer__credit">{siteConfig.credit}</p>
    </footer>
  );
}
