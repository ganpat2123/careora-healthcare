
import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import {
  FaStethoscope,
  FaArrowRight,
  FaArrowLeft,
  FaCalendarCheck,
  FaLocationDot,
  FaGraduationCap,
  FaBriefcase,
  FaClock,
} from "react-icons/fa6";

import {
  getDoctors,
  getDoctor,
} from "../services/doctorService.js";

function Loader() {
  return (
    <div className="doctor-loading">
      <div className="doctor-spinner" />
      <p>Loading clinician profile...</p>
    </div>
  );
}

function ErrorState({ message }) {
  return (
    <div className="doctor-empty-state">
      <FaStethoscope />
      <h2>Unable to load this profile</h2>
      <p>{message}</p>
      <Link to="/doctors" className="btn-primary-custom">
        Back to clinicians <FaArrowLeft />
      </Link>
    </div>
  );
}

function EmptyState({ title, message }) {
  return (
    <div className="doctor-empty-state">
      <FaStethoscope />
      <h2>{title}</h2>
      <p>{message}</p>
      <Link to="/care-team" className="btn-primary-custom">
        Back to care team <FaArrowLeft />
      </Link>
    </div>
  );
}

function getDoctorArray(response) {
  let data = response;

  for (let i = 0; i < 5; i++) {
    if (Array.isArray(data)) return data;

    if (data && typeof data === "object") {
      data =
        data.data ??
        data.doctors ??
        data.results ??
        data.items;
    } else {
      break;
    }
  }

  return Array.isArray(data) ? data : [];
}

function getUpcomingSlots(doctor) {
  const slots =
    doctor?.availableSlots ||
    doctor?.appointmentSlots ||
    doctor?.availability ||
    [];

  if (!Array.isArray(slots)) return [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return slots
    .filter((slot) => {
      if (!slot?.date || !slot?.time) return false;

      const date = new Date(`${slot.date}T00:00:00`);

      return (
        !Number.isNaN(date.getTime()) &&
        date >= today
      );
    })
    .sort(
      (a, b) =>
        new Date(`${a.date}T00:00:00`) -
        new Date(`${b.date}T00:00:00`)
    );
}

function getDoctorPhoto(doctor) {
  return (
    doctor?.imageUrl ||
    doctor?.doctorImage ||
    doctor?.profileImage ||
    doctor?.photo ||
    doctor?.image ||
    doctor?.avatar ||
    ""
  );
}

export default function DoctorProfile() {
  const { id } = useParams();

  const [doctor, setDoctor] = useState(null);
  const [allDoctors, setAllDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    let active = true;

    const loadDoctor = async () => {
      try {
        setLoading(true);
        setError("");
        setDoctor(null);
        setImageFailed(false);

        // Fetch selected doctor directly using MongoDB ID.
        const doctorResponse = await getDoctor(id);

        if (!active) return;

        const selectedDoctor =
          doctorResponse?.data?.data ??
          doctorResponse?.data ??
          doctorResponse;

        if (!selectedDoctor?._id) {
          setError("Doctor profile data is invalid.");
          return;
        }

        setDoctor(selectedDoctor);

        // Fetch other doctors separately for related profiles.
        try {
          const doctorsResponse = await getDoctors();
          const doctors = getDoctorArray(doctorsResponse);

          if (active) {
            setAllDoctors(doctors);
          }
        } catch (relatedError) {
          console.error(
            "Related doctors loading error:",
            relatedError
          );
        }
      } catch (err) {
        console.error("Doctor profile error:", err);

        if (active) {
          setError(
            err?.response?.data?.message ||
              "Unable to load clinician details. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (id) {
      loadDoctor();
    } else {
      setLoading(false);
      setError("Doctor ID is missing from the URL.");
    }

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <Loader />;

  if (error) {
    return <ErrorState message={error} />;
  }

  if (!doctor) {
    return (
      <EmptyState
        title="This profile is unavailable"
        message="The clinician may no longer be listed in the directory."
      />
    );
  }

  const doctorPhoto = getDoctorPhoto(doctor);

  const departmentName =
    doctor.department?.name ||
    (typeof doctor.department === "string"
      ? doctor.department
      : "");

  const availableSlots = getUpcomingSlots(doctor);

  const currentDepartmentId =
    doctor.department?._id || doctor.department;

  const relatedDoctors = allDoctors
    .filter(
      (item) =>
        String(item._id) !== String(doctor._id)
    )
    .filter((item) => {
      if (!currentDepartmentId) return true;

      const itemDepartmentId =
        item.department?._id || item.department;

      return (
        String(itemDepartmentId || "") ===
        String(currentDepartmentId)
      );
    })
    .slice(0, 3);

  return (
    <div className="doctor-profile-page">

      {/* Doctor Profile */}
      <section className="detail-profile-grid">

        <div className="detail-profile-portrait">
          {doctorPhoto && !imageFailed ? (
            <img
              src={doctorPhoto}
              alt={doctor.name || "Doctor"}
              className="doctor-profile-photo"
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          ) : (
            <div className="doctor-profile-photo-placeholder">
              <FaStethoscope />
              <span>Doctor photo unavailable</span>
            </div>
          )}

          <span className="detail-image-caption">
            BUNDELKHAND HOSPITAL / DOCTOR PROFILE
          </span>
        </div>

        <div className="detail-profile-copy">

          <p className="eyebrow">
            {doctor.specialty ||
              departmentName ||
              "Care specialist"}
          </p>

          <h2>{doctor.name}</h2>

          {doctor.bio && (
            <p className="detail-lead">
              {doctor.bio}
            </p>
          )}

          <div className="profile-facts">

            {doctor.qualifications && (
              <p>
                <strong>
                  <FaGraduationCap /> Qualifications
                </strong>
                <span>{doctor.qualifications}</span>
              </p>
            )}

            {doctor.experience && (
              <p>
                <strong>
                  <FaBriefcase /> Experience
                </strong>
                <span>{doctor.experience}</span>
              </p>
            )}

            {doctor.location && (
              <p>
                <strong>
                  <FaLocationDot /> Location
                </strong>
                <span>{doctor.location}</span>
              </p>
            )}

            {departmentName && (
              <p>
                <strong>
                  <FaStethoscope /> Department
                </strong>
                <span>{departmentName}</span>
              </p>
            )}

            {doctor.consultationDetails && (
              <p>
                <strong>
                  <FaCalendarCheck /> Consultation
                </strong>
                <span>{doctor.consultationDetails}</span>
              </p>
            )}

          </div>

          {/* Appointment Availability */}
          <section className="profile-availability">

            <h3>
              <FaClock /> Published appointment times
            </h3>

            {doctor.available &&
            availableSlots.length > 0 ? (
              <ul>
                {availableSlots.slice(0, 5).map(
                  (slot, index) => (
                    <li
                      key={`${slot.date}-${slot.time}-${index}`}
                    >
                      {new Date(
                        `${slot.date}T00:00:00`
                      ).toLocaleDateString("en-IN")}
                      {" · "}
                      {slot.time}
                    </li>
                  )
                )}
              </ul>
            ) : (
              <p>
                There are no bookable times published
                for this profile right now.
              </p>
            )}

          </section>

          {doctor.available &&
          availableSlots.length > 0 ? (
            <Link
              to={`/appointments?doctor=${doctor._id}`}
              className="btn-primary-custom"
            >
              Request an appointment
              <FaArrowRight />
            </Link>
          ) : (
            <Link
              to="/contact"
              className="btn-primary-custom"
            >
              Ask about availability
              <FaArrowRight />
            </Link>
          )}

        </div>
      </section>

      {/* Related Doctors */}
      {relatedDoctors.length > 0 && (
        <section className="related-doctors">

          <div className="section-heading-row">
            <div>
              <span className="page-index">
                BUNDELKHAND HOSPITAL DOCTORS
              </span>

              <h2>Meet more of the care team</h2>
            </div>
          </div>

          <div className="related-doctor-grid">

            {relatedDoctors.map((item) => {
              const itemPhoto = getDoctorPhoto(item);

              return (
                <Link
                  to={`/doctors/${item._id}`}
                  className="related-doctor-card"
                  key={item._id}
                >
                  {itemPhoto ? (
                    <img
                      src={itemPhoto}
                      alt={item.name || "Doctor"}
                      loading="lazy"
                    />
                  ) : (
                    <span className="directory-image-empty">
                      <FaStethoscope />
                    </span>
                  )}

                  <span>
                    <strong>{item.name}</strong>

                    <small>
                      {item.specialty ||
                        item.department?.name ||
                        "Care specialist"}
                    </small>
                  </span>

                </Link>
              );
            })}

          </div>
        </section>
      )}

    </div>
  );
}
