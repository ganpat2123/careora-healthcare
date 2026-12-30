
import { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaBone,
  FaBrain,
  FaCalendarCheck,
  FaChevronLeft,
  FaChevronRight,
  FaComments,
  FaEye,
  FaFlask,
  FaHeartPulse,
  FaHospital,
  FaHouse,
  FaMicroscope,
  FaPills,
  FaQuoteLeft,
  FaStethoscope,
  FaTooth,
  FaUserDoctor,
  FaVideo,
} from "react-icons/fa6";

import SectionHeading from "./SectionHeading.jsx";

const icons = {
  bone: FaBone,
  brain: FaBrain,
  calendar: FaCalendarCheck,
  comments: FaComments,
  eye: FaEye,
  flask: FaFlask,
  heart: FaHeartPulse,
  hospital: FaHospital,
  house: FaHouse,
  microscope: FaMicroscope,
  pills: FaPills,
  stethoscope: FaStethoscope,
  tooth: FaTooth,
  doctor: FaUserDoctor,
  video: FaVideo,
  cardiology: FaHeartPulse,
  gastroenterology: FaStethoscope,
  gynaecology: FaHeartPulse,
};

function getPriority(title = "") {
  const value = String(title)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // 1. Cardiology / Heart Care
  if (
    value.includes("cardiology") ||
    value.includes("cardiac") ||
    value.includes("cardio") ||
    value.includes("heart care") ||
    value === "heart"
  ) {
    return 0;
  }

  // 2. Gastroenterology
  if (
    value.includes("gastroenterology") ||
    value.includes("gastro") ||
    value.includes("digestive") ||
    value.includes("stomach")
  ) {
    return 1;
  }

  // 3. Gynaecology
  if (
    value.includes("gynaecology") ||
    value.includes("gynecology") ||
    value.includes("gynaec") ||
    value.includes("gynec") ||
    value.includes("obstetric") ||
    value.includes("women health")
  ) {
    return 2;
  }

  return 3;
}

function sortByPriority(
  items = [],
  getTitle = (item) => item.title
) {
  if (!Array.isArray(items)) return [];

  return items
    .map((item, index) => ({
      item,
      index,
      priority: getPriority(
        getTitle(item) ||
        item.name ||
        item.speciality ||
        item.department?.name ||
        ""
      ),
    }))
    .sort(
      (a, b) =>
        a.priority - b.priority || a.index - b.index
    )
    .map(({ item }) => item);
}

function DynamicHeading({ content }) {
  return (
    <SectionHeading
      eyebrow={content?.eyebrow}
      title={content?.title}
      accent={content?.accent}
      description={content?.description}
      centered={content?.centered}
    />
  );
}

function DynamicIcon({ name, ...props }) {
  const Icon = icons[String(name || "").toLowerCase()];
  return Icon ? <Icon {...props} /> : null;
}

// SERVICES
export function ServicesSection({ content }) {
  if (!content) return null;

  const services = sortByPriority(
    content.cards || [],
    (item) => item.title || item.name
  );

  return (
    <section className="section-padding services-section" id="services">
      <div className="container">
        <div className="services-heading-band" data-reveal>
          <div className="services-intro">
            <p className="eyebrow">{content.eyebrow}</p>

            <h2>
              {content.title}
              <br />
              <span>{content.accent}</span>
            </h2>
          </div>

          <div className="services-heading-copy">
            <p>{content.description}</p>

            <a
              className="text-link"
              href={content.actionHref || "/services"}
            >
              {content.actionLabel || "Explore All Services"}
              <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="services-index">
          {services.map((service, index) => {
            const priority = getPriority(
              service.title || service.name
            );

            return (
              <a
                className={`service-card ${
                  priority < 3
                    ? `service-card-priority-${priority + 1}`
                    : ""
                }`}
                href={service.href || "/services"}
                key={
                  service._id ||
                  service.title ||
                  service.name ||
                  index
                }
                data-reveal
              >
                <span className="service-card-top">
                  <span className="service-number">
                    {service.number ||
                      String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="service-icon">
                    <DynamicIcon
                      name={service.icon}
                      aria-hidden="true"
                    />
                  </span>
                </span>

                <h3>{service.title || service.name}</h3>
                <p>{service.description}</p>

                <span className="service-card-link">
                  {service.linkLabel || "Explore Service"}
                  <FaArrowRight aria-hidden="true" />
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// SPECIALITIES
export function SpecialitiesSection({ content }) {
  if (!content) return null;

  const cards = sortByPriority(
    content.cards || [],
    (item) => item.title || item.name
  );

  return (
    <section
      className="section-padding specialities-section"
      id="specialities"
    >
      <div className="container">
        <DynamicHeading content={content} />

        <div className="speciality-map">
          {cards.map((item, index) => {
            const priority = getPriority(
              item.title || item.name
            );

            return (
              <a
                className={`speciality-node ${
                  priority < 3
                    ? `speciality-node-priority-${priority + 1}`
                    : ""
                }`}
                href={item.href || "/specialities"}
                key={
                  item._id ||
                  item.title ||
                  item.name ||
                  index
                }
                data-reveal
              >
                <span
                  className={`speciality-orbit speciality-orbit-${index + 1}`}
                >
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.imageAlt || item.title || ""}
                      loading="lazy"
                    />
                  )}

                  <span className="speciality-number">
                    {item.number ||
                      String(index + 1).padStart(2, "0")}
                  </span>

                  <span className="speciality-icon">
                    <DynamicIcon
                      name={item.icon}
                      aria-hidden="true"
                    />
                  </span>
                </span>

                <span className="speciality-copy">
                  <strong>{item.title || item.name}</strong>
                  <small>{item.detail || item.description}</small>
                </span>

                <FaArrowRight
                  className="speciality-arrow"
                  aria-hidden="true"
                />
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// WHY CHOOSE US
export function WhyChooseSection({ content }) {
  if (!content) return null;

  return (
    <section className="approach-section" id="about">
      <div className="container">
        <div className="about-layout">
          <figure className="about-visual" data-reveal>
            {content.imageUrl && (
              <img
                src={content.imageUrl}
                alt={content.imageAlt || ""}
                loading="lazy"
              />
            )}

            <figcaption className="about-image-note">
              <span>{content.imageNote}</span>

              <strong>
                {content.imageStatement}
                <br />
                {content.imageAccent}
              </strong>
            </figcaption>

            <span className="about-image-index">
              {content.imageLabel}
            </span>
          </figure>

          <div className="about-copy" data-reveal>
            <p className="eyebrow">{content.eyebrow}</p>

            <h2>
              {content.title}
              <br />
              <span>{content.accent}</span>
            </h2>

            <p className="about-description">
              {content.description}
            </p>

            <div className="approach-values">
              {(content.values || []).map((value, index) => (
                <article
                  className={`approach-value approach-value-${index + 1}`}
                  key={value._id || value.title || index}
                >
                  <span className="approach-value-icon">
                    <DynamicIcon
                      name={value.icon}
                      aria-hidden="true"
                    />
                  </span>

                  <span>
                    <strong>{value.title}</strong>
                    <small>{value.description}</small>
                  </span>
                </article>
              ))}
            </div>

            <a
              className="text-link"
              href={content.linkHref || "/about"}
            >
              {content.linkLabel || "Learn More"}
              <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// HOW IT WORKS
export function HowItWorksSection({ content }) {
  if (!content) return null;

  return (
    <section
      className="section-padding process-section"
      id="how-it-works"
    >
      <div className="container">
        <DynamicHeading content={content} />

        <div className="process-track">
          {(content.steps || []).map((step, index) => (
            <article
              className="process-step"
              key={step._id || step.number || index}
              data-reveal
            >
              <span className="process-step-number">
                {step.number || String(index + 1).padStart(2, "0")}
              </span>

              <span className="process-step-icon">
                <DynamicIcon
                  name={step.icon}
                  aria-hidden="true"
                />
              </span>

              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// TESTIMONIALS
export function TestimonialsSection({ content }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const testimonials = Array.isArray(content?.cards)
    ? content.cards
    : [];

  const activeTestimonial = testimonials[activeIndex];

  const otherTestimonials = testimonials
    .map((testimonial, index) => ({
      ...testimonial,
      index,
    }))
    .filter(
      (testimonial) => testimonial.index !== activeIndex
    );

  useEffect(() => {
    setActiveIndex(0);
  }, [testimonials.length]);

  const showTestimonial = (index) => {
    if (!testimonials.length) return;

    setActiveIndex(
      (index + testimonials.length) % testimonials.length
    );
  };

  return (
    <section
      className="section-padding testimonials-section"
      id="testimonials"
    >
      <div className="container">
        <DynamicHeading content={content} />

        {activeTestimonial ? (
        <div className="testimonial-story-layout">
          <article
            className="testimonial-feature"
            aria-live="polite"
            data-reveal
            key={activeIndex}
          >
            <FaQuoteLeft
              className="testimonial-quote-icon"
              aria-hidden="true"
            />

            <blockquote>
              {activeTestimonial.quote}
            </blockquote>

            <div className="testimonial-person">
              {activeTestimonial.imageUrl && (
                <img
                  src={activeTestimonial.imageUrl}
                  alt={activeTestimonial.imageAlt || ""}
                  loading="lazy"
                />
              )}

              <span>
                <strong>{activeTestimonial.name}</strong>
                <small>{activeTestimonial.detail}</small>
              </span>
            </div>
          </article>

          <div className="testimonial-notes">
            {otherTestimonials.map((testimonial) => (
              <button
                className="testimonial-note"
                key={
                  testimonial._id ||
                  testimonial.name ||
                  testimonial.index
                }
                type="button"
                aria-pressed={false}
                onClick={() =>
                  showTestimonial(testimonial.index)
                }
              >
                <span className="testimonial-note-index">
                  {testimonial.number ||
                    String(testimonial.index + 1).padStart(2, "0")}
                </span>

                <span className="testimonial-note-copy">
                  <p>“{testimonial.quote}”</p>
                  <strong>{testimonial.name}</strong>
                  <small>{testimonial.detail}</small>
                </span>

                <FaArrowRight
                  className="testimonial-note-arrow"
                  aria-hidden="true"
                />
              </button>
            ))}

            <div
              className="testimonial-slider-controls"
              aria-label="Testimonial controls"
            >
              <button
                type="button"
                onClick={() =>
                  showTestimonial(activeIndex - 1)
                }
                aria-label="Previous testimonial"
              >
                <FaChevronLeft aria-hidden="true" />
              </button>

              <span aria-live="polite">
                {String(activeIndex + 1).padStart(2, "0")}
                {" "}
                <i>/</i>
                {" "}
                {String(testimonials.length).padStart(2, "0")}
              </span>

              <button
                type="button"
                onClick={() =>
                  showTestimonial(activeIndex + 1)
                }
                aria-label="Next testimonial"
              >
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        ) : (
          <div className="testimonial-empty-state" data-reveal>
            <span className="testimonial-empty-mark"><FaHeartPulse aria-hidden="true" /></span>
            <div>
              <strong>Every patient story deserves to be heard.</strong>
              <p>Verified experiences will appear here when patients choose to share them with permission.</p>
              <a href="/patient-stories">Explore patient stories <FaArrowRight aria-hidden="true" /></a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

// STATISTICS
export function StatisticsSection({ content }) {
  if (!content) return null;

  return (
    <section
      className="statistics-section"
      aria-label={content.ariaLabel}
    >
      <div className="container">
        <div className="statistics-layout">
          {(content.cards || []).map((statistic, index) => (
            <div
              className="statistic-item"
              key={statistic._id || statistic.label || index}
              data-reveal
            >
              <span className="statistic-index">
                {statistic.number ||
                  String(index + 1).padStart(2, "0")}
              </span>

              <DynamicIcon
                name={statistic.icon}
                className="statistic-icon"
                aria-hidden="true"
              />

              <AnimatedCounter
                value={Number(statistic.value) || 0}
                label={statistic.label}
              />

              <span>{statistic.label}</span>
            </div>
          ))}
        </div>

        <p className="statistics-note">{content.note}</p>
      </div>
    </section>
  );
}

function AnimatedCounter({ value, label }) {
  const [displayValue, setDisplayValue] = useState(0);
  const counterRef = useRef(null);

  useEffect(() => {
    const element = counterRef.current;
    if (!element) return undefined;

    if (!("IntersectionObserver" in window)) {
      setDisplayValue(value);
      return undefined;
    }

    let frameId = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;

        observer.disconnect();

        if (
          window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          setDisplayValue(value);
          return;
        }

        const startTime = performance.now();
        const duration = 950;

        const animate = (now) => {
          const progress = Math.min(
            (now - startTime) / duration,
            1
          );

          setDisplayValue(
            Math.round(value * (1 - (1 - progress) ** 3))
          );

          if (progress < 1) {
            frameId = window.requestAnimationFrame(animate);
          }
        };

        frameId = window.requestAnimationFrame(animate);
      },
      { threshold: 0.6 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
    };
  }, [value]);

  return (
    <strong
      ref={counterRef}
      aria-label={`${value} ${label || ""}`}
    >
      {displayValue}
    </strong>
  );
}

// FAQ
export function FaqSection({ content }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!content) return null;

  return (
    <section className="section-padding faq-section" id="faq">
      <div className="container faq-layout">
        <div data-reveal>
          <DynamicHeading content={content} />

          <a
            className="faq-contact-link"
            href={content.contactHref || "/contact"}
          >
            {content.contactLabel || "Contact Us"}
            <span>→</span>
          </a>
        </div>

        <div className="faq-accordion" data-reveal>
          {(content.items || []).map((faq, index) => {
            const expanded = openIndex === index;
            const panelId = `faq-panel-${index}`;

            return (
              <div
                className="faq-item"
                key={faq._id || faq.question || index}
              >
                <h3>
                  <button
                    className="faq-question"
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenIndex(expanded ? -1 : index)
                    }
                  >
                    <span>{faq.question}</span>

                    <span
                      className="faq-toggle"
                      aria-hidden="true"
                    >
                      {expanded ? "−" : "+"}
                    </span>
                  </button>
                </h3>

                <div
                  className="faq-answer"
                  id={panelId}
                  hidden={!expanded}
                >
                  <p>{faq.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// HEALTH NOTES
export function BlogSection({ content }) {
  if (!content) return null;

  return (
    <section className="section-padding blog-section" id="blog">
      <div className="container">
        <DynamicHeading content={content} />

        <div className="health-notes">
          {(content.articles || []).map((article, index) => (
            <article
              className="health-note"
              key={article._id || article.title || index}
              data-reveal
            >
              <a
                className="health-note-image"
                href={article.href || "/blog"}
                aria-label={article.linkLabel || article.title}
              >
                {article.imageUrl && (
                  <img
                    src={article.imageUrl}
                    alt={article.imageAlt || ""}
                    loading="lazy"
                  />
                )}
              </a>

              <div className="health-note-copy">
                <p className="blog-date">
                  {article.category}
                  {article.date && (
                    <>
                      <span> · </span>
                      {article.date}
                    </>
                  )}
                </p>

                <h3>
                  <a href={article.href || "/blog"}>
                    {article.title}
                  </a>
                </h3>

                <p>{article.description}</p>

                {article.more && (
                  <details className="blog-read-more">
                    <summary>
                      {article.moreLabel || "Read More"}
                      <FaArrowRight aria-hidden="true" />
                    </summary>

                    <p>{article.more}</p>
                  </details>
                )}
              </div>
            </article>
          ))}
        </div>

        {content.note && (
          <p className="sample-note">{content.note}</p>
        )}
      </div>
    </section>
  );
}

// APPOINTMENT CTA
export function AppointmentCtaSection({ content, onBook }) {
  if (!content) return null;

  return (
    <section className="appointment-cta-section">
      <div className="container">
        <div className="appointment-cta-panel" data-reveal>
          <div>
            <p className="eyebrow">{content.eyebrow}</p>

            <h2>
              {content.title}
              {" "}
              <span>{content.accent}</span>
            </h2>

            <p>{content.description}</p>
          </div>

          <button
            className="btn btn-primary-custom"
            type="button"
            onClick={onBook}
          >
            {content.buttonLabel || "Book Appointment"}
            <FaArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
