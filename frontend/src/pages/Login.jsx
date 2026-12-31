
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaHeartPulse,
  FaShieldHeart } from
"react-icons/fa6";

import { useAuth } from "../context/AuthContext.jsx";
import "./login.css";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const loggedInUser = await login(
        {
          email: formData.email.trim(),
          password: formData.password
        },
        rememberMe
      );

      if (loggedInUser?.role === "admin") {
        navigate("/admin/dashboard", { replace: true });
      } else if (loggedInUser?.role === "doctor") {
        navigate("/doctor/dashboard", { replace: true });
      } else if (loggedInUser?.role === "patient") {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to sign in. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bundelkhand-login-page">
      <div className="login-background-shape login-shape-one" />
      <div className="login-background-shape login-shape-two" />

      <div className="login-container">
        <section className="login-visual">
          <div className="login-visual-content">
            <span className="login-mini-label">
              <FaHeartPulse />{t("BUNDELKHAND HOSPITAL")}

            </span>

            <h1>{t("Your health journey")}

              <br />{t("starts")}
              <span>{t("here.")}</span>
            </h1>

            <p>{t("Connect with trusted doctors, manage appointments, and keep your healthcare journey in one secure place.")}


            </p>

            <div className="login-trust-points">
              <div>
                <span className="login-trust-icon">
                  <FaShieldHeart />
                </span>
                <div>
                  <strong>{t("Secure access")}</strong>
                  <small>{t("Your information stays protected.")}</small>
                </div>
              </div>

              <div>
                <span className="login-trust-icon">
                  <FaHeartPulse />
                </span>
                <div>
                  <strong>{t("Care that connects")}</strong>
                  <small>{t("Your healthcare, all in one place.")}</small>
                </div>
              </div>
            </div>
          </div>

          <div className="login-visual-bottom">
            <span>{t("BUNDELKHAND HOSPITAL")}</span>
            <span>{t("YOUR CARE, CONNECTED.")}</span>
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-form-wrapper">
            <div className="login-mobile-brand">
              <FaHeartPulse />{t("BUNDELKHAND HOSPITAL")}

            </div>

            <span className="login-eyebrow">{t("WELCOME BACK")}</span>
            <h2>{t("Login")}</h2>
            <p className="login-subtitle">
              {t("Welcome back! Please login to continue.")}
            </p>

            {error &&
            <div className="login-error-message" role="alert">
                {error}
              </div>
            }

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="login-email">{t("Email address")}</label>

                <div className="login-input-wrap">
                  <FaEnvelope />
                  <input
                    id="login-email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <div className="login-label-row">
                  <label htmlFor="login-password">{t("Password")}</label>
                  <Link to="/forgot-password">{t("Forgot password?")}</Link>
                </div>

                <div className="login-input-wrap">
                  <FaLock />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder={t("Enter your password")}
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                    showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <label className="login-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>{t("Remember me")}</span>
              </label>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <FaArrowRight />}
              </button>
            </form>

            <div className="login-register-link">{t("Don't have an account?")}

              <Link to="/register">{t("Create an account")}</Link>
            </div>

            <div className="login-form-footer">{t("By continuing, you agree to Bundelkhand Hospital's terms and privacy policy.")}


            </div>
          </div>
        </section>
      </div>
    </main>);

}