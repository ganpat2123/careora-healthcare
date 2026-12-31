import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaArrowRight,
  FaCircleCheck,
  FaHeartPulse,
  FaStethoscope,
  FaClipboardCheck,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getSpecialityById } from "../services/specialityService.js";
import { translateContent } from "../services/translationService.js";

import "./specialityDetail.css";

export default function SpecialityDetail() {
  const { id } = useParams();
  const { i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage || i18n.language || "en";

  const isHindi = language.startsWith("hi");

  const [originalData, setOriginalData] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState("");

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setOriginalData(null);
      setData(null);

      const response = await getSpecialityById(id);
      const result = response?.data?.data ?? response?.data ?? response;

      if (!result || typeof result !== "object") {
        throw new Error("Invalid speciality details received.");
      }

      setOriginalData(result);
    } catch (err) {
      console.error("Speciality Detail Error:", err);

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load this speciality."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Fetch data when speciality ID changes.
  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  // Translate the original API data when language changes.
  useEffect(() => {
    let active = true;

    if (!originalData) {
      setData(null);
      return undefined;
    }

    if (!isHindi) {
      setData(originalData);
      setTranslating(false);
      return undefined;
    }

    setTranslating(true);

    translateContent(originalData, "hi", "en")
      .then((translatedData) => {
        if (active) {
          setData(translatedData);
        }
      })
      .catch((err) => {
        console.error(
          "Speciality detail translation failed:",
          err
        );

        if (active) {
          setData(originalData);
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
  }, [originalData, isHindi]);

  const conditions = Array.isArray(data?.conditions)
    ? data.conditions
    : [];

  const treatments = Array.isArray(data?.treatments)
    ? data.treatments
    : [];

  const steps = Array.isArray(data?.steps)
    ? data.steps
    : [];

  const text = {
    loading: isHindi
      ? "विशेषज्ञता की जानकारी लोड हो रही है..."
      : "Loading speciality details...",

    retry: isHindi ? "पुनः प्रयास करें" : "Try Again",

    home: isHindi ? "होम" : "Home",

    specialities: isHindi
      ? "सभी विशेषज्ञताएं"
      : "Specialities",

    back: isHindi
      ? "सभी विशेषज्ञताओं पर वापस जाएं"
      : "Back to all specialities",

    step: isHindi ? "चरण" : "STEP",
  };

  return (
    <>
      <SiteHeader />

      <main
        className="speciality-detail-page"
        aria-busy={translating}
      >
        {loading && (
          <div className="speciality-detail-loading">
            <div className="spinner-border" role="status" />
            <p>{text.loading}</p>
          </div>
        )}

        {!loading && error && (
          <section className="container py-5">
            <div className="alert alert-warning">
              {error}
            </div>

            <button
              type="button"
              className="btn btn-outline-primary me-3"
              onClick={fetchDetails}
            >
              {text.retry}
            </button>

            <Link
              to="/specialities"
              className="speciality-back-link"
            >
              {text.back}
            </Link>
          </section>
        )}

        {!loading && !error && data && (
          <>
            {(data.title ||
              data.name ||
              data.description ||
              data.image) && (
                <section className="sd-hero">
                  <div className="container">
                    <div className="sd-breadcrumb">
                      <Link to="/">{text.home}</Link>
                      <span>/</span>
                      <Link to="/specialities">
                        {text.specialities}
                      </Link>
                      <span>/</span>
                      <span>{data.name}</span>
                    </div>

                    <div className="sd-hero-grid">
                      <div className="sd-hero-copy">
                        {data.eyebrow && (
                          <span className="sd-eyebrow">
                            {data.eyebrow}
                          </span>
                        )}

                        {(data.title || data.name) && (
                          <h1>{data.title || data.name}</h1>
                        )}

                        {data.description && (
                          <p>{data.description}</p>
                        )}

                        <div className="sd-hero-actions">
                          {data.appointmentButtonText &&
                            data.appointmentLink && (
                              <Link
                                to={data.appointmentLink}
                                className="sd-primary-button"
                              >
                                {data.appointmentButtonText}
                                <FaArrowRight />
                              </Link>
                            )}

                          {data.teamButtonText &&
                            data.teamButtonLink && (
                              <Link
                                to={data.teamButtonLink}
                                className="sd-secondary-link"
                              >
                                {data.teamButtonText}
                              </Link>
                            )}
                        </div>
                      </div>

                      {data.image && (
                        <div className="sd-hero-image-wrap">
                          <img
                            src={data.image}
                            alt={data.imageAlt || data.name || ""}
                          />

                          {(data.imageCaptionTitle ||
                            data.imageCaptionText) && (
                              <div className="sd-image-caption">
                                <span>
                                  <FaHeartPulse />
                                </span>

                                <div>
                                  {data.imageCaptionTitle && (
                                    <strong>
                                      {data.imageCaptionTitle}
                                    </strong>
                                  )}

                                  {data.imageCaptionText && (
                                    <small>
                                      {data.imageCaptionText}
                                    </small>
                                  )}
                                </div>
                              </div>
                            )}
                        </div>
                      )}
                    </div>
                  </div>
                </section>
              )}

            {/* OVERVIEW */}
            {data.overview && (
              <section className="sd-overview-section">
                <div className="container sd-overview-grid">
                  <div>
                    {data.overviewEyebrow && (
                      <span className="sd-eyebrow">
                        {data.overviewEyebrow}
                      </span>
                    )}

                    {data.overviewTitle && (
                      <h2>{data.overviewTitle}</h2>
                    )}
                  </div>

                  <div className="sd-overview-copy">
                    <p>{data.overview}</p>

                    {data.overviewLinkText &&
                      data.overviewLink && (
                        <Link
                          to={data.overviewLink}
                          className="sd-inline-link"
                        >
                          {data.overviewLinkText}
                          <FaArrowRight />
                        </Link>
                      )}
                  </div>
                </div>
              </section>
            )}

            {/* CONDITIONS */}
            {conditions.length > 0 && (
              <section className="sd-conditions-section">
                <div className="container">
                  <div className="sd-section-heading">
                    {data.conditionsEyebrow && (
                      <span className="sd-eyebrow">
                        {data.conditionsEyebrow}
                      </span>
                    )}

                    {data.conditionsTitle && (
                      <h2>{data.conditionsTitle}</h2>
                    )}

                    {data.conditionsDescription && (
                      <p>{data.conditionsDescription}</p>
                    )}
                  </div>

                  <div className="sd-condition-grid">
                    {conditions.map((condition, index) => (
                      <div
                        className="sd-condition-card"
                        key={`${condition}-${index}`}
                      >
                        <span className="sd-condition-number">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <FaCircleCheck />

                        <h3>{condition}</h3>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* TREATMENTS */}
            {treatments.length > 0 && (
              <section className="sd-treatment-section">
                <div className="container sd-treatment-grid">
                  <div className="sd-treatment-intro">
                    {data.treatmentsEyebrow && (
                      <span className="sd-eyebrow">
                        {data.treatmentsEyebrow}
                      </span>
                    )}

                    {data.treatmentsTitle && (
                      <h2>{data.treatmentsTitle}</h2>
                    )}

                    {data.treatmentsDescription && (
                      <p>{data.treatmentsDescription}</p>
                    )}

                    {data.treatmentsButtonText &&
                      data.treatmentsButtonLink && (
                        <Link
                          to={data.treatmentsButtonLink}
                          className="sd-primary-button"
                        >
                          {data.treatmentsButtonText}
                          <FaArrowRight />
                        </Link>
                      )}
                  </div>

                  <div className="sd-treatment-list">
                    {treatments.map((treatment, index) => (
                      <div
                        className="sd-treatment-item"
                        key={`${treatment}-${index}`}
                      >
                        <span>
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div>
                          <FaStethoscope />
                          <strong>{treatment}</strong>
                        </div>

                        <FaArrowRight className="sd-treatment-arrow" />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* STEPS */}
            {steps.length > 0 && (
              <section className="sd-steps-section">
                <div className="container">
                  <div className="sd-section-heading">
                    {data.stepsEyebrow && (
                      <span className="sd-eyebrow">
                        {data.stepsEyebrow}
                      </span>
                    )}

                    {data.stepsTitle && (
                      <h2>{data.stepsTitle}</h2>
                    )}

                    {data.stepsDescription && (
                      <p>{data.stepsDescription}</p>
                    )}
                  </div>

                  <div className="sd-steps-grid">
                    {steps.map((step, index) => (
                      <div
                        className="sd-step-card"
                        key={`${step}-${index}`}
                      >
                        <span className="sd-step-icon">
                          {index === 0 ? (
                            <FaClipboardCheck />
                          ) : (
                            <FaCircleCheck />
                          )}
                        </span>

                        <span className="sd-step-number">
                          {text.step}{" "}
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <p>{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* CTA */}
            {data.cta && (
              <section className="sd-cta-section">
                <div className="container sd-cta-inner">
                  <div>
                    {data.cta.eyebrow && (
                      <span className="sd-eyebrow">
                        {data.cta.eyebrow}
                      </span>
                    )}

                    {data.cta.title && (
                      <h2>{data.cta.title}</h2>
                    )}

                    {data.cta.description && (
                      <p>{data.cta.description}</p>
                    )}
                  </div>

                  {data.cta.buttonText &&
                    data.cta.buttonLink && (
                      <Link
                        to={data.cta.buttonLink}
                        className="sd-cta-button"
                      >
                        {data.cta.buttonText}
                        <FaArrowRight />
                      </Link>
                    )}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      <SiteFooter />
    </>
  );
}