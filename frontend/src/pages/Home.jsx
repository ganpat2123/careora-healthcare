
import { useEffect, useMemo, useState } from "react";
import { FaArrowUp } from "react-icons/fa6";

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

import { getHomePageDocument } from "../services/websiteService.js";
import { getDoctors } from "../services/doctorService.js";

const emptyFilters = {
  name: "",
  specialty: "",
  location: "",
};

function getSpecialityPriority(value = "") {
  const name = String(value).toLowerCase();

  if (
    name.includes("cardiology") ||
    name.includes("cardiac") ||
    name.includes("heart")
  ) return 0;

  if (
    name.includes("gastro") ||
    name.includes("digestive")
  ) return 1;

  if (
    name.includes("gynaecology") ||
    name.includes("gynecology") ||
    name.includes("gynaec") ||
    name.includes("gynec") ||
    name.includes("obstetric")
  ) return 2;

  return 3;
}

function getDoctorSpecialty(doctor) {
  const specialty = doctor?.specialty;
  const department = doctor?.department;

  if (typeof specialty === "string" && specialty.trim()) {
    return specialty.trim();
  }

  if (typeof specialty === "object" && specialty?.name) {
    return specialty.name;
  }

  if (typeof department === "string") {
    return department;
  }

  return department?.name || "";
}

function getHomeContentError(content) {
  const arrays = [
    ["hero.doctors", content?.hero?.doctors],
    ["whyChoose.values", content?.whyChoose?.values],
    ["services.cards", content?.services?.cards],
    ["specialities.cards", content?.specialities?.cards],
    ["doctorsSection.cards", content?.doctorsSection?.cards],
    ["statistics.cards", content?.statistics?.cards],
    ["howItWorks.steps", content?.howItWorks?.steps],
    ["testimonials.cards", content?.testimonials?.cards],
    ["blog.articles", content?.blog?.articles],
    ["faq.items", content?.faq?.items],
    ["careFinder.locations", content?.careFinder?.locations],
  ];

  const requiredSections = [
    "hero",
    "whyChoose",
    "services",
    "specialities",
    "careFinder",
    "doctorsSection",
    "statistics",
    "howItWorks",
    "testimonials",
    "blog",
    "faq",
    "cta",
  ];

  const missingSections = requiredSections.filter(
    (section) =>
      !content?.[section] ||
      typeof content[section] !== "object"
  );

  const invalidArrays = arrays.filter(
    ([, value]) => !Array.isArray(value)
  );

  if (missingSections.length || invalidArrays.length) {
    return `Home Page content is incomplete. Check sections: ${[
      ...missingSections,
      ...invalidArrays.map(([field]) => field),
    ].join(", ")}.`;
  }

  return "";
}

function Home() {
  const [pageLoaded, setPageLoaded] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [homeContent, setHomeContent] = useState(null);
  const [liveDoctors, setLiveDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [backToTopVisible, setBackToTopVisible] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPageLoaded(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  // Load all available doctors from the public API.
  useEffect(() => {
    let active = true;

    getDoctors()
      .then((records) => {
        const doctorRecords = Array.isArray(records)
          ? records
          : [];

        console.log(
          "TOTAL DOCTORS FROM API:",
          doctorRecords.length
        );

        console.table(
          doctorRecords.map((doctor) => ({
            name: doctor.name,
            active: doctor.active,
            showOnCareTeam: doctor.showOnCareTeam,
            specialty: getDoctorSpecialty(doctor),
          }))
        );

        if (active) {
          setLiveDoctors(doctorRecords);
        }
      })
      .catch((error) => {
        console.error("Doctor loading failed:", error);

        if (active) {
          setLiveDoctors([]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Load existing editable homepage content.
  useEffect(() => {
    let active = true;

    getHomePageDocument()
      .then((content) => {
        if (!content) {
          throw new Error(
            "Home Page content is not available."
          );
        }

        const contentError = getHomeContentError(content);

        if (contentError) {
          throw new Error(contentError);
        }

        if (active) {
          setHomeContent(content);
          setLoadError("");
        }
      })
      .catch((error) => {
        if (active) {
          setLoadError(
            error.response?.data?.message || error.message
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Reveal animations.
  useEffect(() => {
    const revealTargets =
      document.querySelectorAll("[data-reveal]");

    if (!("IntersectionObserver" in window)) {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -35px 0px",
      }
    );

    revealTargets.forEach((target) => {
      target.classList.add("reveal-pending");
      observer.observe(target);
    });

    return () => {
      observer.disconnect();

      revealTargets.forEach((target) =>
        target.classList.remove(
          "reveal-pending",
          "is-revealed"
        )
      );
    };
  }, [homeContent]);

  // Back-to-top button.
  useEffect(() => {
    const updateBackToTopVisibility = () => {
      setBackToTopVisible(window.scrollY > 560);
    };

    updateBackToTopVisibility();

    window.addEventListener(
      "scroll",
      updateBackToTopVisibility,
      { passive: true }
    );

    return () =>
      window.removeEventListener(
        "scroll",
        updateBackToTopVisibility
      );
  }, []);

  // Sort existing speciality records.
  const orderedSpecialities = useMemo(() => {
    const cards = homeContent?.specialities?.cards || [];

    return [...cards].sort(
      (a, b) =>
        getSpecialityPriority(a.title || a.name) -
        getSpecialityPriority(b.title || b.name)
    );
  }, [homeContent]);

  // Prepare active doctors and prioritise heart specialists.
  const doctors = useMemo(() => {
    const activeDoctors = liveDoctors.filter((doctor) => {
      const isActive =
        doctor.active !== false &&
        doctor.isActive !== false &&
        doctor.status !== "inactive";

      const isVisible =
        doctor.showOnCareTeam !== false &&
        doctor.showOnHome !== false;

      return isActive && isVisible;
    });

    const preparedDoctors = activeDoctors.map((doctor) => ({
      ...doctor,
      id: String(doctor._id || doctor.id || ""),
      imageUrl:
        doctor.imageUrl ||
        doctor.doctorImage ||
        doctor.profileImage ||
        doctor.photo ||
        "",
      specialty: getDoctorSpecialty(doctor),
      location:
        typeof doctor.location === "string"
          ? doctor.location
          : doctor.location?.name || "",
      experience: doctor.experience || "",
    }));

    const sortedDoctors = preparedDoctors.sort(
      (a, b) =>
        getSpecialityPriority(a.specialty) -
        getSpecialityPriority(b.specialty)
    );

    console.log("ACTIVE DOCTORS:", activeDoctors.length);
    console.log("DOCTORS SHOWN ON HOMEPAGE:", sortedDoctors.length);

    return sortedDoctors.slice(0, 10);
  }, [liveDoctors]);

  // Doctor search and filters.
  const visibleDoctors = useMemo(() => {
    const nameQuery = filters.name.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const matchesName =
        !nameQuery ||
        doctor.name?.toLowerCase().includes(nameQuery) ||
        doctor.specialty.toLowerCase().includes(nameQuery);

      const matchesSpecialty =
        !filters.specialty ||
        doctor.specialty === filters.specialty;

      const matchesLocation =
        !filters.location ||
        doctor.location === filters.location;

      return (
        matchesName &&
        matchesSpecialty &&
        matchesLocation
      );
    });
  }, [filters, doctors]);

  const handleSearch = (nextFilters) => {
    setFilters(nextFilters);

    window.setTimeout(() => {
      document
        .getElementById("doctors")
        ?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
    }, 0);
  };

  const clearFilters = () => {
    setFilters(emptyFilters);
  };

  const openBooking = (doctor = null) => {
    const doctorId = doctor?._id || doctor?.id;

    window.location.assign(
      doctorId
        ? `/appointments?doctor=${encodeURIComponent(doctorId)}`
        : "/appointments"
    );
  };

  const priorityCare = orderedSpecialities.find((item) =>
    /cardiology|cardiac|heart/i.test(
      item.title || item.name || ""
    )
  );

  const statisticsContent = useMemo(() => {
    const cards = homeContent?.statistics?.cards || [];
    const liveValues = [
      { match: /care services/i, value: homeContent?.services?.cards?.length || 0, label: "Care services" },
      { match: /speciality areas/i, value: orderedSpecialities.length, label: "Speciality areas" },
      { match: /clinician|doctor/i, value: doctors.length, label: "Doctors featured" },
      { match: /clinic locations|locations/i, value: homeContent?.careFinder?.locations?.length || 0, label: "Care locations" },
    ];
    return {
      ...homeContent?.statistics,
      note: "Live counts reflect published website content and active doctor profiles currently featured on this page.",
      cards: cards.map((card) => {
        const live = liveValues.find((item) => item.match.test(card.label || ""));
        return live ? { ...card, value: live.value, label: live.label } : card;
      }),
    };
  }, [homeContent, orderedSpecialities.length, doctors.length]);

  return (
    <div
      className={`home-page ${
        pageLoaded ? "is-loaded" : ""
      }`}
    >
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => openBooking()}
      />

      <main>
        {loading ? (
          <p role="status">
            Loading Home Page content...
          </p>
        ) : loadError ? (
          <p role="alert">{loadError}</p>
        ) : (
          <>
            <HeroSection
              content={homeContent.hero}
              priorityCare={priorityCare}
              onBookAppointment={() => openBooking()}
            />

            <ServicesSection
              content={homeContent.services}
            />

            <WhyChooseSection
              content={homeContent.whyChoose}
            />

            <SpecialitiesSection
              content={{
                ...homeContent.specialities,
                cards: orderedSpecialities,
              }}
            />

            <StatisticsSection
              content={statisticsContent}
            />

            <TestimonialsSection
              content={homeContent.testimonials}
            />

            <DoctorsSection
              content={homeContent.doctorsSection}
              doctors={visibleDoctors}
              isFiltered={Boolean(
                filters.name ||
                filters.specialty ||
                filters.location
              )}
              onBook={openBooking}
              onClear={clearFilters}
            />

            <AppointmentCtaSection
              content={homeContent.cta}
              onBook={() => openBooking()}
            />

            <BlogSection
              content={homeContent.blog}
            />

            <CareFinderSection
              content={homeContent.careFinder}
              specialities={orderedSpecialities}
              locations={homeContent.careFinder.locations}
              onSearch={handleSearch}
            />

            <HowItWorksSection
              content={homeContent.howItWorks}
            />

            <FaqSection
              content={homeContent.faq}
            />
          </>
        )}
      </main>

      <SiteFooter />

      <button
        className={`back-to-top ${
          backToTopVisible ? "is-visible" : ""
        }`}
        type="button"
        aria-label="Back to top"
        tabIndex={backToTopVisible ? 0 : -1}
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: "smooth",
          })
        }
      >
        <FaArrowUp aria-hidden="true" />
      </button>
    </div>
  );
}

export default Home;
