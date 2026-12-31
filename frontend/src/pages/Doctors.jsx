
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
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
  (typeof doctor?.department === "string" ? doctor.department : "") ||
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

const getDoctorExperience = (doctor) => {
  const experience = doctor?.experience;
  if (!experience) return "";

  return String(experience).toLowerCase().includes("experience")
    ? experience
    : `${experience} experience`;
};

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [speciality, setSpeciality] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadDoctors = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getDoctors();

        const doctorList = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.doctors)
              ? response.doctors
              : [];

        if (isMounted) {
          setDoctors(doctorList);
        }
      } catch (err) {
        console.error("Doctors API Error:", err);

        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              "Unable to load doctors. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  const specialities = useMemo(() => {
    const values = doctors
      .map(getDoctorSpeciality)
      .filter(Boolean);

    return ["All", ...new Set(values)];
  }, [doctors]);

  const filteredDoctors = useMemo(() => {
    const query = search.trim().toLowerCase();

    return doctors.filter((doctor) => {
      const name = getDoctorName(doctor).toLowerCase();
      const department = getDoctorSpeciality(doctor).toLowerCase();

      const qualification = String(
        doctor?.qualifications || doctor?.qualification || ""
      ).toLowerCase();

      const location = String(doctor?.location || "").toLowerCase();

      const matchesSearch =
        !query ||
        name.includes(query) ||
        department.includes(query) ||
        qualification.includes(query) ||
        location.includes(query);

      const matchesSpeciality =
        speciality === "All" ||
        getDoctorSpeciality(doctor) === speciality;

      return matchesSearch && matchesSpeciality;
    });
  }, [doctors, search, speciality]);

  return (
    <>
      <SiteHeader />

      <main className="doctor-directory-page">
        {/* Hero Section */}
        <section className="doctor-directory-hero">
          <div className="doctor-directory-container">
            <div className="doctor-directory-hero-content">
              <span className="doctor-directory-eyebrow">
                BUNDELKHAND HOSPITAL / OUR DOCTORS
              </span>

              <h1>
                Meet our
                <br />
                <span>medical experts.</span>
              </h1>

              <p>
                Find experienced doctors across multiple specialities.
                Explore their expertise and take the next step towards
                better health.
              </p>

              <div className="doctor-directory-search">
                <FaMagnifyingGlass />

                <input
                  type="search"
                  placeholder="Search doctor or speciality..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search doctors"
                />
              </div>
            </div>

            <div className="doctor-directory-hero-card">
              <div className="doctor-directory-hero-icon">
                <FaUserDoctor />
              </div>

              <span>BUNDELKHAND HOSPITAL CLINICIANS</span>

              <h2>Expert care starts with the right doctor.</h2>

              <p>
                Browse our directory and find a healthcare professional
                who understands your needs.
              </p>
            </div>
          </div>
        </section>

        {/* Doctor Listing */}
        <section className="doctor-directory-listing">
          <div className="doctor-directory-container">
            <div className="doctor-directory-heading">
              <div>
                <span className="doctor-directory-eyebrow">
                  YOUR HEALTH, OUR PRIORITY
                </span>

                <h2>Our doctors</h2>

                <p>
                  Get to know our doctors, their experience and areas
                  of expertise.
                </p>
              </div>

              <div className="doctor-directory-filter">
                <FaFilter />

                <select
                  value={speciality}
                  onChange={(e) => setSpeciality(e.target.value)}
                  aria-label="Filter doctors by speciality"
                >
                  {specialities.map((item) => (
                    <option key={item} value={item}>
                      {item === "All" ? "All Specialities" : item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Loading */}
            {loading ? (
              <div className="doctor-directory-state">
                Loading doctors...
              </div>
            ) : error ? (
              /* Error */
              <div className="doctor-directory-state doctor-directory-error">
                {error}
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  style={{ marginLeft: "12px" }}
                >
                  Retry
                </button>
              </div>
            ) : filteredDoctors.length === 0 ? (
              /* Empty State */
              <div className="doctor-directory-empty">
                <FaUserDoctor />

                <h3>
                  {doctors.length === 0
                    ? "No doctors available"
                    : "No doctors found"}
                </h3>

                <p>
                  {doctors.length === 0
                    ? "Our medical team will be available here soon."
                    : "Try another search or choose a different speciality."}
                </p>
              </div>
            ) : (
              <>
                <div className="doctor-directory-count">
                  Showing {filteredDoctors.length} doctor
                  {filteredDoctors.length !== 1 ? "s" : ""}
                </div>

                <div className="doctor-directory-grid">
                  {filteredDoctors.map((doctor, index) => {
                    const id = doctor._id || doctor.id;
                    const name = getDoctorName(doctor);
                    const department = getDoctorSpeciality(doctor);

                    const photo = getDoctorPhoto(doctor);

                    const qualification =
                      doctor.qualifications ||
                      doctor.qualification ||
                      doctor.education ||
                      "";

                    const location =
                      doctor.location || "";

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
                              {getDoctorExperience(doctor)}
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
                                View Profile <FaArrowRight />
                              </Link>
                            ) : (
                              <span className="doctor-directory-profile">
                                Profile unavailable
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
                              Book Visit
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
