
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaMagnifyingGlass,
  FaHeartPulse,
  FaBrain,
  FaBone,
  FaTooth,
  FaEye,
  FaStethoscope,
  FaLocationDot,
  FaUserDoctor,
  FaCircleCheck,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";
import { getClinicianPage } from "../services/clinicianPageService.js";
import { resolveBannerImageUrl } from "../services/heroBannerService.js";
import "./find-clinician.css";

const iconMap = {
  heart: FaHeartPulse,
  brain: FaBrain,
  bone: FaBone,
  tooth: FaTooth,
  eye: FaEye,
  stethoscope: FaStethoscope,
};

const SPECIALITY_ALIAS_TO_CANONICAL = {
  cardiologist: "cardiology",
  neurologist: "neurology",
  "orthopedic specialist": "orthopedics",
  "dental specialist": "dental care",
  dentist: "dental care",
  "general physician": "general medicine",
  ophthalmologist: "ophthalmology",
};

const normalizeSpecialityKey = (value = "") => {
  const lower = value.trim().toLowerCase();
  return SPECIALITY_ALIAS_TO_CANONICAL[lower] || lower;
};

function FindClinician() {
  const [content, setContent] = useState(null);
  const [clinicians, setClinicians] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedSpeciality, setSelectedSpeciality] = useState("All");
  const [failedImages, setFailedImages] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPage = async () => {
      try {
        setLoading(true);
        setError("");

        // Single API request: clinician page already contains live doctors.
        const data = await getClinicianPage();

        if (!data || typeof data !== "object") {
          throw new Error("Invalid clinician page response.");
        }

        const doctorList = Array.isArray(data.clinicians)
          ? data.clinicians
          : [];

        const mappedDoctors = doctorList
          .filter((doctor) => doctor && doctor.active !== false)
          .map((doctor) => ({
            id: doctor._id || doctor.id,
            name: doctor.name || "",
            speciality:
              doctor.specialty ||
              doctor.speciality ||
              doctor.departmentName ||
              doctor.department?.name ||
              "",
            image: resolveBannerImageUrl(
              doctor.imageUrl ||
                doctor.doctorImage ||
                doctor.image ||
                doctor.profileImage ||
                ""
            ),
            experience: doctor.experience || "",
            location: doctor.location || "",
          }))
          .filter((doctor) => doctor.id && doctor.name);

        if (active) {
          setContent(data);
          setClinicians(mappedDoctors);
        }
      } catch (err) {
        console.error("Find Clinician API Error:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load clinician information."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPage();

    return () => {
      active = false;
    };
  }, []);

  const hero = content?.hero || {};
  const searchContent = content?.search || {};
  const specialitySection = content?.specialitySection || {};
  const section = content?.clinicianSection || {};
  const cta = content?.cta || {};
  const uiText = content?.uiText || {};

  // Combine configured specialities with doctors' actual specialities.
  const specialities = useMemo(() => {
    const configured = Array.isArray(content?.specialities)
      ? content.specialities
      : [];

    const doctorNames = clinicians
      .map((doctor) => doctor.speciality)
      .filter(Boolean);

    const uniqueNames = [...new Set(doctorNames)];

    const combined = [...configured];

    uniqueNames.forEach((name) => {
      const canonical = normalizeSpecialityKey(name);
      const alreadyExists = combined.some(
        (item) => normalizeSpecialityKey(item.name || "") === canonical
      );

      if (!alreadyExists) {
        combined.push({
          id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
          name,
          description: "Specialized medical care",
          icon: "stethoscope",
        });
      }
    });

    return combined;
  }, [content, clinicians]);

  const filteredClinicians = useMemo(() => {
    const query = search.trim().toLowerCase();
    const selectedCanonical = normalizeSpecialityKey(selectedSpeciality);

    return clinicians.filter((doctor) => {
      const matchesSearch =
        doctor.name.toLowerCase().includes(query) ||
        doctor.speciality.toLowerCase().includes(query) ||
        doctor.location.toLowerCase().includes(query);

      const matchesSpeciality =
        selectedSpeciality === "All" ||
        normalizeSpecialityKey(doctor.speciality) === selectedCanonical;

      return matchesSearch && matchesSpeciality;
    });
  }, [clinicians, search, selectedSpeciality]);

  const scrollToResults = () => {
    document.getElementById("fc-results")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  if (loading) {
    return (
      <>
        <SiteHeader />
        <div className="fc-loading">
          <div className="fc-loader"></div>
          <p>Loading our clinicians...</p>
        </div>
        <SiteFooter />
      </>
    );
  }

  if (error || !content) {
    return (
      <>
        <SiteHeader />
        <div className="fc-loading fc-error">
          <h2>Clinician page unavailable</h2>
          <p>{error || "Clinician page content is missing."}</p>
          <button
            className="fc-primary-btn"
            type="button"
            onClick={() => window.location.reload()}
          >
            Try Again <FaArrowRight />
          </button>
        </div>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />

      <main className="find-clinician-page">
        {/* HERO SECTION */}
        <section className="fc-hero">
          <div className="fc-container fc-hero-grid">
            <div className="fc-hero-content">
              <span className="fc-eyebrow">
                <span></span> {hero.eyebrow}
              </span>

              <h1>
                {hero.title?.toLowerCase().includes("clinician") ? (
                  <>
                    {hero.title.split(/clinician/i)[0]}
                    <span>clinician</span>
                    {hero.title
                      .split(/clinician/i)
                      .slice(1)
                      .join("clinician")}
                  </>
                ) : (
                  hero.title
                )}
              </h1>

              <p>{hero.description}</p>

              <div className="fc-hero-points">
                {(hero.points || []).map((point, index) => (
                  <span key={`${point}-${index}`}>
                    <FaCircleCheck /> {point}
                  </span>
                ))}
              </div>

              <a href="#fc-search" className="fc-primary-btn">
                {hero.buttonText || "Find your clinician"}
                <FaArrowRight />
              </a>
            </div>

            <div className="fc-hero-visual">
              <div className="fc-hero-image">
                {hero.image && (
                  <img
                    src={hero.image}
                    alt="Healthcare professional"
                  />
                )}
              </div>

              <div className="fc-floating-card fc-floating-top">
                <span className="fc-floating-icon">
                  <FaHeartPulse />
                </span>
                <div>
                  <strong>
                    {uiText.findClinicianFloatingTitle ||
                      "Care that comes first"}
                  </strong>
                  <small>
                    {uiText.findClinicianFloatingDescription ||
                      "Focused on your wellbeing"}
                  </small>
                </div>
              </div>

              <div className="fc-floating-card fc-floating-bottom">
                <span className="fc-floating-check">
                  <FaCircleCheck />
                </span>
                <div>
                  <strong>
                    {uiText.findClinicianBottomTitle ||
                      "Here for your health"}
                  </strong>
                  <small>
                    {uiText.findClinicianBottomDescription ||
                      "Every step of the way"}
                  </small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SEARCH SECTION */}
        <section className="fc-search-section" id="fc-search">
          <div className="fc-container">
            <div className="fc-search-heading">
              <span className="fc-eyebrow">
                {searchContent.eyebrow}
              </span>
              <h2>{searchContent.title}</h2>
              <p>{searchContent.description}</p>
            </div>

            <div className="fc-search-box">
              <FaMagnifyingGlass />
              <input
                type="text"
                placeholder={
                  searchContent.placeholder ||
                  "Search by clinician, speciality or location..."
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <button type="button" onClick={scrollToResults}>
                {searchContent.buttonText || "Search"}
                <FaArrowRight />
              </button>
            </div>
          </div>
        </section>

        {/* SPECIALITIES SECTION */}
        <section className="fc-specialities">
          <div className="fc-container">
            <div className="fc-section-heading">
              <div>
                <span className="fc-eyebrow">
                  {specialitySection.eyebrow || "EXPLORE CARE"}
                </span>
                <h2>
                  {specialitySection.title ||
                    "Find care by speciality."}
                </h2>
                <p>
                  {specialitySection.description ||
                    "Start with the area of healthcare you need."}
                </p>
              </div>

              <button
                type="button"
                className={`fc-view-all ${
                  selectedSpeciality === "All" ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedSpeciality("All");
                  scrollToResults();
                }}
              >
                View all <FaArrowRight />
              </button>
            </div>

            <div className="fc-speciality-grid">
              {specialities.map((item) => {
                const Icon = iconMap[item.icon] || FaStethoscope;

                return (
                  <button
                    type="button"
                    className={`fc-speciality-card ${
                      selectedSpeciality.toLowerCase() ===
                      (item.name || "").toLowerCase()
                        ? "selected"
                        : ""
                    }`}
                    key={item.id || item.name}
                    onClick={() => {
                      setSelectedSpeciality(item.name);
                      scrollToResults();
                    }}
                  >
                    <span className="fc-speciality-icon">
                      {item.image && !failedImages[item.id || item.name] ? (
                        <img
                          src={resolveBannerImageUrl(item.image)}
                          alt={item.name}
                          onError={() =>
                            setFailedImages((prev) => ({
                              ...prev,
                              [item.id || item.name]: true,
                            }))
                          }
                        />
                      ) : (
                        <Icon />
                      )}
                    </span>
                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                    <span className="fc-speciality-arrow">
                      <FaArrowRight />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* CLINICIAN LISTING */}
        <section className="fc-clinicians" id="fc-results">
          <div className="fc-container">
            <div className="fc-section-heading">
              <div>
                <span className="fc-eyebrow">
                  {section.eyebrow}
                </span>
                <h2>{section.title}</h2>
                <p>{section.description}</p>
              </div>

              <span className="fc-results-count">
                {filteredClinicians.length}{" "}
                {uiText.clinicianCountLabel ||
                  "clinicians available"}
              </span>
            </div>

            <div className="fc-doctor-grid">
              {filteredClinicians.length > 0 ? (
                filteredClinicians.map((doctor) => (
                  <article
                    className="fc-doctor-card"
                    key={doctor.id}
                  >
                    <div className="fc-doctor-image">
                      {doctor.image ? (
                        <img
                          src={doctor.image}
                          alt={doctor.name}
                          loading="lazy"
                        />
                      ) : (
                        <div className="fc-doctor-image-placeholder">
                          <FaUserDoctor />
                        </div>
                      )}

                      <span className="fc-doctor-tag">
                        {section.cardTag || "Hospital Doctor"}
                      </span>
                    </div>

                    <div className="fc-doctor-info">
                      <span className="fc-doctor-speciality">
                        {doctor.speciality || "General Medicine"}
                      </span>

                      <h3>{doctor.name}</h3>

                      <div className="fc-doctor-detail">
                        <FaUserDoctor />
                        {doctor.experience ||
                          "Experienced clinician"}
                      </div>

                      {doctor.location && (
                        <div className="fc-doctor-detail">
                          <FaLocationDot />
                          {doctor.location}
                        </div>
                      )}

                      <Link
                        to={`/doctors/${doctor.id}`}
                        className="fc-profile-link"
                      >
                        {section.profileButton || "Explore Profile"}
                        <FaArrowRight />
                      </Link>
                    </div>
                  </article>
                ))
              ) : (
                <div className="fc-no-results">
                  <FaMagnifyingGlass />
                  <h3>
                    {uiText.noResultsTitle ||
                      "No clinicians found"}
                  </h3>
                  <p>
                    {uiText.noResultsDescription ||
                      "Try another search or speciality."}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSelectedSpeciality("All");
                    }}
                  >
                    {uiText.clearSearchButton || "Clear search"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="fc-cta-section">
          <div className="fc-container">
            <div className="fc-cta">
              <div>
                <span className="fc-eyebrow">{cta.eyebrow}</span>
                <h2>{cta.title}</h2>
                <p>{cta.description}</p>
              </div>

              <Link to="/appointments" className="fc-cta-btn">
                {cta.buttonText ||
                  uiText.appointmentButton ||
                  "Request an Appointment"}
                <FaArrowRight />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

export default FindClinician;
