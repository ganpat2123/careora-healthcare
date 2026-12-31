
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaCalendarCheck,
  FaLocationDot,
  FaBriefcase,
  FaGraduationCap,
  FaCircleCheck } from
"react-icons/fa6";

import { getDoctor } from "../services/doctorService.js";
import "./doctor-profile.css";

export default function DoctorProfile() {const { t } = useTranslation();
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDoctor = async () => {
      if (!id) {
        setError("Doctor ID is missing from the URL.");
        setLoading(false);
        return;
      }

      try {
        const data = await getDoctor(id);
        if (active) {
          if (!data) throw new Error("Doctor profile not found.");
          setDoctor(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load this doctor profile."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDoctor();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <main className="doctor-profile-state">{t("Loading doctor profile...")}</main>;
  }

  if (error || !doctor) {
    return (
      <main className="doctor-profile-state">
        <h2>{t("Unable to load this profile")}</h2>
        <p>{error || "Doctor profile not found."}</p>
        <Link to="/doctors"> <FaArrowLeft />{t("Back to clinicians")}</Link>
      </main>);

  }

  const name = doctor.name || doctor.fullName || "Clinician";
  const specialty =
  doctor.specialty || doctor.department?.name || "Healthcare Specialist";
  const image =
  doctor.doctorImage ||
  doctor.imageUrl ||
  doctor.image ||
  "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=900";

  const slots = Array.isArray(doctor.availableSlots) ?
  doctor.availableSlots :
  [];

  return (
    <main className="doctor-profile-page">
      <section className="doctor-profile-hero">
        <div className="doctor-profile-container">
          <Link className="doctor-profile-back" to="/doctors">
            <FaArrowLeft />{t("Back to clinicians")}
          </Link>

          <div className="doctor-profile-card">
            <div className="doctor-profile-image">
              <img src={image} alt={name} />
              {doctor.available &&
              <span><FaCircleCheck />{t("Available")}</span>
              }
            </div>

            <div className="doctor-profile-content">
              <span className="doctor-profile-eyebrow">{t("BUNDELKHAND HOSPITAL / OUR CLINICIANS")}</span>
              <h1>{name}</h1>
              <h2>{specialty}</h2>

              <p className="doctor-profile-bio">
                {doctor.bio || "Dedicated to providing thoughtful, patient-centred healthcare."}
              </p>

              <div className="doctor-profile-meta">
                {doctor.experience &&
                <span><FaBriefcase /> {doctor.experience}{t("experience")}</span>
                }
                {doctor.location &&
                <span><FaLocationDot /> {doctor.location}</span>
                }
                {doctor.qualifications &&
                <span><FaGraduationCap /> {Array.isArray(doctor.qualifications) ?
                  doctor.qualifications.join(", ") :
                  doctor.qualifications}</span>
                }
              </div>

              <Link
                className="doctor-profile-book"
                to={`/appointments?doctor=${encodeURIComponent(id)}`}
              >
                <FaCalendarCheck />{t("Request an appointment")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="doctor-profile-details doctor-profile-container">
        <div>
          <span className="doctor-profile-eyebrow">{t("ABOUT THE CLINICIAN")}</span>
          <h2>{t("Care built around you.")}</h2>
          <p>{doctor.bio || "Our clinician is committed to providing personalised care and clear guidance."}</p>
        </div>

        <div className="doctor-profile-info">
          <h3>{t("Consultation information")}</h3>
          <p>{doctor.consultationDetails || "Contact Bundelkhand Hospital to learn more about consultation availability."}</p>

          <h3>{t("Available appointment slots")}</h3>
          {slots.length ?
          <ul>
              {slots.map((slot, index) =>
            <li key={slot._id || index}>
                  {slot.date ? new Date(slot.date).toLocaleDateString() : ""}
                  {slot.time ? ` — ${slot.time}` : ""}
                </li>
            )}
            </ul> :

          <p>{t("Please contact our team for available appointment times.")}</p>
          }
        </div>
      </section>
    </main>);

}