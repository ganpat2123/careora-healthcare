import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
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
import { translateContent } from "../services/translationService.js";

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
    name.includes("heart") ||
    name.includes("हृदय") ||
    name.includes("कार्डियोलॉजी")
  ) return 0;

  if (
    name.includes("gastro") ||
    name.includes("digestive") ||
    name.includes("पाचन")
  ) return 1;

  if (
    name.includes("gynaecology") ||
    name.includes("gynecology") ||
    name.includes("gynaec") ||
    name.includes("gynec") ||
    name.includes("obstetric") ||
    name.includes("स्त्री रोग")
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
  const { i18n, t } = useTranslation();
  const language = i18n.resolvedLanguage || i18n.language || "en";
  const isHindi = language.startsWith("hi");

  const [pageLoaded, setPageLoaded] = useState(false);
  const [filters, setFilters] = useState(emptyFilters);
  const [homeContent, setHomeContent] = useState(null);
  const [liveDoctors, setLiveDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [backToTopVisible, setBackToTopVisible] = useState(false);

  // Load page content and doctors.
  useEffect(() => {
    let active = true;

    Promise.allSettled([
      getHomePageDocument(),
      getDoctors(),
    ]).then(([homeResult, doctorResult]) => {
      if (!active) return;

      if (homeResult.status === "fulfilled") {
        const content = homeResult.value;

        if (!content) {
          setLoadError("Home Page content is not available.");
        } else {
          const contentError = getHomeContentError(content);

          if (contentError) {
            setLoadError(contentError);
          } else {
            setHomeContent(content);
            setLoadError("");
          }
        }
      } else {
        setLoadError(
          homeResult.reason?.response?.data?.message ||
          homeResult.reason?.message ||
          "Unable to load Home Page content."
        );
      }

      if (doctorResult.status === "fulfilled") {
        const records = Array.isArray(doctorResult.value)
          ? doctorResult.value
          : [];

        setLiveDoctors(records);
      } else {
        console.error(
          "Doctor loading failed:",
          doctorResult.reason
        );
        setLiveDoctors([]);
      }

      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  // Translate complete homepage content without modifying original API data.
  const [translatedHomeContent, setTranslatedHomeContent] =
    useState(null);

  useEffect(() => {
    let active = true;

    if (!homeContent) {
      setTranslatedHomeContent(null);
      return undefined;
    }

    if (!isHindi) {
      setTranslatedHomeContent(homeContent);
      return undefined;
    }

    setTranslatedHomeContent(null);

    translateContent(homeContent, "hi", "en")
      .then((result) => {
        if (active) {
          setTranslatedHomeContent(result);
        }
      })
      .catch((error) => {
        console.error("Homepage translation failed:", error);

        if (active) {
          setTranslatedHomeContent(homeContent);
        }
      });

    return () => {
      active = false;
    };
  }, [homeContent, isHindi]);

  // Translate live doctor content.
  const [translatedDoctors, setTranslatedDoctors] = useState([]);

  useEffect(() => {
    let active = true;

    if (!isHindi) {
      setTranslatedDoctors(liveDoctors);
      return undefined;
    }

    if (!liveDoctors.length) {
      setTranslatedDoctors([]);
      return undefined;
    }

    translateContent(liveDoctors, "hi", "en")
      .then((result) => {
        if (active) {
          setTranslatedDoctors(result);
        }
      })
      .catch((error) => {
        console.error("Doctor translation failed:", error);

        if (active) {
          setTranslatedDoctors(liveDoctors);
        }
      });

    return () => {
      active = false;
    };
  }, [liveDoctors, isHindi]);

  // Page entrance animation.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setPageLoaded(true);
    });

    return () => window.cancelAnimationFrame(frame);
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
  }, [translatedHomeContent]);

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

  const displayedContent =
    translatedHomeContent || homeContent;

  // Sort speciality records.
  const orderedSpecialities = useMemo(() => {
    const cards = displayedContent?.specialities?.cards || [];

    return [...cards].sort(
      (a, b) =>
        getSpecialityPriority(a.title || a.name) -
        getSpecialityPriority(b.title || b.name)
    );
  }, [displayedContent]);

  // Prepare doctors.
  const doctors = useMemo(() => {
    const activeDoctors = translatedDoctors.filter((doctor) => {
      const isActive =
        doctor.active !== false &&
        doctor.isActive !== false &&
        doctor.status !== "inactive";

      return isActive;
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

    return preparedDoctors
      .sort(
        (a, b) =>
          getSpecialityPriority(a.specialty) -
          getSpecialityPriority(b.specialty)
      )
      .slice(0, 10);
  }, [translatedDoctors]);

  // Doctor filters.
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
    /cardiology|cardiac|heart|हृदय|कार्डियोलॉजी/i.test(
      item.title || item.name || ""
    )
  );

  const statisticsContent = useMemo(() => {
    const cards = displayedContent?.statistics?.cards || [];

    const liveValues = [
      {
        match: /care services|देखभाल सेवाएं/i,
        value: displayedContent?.services?.cards?.length || 0,
        label: isHindi ? "देखभाल सेवाएं" : "Care services",
      },
      {
        match: /speciality areas|विशेषता क्षेत्र/i,
        value: orderedSpecialities.length,
        label: isHindi ? "विशेषता क्षेत्र" : "Speciality areas",
      },
      {
        match: /clinician|doctor|डॉक्टर/i,
        value: doctors.length,
        label: isHindi ? "विशेषज्ञ डॉक्टर" : "Doctors featured",
      },
      {
        match: /clinic locations|locations|स्थान/i,
        value: displayedContent?.careFinder?.locations?.length || 0,
        label: isHindi ? "देखभाल केंद्र" : "Care locations",
      },
    ];

    return {
      ...displayedContent?.statistics,
      note: isHindi
        ? "लाइव आंकड़े प्रकाशित वेबसाइट सामग्री और सक्रिय डॉक्टर प्रोफाइल पर आधारित हैं।"
        : "Live counts reflect published website content and active doctor profiles currently featured on this page.",
      cards: cards.map((card) => {
        const live = liveValues.find((item) =>
          item.match.test(card.label || "")
        );

        return live
          ? { ...card, value: live.value, label: live.label }
          : card;
      }),
    };
  }, [
    displayedContent,
    orderedSpecialities.length,
    doctors.length,
    isHindi,
  ]);

  return (
    <div
      className={`home-page ${pageLoaded ? "is-loaded" : ""
        }`}
    >
      <SiteHeader
        onAuth={() => window.location.assign("/login")}
        onBook={() => openBooking()}
      />

      <main>
        {loading ? (
          <p role="status">
            {t("Loading Home Page content...", {
              defaultValue: isHindi
                ? "होम पेज की सामग्री लोड हो रही है..."
                : "Loading Home Page content...",
            })}
          </p>
        ) : loadError ? (
          <p role="alert">{loadError}</p>
        ) : !displayedContent ? (
          <p role="status">
            {isHindi
              ? "सामग्री उपलब्ध नहीं है।"
              : "Content is not available."}
          </p>
        ) : (
          <>
            <HeroSection
              content={displayedContent.hero}
              priorityCare={priorityCare}
              onBookAppointment={() => openBooking()}
            />

            <ServicesSection
              content={displayedContent.services}
            />

            <WhyChooseSection
              content={displayedContent.whyChoose}
            />

            <SpecialitiesSection
              content={{
                ...displayedContent.specialities,
                cards: orderedSpecialities,
              }}
            />

            <StatisticsSection
              content={statisticsContent}
            />

            <TestimonialsSection
              content={displayedContent.testimonials}
            />

            <DoctorsSection
              content={displayedContent.doctorsSection}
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
              content={displayedContent.cta}
              onBook={() => openBooking()}
            />

            <BlogSection
              content={displayedContent.blog}
            />

            <CareFinderSection
              content={displayedContent.careFinder}
              specialities={orderedSpecialities}
              locations={displayedContent.careFinder.locations}
              onSearch={handleSearch}
            />

            <HowItWorksSection
              content={displayedContent.howItWorks}
            />

            <FaqSection
              content={displayedContent.faq}
            />
          </>
        )}
      </main>

      <SiteFooter />

      <button
        className={`back-to-top ${backToTopVisible ? "is-visible" : ""
          }`}
        type="button"
        aria-label={
          isHindi ? "ऊपर जाएं" : "Back to top"
        }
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