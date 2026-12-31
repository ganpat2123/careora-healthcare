
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaArrowRight,
  FaClock,
  FaEnvelope,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaLocationDot,
  FaPhone,
  FaXTwitter,
} from "react-icons/fa6";

import { getSiteSettings } from "../services/siteSettingsService.js";
import { translateTexts } from "../services/translationService.js";

function SiteFooter() {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";

  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        const data = await getSiteSettings();

        if (!active || !data) return;

        let footerDescription = data.footerDescription || "";
        let workingHours = data.workingHours || "";

        if (language === "hi") {
          const translated = await translateTexts(
            [footerDescription, workingHours],
            "hi",
            "en"
          );

          footerDescription = translated[0] || footerDescription;
          workingHours = translated[1] || workingHours;
        }

        if (!active) return;

        setSettings({
          ...data,
          footerDescription,
          workingHours,
        });
      } catch (error) {
        console.error("Footer settings loading failed:", error);
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, [language]);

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
              aria-label={t("Bundelkhand Superspeciality Hospital home")}
            >
              <img
                src="/images/bundelkhand-logo.webp.jpeg"
                alt="Bundelkhand Hospital"
                className="footer-brand-logo"
              />
            </Link>

            <p>
              {settings?.footerDescription ||
                t(
                  "Our team is committed to providing clear information and helping patients connect with the care and services they need."
                )}
            </p>

            <span className="footer-index-note">
              {settings?.footerNote || "BUNDELKHAND HOSPITAL"}
            </span>

            <div className="social-links" aria-label={t("Social media")}>
              <a
                href={
                  settings?.socialLinks?.facebook ||
                  "https://www.facebook.com/"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>

              <a
                href={
                  settings?.socialLinks?.instagram ||
                  "https://www.instagram.com/"
                }
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>

              <a
                href={
                  settings?.socialLinks?.linkedin ||
                  "https://www.linkedin.com/"
                }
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

            <Link to="/about">{t("About the Hospital")}</Link>
            <Link to="/services">{t("Services")}</Link>
            <Link to="/specialities">{t("Specialities")}</Link>
            <Link to="/doctors">{t("Care team")}</Link>
            <Link to="/blog">{t("Health journal")}</Link>
          </div>

          <div className="footer-column" data-reveal>
            <h2>{t("Find your way")}</h2>

            <Link to="/doctors">{t("Find a Doctor")}</Link>
            <Link to="/how-it-works">{t("How it works")}</Link>
            <Link to="/faq">{t("FAQs")}</Link>
            <Link to="/services">{t("Virtual visits")}</Link>
            <Link to="/contact">{t("Clinic partners")}</Link>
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
              {t("Contact our team")}
            </Link>
          </div>

          <div className="footer-newsletter" data-reveal>
            <h2>{t("A note from Bundelkhand Hospital.")}</h2>

            <p>
              {t(
                "Hospital updates and useful health information for our community."
              )}
            </p>

            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <label
                className="visually-hidden"
                htmlFor="newsletter-email"
              >
                {t("Email address")}
              </label>

              <input
                id="newsletter-email"
                name="email"
                type="email"
                required
                placeholder={t("Your email address")}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setSubscribed(false);
                }}
              />

              <button
                type="submit"
                aria-label={t("Subscribe to newsletter")}
              >
                <FaArrowRight />
              </button>
            </form>

            <p className="newsletter-message" aria-live="polite">
              {subscribed
                ? t("Thank you for your interest!")
                : t("Stay connected with hospital updates.")}
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <span>
            {settings?.copyrightText ||
              `© ${new Date().getFullYear()} Bundelkhand Hospital. ${t(
                "All rights reserved."
              )}`}
          </span>

          <span>{t("Patient care, information and support.")}</span>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
