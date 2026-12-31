
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import {
  FaCalendarCheck,
  FaUserDoctor,
  FaClock,
  FaArrowRight,
  FaCircleCheck,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { getDoctors } from "../services/doctorService";
import { createAppointment } from "../services/appointmentService";
import "./appointments.css";

const initialForm = {
  patientName: "",
  email: "",
  phone: "",
  speciality: "",
  doctorId: "",
  doctorName: "",
  appointmentDate: "",
  appointmentTime: "",
  reason: "",
};

const getSpeciality = (doctor) =>
  doctor?.specialty ||
  doctor?.department?.name ||
  doctor?.speciality ||
  "";

const getDoctorId = (doctor) => String(doctor?._id || doctor?.id || "");

const getLocalDate = () => {
  const today = new Date();

  return [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");
};

const getSlotDate = (date) => {
  if (!date) return "";

  if (typeof date === "string" && /^\d{4}-\d{2}-\d{2}/.test(date)) {
    return date.slice(0, 10);
  }

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "";

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
};

const Appointments = () => {
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Keep the same key while retrying the same appointment submission.
  const [idempotencyKey, setIdempotencyKey] = useState("");

  useEffect(() => {
    let active = true;

    const loadDoctors = async () => {
      try {
        const response = await getDoctors();
        const list = Array.isArray(response) ? response : [];

        if (!active) return;

        setDoctors(list);

        const requestedDoctorId = searchParams.get("doctor");

        if (requestedDoctorId) {
          const doctor = list.find(
            (item) => getDoctorId(item) === requestedDoctorId
          );

          if (doctor) {
            setForm((prev) => ({
              ...prev,
              doctorId: getDoctorId(doctor),
              doctorName: doctor.name || "",
              speciality: getSpeciality(doctor),
            }));
          }
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load doctors. Please refresh the page."
          );
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    loadDoctors();

    return () => {
      active = false;
    };
  }, [searchParams]);

  const specialities = useMemo(
    () => [...new Set(doctors.map(getSpeciality).filter(Boolean))],
    [doctors]
  );

  const filteredDoctors = useMemo(
    () =>
      doctors.filter(
        (doctor) => getSpeciality(doctor) === form.speciality
      ),
    [doctors, form.speciality]
  );

  const selectedDoctor = doctors.find(
    (doctor) => getDoctorId(doctor) === form.doctorId
  );

  const availableTimes = useMemo(() => {
    if (!selectedDoctor || !form.appointmentDate) return [];

    return [
      ...new Set(
        (selectedDoctor.availableSlots || [])
          .filter((slot) => {
            if (!slot.date) return true;

            return getSlotDate(slot.date) === form.appointmentDate;
          })
          .map((slot) => slot.time)
          .filter(Boolean)
      ),
    ];
  }, [selectedDoctor, form.appointmentDate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setMessage("");
    setError("");

    // A changed form represents a new submission.
    setIdempotencyKey("");

    if (name === "speciality") {
      setForm((prev) => ({
        ...prev,
        speciality: value,
        doctorId: "",
        doctorName: "",
        appointmentTime: "",
        appointmentDate: "",
      }));
      return;
    }

    if (name === "doctorId") {
      const doctor = doctors.find(
        (item) => getDoctorId(item) === value
      );

      setForm((prev) => ({
        ...prev,
        doctorId: value,
        doctorName: doctor?.name || "",
        speciality: doctor ? getSpeciality(doctor) : prev.speciality,
        appointmentDate: "",
        appointmentTime: "",
      }));
      return;
    }

    if (name === "appointmentDate") {
      setForm((prev) => ({
        ...prev,
        appointmentDate: value,
        appointmentTime: "",
      }));
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const minDate = getLocalDate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!selectedDoctor) {
      setError("Please select a valid doctor.");
      return;
    }

    if (!availableTimes.includes(form.appointmentTime)) {
      setError("Please select an available appointment time.");
      return;
    }

    if (form.appointmentDate < minDate) {
      setError("Please select today or a future date.");
      return;
    }

    setSubmitting(true);
    setMessage("");
    setError("");

    // Generate once and reuse the same key when retrying unchanged data.
    const requestKey =
      idempotencyKey ||
      (globalThis.crypto?.randomUUID?.() ||
        `appointment-${Date.now()}-${Math.random().toString(36).slice(2)}`);

    setIdempotencyKey(requestKey);

    try {
      const response = await createAppointment({
        ...form,
        doctorName: selectedDoctor.name || form.doctorName,
        idempotencyKey: requestKey,
      });

      setMessage(
        response.message ||
          "Your appointment request has been submitted successfully."
      );

      setForm(initialForm);
      setIdempotencyKey("");

      window.history.replaceState({}, "", "/appointments");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit appointment. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SiteHeader />

      <main className="appointment-page">
        <section className="appointment-hero">
          <div className="container appointment-hero-inner">
            <div>
              <span className="appointment-eyebrow">
                <FaCalendarCheck /> APPOINTMENT REQUEST
              </span>

              <h1>
                Your health deserves <span>dedicated care.</span>
              </h1>

              <p>
                Choose your specialist, find a convenient time, and take
                the next step towards better health.
              </p>
            </div>

            <div className="appointment-hero-art">
              <div className="appointment-art-icon">
                <FaCalendarCheck />
              </div>
              <span>Care that fits your schedule</span>
            </div>
          </div>
        </section>

        <section className="appointment-form-section">
          <div className="container appointment-layout">
            <div className="appointment-side-content">
              <span className="appointment-section-label">
                LET'S GET STARTED
              </span>

              <h2>Book your appointment with confidence.</h2>

              <p>
                Share a few details with us. Our team will review your
                request and follow up with you.
              </p>

              <div className="appointment-benefit">
                <span><FaCircleCheck /></span>
                <div>
                  <strong>Choose your specialist</strong>
                  <p>Find the right care for your needs.</p>
                </div>
              </div>

              <div className="appointment-benefit">
                <span><FaClock /></span>
                <div>
                  <strong>Request a convenient time</strong>
                  <p>Tell us when you would prefer to visit.</p>
                </div>
              </div>

              <div className="appointment-benefit">
                <span><FaUserDoctor /></span>
                <div>
                  <strong>Personalised attention</strong>
                  <p>Our care team is here to guide you.</p>
                </div>
              </div>
            </div>

            <div className="appointment-form-card">
              <div className="appointment-form-heading">
                <span>YOUR DETAILS</span>
                <h2>Request an appointment</h2>
                <p>Fields marked with * are required.</p>
              </div>

              {message && (
                <div className="appointment-success">
                  <FaCircleCheck /> {message}
                </div>
              )}

              {error && (
                <div className="appointment-error">{error}</div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="appointment-form-grid">
                  <div className="appointment-field">
                    <label htmlFor="patientName">Patient Name *</label>
                    <input
                      id="patientName"
                      name="patientName"
                      value={form.patientName}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      required
                      minLength={2}
                      maxLength={100}
                    />
                  </div>

                  <div className="appointment-field">
                    <label htmlFor="email">Email Address *</label>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      required
                      maxLength={150}
                    />
                  </div>

                  <div className="appointment-field">
                    <label htmlFor="phone">Phone Number *</label>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Enter phone number"
                      required
                      maxLength={20}
                    />
                  </div>

                  <div className="appointment-field">
                    <label htmlFor="speciality">Select Speciality *</label>
                    <select
                      id="speciality"
                      name="speciality"
                      value={form.speciality}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Choose speciality</option>
                      {specialities.map((speciality) => (
                        <option key={speciality} value={speciality}>
                          {speciality}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="appointment-field">
                    <label htmlFor="doctorId">Select Doctor *</label>
                    <select
                      id="doctorId"
                      name="doctorId"
                      value={form.doctorId}
                      onChange={handleChange}
                      required
                      disabled={!form.speciality || loadingDoctors}
                    >
                      <option value="">
                        {loadingDoctors ? "Loading doctors..." : "Choose doctor"}
                      </option>

                      {filteredDoctors.map((doctor) => (
                        <option
                          key={getDoctorId(doctor)}
                          value={getDoctorId(doctor)}
                        >
                          {doctor.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="appointment-field">
                    <label htmlFor="appointmentDate">
                      Preferred Date *
                    </label>
                    <input
                      id="appointmentDate"
                      type="date"
                      name="appointmentDate"
                      min={minDate}
                      value={form.appointmentDate}
                      onChange={handleChange}
                      required
                      disabled={!form.doctorId}
                    />
                  </div>

                  <div className="appointment-field appointment-full-field">
                    <label htmlFor="appointmentTime">
                      Preferred Time *
                    </label>

                    <select
                      id="appointmentTime"
                      name="appointmentTime"
                      value={form.appointmentTime}
                      onChange={handleChange}
                      required
                      disabled={!form.doctorId || !form.appointmentDate}
                    >
                      <option value="">Choose preferred time</option>

                      {availableTimes.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>

                    {form.doctorId &&
                      form.appointmentDate &&
                      availableTimes.length === 0 && (
                        <small>
                          No available slots for this date. Please choose
                          another date.
                        </small>
                      )}
                  </div>

                  <div className="appointment-field appointment-full-field">
                    <label htmlFor="reason">Reason for Visit</label>
                    <textarea
                      id="reason"
                      name="reason"
                      value={form.reason}
                      onChange={handleChange}
                      placeholder="Briefly describe your concern (optional)"
                      rows="4"
                      maxLength={3000}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="appointment-submit-btn"
                  disabled={
                    submitting ||
                    loadingDoctors ||
                    !selectedDoctor ||
                    availableTimes.length === 0
                  }
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Appointment Request"}

                  {!submitting && <FaArrowRight />}
                </button>

                <p className="appointment-form-note">
                  Your request will be reviewed by our care team. Submission
                  does not mean your appointment is confirmed.
                </p>
              </form>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
};

export default Appointments;
