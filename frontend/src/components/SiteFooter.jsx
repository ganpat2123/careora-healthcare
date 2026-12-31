
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaClock,
  FaFacebookF,
  FaEnvelope,
  FaInstagram,
  FaLinkedinIn,
  FaLocationDot,
  FaPhone,
  FaXTwitter,
} from "react-icons/fa6";
import { getSiteSettings } from "../services/siteSettingsService.js";

function SiteFooter() {
  const { t } = useTranslation();
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;

    getSiteSettings()
      .then((data) => {
        if (active && data) setSettings(data);
      })
      .catch((error) => {
        console.error("Footer settings loading failed:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSubscribe = (event) => {
    event.preventDefault();

    if (!email.trim()) return;

    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="footer-main">
          <div className="footer-about" data-reveal>
            <Link
              className="brand footer-brand"
              to="/"
              aria-label="Bundelkhand Hospital home"
            >
              <img
                src="/images/bundelkhand-logo.webp.jpeg"
                alt="Bundelkhand Hospital"
                className="footer-brand-logo"
              />
            </Link>

            <p>
              {settings?.footerDescription ||
                "Our team is committed to providing clear information and helping patients connect with the care and services they need."}
            </p>

            <span className="footer-index-note">
              {settings?.footerNote || "BUNDELKHAND HOSPITAL"}
            </span>

            <div className="social-links" aria-label="Social media">
              <a
                href={settings?.socialLinks?.facebook || "https://www.facebook.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>

              <a
                href={settings?.socialLinks?.instagram || "https://www.instagram.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>

              <a
                href={settings?.socialLinks?.linkedin || "https://www.linkedin.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>

              <a
                href={settings?.socialLinks?.twitter || "https://x.com/"}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                <FaXTwitter />
              </a>
            </div>
          </div>

          <div className="footer-column" data-reveal>
            <h2>{t("Navigate")}</h2>
            <Link to="/about">About the Hospital</Link>
            <Link to="/services">Services</Link>
            <Link to="/specialities">Specialities</Link>
            <Link to="/doctors">Care team</Link>
            <Link to="/blog">Health journal</Link>
          </div>

          <div className="footer-column" data-reveal>
            <h2>{t("Find your way")}</h2>
            <Link to="/doctors">Find a doctor</Link>
            <Link to="/how-it-works">How it works</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/services">Virtual visits</Link>
            <Link to="/contact">Clinic partners</Link>
          </div>

          <div className="footer-contact" data-reveal>
            <h2>{t("Contact & support")}</h2>

            <div className="footer-contact-list">
              {settings?.phone && (
                <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>
                  <FaPhone aria-hidden="true" />
                  {settings.phone}
                </a>
              )}

              {settings?.email && (
                <a href={`mailto:${settings.email}`}>
                  <FaEnvelope aria-hidden="true" />
                  {settings.email}
                </a>
              )}

              {settings?.address && (
                <Link to="/contact">
                  <FaLocationDot aria-hidden="true" />
                  {settings.address}
                </Link>
              )}

              {settings?.workingHours && (
                <p>
                  <FaClock aria-hidden="true" />
                  {settings.workingHours}
                </p>
              )}
            </div>

            <Link className="footer-contact-link" to="/contact">
              <FaArrowRight aria-hidden="true" />
              Contact our team
            </Link>
          </div>

          <div className="footer-newsletter" data-reveal>
            <h2>{t("A note from Bundelkhand Hospital.")}</h2>

            <p>
              Hospital updates and useful health information for our community.
            </p>

            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <label className="visually-hidden" htmlFor="newsletter-email">
                Email address
              </label>

              <input
                id="newsletter-email"
                name="email"
                type="email"
                required
                placeholder="Your email address"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSubscribed(false);
                }}
              />

              <button
                type="submit"
                aria-label="Subscribe to newsletter"
              >
                <FaArrowRight />
              </button>
            </form>

            <p className="newsletter-message" aria-live="polite">
              {subscribed
                ? "Thank you for your interest!"
                : "Stay connected with hospital updates."}
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            {settings?.copyrightText ||
              `© ${new Date().getFullYear()} Bundelkhand Hospital. All rights reserved.`}
          </span>

          <span>Patient care, information and support.</span>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
