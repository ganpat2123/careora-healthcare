import { useState } from "react";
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

function SiteFooter() {
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (event) => {
    event.preventDefault();
    setSubscribed(true);
  };

  return (
    <footer className="site-footer" id="contact">
      <div className="container">
        <div className="footer-main">
          <div className="footer-about" data-reveal>
            <a className="brand footer-brand" href="#home" aria-label="Careora home">
              <span className="brand-mark" aria-hidden="true"><span /></span>
              <span className="brand-lockup"><strong>careora</strong><small>A HEALTH COLLECTIVE</small></span>
            </a>
            <p>Thoughtful care starts with feeling heard. We help people find clinicians and care options that fit real life.</p>
            <span className="footer-index-note">CAREORA / CARE IN GOOD COMPANY</span>
            <div className="social-links" aria-label="Social media">
              <a href="https://www.facebook.com/" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://www.instagram.com/" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://www.linkedin.com/" aria-label="LinkedIn"><FaLinkedinIn /></a>
              <a href="https://x.com/" aria-label="X"><FaXTwitter /></a>
            </div>
          </div>
          <div className="footer-column" data-reveal>
            <h2>Navigate</h2>
            <a href="#about">About Careora</a><a href="#services">Services</a><a href="#specialities">Specialities</a><a href="#doctors">Care team</a><a href="#blog">Health journal</a>
          </div>
          <div className="footer-column" data-reveal>
            <h2>Find your way</h2>
            <a href="#doctors">Find a doctor</a><a href="#how-it-works">How it works</a><a href="#faq">FAQs</a><a href="#services">Virtual visits</a><a href="#services">Clinic partners</a>
          </div>
          <div className="footer-contact" data-reveal>
            <h2>Contact & support</h2>
            <p className="footer-contact-note">Preview contact details — replace with confirmed Careora information before launch.</p>
            <div className="footer-contact-list">
              <a href="tel:+15550100140"><FaPhone aria-hidden="true" /> +1 (555) 010-0140</a>
              <a href="mailto:hello@careora.example"><FaEnvelope aria-hidden="true" /> hello@careora.example</a>
              <p><FaLocationDot aria-hidden="true" /> Partner clinics in Downtown, Northside & West End</p>
              <p><FaClock aria-hidden="true" /> Monday–Friday, 8:00 am–6:00 pm (example hours)</p>
            </div>
            <a className="footer-contact-link" href="#faq"><FaArrowRight aria-hidden="true" /> Visit the help centre</a>
          </div>
          <div className="footer-newsletter" data-reveal>
            <h2>A note from Careora.</h2>
            <p>Occasional health reads and Careora updates. No noise.</p>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <label className="visually-hidden" htmlFor="newsletter-email">Email address</label>
              <input id="newsletter-email" name="email" type="email" required placeholder="Your email address" />
              <button type="submit" aria-label="Subscribe to newsletter"><FaArrowRight /></button>
            </form>
            <p className="newsletter-message" aria-live="polite">
              {subscribed ? "Thanks! Newsletter delivery is not connected in this preview." : "Preview form only; your email is not stored."}
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Careora Health. All rights reserved.</span>
          <span>Designed around people, not appointments.</span>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
