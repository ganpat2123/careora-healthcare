import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaArrowRight,
  FaHeartPulse,
  FaShieldHeart,
  FaUserDoctor,
  FaHospital,
  FaStethoscope,
  FaCheck,
  FaAward,
  FaUsers,
  FaCalendarCheck,
} from "react-icons/fa6";

import PageShell from "../components/PageShell";
import Loader from "../components/Loader";
import { getAboutPage } from "../services/aboutService";
import {
  translateContent,
  useTranslatedTexts,
} from "../services/translationService";

const ABOUT_LABELS = [
  "Meet Our Doctors",
  "Contact Us",
  "Patient-focused care",
  "Experienced professionals",
  "Healthcare team",
  "Care that matters",
  "Your health is our priority",
  "Compassion in every consultation",
  "Explore Our Services",
  "Explore",
  "View All Services",
  "Bundelkhand Hospital Specialist",
  "Meet All Doctors",
  "View All Articles",
  "Read Article",
  "YOUR WELLNESS, OUR COMMITMENT",
  "Book an Appointment",
  "Unable to load About page content.",
  "Content not available.",
];

const iconMap = {
  heart: FaHeartPulse,
  shield: FaShieldHeart,
  doctor: FaUserDoctor,
  hospital: FaHospital,
  stethoscope: FaStethoscope,
  award: FaAward,
  users: FaUsers,
  calendar: FaCalendarCheck,
};

function About() {
  const { i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage || i18n.language || "en";

  const isHindi = language.startsWith("hi");

  const labels = useTranslatedTexts(
    ABOUT_LABELS,
    isHindi ? "hi" : "en"
  );

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch original About content only once.
  useEffect(() => {
    let active = true;

    const loadAboutPage = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getAboutPage();

        if (!data) {
          throw new Error("Content not available.");
        }

        if (active) {
          setContent(data);
        }
      } catch (err) {
        console.error("About Page API Error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load About page content."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAboutPage();

    return () => {
      active = false;
    };
  }, []);

  // Translate original content whenever language changes.
  const [localizedContent, setLocalizedContent] = useState(null);
  const [translationLoading, setTranslationLoading] =
    useState(false);

  useEffect(() => {
    let active = true;

    if (!content) {
      setLocalizedContent(null);
      return undefined;
    }

    if (!isHindi) {
      setLocalizedContent(content);
      setTranslationLoading(false);
      return undefined;
    }

    setTranslationLoading(true);

    translateContent(content, "hi", "en")
      .then((result) => {
        if (active) {
          setLocalizedContent(result);
        }
      })
      .catch((err) => {
        console.error("About translation failed:", err);

        if (active) {
          setLocalizedContent(content);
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
  }, [content, isHindi]);

  const displayContent = localizedContent || content;

  const getIcon = (name, fallback = FaHeartPulse) =>
    iconMap[name] || fallback;

  const about = displayContent?.about || {};
  const hero = displayContent?.hero || {};
  const lookingFor = displayContent?.lookingFor || {};
  const specialities = displayContent?.specialities || {};
  const doctors = displayContent?.doctors || {};
  const features = displayContent?.features || {};
  const statistics = displayContent?.statistics || {};
  const blogs = displayContent?.blogs || {};
  const closing = displayContent?.closing || {};
  const uiText = displayContent?.uiText || {};

  const statisticItems = useMemo(() => {
    return Array.isArray(statistics)
      ? statistics
      : statistics.items || [];
  }, [statistics]);

  if (loading) {
    return (
      <PageShell variant="bundelkhand-about">
        <Loader />
      </PageShell>
    );
  }

  if (error || !displayContent) {
    return (
      <PageShell variant="bundelkhand-about">
        <div className="about-v2-error">
          {isHindi
            ? "हम About पेज की सामग्री लोड नहीं कर सके। कृपया दोबारा प्रयास करें।"
            : error || labels[18]}
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell variant="bundelkhand-about">
      <main
        className="about-v2"
        aria-busy={translationLoading}
      >
        {/* HERO */}
        <section className="about-v2-hero">
          <div className="about-v2-hero-bg" />

          <div className="about-v2-container about-v2-hero-grid">
            <div className="about-v2-hero-copy">
              <span className="about-v2-eyebrow">
                <FaHeartPulse />
                {hero.subtitle}
              </span>

              <h1>{hero.title}</h1>
              <p>{hero.description}</p>

              <div className="about-v2-hero-actions">
                <Link
                  to="/doctors"
                  className="about-v2-primary-btn"
                >
                  {uiText.heroDoctorsButton || labels[0]}
                  <FaArrowRight />
                </Link>

                <Link
                  to="/contact"
                  className="about-v2-text-link"
                >
                  {uiText.heroContactButton || labels[1]}
                  <FaArrowRight />
                </Link>
              </div>

              <div className="about-v2-trust">
                <span>
                  <FaCheck />
                  {uiText.trustOne || labels[2]}
                </span>

                <span>
                  <FaCheck />
                  {uiText.trustTwo || labels[3]}
                </span>
              </div>
            </div>

            <div className="about-v2-hero-visual">
              <div className="about-v2-hero-image">
                {hero.image && (
                  <img
                    src={hero.image}
                    alt={hero.title || labels[4]}
                  />
                )}
              </div>

              <div className="about-v2-floating-card">
                <span className="about-v2-floating-icon">
                  <FaHeartPulse />
                </span>

                <div>
                  <strong>
                    {uiText.floatingTitle || labels[5]}
                  </strong>

                  <small>
                    {uiText.floatingDescription || labels[6]}
                  </small>
                </div>
              </div>

              <div className="about-v2-hero-circle" />
            </div>
          </div>
        </section>

        {/* ABOUT STORY */}
        <section className="about-v2-story about-v2-container">
          <div className="about-v2-story-visual">
            <div className="about-v2-story-main">
              {about.image && (
                <img
                  src={about.image}
                  alt={about.title || "Bundelkhand Hospital"}
                />
              )}
            </div>

            {about.secondaryImage && (
              <div className="about-v2-story-small">
                <img
                  src={about.secondaryImage}
                  alt="Healthcare services"
                />
              </div>
            )}

            <div className="about-v2-image-label">
              <FaShieldHeart />
              <span>
                {uiText.storyImageLabel || labels[7]}
              </span>
            </div>
          </div>

          <div className="about-v2-story-copy">
            <span className="about-v2-section-tag">
              {about.label}
            </span>

            <h2>{about.title}</h2>

            <p className="about-v2-lead">
              {about.description}
            </p>

            {about.secondaryDescription && (
              <p>{about.secondaryDescription}</p>
            )}

            {(about.paragraphs || []).map(
              (paragraph, index) => (
                <p key={index}>{paragraph}</p>
              )
            )}

            <Link
              to="/services"
              className="about-v2-primary-btn"
            >
              {uiText.servicesButton || labels[8]}
              <FaArrowRight />
            </Link>
          </div>
        </section>

        {/* LOOKING FOR */}
        {(lookingFor.cards || []).length > 0 && (
          <section className="about-v2-looking">
            <div className="about-v2-container">
              <div className="about-v2-centered-heading">
                <span className="about-v2-section-tag">
                  {lookingFor.label}
                </span>

                <h2>{lookingFor.title}</h2>
                <p>{lookingFor.description}</p>
              </div>

              <div className="about-v2-looking-grid">
                {lookingFor.cards.map((item, index) => {
                  const Icon = getIcon(item.icon);

                  return (
                    <article
                      className="about-v2-looking-card"
                      key={item.id || index}
                    >
                      <div className="about-v2-looking-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="about-v2-icon">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                          />
                        ) : (
                          <Icon />
                        )}
                      </div>

                      <h3>{item.title}</h3>
                      <p>{item.description}</p>

                      {item.link && (
                        <Link
                          to={item.link}
                          className="about-v2-read-more"
                        >
                          {uiText.servicesButton || labels[9]}
                          <FaArrowRight />
                        </Link>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* SPECIALITIES */}
        {(specialities.cards || []).length > 0 && (
          <section className="about-v2-specialities about-v2-container">
            <div className="about-v2-heading-row">
              <div>
                <span className="about-v2-section-tag">
                  {specialities.label}
                </span>

                <h2>{specialities.title}</h2>
                <p>{specialities.description}</p>
              </div>

              <Link
                to="/services"
                className="about-v2-outline-btn"
              >
                {uiText.viewServicesButton || labels[10]}
                <FaArrowRight />
              </Link>
            </div>

            <div className="about-v2-speciality-grid">
              {specialities.cards.map((item, index) => {
                const Icon = getIcon(item.icon, FaStethoscope);

                return (
                  <article
                    className="about-v2-speciality-card"
                    key={item.id || index}
                  >
                    <div className="about-v2-speciality-icon">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title || ""}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";

                            const fallback =
                              event.currentTarget.nextElementSibling;

                            if (fallback) {
                              fallback.style.display = "inline-flex";
                            }
                          }}
                        />
                      ) : null}

                      <span
                        style={{
                          display: item.image
                            ? "none"
                            : "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                        aria-hidden="true"
                      >
                        <Icon />
                      </span>
                    </div>

                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.detail || item.description}</p>
                    </div>

                    <FaArrowRight className="about-v2-card-arrow" />
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* DOCTORS */}
        {(doctors.cards || []).length > 0 && (
          <section className="about-v2-doctors">
            <div className="about-v2-container">
              <div className="about-v2-centered-heading">
                <span className="about-v2-section-tag">
                  {doctors.label}
                </span>

                <h2>{doctors.title}</h2>
                <p>{doctors.description}</p>
              </div>

              <div className="about-v2-doctor-grid">
                {doctors.cards.map((doctor, index) => (
                  <article
                    className="about-v2-doctor-card"
                    key={doctor.id || index}
                  >
                    <div className="about-v2-doctor-image">
                      {doctor.image && (
                        <img
                          src={doctor.image}
                          alt={doctor.name}
                        />
                      )}

                      <span>
                        <FaUserDoctor />
                        {uiText.doctorBadge || labels[11]}
                      </span>
                    </div>

                    <div className="about-v2-doctor-info">
                      <h3>{doctor.name}</h3>

                      <p className="about-v2-doctor-specialty">
                        {doctor.specialty}
                      </p>

                      <div className="about-v2-doctor-meta">
                        {doctor.experience && (
                          <span>{doctor.experience}</span>
                        )}

                        {doctor.location && (
                          <span>{doctor.location}</span>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="about-v2-centered-action">
                <Link
                  to="/doctors"
                  className="about-v2-primary-btn"
                >
                  {uiText.doctorsButton || labels[12]}
                  <FaArrowRight />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* FEATURES */}
        {(features.cards || []).length > 0 && (
          <section className="about-v2-features about-v2-container">
            <div className="about-v2-feature-intro">
              <span className="about-v2-section-tag">
                {features.label}
              </span>

              <h2>{features.title}</h2>
              <p>{features.description}</p>
            </div>

            <div className="about-v2-feature-list">
              {features.cards.map((item, index) => {
                const Icon = getIcon(item.icon, FaCheck);

                return (
                  <div
                    className="about-v2-feature-item"
                    key={item.id || index}
                  >
                    <div className="about-v2-feature-icon">
                      <Icon />
                    </div>

                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* STATISTICS */}
        {statisticItems.length > 0 && (
          <section className="about-v2-stats">
            {statistics.title && (
              <div className="about-v2-container about-v2-centered-heading">
                <h2>{statistics.title}</h2>
              </div>
            )}

            <div className="about-v2-container about-v2-stats-grid">
              {statisticItems.map((item, index) => (
                <div
                  className="about-v2-stat"
                  key={item._id || index}
                >
                  <strong>
                    {item.number ?? item.value}
                  </strong>

                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* BLOGS */}
        {(blogs.cards || []).length > 0 && (
          <section className="about-v2-blogs about-v2-container">
            <div className="about-v2-heading-row">
              <div>
                <span className="about-v2-section-tag">
                  {blogs.label}
                </span>

                <h2>{blogs.title}</h2>
                <p>{blogs.description}</p>
              </div>

              <Link
                to="/blog"
                className="about-v2-outline-btn"
              >
                {uiText.articlesButton || labels[13]}
                <FaArrowRight />
              </Link>
            </div>

            <div className="about-v2-blog-grid">
              {blogs.cards.map((blog, index) => (
                <article
                  className="about-v2-blog-card"
                  key={blog.id || index}
                >
                  <div className="about-v2-blog-image">
                    {blog.image && (
                      <img
                        src={blog.image}
                        alt={blog.title}
                      />
                    )}
                  </div>

                  <div className="about-v2-blog-content">
                    <div className="about-v2-blog-meta">
                      <span>{blog.category}</span>
                      <small>{blog.date}</small>
                    </div>

                    <h3>{blog.title}</h3>
                    <p>{blog.description}</p>

                    <Link
                      to={blog.link || "/blog"}
                      className="about-v2-read-more"
                    >
                      {uiText.readArticleButton || labels[14]}
                      <FaArrowRight />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* CTA */}
        {closing && (
          <section className="about-v2-cta-wrap about-v2-container">
            <div className="about-v2-cta">
              <div className="about-v2-cta-decoration" />

              <div className="about-v2-cta-copy">
                <span>
                  {uiText.ctaEyebrow || labels[15]}
                </span>

                <h2>{closing.title}</h2>
                <p>{closing.description}</p>
              </div>

              <Link
                to={closing.buttonLink || "/appointments"}
                className="about-v2-cta-btn"
              >
                {closing.buttonText || labels[16]}
                <FaArrowRight />
              </Link>
            </div>
          </section>
        )}
      </main>
    </PageShell>
  );
}

export default About;