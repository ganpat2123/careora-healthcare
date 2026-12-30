
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaChevronDown, FaArrowRight } from "react-icons/fa";

import { getServicePage } from "../services/serviceService.js";
import Loader from "../components/Loader.jsx";
import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

const Services = () => {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchServices = async () => {
      try {
        const data = await getServicePage();

        if (mounted) {
          setContent(data);
        }
      } catch (err) {
        console.error("Service Page Error:", err);

        if (mounted) {
          setError(
            err.response?.data?.message ||
            "Unable to load services. Please try again."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    fetchServices();

    return () => {
      mounted = false;
    };
  }, []);

  const toggleDropdown = (id) => {
    setOpenDropdown((previous) => (previous === id ? null : id));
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
          <h3>Services are temporarily unavailable</h3>
          <p>{error || "Please try again later."}</p>
          <button
            className="service-primary-btn"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </main>
      ) : (
        <main className="bundelkhand-services">
          {/* HERO */}
          {content.hero && (
            <section className="service-hero">
              <div className="service-container service-hero-grid">
                <div className="service-hero-content">
                  <span>{content.hero.subtitle}</span>
                  <h1>{content.hero.title}</h1>
                  <p>{content.hero.description}</p>

                  <Link to="/find-a-clinician" className="service-primary-btn">
                    Find a Clinician <FaArrowRight />
                  </Link>
                </div>

                <div className="service-hero-image">
                  {content.hero.image && (
                    <img
                      src={content.hero.image}
                      alt={content.hero.title || "Healthcare Services"}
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
                    OUR MEDICAL SERVICES
                  </span>
                  <h2>Explore Our Healthcare Services</h2>
                  <p>
                    Quality healthcare services designed to support your
                    well-being.
                  </p>
                </div>

                <div className="service-cards-grid">
                  {content.services.map((service) => (
                    <article className="service-card" key={service.id}>
                      <div className="service-card-image">
                        {service.image && (
                          <img
                            src={service.image}
                            alt={service.title}
                          />
                        )}
                      </div>

                      <div className="service-card-content">
                        <span className="service-card-icon">✚</span>
                        <h3>{service.title}</h3>
                        <p>{service.description}</p>

                        <Link to={`/services/${service.id}`}>
                          Explore Service <FaArrowRight />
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
                    DISCOVER BUNDELKHAND HOSPITAL
                  </span>
                  <h2>Everything You Need to Know</h2>
                  <p>
                    Explore our healthcare services, find clinicians, and
                    understand how Bundelkhand Hospital works.
                  </p>
                </div>

                <div className="service-dropdown-list">
                  {content.dropdowns.map((dropdown) => {
                    const isOpen = openDropdown === dropdown.id;

                    return (
                      <div
                        className={`service-dropdown-item ${
                          isOpen ? "active" : ""
                        }`}
                        key={dropdown.id}
                      >
                        <button
                          type="button"
                          className="service-dropdown-header"
                          onClick={() => toggleDropdown(dropdown.id)}
                          aria-expanded={isOpen}
                        >
                          <span className="service-dropdown-heading">
                            <span className="service-dropdown-number">
                              {String(dropdown.id).padStart(2, "0")}
                            </span>

                            <span>
                              <strong>{dropdown.title}</strong>
                              <small>{dropdown.subtitle}</small>
                            </span>
                          </span>

                          <FaChevronDown
                            className={isOpen ? "rotated" : ""}
                          />
                        </button>

                        {isOpen && (
                          <div className="service-dropdown-body">
                            <p>{dropdown.description}</p>

                            <div className="service-dropdown-options">
                              {(dropdown.options || []).map((option) => (
                                <div
                                  className="service-dropdown-option"
                                  key={option.id}
                                >
                                  <div>
                                    <h4>{option.title}</h4>
                                    <p>{option.description}</p>
                                  </div>

                                  <Link
                                    to={option.link || "/services"}
                                    aria-label={`Explore ${option.title}`}
                                  >
                                    <FaArrowRight />
                                  </Link>
                                </div>
                              ))}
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
                  <h2>{content.whyChooseUs.title}</h2>
                  <p>{content.whyChooseUs.description}</p>
                </div>

                <div className="service-features-grid">
                  {(content.whyChooseUs.features || []).map((feature) => (
                    <div
                      className="service-feature-card"
                      key={feature.id}
                    >
                      <span className="service-feature-icon">✚</span>
                      <h3>{feature.title}</h3>
                      <p>{feature.description}</p>
                    </div>
                  ))}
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
                  to={content.cta.buttonLink || "/appointments"}
                  className="service-primary-btn"
                >
                  {content.cta.buttonText} <FaArrowRight />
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
