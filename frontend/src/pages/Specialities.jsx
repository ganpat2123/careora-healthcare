
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaHeartPulse,
  FaBrain,
  FaBone,
  FaTooth,
  FaStethoscope,
  FaHandSparkles,
  FaArrowRight,
  FaCheck,
  FaCircleCheck,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getSpecialities } from "../services/specialityService.js";
import "./specialities.css";

const iconMap = {
  heart: FaHeartPulse,
  brain: FaBrain,
  bone: FaBone,
  tooth: FaTooth,
  stethoscope: FaStethoscope,
  skin: FaHandSparkles,
};

export default function Specialities() {
  const [pageData, setPageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSpecialities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getSpecialities();
      const data = response?.data?.data ?? response?.data ?? response;

      if (!data || typeof data !== "object") {
        throw new Error("Invalid specialities response from server.");
      }

      setPageData(data);
    } catch (err) {
      console.error("Specialities API Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load specialities. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSpecialities();
  }, [fetchSpecialities]);

  const hero = pageData?.hero;
  const introduction = pageData?.introduction;
  const careApproach = pageData?.careApproach;
  const cta = pageData?.cta;

  const specialities = useMemo(() => {
    const rank = (name = "") => {
      const value = name.toLowerCase();
      if (value.includes("cardiology")) return 0;
      if (value.includes("gastroenterology")) return 1;
      if (value.includes("gynaecology") || value.includes("gynecology")) return 2;
      return 3;
    };
    return (Array.isArray(pageData?.specialities) ? pageData.specialities : [])
      .map((item, index) => ({ item, index }))
      .sort((a, b) => rank(a.item.name) - rank(b.item.name) || a.index - b.index)
      .map(({ item }) => item);
  }, [pageData?.specialities]);

  return (
    <>
      <SiteHeader />

      <main className="specialities-page">
        {loading && (
          <div className="specialities-loading">
            <div className="spinner-border" role="status" />
            <p>Loading specialities...</p>
          </div>
        )}

        {!loading && error && (
          <div className="container py-5">
            <div className="alert alert-danger">{error}</div>

            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={fetchSpecialities}
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && pageData && (
          <>
            {hero && (
              <section className="specialities-hero">
                <div className="container">
                  <div className="specialities-hero-content">
                    <div className="specialities-hero-copy">
                      {hero.eyebrow && (
                        <span className="specialities-eyebrow">
                          {hero.eyebrow}
                        </span>
                      )}

                      {hero.title && <h1>{hero.title}</h1>}

                      {hero.description && <p>{hero.description}</p>}

                      <div className="specialities-hero-actions">
                        {hero.exploreButtonText && (
                          <a
                            href="#speciality-list"
                            className="specialities-primary-btn"
                          >
                            {hero.exploreButtonText}
                            <FaArrowRight />
                          </a>
                        )}

                        {hero.appointmentButtonText &&
                          hero.appointmentLink && (
                            <Link
                              to={hero.appointmentLink}
                              className="specialities-text-link"
                            >
                              {hero.appointmentButtonText}
                              <FaArrowRight />
                            </Link>
                          )}
                      </div>

                      {hero.note && (
                        <div className="specialities-hero-note">
                          <FaCircleCheck />
                          <span>{hero.note}</span>
                        </div>
                      )}
                    </div>

                    <div className="specialities-hero-visual">
                      <div className="specialities-hero-image">
                        {hero.image && (
                          <img
                            src={hero.image}
                            alt={hero.imageAlt || ""}
                          />
                        )}
                      </div>

                      {(hero.imageCaptionTitle ||
                        hero.imageCaptionText) && (
                        <div className="specialities-image-label">
                          <span className="specialities-label-icon">
                            <FaHeartPulse />
                          </span>

                          <div>
                            {hero.imageCaptionTitle && (
                              <strong>{hero.imageCaptionTitle}</strong>
                            )}

                            {hero.imageCaptionText && (
                              <small>{hero.imageCaptionText}</small>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="specialities-hero-decoration" />
                    </div>
                  </div>
                </div>
              </section>
            )}

            <section className="specialities-intro-section">
              <div className="container">
                {introduction && (
                  <div className="specialities-section-heading">
                    {introduction.eyebrow && (
                      <span className="specialities-eyebrow">
                        {introduction.eyebrow}
                      </span>
                    )}

                    {introduction.title && <h2>{introduction.title}</h2>}

                    {introduction.description && (
                      <p>{introduction.description}</p>
                    )}
                  </div>
                )}

                <div className="specialities-grid" id="speciality-list">
                  {specialities.length > 0 ? (
                    specialities.map((speciality, index) => {
                      const Icon =
                        iconMap[speciality.icon] || FaStethoscope;

                      return (
                        <article
                          className={`speciality-card${/cardiology/i.test(speciality.name || "") ? " speciality-card-priority-1" : /gastroenterology/i.test(speciality.name || "") ? " speciality-card-priority-2" : /gynaecology|gynecology/i.test(speciality.name || "") ? " speciality-card-priority-3" : ""}`}
                          key={speciality.id || index}
                        >
                          <div className="speciality-card-top">
                            {speciality.number && (
                              <span className="speciality-number">
                                {speciality.number}
                              </span>
                            )}

                            <span className="speciality-icon">
                              <Icon />
                            </span>
                          </div>

                          {speciality.category && (
                            <span className="speciality-category">
                              {speciality.category}
                            </span>
                          )}

                          {speciality.name && <h3>{speciality.name}</h3>}

                          {speciality.description && (
                            <p className="speciality-description">
                              {speciality.description}
                            </p>
                          )}

                          {Array.isArray(speciality.services) &&
                            speciality.services.length > 0 && (
                              <div className="speciality-services">
                                {speciality.services.map(
                                  (service, serviceIndex) => (
                                    <div
                                      className="speciality-service-item"
                                      key={`${speciality.id}-${serviceIndex}`}
                                    >
                                      <FaCheck />
                                      <span>{service}</span>
                                    </div>
                                  )
                                )}
                              </div>
                            )}

                          {speciality.id && (
                            <Link
                              to={`/specialities/${speciality.id}`}
                              className="speciality-card-link"
                            >
                              {speciality.buttonText || "View Details"}
                              <FaArrowRight />
                            </Link>
                          )}
                        </article>
                      );
                    })
                  ) : (
                    <div className="col-12 text-center py-5">
                      <h4>No specialities available</h4>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {careApproach && (
              <section className="specialities-care-section">
                <div className="container">
                  <div className="specialities-care-layout">
                    <div className="specialities-care-visual">
                      {careApproach.image && (
                        <img
                          src={careApproach.image}
                          alt={careApproach.imageAlt || ""}
                        />
                      )}

                      {(careApproach.stampLineOne ||
                        careApproach.stampLineTwo) && (
                        <div className="specialities-care-stamp">
                          <FaHeartPulse />
                          <span>
                            {careApproach.stampLineOne}
                            {careApproach.stampLineOne &&
                              careApproach.stampLineTwo && <br />}
                            {careApproach.stampLineTwo}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="specialities-care-content">
                      {careApproach.eyebrow && (
                        <span className="specialities-eyebrow">
                          {careApproach.eyebrow}
                        </span>
                      )}

                      {careApproach.title && <h2>{careApproach.title}</h2>}

                      {careApproach.description && (
                        <p>{careApproach.description}</p>
                      )}

                      {Array.isArray(careApproach.points) &&
                        careApproach.points.length > 0 && (
                          <div className="specialities-care-points">
                            {careApproach.points.map((point, index) => (
                              <div key={index}>
                                <FaCircleCheck />
                                <span>{point}</span>
                              </div>
                            ))}
                          </div>
                        )}

                      {careApproach.buttonText &&
                        careApproach.buttonLink && (
                          <Link
                            to={careApproach.buttonLink}
                            className="specialities-primary-btn"
                          >
                            {careApproach.buttonText}
                            <FaArrowRight />
                          </Link>
                        )}
                    </div>
                  </div>
                </div>
              </section>
            )}

            {cta && (
              <section className="specialities-cta-section">
                <div className="container">
                  <div className="specialities-cta-content">
                    {cta.eyebrow && (
                      <span className="specialities-eyebrow">
                        {cta.eyebrow}
                      </span>
                    )}

                    {cta.title && <h2>{cta.title}</h2>}

                    {cta.description && <p>{cta.description}</p>}

                    {cta.buttonText && cta.buttonLink && (
                      <Link
                        to={cta.buttonLink}
                        className="specialities-cta-button"
                      >
                        {cta.buttonText}
                        <FaArrowRight />
                      </Link>
                    )}
                  </div>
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
