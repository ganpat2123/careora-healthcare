
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    getAboutPage()
      .then((data) => {
        if (active) setContent(data);
      })
      .catch((err) => {
        console.error("About Page API Error:", err);
        if (active) {
          setError(
            err.response?.data?.message ||
            "Unable to load About page content."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <PageShell variant="bundelkhand-about">
        <Loader />
      </PageShell>
    );
  }

  if (error || !content) {
    return (
      <PageShell variant="bundelkhand-about">
        <div className="about-v2-error">
          {error || "Content not available."}
        </div>
      </PageShell>
    );
  }

  const hero = content.hero || {};
  const about = content.about || {};
  const lookingFor = content.lookingFor || {};
  const specialities = content.specialities || {};
  const doctors = content.doctors || {};
  const features = content.features || {};
  const statistics = content.statistics || {};
  const blogs = content.blogs || {};
  const closing = content.closing || {};
  const uiText = content.uiText || {};

  const statisticItems = Array.isArray(statistics)
    ? statistics
    : statistics.items || [];

  const getIcon = (name, fallback = FaHeartPulse) =>
    iconMap[name] || fallback;

  return (
    <PageShell variant="bundelkhand-about">
      <main className="about-v2">

        {/* HERO */}
        <section className="about-v2-hero">
          <div className="about-v2-hero-bg" />

          <div className="about-v2-container about-v2-hero-grid">
            <div className="about-v2-hero-copy">
              <span className="about-v2-eyebrow">
                <FaHeartPulse /> {hero.subtitle}
              </span>

              <h1>{hero.title}</h1>
              <p>{hero.description}</p>

              <div className="about-v2-hero-actions">
                <Link to="/doctors" className="about-v2-primary-btn">
                  {uiText.heroDoctorsButton || "Meet Our Doctors"}
                  <FaArrowRight />
                </Link>

                <Link to="/contact" className="about-v2-text-link">
                  {uiText.heroContactButton || "Contact Us"}
                  <FaArrowRight />
                </Link>
              </div>

              <div className="about-v2-trust">
                <span>
                  <FaCheck />
                  {uiText.trustOne || "Patient-focused care"}
                </span>
                <span>
                  <FaCheck />
                  {uiText.trustTwo || "Experienced professionals"}
                </span>
              </div>
            </div>

            <div className="about-v2-hero-visual">
              <div className="about-v2-hero-image">
                {hero.image && (
                  <img src={hero.image} alt={hero.title || "Healthcare team"} />
                )}
              </div>

              <div className="about-v2-floating-card">
                <span className="about-v2-floating-icon">
                  <FaHeartPulse />
                </span>
                <div>
                  <strong>
                    {uiText.floatingTitle || "Care that matters"}
                  </strong>
                  <small>
                    {uiText.floatingDescription || "Your health is our priority"}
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
                <img src={about.image} alt={about.title || "About Bundelkhand Hospital"} />
              )}
            </div>

            {about.secondaryImage && (
              <div className="about-v2-story-small">
                <img src={about.secondaryImage} alt="Our healthcare services" />
              </div>
            )}

            <div className="about-v2-image-label">
              <FaShieldHeart />
              <span>
                {uiText.storyImageLabel || "Compassion in every consultation"}
              </span>
            </div>
          </div>

          <div className="about-v2-story-copy">
            <span className="about-v2-section-tag">{about.label}</span>
            <h2>{about.title}</h2>

            <p className="about-v2-lead">{about.description}</p>

            {about.secondaryDescription && (
              <p>{about.secondaryDescription}</p>
            )}

            {(about.paragraphs || []).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}

            <Link to="/services" className="about-v2-primary-btn">
              {uiText.servicesButton || "Explore Our Services"}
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
                    <article className="about-v2-looking-card" key={item.id || index}>
                      <div className="about-v2-looking-number">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="about-v2-icon">
                        {item.image ? (
                          <img src={item.image} alt={item.title} />
                        ) : (
                          <Icon />
                        )}
                      </div>

                      <h3>{item.title}</h3>
                      <p>{item.description}</p>

                      {item.link && (
                        <Link to={item.link} className="about-v2-read-more">
                          {uiText.servicesButton || "Explore"} <FaArrowRight />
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

              <Link to="/services" className="about-v2-outline-btn">
                {uiText.viewServicesButton || "View All Services"}
                <FaArrowRight />
              </Link>
            </div>

            <div className="about-v2-speciality-grid">
              {specialities.cards.map((item, index) => {
                const Icon = getIcon(item.icon, FaStethoscope);

                return (
                  <article className="about-v2-speciality-card" key={item.id || index}>
                    <div className="about-v2-speciality-icon">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                            const fallback = e.currentTarget.nextElementSibling;
                            if (fallback) fallback.style.display = "inline-flex";
                          }}
                        />
                      ) : null}
                      <span
                        style={{
                          display: item.image ? "none" : "inline-flex",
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
                  <article className="about-v2-doctor-card" key={doctor.id || index}>
                    <div className="about-v2-doctor-image">
                      {doctor.image && (
                        <img src={doctor.image} alt={doctor.name} />
                      )}

                      <span>
                        <FaUserDoctor />
                        {uiText.doctorBadge || "Bundelkhand Hospital Specialist"}
                      </span>
                    </div>

                    <div className="about-v2-doctor-info">
                      <h3>{doctor.name}</h3>
                      <p className="about-v2-doctor-specialty">
                        {doctor.specialty}
                      </p>

                      <div className="about-v2-doctor-meta">
                        {doctor.experience && <span>{doctor.experience}</span>}
                        {doctor.location && <span>{doctor.location}</span>}
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="about-v2-centered-action">
                <Link to="/doctors" className="about-v2-primary-btn">
                  {uiText.doctorsButton || "Meet All Doctors"}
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
                  <div className="about-v2-feature-item" key={item.id || index}>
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
                <div className="about-v2-stat" key={item._id || index}>
                  <strong>{item.number ?? item.value}</strong>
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
                <span className="about-v2-section-tag">{blogs.label}</span>
                <h2>{blogs.title}</h2>
                <p>{blogs.description}</p>
              </div>

              <Link to="/blog" className="about-v2-outline-btn">
                {uiText.articlesButton || "View All Articles"}
                <FaArrowRight />
              </Link>
            </div>

            <div className="about-v2-blog-grid">
              {blogs.cards.map((blog, index) => (
                <article className="about-v2-blog-card" key={blog.id || index}>
                  <div className="about-v2-blog-image">
                    {blog.image && (
                      <img src={blog.image} alt={blog.title} />
                    )}
                  </div>

                  <div className="about-v2-blog-content">
                    <div className="about-v2-blog-meta">
                      <span>{blog.category}</span>
                      <small>{blog.date}</small>
                    </div>

                    <h3>{blog.title}</h3>
                    <p>{blog.description}</p>

                    <Link to={blog.link || "/blog"} className="about-v2-read-more">
                      {uiText.readArticleButton || "Read Article"}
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
                  {uiText.ctaEyebrow || "YOUR WELLNESS, OUR COMMITMENT"}
                </span>
                <h2>{closing.title}</h2>
                <p>{closing.description}</p>
              </div>

              <Link
                to={closing.buttonLink || "/appointments"}
                className="about-v2-cta-btn"
              >
                {closing.buttonText || "Book an Appointment"}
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
