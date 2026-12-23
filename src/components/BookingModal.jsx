import { useState } from "react";
import { FaArrowRight, FaCheck, FaXmark } from "react-icons/fa6";

function BookingModal({ doctor, onClose }) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="booking-modal" role="dialog" aria-modal="true" aria-labelledby="booking-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close appointment form"><FaXmark /></button>
        {submitted ? (
          <div className="modal-confirmation">
            <span className="modal-success-icon"><FaCheck aria-hidden="true" /></span>
            <h2>Request ready</h2>
            <p>This preview does not contact a clinic or save personal information. In a live service, your care team would follow up to confirm the visit.</p>
            <button className="btn btn-primary-custom" type="button" onClick={onClose}>Done</button>
          </div>
        ) : (
          <>
            <p className="eyebrow">YOUR NEXT STEP</p>
            <h2 id="booking-title">Request an appointment</h2>
            <p className="modal-intro">{doctor ? `Request a visit with ${doctor.name}.` : "Share a few details to begin your appointment request."}</p>
            <form className="modal-form" onSubmit={handleSubmit}>
              <label>Full name<input name="name" autoComplete="name" required placeholder="Your name" /></label>
              <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
              <label>Preferred date<input name="date" type="date" required /></label>
              {!doctor && (
                <label>Specialty
                  <select name="specialty" defaultValue="">
                    <option value="">Choose a specialty</option>
                    <option>Cardiology</option><option>Dentistry</option><option>Neurology</option><option>Orthopedics</option>
                  </select>
                </label>
              )}
              <button className="btn btn-primary-custom w-100" type="submit">Continue request <FaArrowRight aria-hidden="true" /></button>
            </form>
            <p className="form-disclaimer">Demo only — personal information is not stored or submitted.</p>
          </>
        )}
      </section>
    </div>
  );
}

export default BookingModal;
