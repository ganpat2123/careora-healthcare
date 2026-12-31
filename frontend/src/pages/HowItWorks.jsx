import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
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
import { translateContent } from "../services/translationService.js";

import "./howItWorks.css";

const iconMap = {
  search: FaMagnifyingGlass,
  doctor: FaUserDoctor,
  calendar: FaCalendarCheck,
  heart: FaHeartPulse,
};

export default function HowItWorks() {
  const { i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage || i18n.language || "en";

  const isHindi = language.startsWith("hi");

  const [originalContent, setOriginalContent] = useState(null);
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState("");

  // Fetch original API data once.
  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getHowItWorksPage();

        const result =
          response?.data?.data ??
          response?.data ??
          response;

        if (!result || typeof result !== "object") {
          throw new Error("Invalid How It Works page response.");
        }

        if (active) {
          setOriginalContent(result);
        }
      } catch (err) {
        console.error("How It Works API Error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load How It Works page."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadPage();

    return () => {
      active = false;
    };
  }, []);

  // Translate original content whenever language changes.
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
      setTranslating(false);
      return undefined;
    }

    setTranslating(true);

    translateContent(originalContent, "hi", "en")
      .then((translatedContent) => {
        if (active) {
          setContent(translatedContent);
        }
      })
      .catch((err) => {
        console.error("How It Works translation failed:", err);

        if (active) {
          setContent(originalContent);
        }
      })
      .finally(() => {
        if (active) {
          setTranslating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [originalContent, isHindi]);

  const hero = content?.hero || {};
  const process = content?.process || {};
  const experience = content?.experience || {};
  const cta = content?.cta || {};

  const trustPoints = Array.isArray(hero.trustPoints)
    ? hero.trustPoints
    : [];

  const steps = Array.isArray(process.steps)
    ? process.steps
    : [];

  const benefits = Array.isArray(experience.benefits)
    ? experience.benefits
    : [];

  const text = {
    loading: isHindi
      ? "आपकी स्वास्थ्य सेवा यात्रा लोड हो रही है..."
      : "Loading healthcare journey...",

    unavailable: isHindi
      ? "पेज की जानकारी उपलब्ध नहीं है"
      : "Page content unavailable",

    retry: isHindi
      ? "कृपया बाद में पुनः प्रयास करें।"
      : "Please try again later.",

    healthcare: isHindi
      ? "स्वास्थ्य सेवा"
      : "Healthcare",

    patientCare: isHindi
      ? "रोगी की देखभाल"
      : "Patient care",
  };

  if (loading) {
    return (
      <div className="home-page how-page">
        <SiteHeader />

        <div className="how-loading">
          <span className="how-loader" />
          <p>{text.loading}</p>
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
          <h2>{text.unavailable}</h2>
          <p>{error || text.retry}</p>
        </div>

        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="home-page how-page">
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => window.location.assign("/appointments")}
      />

      <main aria-busy={translating}>
        {/* HERO */}
        <section className="how-hero">
          <div className="how-container how-hero-grid">
            <div className="how-hero-content">
              {hero.eyebrow && (
                <span className="how-eyebrow">
                  {hero.eyebrow}
                </span>
              )}

              <h1>
                {hero.titleLineOne}

                {hero.titleLineTwo && (
                  <span>{hero.titleLineTwo}</span>
                )}
              </h1>

              {hero.description && (
                <p>{hero.description}</p>
              )}

              <div className="how-hero-actions">
                {hero.buttonText && (
                  <Link
                    to={hero.buttonLink || "/find-a-clinician"}
                    className="how-primary-btn"
                  >
                    {hero.buttonText}
                    <FaArrowRight />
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
                  alt={hero.imageAlt || text.healthcare}
                />

                {(hero.floatingTitle ||
                  hero.floatingSubtitle) && (
                    <div className="how-floating-card">
                      <span>
                        <FaHeartPulse />
                      </span>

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
              {process.eyebrow && (
                <span>{process.eyebrow}</span>
              )}

              <h2>{process.title}</h2>

              {process.description && (
                <p>{process.description}</p>
              )}
            </div>

            <div className="how-steps-grid">
              {steps.map((step, index) => {
                const Icon =
                  iconMap[step.icon] || FaCircleCheck;

                return (
                  <article
                    className="how-step-card"
                    key={step._id || `${step.number}-${index}`}
                  >
                    <div className="how-step-top">
                      <span className="how-step-number">
                        {step.number ||
                          String(index + 1).padStart(2, "0")}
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
                  alt={experience.imageAlt || text.patientCare}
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

              {experience.description && (
                <p>{experience.description}</p>
              )}

              {benefits.length > 0 && (
                <ul>
                  {benefits.map((benefit, index) => (
                    <li key={`${benefit}-${index}`}>
                      <FaCircleCheck />
                      {benefit}
                    </li>
                  ))}
                </ul>
              )}

              {experience.buttonText && (
                <Link
                  to={
                    experience.buttonLink ||
                    "/find-a-clinician"
                  }
                  className="how-primary-btn"
                >
                  {experience.buttonText}
                  <FaArrowRight />
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="how-cta-section">
          <div className="how-container">
            {cta.eyebrow && (
              <span>{cta.eyebrow}</span>
            )}

            <h2>{cta.title}</h2>

            {cta.description && (
              <p>{cta.description}</p>
            )}

            <div className="how-cta-actions">
              {cta.buttonText && (
                <Link
                  to={cta.buttonLink || "/find-a-clinician"}
                  className="how-cta-white-btn"
                >
                  {cta.buttonText}
                  <FaArrowRight />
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