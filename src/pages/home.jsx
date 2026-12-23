import { useEffect, useMemo, useState } from "react";
import { FaArrowUp } from "react-icons/fa6";
import AuthModal from "../components/AuthModal.jsx";
import BookingModal from "../components/BookingModal.jsx";
import DoctorsSection from "../components/DoctorsSection.jsx";
import CareFinderSection from "../components/CareFinderSection.jsx";
import HeroSection from "../components/HeroSection.jsx";
import {
  AppointmentCtaSection,
  BlogSection,
  FaqSection,
  HowItWorksSection,
  ServicesSection,
  SpecialitiesSection,
  StatisticsSection,
  TestimonialsSection,
  WhyChooseSection,
} from "../components/HomeSections.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import SiteHeader from "../components/SiteHeader.jsx";
import { doctors as allDoctors } from "../data/siteData.js";

const emptyFilters = { name: "", specialty: "", location: "" };

function Home() {
  const [pageLoaded, setPageLoaded] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [backToTopVisible, setBackToTopVisible] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setPageLoaded(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const revealTargets = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) return undefined;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });

    revealTargets.forEach((target) => {
      target.classList.add("reveal-pending");
      observer.observe(target);
    });

    return () => {
      observer.disconnect();
      revealTargets.forEach((target) => target.classList.remove("reveal-pending", "is-revealed"));
    };
  }, []);

  useEffect(() => {
    const updateBackToTopVisibility = () => setBackToTopVisible(window.scrollY > 560);
    updateBackToTopVisibility();
    window.addEventListener("scroll", updateBackToTopVisibility, { passive: true });
    return () => window.removeEventListener("scroll", updateBackToTopVisibility);
  }, []);

  const visibleDoctors = useMemo(() => {
    const nameQuery = filters.name.trim().toLowerCase();
    return allDoctors.filter((doctor) => {
      const matchesName = !nameQuery
        || doctor.name.toLowerCase().includes(nameQuery)
        || doctor.specialty.toLowerCase().includes(nameQuery);
      const matchesSpecialty = !filters.specialty || doctor.specialty === filters.specialty;
      const matchesLocation = !filters.location || doctor.location === filters.location;
      return matchesName && matchesSpecialty && matchesLocation;
    });
  }, [filters]);

  const handleSearch = (nextFilters) => {
    setFilters(nextFilters);
    window.setTimeout(() => {
      document.getElementById("doctors")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 0);
  };

  const clearFilters = () => setFilters(emptyFilters);

  const openBooking = (doctor = null) => {
    setBookingDoctor(doctor);
    setBookingOpen(true);
  };

  return (
    <div className={`home-page ${pageLoaded ? "is-loaded" : ""}`}>
      <SiteHeader onAuth={() => setAuthOpen(true)} onBook={() => openBooking()} />
      <main>
        <HeroSection onBookAppointment={() => openBooking()} />
        <WhyChooseSection />
        <ServicesSection />
        <SpecialitiesSection />
        <CareFinderSection onSearch={handleSearch} />
        <DoctorsSection
          doctors={visibleDoctors}
          isFiltered={Boolean(filters.name || filters.specialty || filters.location)}
          onBook={openBooking}
          onClear={clearFilters}
        />
        <StatisticsSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <BlogSection />
        <FaqSection />
        <AppointmentCtaSection onBook={() => openBooking()} />
      </main>
      <SiteFooter />
      {bookingOpen && <BookingModal doctor={bookingDoctor} onClose={() => setBookingOpen(false)} />}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      <button
        className={`back-to-top ${backToTopVisible ? "is-visible" : ""}`}
        type="button"
        aria-label="Back to top"
        tabIndex={backToTopVisible ? 0 : -1}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <FaArrowUp aria-hidden="true" />
      </button>
    </div>
  );
}

export default Home;
