
import { useEffect, useState } from "react";
import {
  FaEnvelope,
  FaPhone,
  FaLocationDot,
  FaArrowRight,
  FaClock,
  FaCircleCheck,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import {
  sendContactMessage,
  getContactPage,
} from "../services/contactService.js";
import "./contact.css";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

const defaultContactInfo = {
  email: "",
  phone: "",
  address: "",
  workingHours: "",
};

const replaceBrand = (value) => {
  if (typeof value === "string") {
    return value.replace(/BUNDELKHAND/gi, "BUNDELKHAND");
  }

  if (Array.isArray(value)) {
    return value.map(replaceBrand);
  }

  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        replaceBrand(item),
      ])
    );
  }

  return value;
};

const cleanContactInfo = (data = {}) => {
  const updatedData = replaceBrand(data || {});

  const email = String(updatedData.email || "").trim();

  return {
    ...defaultContactInfo,
    ...updatedData,
    email:
      email.toLowerCase() === "hello@bundelkhand.example"
        ? ""
        : email,
  };
};

export default function Contact() {
  const [form, setForm] = useState(initialForm);
  const [contactInfo, setContactInfo] = useState(defaultContactInfo);
  const [pageLoading, setPageLoading] = useState(true);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [infoError, setInfoError] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    let active = true;

    const fetchContactInfo = async () => {
      try {
        const response = await getContactPage();

        if (active) {
          setContactInfo(cleanContactInfo(response));
        }
      } catch (err) {
        if (active) {
          setInfoError("Unable to load contact information.");
          console.error("Contact information error:", err);
        }
      } finally {
        if (active) setPageLoading(false);
      }
    };

    fetchContactInfo();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setIdempotencyKey("");
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");
    setSuccess("");

    const requestKey =
      idempotencyKey ||
      (globalThis.crypto?.randomUUID?.() ||
        `contact-${Date.now()}-${Math.random().toString(36).slice(2)}`);

    setIdempotencyKey(requestKey);

    try {
      const response = await sendContactMessage({
        ...form,
        idempotencyKey: requestKey,
      });

      setSuccess(
        response.message ||
          "Your message has been sent successfully. Our team will get back to you."
      );

      setForm(initialForm);
      setIdempotencyKey("");
    } catch (err) {
      console.error("Contact form error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to send your message. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SiteHeader />

      <main className="contact-page">
        <section className="contact-hero">
          <div className="contact-container contact-hero-grid">
            <div className="contact-hero-copy">
              <span className="contact-eyebrow">
                {contactInfo.heroEyebrow ||
                  "BUNDELKHAND HOSPITAL / CONTACT"}
              </span>

              <h1>
                {contactInfo.heroTitle || "We're here to"}{" "}
                <span>{contactInfo.heroHighlight || "listen."}</span>
              </h1>

              <p>
                {contactInfo.heroDescription ||
                  "Have a question about our services or need help finding the right care? Reach out to our team. We're happy to help you take the next step."}
              </p>

              <a href="#contact-form" className="contact-hero-link">
                Send us a message <FaArrowRight />
              </a>
            </div>

            <div className="contact-hero-visual">
              <img
                src={
                  contactInfo.heroImage ||
                  "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=1000&auto=format&fit=crop&q=85"
                }
                alt="Healthcare professional ready to help"
              />

              <div className="contact-visual-note">
                <span className="contact-visual-icon">
                  <FaCircleCheck />
                </span>

                <div>
                  <strong>
                    {contactInfo.imageNoteTitle || "Your care matters."}
                  </strong>
                  <p>
                    {contactInfo.imageNoteDescription ||
                      "Every question deserves attention."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="contact-info-section">
          <div className="contact-container">
            <div className="contact-section-heading">
              <span className="contact-eyebrow">GET IN TOUCH</span>
              <h2>How can we help you?</h2>
              <p>
                Choose the best way to connect with Bundelkhand Hospital.
              </p>
            </div>

            {pageLoading ? (
              <div className="hr-state">
                Loading contact information...
              </div>
            ) : (
              <>
                {infoError && (
                  <div className="contact-alert contact-error">
                    {infoError}
                  </div>
                )}

                <div className="contact-info-grid">
                  <article className="contact-info-card">
                    <span className="contact-info-icon">
                      <FaEnvelope />
                    </span>

                    <span className="contact-card-label">EMAIL US</span>
                    <h3>Send an email</h3>

                    <p>
                      {contactInfo.emailDescription ||
                        "Have a question? Write to our team and we will be happy to assist."}
                    </p>

                    {contactInfo.email && (
                      <a href={`mailto:${contactInfo.email}`}>
                        {contactInfo.email} <FaArrowRight />
                      </a>
                    )}
                  </article>

                  <article className="contact-info-card">
                    <span className="contact-info-icon">
                      <FaPhone />
                    </span>

                    <span className="contact-card-label">CALL US</span>
                    <h3>Appointment support</h3>

                    <p>
                      {contactInfo.phoneDescription ||
                        "Need help with an appointment or finding a clinician? Contact our team."}
                    </p>

                    {contactInfo.phone && (
                      <a href={`tel:${contactInfo.phone}`}>
                        {contactInfo.phone} <FaArrowRight />
                      </a>
                    )}
                  </article>

                  <article className="contact-info-card">
                    <span className="contact-info-icon">
                      <FaLocationDot />
                    </span>

                    <span className="contact-card-label">VISIT US</span>
                    <h3>Our location</h3>

                    <p>
                      {contactInfo.addressDescription ||
                        "Find our location and connect with Bundelkhand Hospital."}
                    </p>

                    {contactInfo.address && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          contactInfo.address
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Get directions <FaArrowRight />
                      </a>
                    )}
                  </article>
                </div>

                {contactInfo.workingHours && (
                  <div className="contact-promise">
                    <span>
                      <FaClock />
                    </span>
                    <div>
                      <strong>Working hours</strong>
                      <p>{contactInfo.workingHours}</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <section className="contact-form-section" id="contact-form">
          <div className="contact-container contact-form-layout">
            <div className="contact-form-intro">
              <span className="contact-eyebrow">LET'S TALK</span>

              <h2>Tell us what's on your mind.</h2>

              <p>
                Complete the form and share a little about how we can
                assist you. Please don't include urgent medical
                information in this general enquiry form.
              </p>

              <div className="contact-promise">
                <span>
                  <FaCircleCheck />
                </span>
                <div>
                  <strong>We're listening.</strong>
                  <p>Your enquiry will be sent securely to our team.</p>
                </div>
              </div>

              <div className="contact-promise">
                <span>
                  <FaClock />
                </span>
                <div>
                  <strong>One step at a time.</strong>
                  <p>We'll review your message and respond when possible.</p>
                </div>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleSubmit}>
              <div className="contact-form-heading">
                <span>CONTACT FORM</span>
                <h3>Send us a message</h3>
                <p>Fields marked with * are required.</p>
              </div>

              {success && (
                <div className="contact-alert contact-success">
                  <FaCircleCheck /> {success}
                </div>
              )}

              {error && (
                <div className="contact-alert contact-error">
                  {error}
                </div>
              )}

              <div className="contact-fields-grid">
                <label>
                  Full name *
                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    minLength={2}
                    maxLength={100}
                  />
                </label>

                <label>
                  Email address *
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                    maxLength={150}
                  />
                </label>

                <label>
                  Phone number
                  <input
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={20}
                  />
                </label>

                <label>
                  Subject *
                  <select
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select a subject</option>
                    <option value="General Enquiry">General Enquiry</option>
                    <option value="Appointment Support">
                      Appointment Support
                    </option>
                    <option value="Finding a Doctor">Finding a Doctor</option>
                    <option value="Services Information">
                      Services Information
                    </option>
                    <option value="Website Support">Website Support</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label className="contact-full-field">
                  Your message *
                  <textarea
                    name="message"
                    placeholder="How can we help you?"
                    value={form.message}
                    onChange={handleChange}
                    rows="6"
                    required
                    minLength={10}
                    maxLength={3000}
                  />
                </label>
              </div>

              <button
                type="submit"
                className="contact-submit"
                disabled={loading}
              >
                {loading ? "Sending message..." : "Send your message"}
                {!loading && <FaArrowRight />}
              </button>

              <p className="contact-form-footnote">
                By submitting this form, you agree to be contacted
                regarding your enquiry.
              </p>
            </form>
          </div>
        </section>

        <section className="contact-bottom">
          <div className="contact-container">
            <span className="contact-eyebrow">
              {contactInfo.bottomEyebrow ||
                "BUNDELKHAND HOSPITAL / PATIENT CARE"}
            </span>

            <h2>
              {contactInfo.bottomTitle ||
                "Better conversations lead to better care."}
            </h2>

            <p>
              {contactInfo.bottomDescription ||
                "We're committed to making your healthcare journey feel clearer, simpler and more connected."}
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
