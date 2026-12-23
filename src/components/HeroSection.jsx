import { useEffect, useRef } from "react";
import { FaArrowRight, FaCircleCheck } from "react-icons/fa6";

const heroDoctors = [
  {
    className: "hero-doctor-layer--main",
    depth: 1,
    delay: "0.12s",
    src: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=950&h=1250&q=88",
    alt: "A Careora physician in a white coat",
  },
  {
    className: "hero-doctor-layer--left",
    depth: 0.52,
    delay: "0.34s",
    src: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=760&h=1050&q=85",
    alt: "A Careora doctor ready to welcome a patient",
  },
  {
    className: "hero-doctor-layer--right",
    depth: 0.72,
    delay: "0.5s",
    src: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=760&h=1050&q=85",
    alt: "A Careora physician smiling",
  },
];

const motionKeys = ["x", "y", "rotateX", "rotateY", "scale"];

function HeroSection({ onBookAppointment }) {
  const heroRef = useRef(null);
  const visualRef = useRef(null);
  const doctorLayersRef = useRef([]);

  useEffect(() => {
    const hero = heroRef.current;
    const visual = visualRef.current;
    if (!hero) return undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return undefined;

    let scrollFrame = 0;
    const updateParallax = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        const { top } = hero.getBoundingClientRect();
        const offset = Math.max(-18, Math.min(34, -top * 0.045));
        hero.style.setProperty("--hero-parallax", `${offset.toFixed(1)}px`);
        scrollFrame = 0;
      });
    };

    updateParallax();
    window.addEventListener("scroll", updateParallax, { passive: true });
    window.addEventListener("resize", updateParallax);

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!visual || !finePointer) {
      return () => {
        window.cancelAnimationFrame(scrollFrame);
        window.removeEventListener("scroll", updateParallax);
        window.removeEventListener("resize", updateParallax);
      };
    }

    const current = { x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 };
    const target = { x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 };
    const velocity = { x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 0 };
    let pointerFrame = 0;

    const animatePointer = () => {
      motionKeys.forEach((key) => {
        velocity[key] = (velocity[key] + (target[key] - current[key]) * 0.16) * 0.72;
        current[key] += velocity[key];
      });

      heroDoctors.forEach((doctor, index) => {
        const layer = doctorLayersRef.current[index];
        if (!layer) return;
        const depth = doctor.depth;
        layer.style.setProperty("--doctor-x", `${(current.x * depth).toFixed(2)}px`);
        layer.style.setProperty("--doctor-y", `${(current.y * depth).toFixed(2)}px`);
        layer.style.setProperty("--doctor-rotate-x", `${(current.rotateX * depth).toFixed(2)}deg`);
        layer.style.setProperty("--doctor-rotate-y", `${(current.rotateY * depth).toFixed(2)}deg`);
        layer.style.setProperty("--doctor-scale", (1 + (current.scale - 1) * depth).toFixed(4));
      });
      hero.style.setProperty("--hero-mouse-x", `${(current.x * 0.22).toFixed(2)}px`);
      hero.style.setProperty("--hero-mouse-y", `${(current.y * 0.22).toFixed(2)}px`);

      const settled = Math.abs(target.x - current.x) < 0.02
        && Math.abs(target.y - current.y) < 0.02
        && Math.abs(target.rotateX - current.rotateX) < 0.02
        && Math.abs(target.rotateY - current.rotateY) < 0.02
        && Math.abs(target.scale - current.scale) < 0.0002
        && Math.abs(velocity.x) < 0.02
        && Math.abs(velocity.y) < 0.02
        && Math.abs(velocity.rotateX) < 0.02
        && Math.abs(velocity.rotateY) < 0.02
        && Math.abs(velocity.scale) < 0.0002;

      if (settled) {
        Object.assign(current, target);
        motionKeys.forEach((key) => { velocity[key] = 0; });
        heroDoctors.forEach((doctor, index) => {
          const layer = doctorLayersRef.current[index];
          if (!layer) return;
          const depth = doctor.depth;
          layer.style.setProperty("--doctor-x", `${(target.x * depth).toFixed(2)}px`);
          layer.style.setProperty("--doctor-y", `${(target.y * depth).toFixed(2)}px`);
          layer.style.setProperty("--doctor-rotate-x", `${(target.rotateX * depth).toFixed(2)}deg`);
          layer.style.setProperty("--doctor-rotate-y", `${(target.rotateY * depth).toFixed(2)}deg`);
          layer.style.setProperty("--doctor-scale", (1 + (target.scale - 1) * depth).toFixed(4));
        });
        hero.style.setProperty("--hero-mouse-x", `${(target.x * 0.22).toFixed(2)}px`);
        hero.style.setProperty("--hero-mouse-y", `${(target.y * 0.22).toFixed(2)}px`);
        pointerFrame = 0;
        return;
      }
      pointerFrame = window.requestAnimationFrame(animatePointer);
    };

    const schedulePointerAnimation = () => {
      if (!pointerFrame) pointerFrame = window.requestAnimationFrame(animatePointer);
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
      Object.assign(target, { x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 });
      schedulePointerAnimation();
    };

    visual.addEventListener("pointermove", moveWithPointer, { passive: true });
    visual.addEventListener("pointerleave", resetPointer);

    return () => {
      window.cancelAnimationFrame(scrollFrame);
      window.cancelAnimationFrame(pointerFrame);
      window.removeEventListener("scroll", updateParallax);
      window.removeEventListener("resize", updateParallax);
      visual.removeEventListener("pointermove", moveWithPointer);
      visual.removeEventListener("pointerleave", resetPointer);
    };
  }, []);

  return (
    <section className="hero-section" id="home" ref={heroRef}>
      <div className="hero-atmosphere" aria-hidden="true">
        <img
          src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=2200&q=88"
          alt=""
          fetchPriority="high"
        />
      </div>
      <div className="container hero-topline">
        <span>Careora / your health, in good company</span>
        <span>Thoughtful care for real life</span>
      </div>
      <div className="container hero-composition">
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">A better kind of healthcare</p>
          <h1>
            Exceptional Care.<br />
            Better Health.<br />
            <span>Brighter Tomorrows.</span>
          </h1>
          <p className="hero-description">
            Expert clinicians, thoughtful guidance, and care that keeps every step clear, connected, and personal.
          </p>
          <div className="hero-actions">
            <button className="hero-book-button" type="button" onClick={onBookAppointment}>
              Book an appointment <FaArrowRight aria-hidden="true" />
            </button>
            <a className="hero-find-link" href="#services">Explore our services</a>
          </div>
          <div className="hero-reassurance">
            <span><FaCircleCheck aria-hidden="true" /> Experienced doctors</span>
            <span><FaCircleCheck aria-hidden="true" /> Patient-focused care</span>
          </div>
        </div>

        <figure className="hero-visual" ref={visualRef} aria-label="Meet the Careora care team">
          {heroDoctors.map((doctor, index) => (
            <div
              className={`hero-doctor-layer ${doctor.className}`}
              key={doctor.className}
              ref={(element) => { doctorLayersRef.current[index] = element; }}
              style={{ "--doctor-z": `${doctor.depth * 24}px`, "--doctor-delay": doctor.delay }}
            >
              <div className="hero-doctor-float">
                <div className="hero-doctor-reveal">
                  <img
                    className="hero-doctor-image"
                    src={doctor.src}
                    alt={doctor.alt}
                    loading="eager"
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          ))}
        </figure>
      </div>
      <div className="hero-bottom-band">
        <div className="container hero-bottom-inner">
          <span>Small steps. Clear choices. Care that sees the whole person.</span>
          <a href="#care-finder">Find your starting point <FaArrowRight aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
