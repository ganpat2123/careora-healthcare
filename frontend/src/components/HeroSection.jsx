
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FaArrowRight,
  FaCalendarCheck,
  FaHeartPulse,
  FaPhone,
  FaShieldHeart,
  FaStar,
  FaTruckMedical,
} from "react-icons/fa6";

import {
  getActiveHeroBanners,
  resolveBannerImageUrl,
} from "../services/heroBannerService.js";

const motionKeys = ["x", "y", "rotateX", "rotateY", "scale"];

const CARE_DEPARTMENTS = [
  {
    id: "cardiology",
    label: "Cardiology",
    metric: "68 bpm",
    badge: "NORMAL SINUS",
    title: "Cardiology & Heart Care",
    detail: "24/7 Cath Lab, Echo & Interventional Cardiology",
    href: "/specialities",
  },
  {
    id: "emergency",
    label: "Emergency & ICU",
    metric: "3 min",
    badge: "RAPID RESPONSE",
    title: "24/7 Emergency & Trauma",
    detail: "Immediate triage, ICU beds & ambulance dispatch",
    href: "/contact",
  },
  {
    id: "diagnostics",
    label: "Diagnostics",
    metric: "99.6%",
    badge: "LAB PRECISION",
    title: "Advanced Diagnostics",
    detail: "Digital imaging, pathology & same-day reports",
    href: "/services",
  },
];

function HeroSection({ content, onBookAppointment, priorityCare }) {
  const { t } = useTranslation();
  const [activeBanner, setActiveBanner] = useState(null);
  const [activeDept, setActiveDept] = useState(CARE_DEPARTMENTS[0]);

  const heroRef = useRef(null);
  const visualRef = useRef(null);
  const doctorLayersRef = useRef([]);

  useEffect(() => {
    let active = true;

    getActiveHeroBanners()
      .then((banners) => {
        if (active && Array.isArray(banners) && banners.length > 0) {
          setActiveBanner(banners[0]);
        }
      })
      .catch((error) => {
        console.error("Hero banner loading failed:", error);
      });

    return () => {
      active = false;
    };
  }, []);

  const heroDoctors = useMemo(() => {
    const doctors = Array.isArray(content?.doctors)
      ? content.doctors
      : [];

    const bannerDoctorImages = [
      activeBanner?.doctorImage1Url,
      activeBanner?.doctorImage2Url,
      activeBanner?.doctorImage3Url,
    ];

    return doctors.map((doctor, index) => {
      const selectedImage = bannerDoctorImages[index];

      return {
        ...doctor,
        src: selectedImage
          ? resolveBannerImageUrl(selectedImage)
          : doctor.src,
      };
    });
  }, [content?.doctors, activeBanner]);

  useEffect(() => {
    const hero = heroRef.current;
    const visual = visualRef.current;

    if (!hero) return undefined;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return undefined;

    let scrollFrame = 0;

    const updateParallax = () => {
      if (scrollFrame) return;

      scrollFrame = window.requestAnimationFrame(() => {
        const { top } = hero.getBoundingClientRect();
        const offset = Math.max(-18, Math.min(34, -top * 0.045));

        hero.style.setProperty(
          "--hero-parallax",
          `${offset.toFixed(1)}px`
        );

        scrollFrame = 0;
      });
    };

    updateParallax();

    window.addEventListener("scroll", updateParallax, {
      passive: true,
    });

    window.addEventListener("resize", updateParallax);

    const finePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;

    if (!visual || !finePointer) {
      return () => {
        window.cancelAnimationFrame(scrollFrame);
        window.removeEventListener("scroll", updateParallax);
        window.removeEventListener("resize", updateParallax);
      };
    }

    const current = {
      x: 0,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      scale: 1,
    };

    const target = { ...current };

    const velocity = {
      x: 0,
      y: 0,
      rotateX: 0,
      rotateY: 0,
      scale: 0,
    };

    let pointerFrame = 0;

    const animatePointer = () => {
      motionKeys.forEach((key) => {
        velocity[key] =
          (velocity[key] + (target[key] - current[key]) * 0.16) *
          0.72;

        current[key] += velocity[key];
      });

      heroDoctors.forEach((doctor, index) => {
        const layer = doctorLayersRef.current[index];

        if (!layer) return;

        const depth = doctor.depth || 0.5;

        layer.style.setProperty(
          "--doctor-x",
          `${(current.x * depth).toFixed(2)}px`
        );

        layer.style.setProperty(
          "--doctor-y",
          `${(current.y * depth).toFixed(2)}px`
        );

        layer.style.setProperty(
          "--doctor-rotate-x",
          `${(current.rotateX * depth).toFixed(2)}deg`
        );

        layer.style.setProperty(
          "--doctor-rotate-y",
          `${(current.rotateY * depth).toFixed(2)}deg`
        );

        layer.style.setProperty(
          "--doctor-scale",
          (1 + (current.scale - 1) * depth).toFixed(4)
        );
      });

      hero.style.setProperty(
        "--hero-mouse-x",
        `${(current.x * 0.22).toFixed(2)}px`
      );

      hero.style.setProperty(
        "--hero-mouse-y",
        `${(current.y * 0.22).toFixed(2)}px`
      );

      const settled =
        Math.abs(target.x - current.x) < 0.02 &&
        Math.abs(target.y - current.y) < 0.02 &&
        Math.abs(target.rotateX - current.rotateX) < 0.02 &&
        Math.abs(target.rotateY - current.rotateY) < 0.02 &&
        Math.abs(target.scale - current.scale) < 0.0002 &&
        Math.abs(velocity.x) < 0.02 &&
        Math.abs(velocity.y) < 0.02 &&
        Math.abs(velocity.rotateX) < 0.02 &&
        Math.abs(velocity.rotateY) < 0.02 &&
        Math.abs(velocity.scale) < 0.0002;

      if (settled) {
        Object.assign(current, target);

        motionKeys.forEach((key) => {
          velocity[key] = 0;
        });

        pointerFrame = 0;
        return;
      }

      pointerFrame = window.requestAnimationFrame(animatePointer);
    };

    const schedulePointerAnimation = () => {
      if (!pointerFrame) {
        pointerFrame = window.requestAnimationFrame(animatePointer);
      }
    };

    const moveWithPointer = (event) => {
      if (event.pointerType !== "mouse") return;

      const bounds = visual.getBoundingClientRect();

      if (!bounds.width || !bounds.height) return;

      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;

      target.x = x * 10;
      target.y = y * 7;
      target.rotateX = -y * 5;
      target.rotateY = x * 7;
      target.scale = 1.012;

      schedulePointerAnimation();
    };

    const resetPointer = () => {
      Object.assign(target, {
        x: 0,
        y: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
      });

      schedulePointerAnimation();
    };

    visual.addEventListener("pointermove", moveWithPointer, {
      passive: true,
    });

    visual.addEventListener("pointerleave", resetPointer);

    return () => {
      window.cancelAnimationFrame(scrollFrame);
      window.cancelAnimationFrame(pointerFrame);

      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);

      visual.removeEventListener("pointermove", moveWithPointer);
      visual.removeEventListener("pointerleave", resetPointer);
    };
  }, [heroDoctors]);

  const backgroundImage = activeBanner?.imageUrl
    ? resolveBannerImageUrl(activeBanner.imageUrl)
    : "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=1400&q=85";

  const eyebrowText =
    activeBanner?.subheading || content?.eyebrow;

  const descriptionText =
    activeBanner?.description || content?.description;

  const primaryBtnText =
    activeBanner?.buttonText || content?.primaryButtonLabel;

  const heartCareTitle =
    priorityCare?.title || "Cardiology & Heart Care";

  const heartCareDetail =
    priorityCare?.detail || "Explore our heart care services";

  const handlePrimaryAction = () => {
    const url = activeBanner?.buttonUrl?.trim();

    if (!url) {
      onBookAppointment?.();
      return;
    }

    if (url.startsWith("#")) {
      document.querySelector(url)?.scrollIntoView({
        behavior: "smooth",
      });
      return;
    }

    window.location.assign(url);
  };

  const formattedHeading = activeBanner?.heading
    ? activeBanner.heading
        .replace(/Exceptional\s*/i, "Exceptional\n")
        .replace(/Healthcare\.\s*/i, "Healthcare.\n")
        .replace(/Compassionate\s*/i, "Compassionate\n")
    : "";

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveDept((current) => {
        const idx = CARE_DEPARTMENTS.findIndex((d) => d.id === current.id);
        return CARE_DEPARTMENTS[(idx + 1) % CARE_DEPARTMENTS.length];
      });
    }, 4000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="hero-section hero-cardiac-ref" id="home" ref={heroRef}>
      <div className="hero-ref-bg-left" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1000&q=80"
          alt=""
        />
      </div>

      <div className="container hero-composition hero-ref-grid">
        <div className="hero-copy hero-ref-copy">
          <div className="hero-ref-badge">
            <FaHeartPulse aria-hidden="true" />
            <span>{t(eyebrowText || "WORLD-CLASS CARDIAC CARE")}</span>
          </div>

          <h1 className="hero-main-heading hero-ref-title">
            {activeBanner?.heading ? (
              t(activeBanner.heading, { defaultValue: formattedHeading })
            ) : (
              <>
                {t(content?.titleLineOne || "Your Heart Deserves")}
                <br />
                <span>{t(content?.titleAccent || "Expert Care")}</span>
              </>
            )}
          </h1>

          <p className="hero-description hero-ref-desc">
            {t(
              descriptionText ||
                "Advanced heart treatments, experienced cardiologists and compassionate care – all under one roof."
            )}
          </p>

          <div className="hero-actions hero-ref-actions">
            <button
              className="hero-book-button hero-ref-cta-red"
              type="button"
              onClick={handlePrimaryAction}
            >
              <FaCalendarCheck aria-hidden="true" />
              {t(primaryBtnText || "Book Appointment")}
              <FaArrowRight aria-hidden="true" />
            </button>

            <a
              className="hero-find-link hero-ref-cta-outline"
              href={activeBanner?.secondaryButtonUrl || content?.secondaryButtonHref || "/contact"}
            >
              <FaPhone aria-hidden="true" />
              {t(activeBanner?.secondaryButtonText || content?.secondaryButtonLabel || "Emergency Call")}
            </a>
          </div>

          <div className="hero-ref-trust-row">
            <span>
              <FaShieldHeart aria-hidden="true" />
              <span>
                <small>{t("Trusted by")}</small>
                <strong>{t(activeBanner?.trustPatients || "50,000+ Patients")}</strong>
              </span>
            </span>
            <span>
              <FaStar aria-hidden="true" />
              <span>
                <strong>{activeBanner?.trustRating || "4.8/5"}</strong>
                <small>{t("Patient Rating")}</small>
              </span>
            </span>
            <span>
              <FaTruckMedical aria-hidden="true" />
              <span>
                <strong>{activeBanner?.trustEmergency || "24/7"}</strong>
                <small>{t("Emergency Care")}</small>
              </span>
            </span>
          </div>
        </div>

        <figure
          className="hero-visual hero-ref-visual"
          ref={visualRef}
          aria-label="Bundelkhand Hospital Cardiac Care"
        >
          <div className="hero-ref-photo-wrap">
            <img
              className="hero-ref-doctor-img"
              src={backgroundImage}
              alt={content?.backgroundImageAlt || "Cardiologist caring for heart health"}
              fetchPriority="high"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src =
                  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=1400&q=85";
              }}
            />
            <div className="hero-ref-ecg-overlay" aria-hidden="true">
              <svg viewBox="0 0 420 110" fill="none">
                <path
                  d="M0 58 H90 L110 28 L128 88 L150 12 L172 98 L194 58 H255 L275 34 L292 78 L310 24 L330 88 L350 58 H420"
                  stroke="#ffffff"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="hero-ref-heart-glow">
                <FaHeartPulse />
              </div>
            </div>
          </div>

          <a
            className="hero-priority-care hero-ref-unit-pill"
            href={activeDept.href}
            aria-label={`Explore ${activeDept.title}`}
          >
            <span className="hero-priority-icon">
              <FaHeartPulse aria-hidden="true" />
            </span>
            <span>
              <strong>{t(activeDept.title || heartCareTitle)}</strong>
              <small>{t(activeDept.detail || heartCareDetail)}</small>
            </span>
            <FaArrowRight className="hero-priority-arrow" aria-hidden="true" />
          </a>
        </figure>
      </div>

      <div className="hero-ref-dots" role="tablist" aria-label="Hero slides">
        {CARE_DEPARTMENTS.map((dept) => (
          <button
            key={dept.id}
            type="button"
            role="tab"
            aria-selected={activeDept.id === dept.id}
            aria-label={dept.label}
            className={`hero-ref-dot ${activeDept.id === dept.id ? "is-active" : ""}`}
            onClick={() => setActiveDept(dept)}
          />
        ))}
      </div>

      {/* 3-Column Highlight Strip matching Reference */}
      <div className="container hero-ref-highlights">
        <div className="hero-ref-hl-card hero-ref-hl-navy">
          <div>
            <h3>
              {activeBanner?.specialistsTitle || (
                <>
                  Our Heart <span>Specialists</span>
                </>
              )}
            </h3>
            <p>
              {activeBanner?.specialistsDesc ||
                "Meet our experienced cardiology & multispeciality team"}
            </p>
            <a
              href={activeBanner?.specialistsBtnUrl || "/doctors"}
              className="hero-ref-hl-btn-red"
            >
              {activeBanner?.specialistsBtnText || "View All Doctors"}{" "}
              <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-ref-hl-card hero-ref-hl-tech">
          <div>
            <h3>
              {activeBanner?.techTitle || (
                <>
                  Advanced Cardiac <span>Technology</span>
                </>
              )}
            </h3>
            <p>
              {activeBanner?.techDesc ||
                "State-of-the-art infrastructure for better diagnosis and treatment."}
            </p>
            <a
              href={activeBanner?.techBtnUrl || "/services"}
              className="hero-ref-hl-btn-navy"
            >
              {activeBanner?.techBtnText || "Learn More"}{" "}
              <FaArrowRight aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-ref-hl-card hero-ref-hl-emergency">
          <span className="hero-ref-em-icon">
            <FaTruckMedical aria-hidden="true" />
          </span>
          <h3>{activeBanner?.emergencyCardTitle || "24/7 Emergency"}</h3>
          <p>{activeBanner?.emergencyCardDesc || "For Immediate Assistance"}</p>
          <a
            href={`tel:${(activeBanner?.emergencyPhone || "+91 98765 43210").replace(/\s+/g, "")}`}
            className="hero-ref-hl-btn-red"
          >
            <FaPhone aria-hidden="true" />{" "}
            {activeBanner?.emergencyPhone || "+91 98765 43210"}
          </a>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
