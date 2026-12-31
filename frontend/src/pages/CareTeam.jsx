
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaArrowRight,
  FaHeartPulse,
  FaUserDoctor,
  FaUsers,
  FaStethoscope,
  FaHandHoldingHeart,
  FaShieldHeart,
  FaComments,
  FaClipboardCheck,
  FaCalendarCheck,
  FaHospital,
  FaCheck } from
"react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import careTeamDefaultContent from "../data/careTeamDefaultContent.js";
import { getCareTeamPage } from "../services/careTeamPageService.js";

import "./care-team.css";

const teamIconMap = {
  "user-doctor": FaUserDoctor,
  "hand-holding-heart": FaHandHoldingHeart,
  hospital: FaHospital,
  "heart-pulse": FaHeartPulse,
  "shield-heart": FaShieldHeart,
  users: FaUsers,
  comments: FaComments,
  "clipboard-check": FaClipboardCheck,
  "calendar-check": FaCalendarCheck
};

function TeamIcon({ name }) {
  const Icon = teamIconMap[name];
  return Icon ? <Icon /> : null;
}

function mergeCareTeamContent(existing, updates) {
  if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
    return existing;
  }

  return Object.entries(updates).reduce((result, [key, value]) => {
    const current = existing?.[key];
    result[key] = value && typeof value === "object" && !Array.isArray(value) ?
    mergeCareTeamContent(current || {}, value) :
    value;
    return result;
  }, { ...(existing || {}) });
}

export default function CareTeam() {
  const { t } = useTranslation();
  const [content, setContent] = useState(careTeamDefaultContent);

  useEffect(() => {
    let active = true;

    const loadContent = async () => {
      try {
        const data = await getCareTeamPage();
        if (active && data) {
          setContent(mergeCareTeamContent(careTeamDefaultContent, data));
        }
      } catch {

        // Keep the existing page content when the optional record is not initialized.
      }};

    loadContent();
    const refreshTimer = window.setInterval(loadContent, 30000);
    window.addEventListener("focus", loadContent);

    return () => {
      active = false;
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", loadContent);
    };
  }, []);

  const teamDepartments = content.departments?.items || [];
  const teamValues = content.values?.items || [];
  const careSteps = content.approach?.steps || [];

  return (
    <>
      <SiteHeader />

      <main className="care-team-page">
        {/* HERO */}
        <section className="ct-hero">
          <div className="ct-container">
            <div className="ct-hero-grid">
              <div className="ct-hero-content">
                <span className="ct-eyebrow">
                  <span />
                  {content.hero.eyebrow}
                </span>

                <h1>
                  {content.hero.titleStart}{" "}
                  <em>{content.hero.titleEmphasis}</em>
                </h1>

                <p>{content.hero.description}</p>

                <div className="ct-hero-actions">
                  <a href="#our-team" className="ct-primary-btn">
                    {content.hero.primaryLabel} <FaArrowRight />
                  </a>

                  <Link to="/appointments" className="ct-outline-btn">{t("Get In Touch")}

                  </Link>
                </div>

                <div className="ct-hero-note">
                  <span className="ct-note-icon">
                    <FaHeartPulse />
                  </span>

                  <div>
                    <strong>{content.hero.noteTitle}</strong>
                    <span>{content.hero.noteDescription}</span>
                  </div>
                </div>
              </div>

              <div className="ct-hero-visual">
                <img
                  src={content.hero.image}
                  alt={content.hero.imageAlt || ""}
                />

                <div className="ct-hero-image-label">
                  <span><FaUsers /></span>
                  <div>
                    <strong>{content.hero.imageLabel}</strong>
                    <small>{content.hero.imageLabelDescription}</small>
                  </div>
                </div>

                <div className="ct-hero-decoration" />
              </div>
            </div>
          </div>
        </section>

        {/* INTRODUCTION */}
        <section className="ct-introduction">
          <div className="ct-container">
            <div className="ct-intro-grid">
              <div>
                <span className="ct-eyebrow">
                  {content.introduction.eyebrow}
                </span>

                <h2>
                  {content.introduction.title}
                </h2>
              </div>

              <div className="ct-intro-copy">
                {(content.introduction.paragraphs || []).map((paragraph, index) =>
                <p key={index}>{paragraph}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* TEAM DEPARTMENTS */}
        <section className="ct-departments" id="our-team">
          <div className="ct-container">
            <div className="ct-section-heading">
              <div>
                <span className="ct-eyebrow">
                  {content.departments.eyebrow}
                </span>

                <h2>
                  {content.departments.titleStart}{" "}<em>{content.departments.titleEmphasis}</em>
                </h2>

                <p>{content.departments.description}</p>
              </div>
            </div>

            <div className="ct-department-grid">
              {teamDepartments.map((department) =>
              <article
                className="ct-department-card"
                key={department.number}
              >
                  <div className="ct-department-image">
                    <img
                    src={department.image}
                    alt={department.imageAlt || department.title}
                    loading="lazy"
                  />

                    <span className="ct-department-number">
                      {department.number}
                    </span>
                  </div>

                  <div className="ct-department-content">
                    <div className="ct-department-meta">
                      <span><TeamIcon name={department.icon} /></span>
                      <small>{department.tag}</small>
                    </div>

                    <h3>{department.title}</h3>

                    <p>{department.description}</p>
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* COLLABORATION */}
        <section className="ct-collaboration">
          <div className="ct-container">
            <div className="ct-collaboration-grid">
              <div className="ct-collaboration-image">
                <img
                  src={content.collaboration.image}
                  alt={content.collaboration.imageAlt || ""}
                  loading="lazy"
                />

                <div className="ct-image-caption">
                  <FaUsers />
                  <span>
                    {content.collaboration.caption}
                  </span>
                </div>
              </div>

              <div className="ct-collaboration-content">
                <span className="ct-eyebrow">
                  {content.collaboration.eyebrow}
                </span>

                <h2>{content.collaboration.title}</h2>

                <p>{content.collaboration.description}</p>

                <ul>
                  {(content.collaboration.bullets || []).map((bullet, index) =>
                  <li key={index}><FaCheck />{bullet}</li>
                  )}
                </ul>

                <Link
                  to={content.collaboration.linkUrl}
                  className="ct-text-link"
                >
                  {content.collaboration.linkLabel} <FaArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* TEAM VALUES */}
        <section className="ct-values">
          <div className="ct-container">
            <div className="ct-section-heading ct-center-heading">
              <span className="ct-eyebrow">
                {content.values.eyebrow}
              </span>

              <h2>
                {content.values.titleStart}{" "}<em>{content.values.titleEmphasis}</em>
              </h2>

              <p>
                {content.values.description}
              </p>
            </div>

            <div className="ct-values-grid">
              {teamValues.map((value, index) =>
              <article className="ct-value-card" key={value.title}>
                  <span className="ct-value-number">
                    0{index + 1}
                  </span>

                  <div className="ct-value-icon"><TeamIcon name={value.icon} /></div>

                  <h3>{value.title}</h3>
                  <p>{value.description}</p>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* CARE APPROACH */}
        <section className="ct-approach">
          <div className="ct-container">
            <div className="ct-section-heading">
              <span className="ct-eyebrow">
                {content.approach.eyebrow}
              </span>

              <h2>{content.approach.titleStart}{" "}<em>{content.approach.titleEmphasis}</em></h2>

              <p>{content.approach.description}</p>
            </div>

            <div className="ct-steps-grid">
              {careSteps.map((step) =>
              <article className="ct-step-card" key={step.number}>
                  <div className="ct-step-top">
                    <span>{step.number}</span>
                    <div><TeamIcon name={step.icon} /></div>
                  </div>

                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="ct-cta">
          <div className="ct-container">
            <div className="ct-cta-inner">
              <div>
                <span className="ct-eyebrow">
                  {content.cta.eyebrow}
                </span>

                <h2>{content.cta.title}</h2>

                <p>{content.cta.description}</p>
              </div>

              <div className="ct-cta-actions">
                <Link
                  to={content.cta.primaryUrl}
                  className="ct-cta-primary"
                >
                  {content.cta.primaryLabel} <FaArrowRight />
                </Link>

                <Link
                  to={content.cta.secondaryUrl}
                  className="ct-cta-secondary"
                >
                  {content.cta.secondaryLabel}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>);

}