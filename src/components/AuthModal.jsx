import { useState } from "react";
import { FaXmark } from "react-icons/fa6";

function AuthModal({ onClose }) {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="modal-backdrop-custom" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="booking-modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close sign-in"><FaXmark /></button>
        {submitted ? (
          <div className="modal-confirmation">
            <h2>Sign-in preview</h2>
            <p>Account access is not connected in this design preview. No account details were saved.</p>
            <button className="btn btn-primary-custom" type="button" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <p className="eyebrow">YOUR CAREORA ACCOUNT</p>
            <h2 id="auth-title">Welcome back</h2>
            <p className="modal-intro">Sign in to continue to your care dashboard.</p>
            <form className="modal-form" onSubmit={handleSubmit}>
              <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
              <label>Password<input name="password" type="password" autoComplete="current-password" minLength="8" required placeholder="At least 8 characters" /></label>
              <button className="btn btn-primary-custom w-100" type="submit">Log in</button>
            </form>
            <p className="form-disclaimer">Demo only — sign-in is not connected.</p>
          </>
        )}
      </section>
    </div>
  );
}

export default AuthModal;
