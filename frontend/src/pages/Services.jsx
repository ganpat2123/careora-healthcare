import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FaChevronDown, FaArrowRight } from "react-icons/fa";

import { getServicePage } from "../services/serviceService.js";
import {
  translateContent,
  useTranslatedTexts,
} from "../services/translationService.js";

import Loader from "../components/Loader.jsx";
import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

const SERVICE_LABELS = [
  "Unable to load services. Please try again.",
  "Services are temporarily unavailable",
  "Please try again later.",
  "Try Again",
  "Find a Clinician",
  "OUR MEDICAL SERVICES",
  "Explore Our Healthcare Services",
  "Quality healthcare services designed to support your well-being.",
  "Explore Service",
  "DISCOVER BUNDELKHAND HOSPITAL",
  "Everything You Need to Know",
  "Explore our healthcare services, find clinicians, and understand how Bundelkhand Hospital works.",
  "Book an Appointment",
  "Loading services...",
  "Explore",
];

const Services = () => {
  const { i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage || i18n.language || "en";

  const isHindi = language.startsWith("hi");

  const labels = useTranslatedTexts(
    SERVICE_LABELS,
    isHindi ? "hi" : "en"
  );

  const [originalContent, setOriginalContent] = useState(null);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [translationLoading, setTranslationLoading] = useState(false);
  const [error, setError] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);

  // Fetch original service content once.
  useEffect(() => {
    let active = true;

    const fetchServices = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getServicePage();

        if (!data) {
          throw new Error("Services are temporarily unavailable.");
        }

        if (active) {
          setOriginalContent(data);
        }
      } catch (err) {
        console.error("Service Page Error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load services. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchServices();

    return () => {
      active = false;
    };
  }, []);

  // Translate original content when language changes.
  useEffect(() => {
    let active = true;

    if (!originalContent) {
      setContent(null);
      return undefined;
    }

    // Show original content immediately so page never flashes "unavailable"
    setContent((prev) => prev || originalContent);

    if (!isHindi) {
      setContent(originalContent);
      setTranslationLoading(false);
      return undefined;
    }

    setTranslationLoading(true);

    translateContent(originalContent, "hi", "en")
      .then((translatedData) => {
        if (active) {
          setContent(translatedData);
        }
      })
      .catch((err) => {
        console.error("Services translation failed:", err);

        if (active) {
          setContent(originalContent);
        }
      })
      .finally(() => {
        if (active) {
          setTranslationLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [originalContent, isHindi]);

  const toggleDropdown = (id) => {
    setOpenDropdown((previous) =>
      previous === id ? null : id
    );
  };

  return (
    <div className="bundelkhand-page bundelkhand-services-page">
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => window.location.assign("/appointments")}
      />

      {loading ? (
        <main>
          <Loader />
        </main>
      ) : error || !content ? (
        <main className="container py-5 text-center">
          <h3>
            {isHindi
              ? "सेवाएं अस्थायी रूप से उपलब्ध नहीं हैं"
              : labels[1]}
          </h3>

          <p>
            {isHindi
              ? "कृपया बाद में पुनः प्रयास करें।"
              : error || labels[2]}
          </p>

          <button
            type="button"
            className="service-primary-btn"
            onClick={() => window.location.reload()}
          >
            {isHindi ? "पुनः प्रयास करें" : labels[3]}
          </button>
        </main>
      ) : (
        <main
          className="bundelkhand-services"
          aria-busy={translationLoading}
        >
          {/* HERO */}
          {content.hero && (
            <section className="service-hero">
              <div className="service-container service-hero-grid">
                <div className="service-hero-content">
                  <span>{content.hero.subtitle}</span>

                  <h1>{content.hero.title}</h1>

                  <p>{content.hero.description}</p>

                  <Link
                    to="/find-a-clinician"
                    className="service-primary-btn"
                  >
                    {isHindi ? "डॉक्टर खोजें" : labels[4]}
                    <FaArrowRight />
                  </Link>
                </div>

                <div className="service-hero-image">
                  {content.hero.image && (
                    <img
                      src={content.hero.image}
                      alt={
                        content.hero.title ||
                        "Healthcare Services"
                      }
                    />
                  )}
                </div>
              </div>
            </section>
          )}

          {/* INTRODUCTION */}
          {content.introduction && (
            <section className="service-intro service-container">
              <span className="service-label">
                {content.introduction.subtitle}
              </span>

              <h2>{content.introduction.title}</h2>

              <p>{content.introduction.description}</p>
            </section>
          )}

          {/* SERVICES */}
          {Array.isArray(content.services) && (
            <section className="service-list-section">
              <div className="service-container">
                <div className="service-section-heading">
                  <span className="service-label">
                    {isHindi
                      ? "हमारी चिकित्सा सेवाएं"
                      : labels[5]}
                  </span>

                  <h2>
                    {isHindi
                      ? "हमारी स्वास्थ्य सेवाएं"
                      : labels[6]}
                  </h2>

                  <p>
                    {isHindi
                      ? "आपके स्वास्थ्य और कल्याण के लिए गुणवत्तापूर्ण स्वास्थ्य सेवाएं।"
                      : labels[7]}
                  </p>
                </div>

                <div className="service-cards-grid">
                  {content.services.map((service, index) => (
                    <article
                      className="service-card"
                      key={service.id || index}
                    >
                      <div className="service-card-image">
                        {service.image && (
                          <img
                            src={service.image}
                            alt={service.title}
                          />
                        )}
                      </div>

                      <div className="service-card-content">
                        <span className="service-card-icon">
                          ✚
                        </span>

                        <h3>{service.title}</h3>

                        <p>{service.description}</p>

                        <Link
                          to={`/services/${service.id}`}
                        >
                          {isHindi ? "सेवा देखें" : labels[8]}
                          <FaArrowRight />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* DROPDOWNS */}
          {Array.isArray(content.dropdowns) && (
            <section className="service-dropdown-section">
              <div className="service-container">
                <div className="service-section-heading">
                  <span className="service-label">
                    {isHindi
                      ? "बुंदेलखंड अस्पताल के बारे में"
                      : labels[9]}
                  </span>

                  <h2>
                    {isHindi
                      ? "आपको जानने योग्य सभी बातें"
                      : labels[10]}
                  </h2>

                  <p>
                    {isHindi
                      ? "हमारी स्वास्थ्य सेवाओं को जानें, डॉक्टर खोजें और समझें कि बुंदेलखंड अस्पताल कैसे काम करता है।"
                      : labels[11]}
                  </p>
                </div>

                <div className="service-dropdown-list">
                  {content.dropdowns.map((dropdown, index) => {
                    const isOpen =
                      openDropdown === dropdown.id;

                    return (
                      <div
                        className={`service-dropdown-item ${isOpen ? "active" : ""
                          }`}
                        key={dropdown.id || index}
                      >
                        <button
                          type="button"
                          className="service-dropdown-header"
                          onClick={() =>
                            toggleDropdown(dropdown.id)
                          }
                          aria-expanded={isOpen}
                        >
                          <span className="service-dropdown-heading">
                            <span className="service-dropdown-number">
                              {String(
                                dropdown.id || index + 1
                              ).padStart(2, "0")}
                            </span>

                            <span>
                              <strong>
                                {dropdown.title}
                              </strong>

                              <small>
                                {dropdown.subtitle}
                              </small>
                            </span>
                          </span>

                          <FaChevronDown
                            className={
                              isOpen ? "rotated" : ""
                            }
                          />
                        </button>

                        {isOpen && (
                          <div className="service-dropdown-body">
                            <p>{dropdown.description}</p>

                            <div className="service-dropdown-options">
                              {(dropdown.options || []).map(
                                (option, optionIndex) => (
                                  <div
                                    className="service-dropdown-option"
                                    key={
                                      option.id || optionIndex
                                    }
                                  >
                                    <div>
                                      <h4>{option.title}</h4>

                                      <p>
                                        {option.description}
                                      </p>
                                    </div>

                                    <Link
                                      to={
                                        option.link ||
                                        "/services"
                                      }
                                      aria-label={
                                        `${isHindi ? "देखें" : "Explore"} ${option.title}`
                                      }
                                    >
                                      <FaArrowRight />
                                    </Link>
                                  </div>
                                )
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* WHY CHOOSE US */}
          {content.whyChooseUs && (
            <section className="service-features-section">
              <div className="service-container">
                <div className="service-section-heading">
                  <span className="service-label">
                    {content.whyChooseUs.subtitle}
                  </span>

                  <h2>
                    {content.whyChooseUs.title}
                  </h2>

                  <p>
                    {content.whyChooseUs.description}
                  </p>
                </div>

                <div className="service-features-grid">
                  {(content.whyChooseUs.features || []).map(
                    (feature, index) => (
                      <div
                        className="service-feature-card"
                        key={feature.id || index}
                      >
                        <span className="service-feature-icon">
                          ✚
                        </span>

                        <h3>{feature.title}</h3>

                        <p>{feature.description}</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </section>
          )}

          {/* CTA */}
          {content.cta && (
            <section className="service-cta">
              <div className="service-container">
                <h2>{content.cta.title}</h2>

                <p>{content.cta.description}</p>

                <Link
                  to={
                    content.cta.buttonLink ||
                    "/appointments"
                  }
                  className="service-primary-btn"
                >
                  {content.cta.buttonText ||
                    (isHindi
                      ? "अपॉइंटमेंट बुक करें"
                      : labels[12])}

                  <FaArrowRight />
                </Link>
              </div>
            </section>
          )}
        </main>
      )}

      <SiteFooter />
    </div>
  );
};

export default Services;