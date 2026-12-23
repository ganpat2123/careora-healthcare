import { useEffect, useRef, useState } from "react";
import {
  FaArrowRight,
  FaChevronLeft,
  FaChevronRight,
  FaQuoteLeft,
} from "react-icons/fa6";
import {
  articles,
  benefits,
  faqs,
  services,
  specialities,
  statistics,
  steps,
  testimonials,
} from "../data/siteData.js";
import SectionHeading from "./SectionHeading.jsx";

export function ServicesSection() {
  return (
    <section className="section-padding services-section" id="services">
      <div className="container">
        <div className="services-heading-band" data-reveal>
          <div className="services-intro">
            <p className="eyebrow">CARE THAT CONNECTS</p>
            <h2>Care for every<br /><span>part of your life.</span></h2>
          </div>
          <div className="services-heading-copy">
            <p>From a quick question to ongoing support, find the kind of care that meets you where you are.</p>
            <a className="text-link" href="#how-it-works">See how Careora works <FaArrowRight aria-hidden="true" /></a>
          </div>
        </div>
        <div className="services-index">
          {services.map(({ title, description, Icon }, index) => (
            <a className="service-card" href={title === "Appointments" ? "#doctors" : "#how-it-works"} key={title} data-reveal>
              <span className="service-card-top">
                <span className="service-number">0{index + 1}</span>
                <span className="service-icon"><Icon aria-hidden="true" /></span>
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
              <span className="service-card-link">Explore <FaArrowRight aria-hidden="true" /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SpecialitiesSection() {
  return (
    <section className="section-padding specialities-section" id="specialities">
      <div className="container">
        <SectionHeading
          eyebrow="EXPLORE THE PRACTICE"
          title="Many kinds of care."
          accent="One place to start."
          description="Find focused support from clinicians who understand your needs and make room for your questions."
        />
        <div className="speciality-map">
          {specialities.map(({ title, detail, Icon, image }, index) => (
            <a className="speciality-node" href="#doctors" key={title} data-reveal>
              <span className={`speciality-orbit speciality-orbit-${index + 1}`}>
                <img src={image} alt="" loading="lazy" />
                <span className="speciality-number">0{index + 1}</span>
                <span className="speciality-icon"><Icon aria-hidden="true" /></span>
              </span>
              <span className="speciality-copy"><strong>{title}</strong><small>{detail}</small></span>
              <FaArrowRight className="speciality-arrow" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function WhyChooseSection() {
  return (
    <section className="approach-section" id="about">
      <div className="container">
        <div className="about-layout">
          <figure className="about-visual" data-reveal>
            <img src="https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1100&q=88" alt="A clinician talking through a care plan with a patient" loading="lazy" />
            <figcaption className="about-image-note"><span>Care, without the rush</span><strong>Time to listen.<br />Space to choose.</strong></figcaption>
            <span className="about-image-index">CAREORA / PEOPLE FIRST</span>
          </figure>
          <div className="about-copy" data-reveal>
            <p className="eyebrow">A DIFFERENT KIND OF CARE</p>
            <h2>You're more than<br /><span>a list of symptoms.</span></h2>
            <p className="about-description">Careora brings people and care options together around what matters to you. No noise, no pressure—just a clearer way to move forward.</p>
            <div className="approach-values">
              {benefits.map(({ title, description, Icon }, index) => (
                <article className={`approach-value approach-value-${index + 1}`} key={title}>
                  <span className="approach-value-icon"><Icon aria-hidden="true" /></span>
                  <span><strong>{title}</strong><small>{description}</small></span>
                </article>
              ))}
            </div>
            <a className="text-link" href="#how-it-works">Get to know our approach <FaArrowRight aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section className="section-padding process-section" id="how-it-works">
      <div className="container">
        <SectionHeading
          eyebrow="A SIMPLE WAY THROUGH"
          title="One clear step"
          accent="at a time."
          centered
          description="A few simple steps can make getting care feel much more manageable."
        />
        <div className="process-track">
          {steps.map(({ number, title, description, Icon }) => (
            <article className="process-step" key={number} data-reveal>
              <span className="process-step-number">{number}</span>
              <span className="process-step-icon"><Icon aria-hidden="true" /></span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeTestimonial = testimonials[activeIndex];
  const otherTestimonials = testimonials
    .map((testimonial, index) => ({ ...testimonial, index }))
    .filter((testimonial) => testimonial.index !== activeIndex);

  const showTestimonial = (index) => {
    setActiveIndex((index + testimonials.length) % testimonials.length);
  };

  return (
    <section className="section-padding testimonials-section" id="testimonials">
      <div className="container">
        <SectionHeading
          eyebrow="KIND WORDS, REAL PEOPLE"
          title="Care, in their"
          accent="own words."
          description="Illustrative perspectives on the kind of thoughtful, clear care Careora is designed to support."
        />
        <div className="testimonial-story-layout">
          <article className="testimonial-feature" aria-live="polite" data-reveal key={activeIndex}>
            <FaQuoteLeft className="testimonial-quote-icon" aria-hidden="true" />
            <blockquote>{activeTestimonial.quote}</blockquote>
            <div className="testimonial-person">
              <img src={activeTestimonial.image} alt="" loading="lazy" />
              <span><strong>{activeTestimonial.name}</strong><small>{activeTestimonial.detail}</small></span>
            </div>
          </article>
          <div className="testimonial-notes">
            {otherTestimonials.map((testimonial) => (
              <button
                className="testimonial-note"
                key={testimonial.name}
                type="button"
                aria-pressed={false}
                onClick={() => showTestimonial(testimonial.index)}
              >
                <span className="testimonial-note-index">0{testimonial.index + 1}</span>
                <span className="testimonial-note-copy">
                  <p>“{testimonial.quote}”</p>
                  <strong>{testimonial.name}</strong>
                  <small>{testimonial.detail}</small>
                </span>
                <FaArrowRight className="testimonial-note-arrow" aria-hidden="true" />
              </button>
            ))}
            <div className="testimonial-slider-controls" aria-label="Testimonial controls">
              <button type="button" onClick={() => showTestimonial(activeIndex - 1)} aria-label="Previous testimonial">
                <FaChevronLeft aria-hidden="true" />
              </button>
              <span aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} <i>/</i> {String(testimonials.length).padStart(2, "0")}</span>
              <button type="button" onClick={() => showTestimonial(activeIndex + 1)} aria-label="Next testimonial">
                <FaChevronRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <p className="sample-note">Illustrative testimonials for design preview; these are not verified patient statements.</p>
      </div>
    </section>
  );
}

export function StatisticsSection() {
  return (
    <section className="statistics-section" aria-label="Careora at a glance">
      <div className="container">
        <div className="statistics-layout">
          {statistics.map(({ value, label, Icon }, index) => (
            <div className="statistic-item" key={label} data-reveal>
              <span className="statistic-index">0{index + 1}</span>
              <Icon className="statistic-icon" aria-hidden="true" />
              <AnimatedCounter value={value} label={label} />
              <span>{label}</span>
            </div>
          ))}
        </div>
        <p className="statistics-note">Counts reflect the example directory on this page, not organization-wide figures.</p>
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
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setDisplayValue(value);
        return;
      }

      const startTime = performance.now();
      const duration = 950;
      const animate = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const easedProgress = 1 - ((1 - progress) ** 3);
        setDisplayValue(Math.round(value * easedProgress));
        if (progress < 1) frameId = window.requestAnimationFrame(animate);
      };
      frameId = window.requestAnimationFrame(animate);
    }, { threshold: 0.6 });

    observer.observe(element);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frameId);
    };
  }, [value]);

  return <strong ref={counterRef} aria-label={`${value} ${label}`}>{displayValue}</strong>;
}

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="section-padding faq-section" id="faq">
      <div className="container faq-layout">
        <div data-reveal>
          <SectionHeading
            eyebrow="GOOD TO KNOW"
            title="Questions, answered."
            description="A few helpful details to make getting started feel straightforward."
          />
          <a className="faq-contact-link" href="#contact">Still have questions? Get in touch <span>→</span></a>
        </div>
        <div className="faq-accordion" data-reveal>
          {faqs.map((faq, index) => {
            const expanded = openIndex === index;
            const panelId = `faq-panel-${index}`;
            return (
              <div className="faq-item" key={faq.question}>
                <h3>
                  <button
                    className="faq-question"
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(expanded ? -1 : index)}
                  >
                    <span>{faq.question}</span><span className="faq-toggle" aria-hidden="true">{expanded ? "−" : "+"}</span>
                  </button>
                </h3>
                <div className="faq-answer" id={panelId} hidden={!expanded}>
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

export function BlogSection() {
  return (
    <section className="section-padding blog-section" id="blog">
      <div className="container">
        <SectionHeading
          eyebrow="NOTES FOR EVERYDAY HEALTH"
          title="Small notes for"
          accent="the bigger picture."
          description="Thoughtful perspectives to help you feel informed and ready for your next conversation."
        />
        <div className="health-notes">
          {articles.map((article) => (
            <article className="health-note" key={article.title} data-reveal>
              <a className="health-note-image" href="#contact" aria-label={`Read ${article.title}`}>
                <img src={article.image} alt="" loading="lazy" />
              </a>
              <div className="health-note-copy">
                <p className="blog-date">{article.category} <span>·</span> {article.date}</p>
                <h3><a href="#contact">{article.title}</a></h3>
                <p>{article.description}</p>
                <details className="blog-read-more">
                  <summary>Read note <FaArrowRight aria-hidden="true" /></summary>
                  <p>{article.more}</p>
                </details>
              </div>
              </article>
            ))}
        </div>
        <p className="sample-note">Illustrative article previews for the Careora design concept.</p>
      </div>
    </section>
  );
}

export function AppointmentCtaSection({ onBook }) {
  return (
    <section className="appointment-cta-section">
      <div className="container">
        <div className="appointment-cta-panel" data-reveal>
          <div>
            <p className="eyebrow">YOUR HEALTH, YOUR NEXT STEP</p>
            <h2>Ready to find care that <span>feels right?</span></h2>
            <p>Tell us what you need. We’ll help you take it one step at a time.</p>
          </div>
          <button className="btn btn-primary-custom" type="button" onClick={onBook}>
            Book an appointment <FaArrowRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
