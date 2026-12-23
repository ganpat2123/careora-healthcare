import { useEffect, useRef, useState } from "react";
import { FaArrowRight, FaChevronLeft, FaChevronRight, FaLocationDot } from "react-icons/fa6";
import SectionHeading from "./SectionHeading.jsx";

function DoctorsSection({ doctors, onBook, isFiltered, onClear }) {
  const carouselRef = useRef(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollBackward, setCanScrollBackward] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  const updateCarouselState = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const firstCard = carousel.firstElementChild;
    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
    const step = firstCard ? firstCard.getBoundingClientRect().width + gap : 1;
    setActiveIndex(Math.min(doctors.length - 1, Math.max(0, Math.round(carousel.scrollLeft / step))));
    setCanScrollBackward(carousel.scrollLeft > 2);
    setCanScrollForward(carousel.scrollLeft + carousel.clientWidth < carousel.scrollWidth - 2);
  };

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) return undefined;
    carousel.scrollLeft = 0;
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(updateCarouselState);
    window.addEventListener("resize", updateCarouselState);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updateCarouselState);
    };
  }, [doctors]);

  const moveCarousel = (direction) => {
    const carousel = carouselRef.current;
    const firstCard = carousel?.firstElementChild;
    if (!carousel || !firstCard) return;
    const gap = Number.parseFloat(window.getComputedStyle(carousel).columnGap) || 0;
    const distance = firstCard.getBoundingClientRect().width + gap;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    carousel.scrollBy({ left: direction * distance, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <section className="section-padding doctors-section" id="doctors">
      <div className="container">
        {isFiltered && (
          <div className="search-results-bar" role="status">
            <span>{doctors.length} {doctors.length === 1 ? "clinician" : "clinicians"} match your search</span>
            <button type="button" onClick={onClear}>Clear filters</button>
          </div>
        )}
        {doctors.length > 0 ? (
          <>
            <SectionHeading
              eyebrow="MEET THE PEOPLE WHO CARE"
              title="A good connection"
              accent="changes everything."
              description="Explore example clinician profiles, get to know their areas of focus, and decide who you would like to meet."
            />
            <div className="doctors-carousel-toolbar" data-reveal>
              <p>Find a clinician whose approach feels right for you.</p>
              <div className="carousel-controls">
                <span aria-live="polite">
                  {String(activeIndex + 1).padStart(2, "0")} <i>/</i> {String(doctors.length).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label="Previous clinicians"
                  disabled={!canScrollBackward}
                  onClick={() => moveCarousel(-1)}
                >
                  <FaChevronLeft aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next clinicians"
                  disabled={!canScrollForward}
                  onClick={() => moveCarousel(1)}
                >
                  <FaChevronRight aria-hidden="true" />
                </button>
              </div>
            </div>
            <div
              className="care-team-gallery"
              ref={carouselRef}
              role="region"
              aria-label="Clinician profiles"
              aria-roledescription="carousel"
              tabIndex="0"
              onScroll={updateCarouselState}
              data-reveal
            >
              {doctors.map((doctor, index) => (
                <article
                  className="care-team-member"
                  key={doctor.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${doctors.length}: ${doctor.name}`}
                >
                  <div className="care-portrait">
                    <img src={doctor.image} alt={`Portrait of ${doctor.name}`} loading="lazy" />
                    <span className="doctor-specialty">{doctor.specialty}</span>
                  </div>
                  <div className="care-member-copy">
                    <div className="care-member-heading">
                      <h3>{doctor.name}</h3>
                      <span className="doctor-experience">{doctor.experience}</span>
                    </div>
                    <div className="care-member-meta"><FaLocationDot aria-hidden="true" /> {doctor.location}</div>
                    <div className="care-member-actions">
                      <details className="doctor-profile">
                        <summary>Meet your clinician <span aria-hidden="true">+</span></summary>
                        <p>{doctor.qualification ? `${doctor.qualification} · ` : ""}{doctor.experience}. Location: {doctor.location}.</p>
                      </details>
                      <button className="doctor-book-button" type="button" onClick={() => onBook(doctor)} aria-label={`Request an appointment with ${doctor.name}`}>
                        Request a visit <FaArrowRight aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <a className="text-link doctors-directory-link" href="#specialities">Explore all care areas <FaArrowRight aria-hidden="true" /></a>
          </>
        ) : (
          <div className="no-results">
            <h3>No matching clinicians yet</h3>
            <p>Try another name, specialty, or location.</p>
            <button className="btn btn-outline-custom" type="button" onClick={onClear}>Show all clinicians <FaArrowRight aria-hidden="true" /></button>
          </div>
        )}
        <p className="sample-note">Illustrative clinician profiles only; no real providers or schedules are represented.</p>
      </div>
    </section>
  );
}

export default DoctorsSection;
