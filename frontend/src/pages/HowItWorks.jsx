
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaMagnifyingGlass,
  FaUserDoctor,
  FaCalendarCheck,
  FaHeartPulse,
  FaArrowRight,
  FaCircleCheck,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getHowItWorksPage } from "../services/howItWorksService.js";
import "./howItWorks.css";

const iconMap = {
  search: FaMagnifyingGlass,
  doctor: FaUserDoctor,
  calendar: FaCalendarCheck,
  heart: FaHeartPulse,
};

export default function HowItWorks() {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      try {
        const data = await getHowItWorksPage();
        if (active) setContent(data);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load How It Works page."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPage();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="home-page how-page">
        <SiteHeader />
        <div className="how-loading">
          <span className="how-loader" />
          <p>Loading healthcare journey...</p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  if (error || !content) {
    return (
      <div className="home-page how-page">
        <SiteHeader />
        <div className="how-loading how-error">
          <h2>Page content unavailable</h2>
          <p>{error || "Please try again later."}</p>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const hero = content.hero || {};
  const process = content.process || {};
  const experience = content.experience || {};
  const cta = content.cta || {};

  const trustPoints = Array.isArray(hero.trustPoints)
    ? hero.trustPoints
    : [];

  const steps = Array.isArray(process.steps)
    ? process.steps
    : [];

  const benefits = Array.isArray(experience.benefits)
    ? experience.benefits
    : [];

  return (
    <div className="home-page how-page">
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => window.location.assign("/appointments")}
      />

      <main>
        {/* HERO */}
        <section className="how-hero">
          <div className="how-container how-hero-grid">
            <div className="how-hero-content">
              {hero.eyebrow && (
                <span className="how-eyebrow">{hero.eyebrow}</span>
              )}

              <h1>
                {hero.titleLineOne}
                {hero.titleLineTwo && (
                  <span>{hero.titleLineTwo}</span>
                )}
              </h1>

              {hero.description && <p>{hero.description}</p>}

              <div className="how-hero-actions">
                {hero.buttonText && (
                  <Link
                    to={hero.buttonLink || "/find-a-clinician"}
                    className="how-primary-btn"
                  >
                    {hero.buttonText} <FaArrowRight />
                  </Link>
                )}

                {hero.secondaryButtonText && (
                  <Link
                    to={hero.secondaryButtonLink || "/services"}
                    className="how-secondary-btn"
                  >
                    {hero.secondaryButtonText}
                  </Link>
                )}
              </div>

              {trustPoints.length > 0 && (
                <div className="how-trust-points">
                  {trustPoints.map((point, index) => (
                    <span key={`${point}-${index}`}>
                      <FaCircleCheck /> {point}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {hero.image && (
              <div className="how-hero-visual">
                <img
                  src={hero.image}
                  alt={hero.imageAlt || "Healthcare"}
                />

                {(hero.floatingTitle || hero.floatingSubtitle) && (
                  <div className="how-floating-card">
                    <span><FaHeartPulse /></span>
                    <div>
                      {hero.floatingTitle && (
                        <strong>{hero.floatingTitle}</strong>
                      )}
                      {hero.floatingSubtitle && (
                        <small>{hero.floatingSubtitle}</small>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* PROCESS */}
        <section className="how-process-section">
          <div className="how-container">
            <div className="how-section-heading">
              {process.eyebrow && <span>{process.eyebrow}</span>}
              <h2>{process.title}</h2>
              {process.description && <p>{process.description}</p>}
            </div>

            <div className="how-steps-grid">
              {steps.map((step, index) => {
                const Icon = iconMap[step.icon] || FaCircleCheck;

                return (
                  <article
                    className="how-step-card"
                    key={step._id || `${step.number}-${index}`}
                  >
                    <div className="how-step-top">
                      <span className="how-step-number">
                        {step.number || String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="how-step-icon">
                        <Icon />
                      </span>
                    </div>

                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                    <span className="how-step-line" />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* PATIENT EXPERIENCE */}
        <section className="how-experience-section">
          <div className="how-container how-experience-grid">
            {experience.image && (
              <div className="how-experience-image">
                <img
                  src={experience.image}
                  alt={experience.imageAlt || "Patient care"}
                />
              </div>
            )}

            <div className="how-experience-content">
              {experience.eyebrow && (
                <span className="how-eyebrow">
                  {experience.eyebrow}
                </span>
              )}

              <h2>{experience.title}</h2>
              {experience.description && <p>{experience.description}</p>}

              {benefits.length > 0 && (
                <ul>
                  {benefits.map((benefit, index) => (
                    <li key={`${benefit}-${index}`}>
                      <FaCircleCheck /> {benefit}
                    </li>
                  ))}
                </ul>
              )}

              {experience.buttonText && (
                <Link
                  to={experience.buttonLink || "/find-a-clinician"}
                  className="how-primary-btn"
                >
                  {experience.buttonText} <FaArrowRight />
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="how-cta-section">
          <div className="how-container">
            {cta.eyebrow && <span>{cta.eyebrow}</span>}

            <h2>{cta.title}</h2>
            {cta.description && <p>{cta.description}</p>}

            <div className="how-cta-actions">
              {cta.buttonText && (
                <Link
                  to={cta.buttonLink || "/find-a-clinician"}
                  className="how-cta-white-btn"
                >
                  {cta.buttonText} <FaArrowRight />
                </Link>
              )}

              {cta.secondaryButtonText && (
                <Link
                  to={cta.secondaryButtonLink || "/services"}
                  className="how-cta-outline-btn"
                >
                  {cta.secondaryButtonText}
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
