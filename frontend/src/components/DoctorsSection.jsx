
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaArrowRight,
  FaLocationDot,
  FaUserDoctor,
  FaCalendarCheck,
  FaGraduationCap,
} from "react-icons/fa6";

import SectionHeading from "./SectionHeading.jsx";

function DoctorsSection({
  content,
  doctors = [],
  onBook,
  isFiltered = false,
  onClear,
}) {
  const { t } = useTranslation();
  if (!content) return null;

  const safeDoctors = Array.isArray(doctors)
    ? doctors.slice(0, 10)
    : [];

  return (
    <section
      className="section-padding doctors-section"
      id="doctors"
    >
      <div className="container">
        {isFiltered && (
          <div className="search-results-bar" role="status">
            <span>
              {safeDoctors.length}{" "}
              {safeDoctors.length === 1
                ? "clinician"
                : "clinicians"}{" "}
              match your search
            </span>

            <button type="button" onClick={onClear}>
              Clear filters
            </button>
          </div>
        )}

        <SectionHeading
          eyebrow={content.eyebrow || "MEET THE PEOPLE WHO CARE"}
          title={content.title || "A good connection changes everything."}
          accent={content.accent || ""}
          description={
            content.description ||
            "Meet the doctors who are part of our available care team. Find a clinician whose approach feels right for you."
          }
        />

        {safeDoctors.length > 0 ? (
          <>
            <div className="care-team-heading-row">
              <div>
                <span className="care-team-kicker">
                  <FaUserDoctor />
                  OUR AVAILABLE CARE TEAM
                </span>

                <p>
                  Meet our medical experts and find the right care.
                </p>
              </div>

              <span className="care-team-count">
                {String(safeDoctors.length).padStart(2, "0")}{" "}
                <small>Doctors</small>
              </span>
            </div>

            <div className="care-team-grid">
              {safeDoctors.map((doctor, index) => {
                const doctorId = doctor.id || doctor._id;

                const doctorName =
                  doctor.name || "Hospital Doctor";

                const specialty =
                  typeof doctor.specialty === "string"
                    ? doctor.specialty
                    : doctor.specialty?.name ||
                      doctor.department?.name ||
                      "Medical Specialist";

                const experience =
                  doctor.experience || "Experienced Professional";

                const location =
                  typeof doctor.location === "string"
                    ? doctor.location
                    : doctor.location?.name ||
                      "Bundelkhand Hospital";

                const image =
                  doctor.imageUrl ||
                  doctor.doctorImage ||
                  doctor.profileImage ||
                  doctor.photo ||
                  "";

                return (
                  <article
                    className="care-team-card"
                    key={doctorId || `${doctorName}-${index}`}
                  >
                    <div className="care-team-image">
                      {image ? (
                        <img
                          src={image}
                          alt={doctorName}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80";
                          }}
                        />
                      ) : (
                        <div className="care-team-image-placeholder">
                          <FaUserDoctor />
                        </div>
                      )}

                      <span className="care-team-specialty">
                        {specialty}
                      </span>
                    </div>

                    <div className="care-team-card-content">
                      <span className="care-team-number">
                        DOCTOR {String(index + 1).padStart(2, "0")}
                      </span>

                      <h3>{doctorName}</h3>

                      <div className="care-team-detail">
                        <FaGraduationCap />
                        <span>{experience}</span>
                      </div>

                      <div className="care-team-detail">
                        <FaLocationDot />
                        <span>{location}</span>
                      </div>

                      {doctor.qualifications && (
                        <p className="care-team-qualification">
                          {Array.isArray(doctor.qualifications)
                            ? doctor.qualifications.join(", ")
                            : doctor.qualifications}
                        </p>
                      )}

                      <div className="care-team-card-actions">
                        <Link
                          className="care-profile-link"
                          to={
                            doctorId
                              ? `/doctors/${doctorId}`
                              : "/doctors"
                          }
                        >
                          View Profile
                          <FaArrowRight />
                        </Link>

                        <button
                          className="care-book-button"
                          type="button"
                          onClick={() => onBook?.(doctor)}
                        >
                          <FaCalendarCheck />
                          Book
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="care-team-bottom">
              <p>
                The right care starts with the right connection.
              </p>

              <Link
                className="care-team-all-link"
                to="/doctors"
              >
                View All Doctors
                <FaArrowRight />
              </Link>
            </div>
          </>
        ) : (
          <div className="care-team-empty">
            <FaUserDoctor />
            <h3>
              {content.emptyTitle || "Our care team is being updated"}
            </h3>
            <p>
              {content.emptyDescription ||
                "Please visit our doctors directory to explore available clinicians."}
            </p>

            {isFiltered && (
              <button type="button" onClick={onClear}>
                Clear filters
              </button>
            )}

            <Link to="/doctors">
              Explore Doctors <FaArrowRight />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

export default DoctorsSection;
