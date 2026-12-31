import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaMagnifyingGlass,
  FaUserDoctor,
  FaArrowRight,
  FaLocationDot,
  FaBriefcase,
  FaFilter,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getDoctors } from "../services/doctorService.js";
import { resolveBannerImageUrl } from "../services/heroBannerService.js";
import { translateContent } from "../services/translationService.js";

import "./doctor-directory.css";

const getDoctorName = (doctor) =>
  doctor?.name ||
  doctor?.fullName ||
  doctor?.doctorName ||
  "";

const getDoctorSpeciality = (doctor) =>
  doctor?.department?.name ||
  doctor?.speciality ||
  doctor?.specialty ||
  (typeof doctor?.department === "string"
    ? doctor.department
    : "") ||
  "";

const getDoctorPhoto = (doctor) =>
  resolveBannerImageUrl(
    doctor?.imageUrl ||
    doctor?.doctorImage ||
    doctor?.image ||
    doctor?.photo ||
    doctor?.profileImage ||
    ""
  );

const getDoctorExperience = (doctor, isHindi = false) => {
  const experience = doctor?.experience;

  if (!experience) return "";

  const value = String(experience);

  if (value.toLowerCase().includes("experience")) {
    return value;
  }

  if (isHindi) {
    return `${value} वर्षों का अनुभव`;
  }

  return `${value} experience`;
};

export default function Doctors() {
  const { i18n } = useTranslation();

  const language =
    i18n.resolvedLanguage || i18n.language || "en";

  const isHindi = language.startsWith("hi");

  const [originalDoctors, setOriginalDoctors] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [speciality, setSpeciality] = useState("All");
  const [loading, setLoading] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState("");

  // Fetch doctors from API once.
  useEffect(() => {
    let active = true;

    const loadDoctors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDoctors();

        const doctorList = Array.isArray(response)
          ? response
          : Array.isArray(response?.data?.doctors)
            ? response.data.doctors
            : Array.isArray(response?.data?.data)
              ? response.data.data
              : Array.isArray(response?.data)
                ? response.data
                : Array.isArray(response?.doctors)
                  ? response.doctors
                  : [];

        if (active) {
          setOriginalDoctors(doctorList);
        }
      } catch (err) {
        console.error("Doctors API Error:", err);

        if (active) {
          setError(
            err?.response?.data?.message ||
            "Unable to load doctors. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDoctors();

    return () => {
      active = false;
    };
  }, []);

  // Translate doctor information on language change.
  useEffect(() => {
    let active = true;

    if (!isHindi) {
      setDoctors(originalDoctors);
      setTranslating(false);
      return undefined;
    }

    if (!originalDoctors.length) {
      setDoctors([]);
      return undefined;
    }

    // Show original doctors immediately so page never flashes empty
    setDoctors((prev) => (prev.length ? prev : originalDoctors));

    setTranslating(true);

    translateContent(originalDoctors, "hi", "en")
      .then((translatedDoctors) => {
        if (active) {
          setDoctors(
            Array.isArray(translatedDoctors)
              ? translatedDoctors
              : originalDoctors
          );
        }
      })
      .catch((err) => {
        console.error("Doctors translation failed:", err);

        if (active) {
          setDoctors(originalDoctors);
        }
      })
      .finally(() => {
        if (active) {
          setTranslating(false);
        }
      });

    return () => {
      active = false;
    };
  }, [originalDoctors, isHindi]);

  const text = {
    eyebrow: isHindi
      ? "बुंदेलखंड हॉस्पिटल / हमारे डॉक्टर"
      : "BUNDELKHAND HOSPITAL / OUR DOCTORS",

    titleOne: isHindi ? "हमारे" : "Meet our",

    titleTwo: isHindi
      ? "विशेषज्ञ डॉक्टर।"
      : "medical experts.",

    heroDescription: isHindi
      ? "विभिन्न विशेषज्ञताओं में अनुभवी डॉक्टरों को खोजें। उनकी विशेषज्ञता जानें और बेहतर स्वास्थ्य की दिशा में अगला कदम उठाएं।"
      : "Find experienced doctors across multiple specialities. Explore their expertise and take the next step towards better health.",

    searchPlaceholder: isHindi
      ? "डॉक्टर या विशेषज्ञता खोजें..."
      : "Search doctor or speciality...",

    searchLabel: isHindi
      ? "डॉक्टर खोजें"
      : "Search doctors",

    clinicians: isHindi
      ? "बुंदेलखंड हॉस्पिटल के डॉक्टर"
      : "BUNDELKHAND HOSPITAL CLINICIANS",

    expertHeading: isHindi
      ? "सही डॉक्टर से शुरू होती है बेहतर देखभाल।"
      : "Expert care starts with the right doctor.",

    expertDescription: isHindi
      ? "हमारी डॉक्टर डायरेक्टरी देखें और अपनी जरूरतों को समझने वाले स्वास्थ्य विशेषज्ञ को खोजें।"
      : "Browse our directory and find a healthcare professional who understands your needs.",

    priority: isHindi
      ? "आपका स्वास्थ्य, हमारी प्राथमिकता"
      : "YOUR HEALTH, OUR PRIORITY",

    doctors: isHindi ? "हमारे डॉक्टर" : "Our doctors",

    listingDescription: isHindi
      ? "हमारे डॉक्टरों, उनके अनुभव और विशेषज्ञता के क्षेत्रों के बारे में जानें।"
      : "Get to know our doctors, their experience and areas of expertise.",

    all: isHindi ? "सभी" : "All",

    allSpecialities: isHindi
      ? "सभी विशेषज्ञताएं"
      : "All Specialities",

    loading: isHindi
      ? "डॉक्टरों की जानकारी लोड हो रही है..."
      : "Loading doctors...",

    retry: isHindi ? "पुनः प्रयास करें" : "Retry",

    noDoctors: isHindi
      ? "कोई डॉक्टर उपलब्ध नहीं है"
      : "No doctors available",

    noResults: isHindi
      ? "कोई डॉक्टर नहीं मिला"
      : "No doctors found",

    noDoctorsDescription: isHindi
      ? "हमारी मेडिकल टीम की जानकारी जल्द यहां उपलब्ध होगी।"
      : "Our medical team will be available here soon.",

    noResultsDescription: isHindi
      ? "कोई दूसरा शब्द खोजें या दूसरी विशेषज्ञता चुनें।"
      : "Try another search or choose a different speciality.",

    showing: isHindi ? "दिखाए जा रहे हैं" : "Showing",

    doctor: isHindi ? "डॉक्टर" : "doctor",

    doctorsPlural: isHindi ? "डॉक्टर" : "doctors",

    profile: isHindi
      ? "प्रोफ़ाइल देखें"
      : "View Profile",

    unavailable: isHindi
      ? "प्रोफ़ाइल उपलब्ध नहीं है"
      : "Profile unavailable",

    book: isHindi
      ? "अपॉइंटमेंट बुक करें"
      : "Book Visit",
  };

  const specialities = useMemo(() => {
    const values = doctors
      .map(getDoctorSpeciality)
      .filter(Boolean);

    return [text.all, ...new Set(values)];
  }, [doctors, text.all]);

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const name = getDoctorName(doctor).toLowerCase();

      const department =
        getDoctorSpeciality(doctor).toLowerCase();

      const qualification = String(
        doctor?.qualifications ||
        doctor?.qualification ||
        doctor?.education ||
        ""
      ).toLowerCase();

      const location = String(
        doctor?.location || ""
      ).toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        department.includes(query) ||
        qualification.includes(query) ||
        location.includes(query);

      const matchesSpeciality =
        speciality === "All" ||
        speciality === text.all ||
        getDoctorSpeciality(doctor) === speciality;

      return matchesSearch && matchesSpeciality;
    });
  }, [doctors, search, speciality, text.all]);

  return (
    <>
      <SiteHeader />

      <main
        className="doctor-directory-page"
        aria-busy={translating}
      >
        {/* HERO SECTION */}
        <section className="doctor-directory-hero">
          <div className="doctor-directory-container">
            <div className="doctor-directory-hero-content">
              <span className="doctor-directory-eyebrow">
                {text.eyebrow}
              </span>

              <h1>
                {text.titleOne}
                <br />
                <span>{text.titleTwo}</span>
              </h1>

              <p>{text.heroDescription}</p>

              <div className="doctor-directory-search">
                <FaMagnifyingGlass />

                <input
                  type="search"
                  placeholder={text.searchPlaceholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label={text.searchLabel}
                />
              </div>
            </div>

            <div className="doctor-directory-hero-card">
              <div className="doctor-directory-hero-icon">
                <FaUserDoctor />
              </div>

              <span>{text.clinicians}</span>

              <h2>{text.expertHeading}</h2>

              <p>{text.expertDescription}</p>
            </div>
          </div>
        </section>

        {/* DOCTOR LISTING */}
        <section className="doctor-directory-listing">
          <div className="doctor-directory-container">
            <div className="doctor-directory-heading">
              <div>
                <span className="doctor-directory-eyebrow">
                  {text.priority}
                </span>

                <h2>{text.doctors}</h2>

                <p>{text.listingDescription}</p>
              </div>

              <div className="doctor-directory-filter">
                <FaFilter />

                <select
                  value={speciality}
                  onChange={(e) => setSpeciality(e.target.value)}
                  aria-label={text.allSpecialities}
                >
                  {specialities.map((item) => (
                    <option key={item} value={item}>
                      {item === text.all
                        ? text.allSpecialities
                        : item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* LOADING */}
            {loading ? (
              <div className="doctor-directory-state">
                {text.loading}
              </div>
            ) : error ? (
              /* ERROR */
              <div className="doctor-directory-state doctor-directory-error">
                {error}

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  style={{ marginLeft: "12px" }}
                >
                  {text.retry}
                </button>
              </div>
            ) : filteredDoctors.length === 0 ? (
              /* EMPTY STATE */
              <div className="doctor-directory-empty">
                <FaUserDoctor />

                <h3>
                  {doctors.length === 0
                    ? text.noDoctors
                    : text.noResults}
                </h3>

                <p>
                  {doctors.length === 0
                    ? text.noDoctorsDescription
                    : text.noResultsDescription}
                </p>
              </div>
            ) : (
              <>
                <div className="doctor-directory-count">
                  {text.showing} {filteredDoctors.length}{" "}
                  {filteredDoctors.length === 1
                    ? text.doctor
                    : text.doctorsPlural}
                </div>

                <div className="doctor-directory-grid">
                  {filteredDoctors.map((doctor, index) => {
                    const id = doctor._id || doctor.id;

                    const name = getDoctorName(doctor);

                    const department =
                      getDoctorSpeciality(doctor);

                    const photo = getDoctorPhoto(doctor);

                    const qualification =
                      doctor.qualifications ||
                      doctor.qualification ||
                      doctor.education ||
                      "";

                    const location = doctor.location || "";

                    return (
                      <article
                        className="doctor-directory-card"
                        key={id || name}
                      >
                        <div className="doctor-directory-card-top">
                          <div className="doctor-directory-avatar">
                            {photo && (
                              <img
                                src={photo}
                                alt={name}
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;

                                  e.currentTarget.src =
                                    "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80";
                                }}
                              />
                            )}
                          </div>

                          <span className="doctor-directory-number">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="doctor-directory-card-body">
                          <span className="doctor-directory-speciality">
                            {department}
                          </span>

                          <h3>{name}</h3>

                          <p className="doctor-directory-qualification">
                            {qualification}
                          </p>

                          <div className="doctor-directory-meta">
                            <span>
                              <FaBriefcase />
                              {getDoctorExperience(
                                doctor,
                                isHindi
                              )}
                            </span>

                            <span>
                              <FaLocationDot />
                              {location}
                            </span>
                          </div>

                          <div className="doctor-directory-actions">
                            {id ? (
                              <Link
                                to={`/doctors/${id}`}
                                className="doctor-directory-profile"
                              >
                                {text.profile}
                                <FaArrowRight />
                              </Link>
                            ) : (
                              <span className="doctor-directory-profile">
                                {text.unavailable}
                              </span>
                            )}

                            <Link
                              to={
                                id
                                  ? `/appointments?doctor=${encodeURIComponent(id)}`
                                  : "/appointments"
                              }
                              className="doctor-directory-book"
                            >
                              {text.book}
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}