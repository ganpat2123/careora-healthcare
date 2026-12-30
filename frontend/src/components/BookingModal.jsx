import { useEffect, useState } from "react";
import { FaArrowRight, FaCheck, FaXmark } from "react-icons/fa6";
import { getDoctors } from "../services/doctorService.js";
import { createAppointment } from "../services/appointmentService.js";
export default function BookingModal({ doctor, onClose }) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [doctors, setDoctors] = useState([]);
  useEffect(() => {
    if (!doctor)
      getDoctors()
        .then(setDoctors)
        .catch(() => {});
  }, [doctor]);
  const submit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    data.patientName = data.name;
    data.doctor = doctor?._id || doctor?.id || data.doctor;
    try {
      await createAppointment(data);
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Please sign in before submitting this appointment request.",
      );
    }
  };
  return (
    <div
      className="modal-backdrop-custom"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="booking-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close appointment form"
        >
          <FaXmark />
        </button>
        {submitted ? (
          <div className="modal-confirmation">
            <span className="modal-success-icon">
              <FaCheck aria-hidden="true" />
            </span>
            <h2>Request received</h2>
            <p>
              Your appointment request was saved. The care team will follow up
              to confirm the visit.
            </p>
            <button
              className="btn btn-primary-custom"
              type="button"
              onClick={onClose}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2 id="booking-title">Request an appointment</h2>
            <p className="modal-intro">
              {doctor
                ? `Request a visit with ${doctor.name}.`
                : "Share a few details to begin your appointment request."}
            </p>
            <form className="modal-form" onSubmit={submit}>
              <label>
                Full name
                <input
                  name="name"
                  autoComplete="name"
                  required
                  placeholder="Your name"
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder="you@example.com"
                />
              </label>
              {!doctor && (
                <label>
                  Clinician
                  <select name="doctor" required defaultValue="">
                    <option value="">Choose a clinician</option>
                    {doctors.map((d) => (
                      <option value={d._id} key={d._id}>
                        {d.name} — {d.specialty}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Preferred date
                <input
                  name="date"
                  type="date"
                  required
                  min={new Date().toISOString().slice(0, 10)}
                />
              </label>
              <label>
                Preferred time
                <input name="time" type="time" required />
              </label>
              <button className="btn btn-primary-custom w-100" type="submit">
                Send request <FaArrowRight aria-hidden="true" />
              </button>
              <p role="alert">{error}</p>
            </form>
            <p className="form-disclaimer">
              Sign in is required to save an appointment request.
            </p>
          </>
        )}
      </section>
    </div>
  );
}
