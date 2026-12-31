
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  FaCalendarCheck,
  FaUserDoctor,
  FaClock,
  FaArrowRight,
  FaCircleCheck,
  FaHeartPulse,
  FaShieldHeart,
} from "react-icons/fa6";

import SiteHeader from "../components/SiteHeader.jsx";
import SiteFooter from "../components/SiteFooter.jsx";

import { getDoctors } from "../services/doctorService.js";
import { createAppointment } from "../services/appointmentService.js";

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

const RequestAppointment = () => {
  const [form, setForm] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDoctors = async () => {
      try {
        const data = await getDoctors();

        const doctorList = Array.isArray(data)
          ? data
          : data?.doctors ||
            data?.data?.doctors ||
            data?.data ||
            [];

        if (active) {
          setDoctors(Array.isArray(doctorList) ? doctorList : []);
        }
      } catch {
        if (active) {
          setError("Unable to load doctors. Please refresh the page.");
        }
      } finally {
        if (active) setLoadingDoctors(false);
      }
    };

    loadDoctors();

    return () => {
      active = false;
    };
  }, []);

  const specialities = [
    ...new Set(
      doctors
        .map((doctor) => doctor.specialty || doctor.department?.name)
        .filter(Boolean)
    ),
  ];

  const filteredDoctors = doctors.filter(
    (doctor) =>
      (doctor.specialty || doctor.department?.name) === form.speciality
  );

  const selectedDoctor = doctors.find(
    (doctor) => String(doctor._id || doctor.id) === form.doctorId
  );

  const availableTimes =
    selectedDoctor?.availableSlots
      ?.filter(
        (slot) =>
          !slot.date || slot.date === form.appointmentDate
      )
      .map((slot) => slot.time)
      .filter(Boolean) || [];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setMessage("");
    setError("");

    if (name === "speciality") {
      setForm((prev) => ({
        ...prev,
        speciality: value,
        doctorId: "",
        doctorName: "",
        appointmentTime: "",
      }));
      return;
    }

    if (name === "doctorId") {
      const doctor = doctors.find(
        (item) => String(item._id || item.id) === value
      );

      setForm((prev) => ({
        ...prev,
        doctorId: value,
        doctorName: doctor?.name || "",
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setMessage("");
    setError("");

    try {
      const response = await createAppointment(form);

      setMessage(
        response?.message ||
          "Your appointment request has been submitted successfully."
      );

      setForm(initialForm);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const today = new Date();

  const minDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <>
      <SiteHeader />

      <main className="appointment-page appointment-standalone">
        <div className="appointment-background-shape appointment-shape-one" />
        <div className="appointment-background-shape appointment-shape-two" />

        <div className="appointment-standalone-container">
          <section className="appointment-hero">
            <div className="appointment-hero-inner">
              <div>
                <span className="appointment-eyebrow">
                  <FaCalendarCheck />
                  BUNDELKHAND HOSPITAL
                </span>

                <h1>
                  Request Your
                  <br />
                  <span>Appointment.</span>
                </h1>

                <p>
                  Quality healthcare starts with the right appointment.
                  Choose your specialist and request a convenient time.
                </p>

                <div className="appointment-hero-trust">
                  <FaShieldHeart />
                  Your health information is handled with care.
                </div>
              </div>

              <div className="appointment-hero-art">
                <div className="appointment-art-icon">
                  <FaCalendarCheck />
                </div>
                <span>Care that fits your schedule</span>
                <small>YOUR CARE, CONNECTED.</small>
              </div>
            </div>
          </section>

          <section className="appointment-form-section">
            <div className="appointment-layout">
              <div className="appointment-side-content">
                <span className="appointment-section-label">
                  LET'S GET STARTED
                </span>

                <h2>
                  Your health deserves
                  <br />
                  dedicated care.
                </h2>

                <p>
                  Share your details and let our healthcare team
                  help you find the right care.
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
                    <strong>Choose your preferred time</strong>
                    <p>Request a time that works for you.</p>
                  </div>
                </div>

                <div className="appointment-benefit">
                  <span><FaUserDoctor /></span>
                  <div>
                    <strong>Personalised attention</strong>
                    <p>Our care team is here to guide you.</p>
                  </div>
                </div>

                <div className="appointment-side-note">
                  <FaHeartPulse />
                  <span>Your wellbeing is our priority.</span>
                </div>
              </div>

              <div className="appointment-form-card">
                <div className="appointment-form-heading">
                  <span>APPOINTMENT DETAILS</span>
                  <h2>Request an Appointment</h2>
                  <p>
                    Complete the form below to request your appointment.
                  </p>
                </div>

                {message && (
                  <div className="appointment-success">
                    <FaCircleCheck />
                    {message}
                  </div>
                )}

                {error && (
                  <div className="appointment-error">
                    {error}
                  </div>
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
                          {loadingDoctors
                            ? "Loading doctors..."
                            : "Choose doctor"}
                        </option>

                        {filteredDoctors.map((doctor) => (
                          <option
                            key={doctor._id || doctor.id}
                            value={doctor._id || doctor.id}
                          >
                            {doctor.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="appointment-field">
                      <label htmlFor="appointmentDate">Preferred Date *</label>
                      <input
                        id="appointmentDate"
                        type="date"
                        name="appointmentDate"
                        min={minDate}
                        value={form.appointmentDate}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="appointment-field appointment-full-field">
                      <label htmlFor="appointmentTime">Preferred Time *</label>
                      <select
                        id="appointmentTime"
                        name="appointmentTime"
                        value={form.appointmentTime}
                        onChange={handleChange}
                        required
                        disabled={
                          !form.doctorId ||
                          !form.appointmentDate ||
                          availableTimes.length === 0
                        }
                      >
                        <option value="">
                          {!form.doctorId || !form.appointmentDate
                            ? "Select doctor and date first"
                            : "No available times for this date"}
                        </option>

                        {availableTimes.map((time) => (
                          <option key={time} value={time}>
                            {time}
                          </option>
                        ))}
                      </select>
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
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="appointment-submit-btn"
                    disabled={submitting || loadingDoctors}
                  >
                    {submitting ? "Submitting..." : "Request Appointment"}
                    {!submitting && <FaArrowRight />}
                  </button>

                  <p className="appointment-form-note">
                    Your request will be reviewed by our care team.
                    Submission does not mean your appointment is confirmed.
                  </p>
                </form>
              </div>
            </div>
          </section>
        </div>
      </main>

      <SiteFooter />
    </>
  );
};

export default RequestAppointment;
