import { useTranslation } from "react-i18next";import { useState } from "react";
import { FaXmark } from "react-icons/fa6";
import { useAuth } from "../context/AuthContext.jsx";
function AuthModal({ onClose }) {const { t } = useTranslation();
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const submit = async (e) => {
    e.preventDefault();
    try {
      await login(Object.fromEntries(new FormData(e.currentTarget)));
      setSubmitted(true);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to sign in. Please try again."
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
        className="booking-modal auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        <button
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label={t("Close sign-in")}
        >
          <FaXmark />
        </button>
        {submitted ?
        <div className="modal-confirmation">
            <h2>{t("Welcome back")}</h2>
            <p>{t("You are signed in to your Bundelkhand Hospital account.")}</p>
            <button
            className="btn btn-primary-custom"
            type="button"
            onClick={onClose}
          >{t("Continue")}

          </button>
          </div> :

        <>
            <p className="eyebrow">{t("YOUR BUNDELKHAND HOSPITAL ACCOUNT")}</p>
            <h2 id="auth-title">{t("Welcome back")}</h2>
            <p className="modal-intro">{t("Sign in to continue to your care dashboard.")}

          </p>
            <form className="modal-form" onSubmit={submit}>
              <label>{t("Email address")}

              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
              </label>
              <label>{t("Password")}

              <input
                name="password"
                type="password"
                autoComplete="current-password"
                minLength="8"
                required
                placeholder={t("At least 8 characters")}
              />
              </label>
              <button className="btn btn-primary-custom w-100" type="submit">{t("Log in")}

            </button>
              <p role="alert">{error}</p>
            </form>
            <p className="form-disclaimer">
              <a href="/register">{t("Create an account")}</a> ·{" "}
              <a href="/forgot-password">{t("Forgot password?")}</a>
            </p>
          </>
        }
      </section>
    </div>);

}
export default AuthModal;