
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowRight,
  FaHeartPulse,
  FaShieldHeart,
} from "react-icons/fa6";

import { useAuth } from "../context/AuthContext.jsx";
import "./login.css";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phoneNumber") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, phoneNumber: digitsOnly }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (formData.name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.phoneNumber)) {
      setError("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phoneNumber: formData.phoneNumber,
        password: formData.password,
      });

      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="bundelkhand-login-page bundelkhand-register-page">
      <div className="login-background-shape login-shape-one" />
      <div className="login-background-shape login-shape-two" />

      <div className="login-container">
        <section className="login-visual">
          <div className="login-visual-content">
            <span className="login-mini-label">
              <FaHeartPulse />
              BUNDELKHAND HOSPITAL
            </span>

            <h1>
              Better care,
              <br />
              starts <span>with you.</span>
            </h1>

            <p>
              Create your Bundelkhand Hospital account and manage your healthcare
              simpler, more connected, and more convenient.
            </p>

            <div className="login-trust-points">
              <div>
                <span className="login-trust-icon">
                  <FaShieldHeart />
                </span>
                <div>
                  <strong>Your care, protected</strong>
                  <small>Secure access to your account.</small>
                </div>
              </div>

              <div>
                <span className="login-trust-icon">
                  <FaHeartPulse />
                </span>
                <div>
                  <strong>Healthcare made simpler</strong>
                  <small>Stay connected with your care team.</small>
                </div>
              </div>
            </div>
          </div>

          <div className="login-visual-bottom">
            <span>BUNDELKHAND HOSPITAL</span>
            <span>YOUR CARE, CONNECTED.</span>
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-form-wrapper">
            <div className="login-mobile-brand">
              <FaHeartPulse />
              BUNDELKHAND HOSPITAL
            </div>

            <span className="login-eyebrow">JOIN BUNDELKHAND HOSPITAL</span>
            <h2>Create Account</h2>
            <p className="login-subtitle">
              Sign up to get started with your care journey.
            </p>

            {error && (
              <div className="login-error-message" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="login-field">
                <label htmlFor="register-name">Full name</label>
                <div className="login-input-wrap">
                  <FaUser />
                  <input
                    id="register-name"
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    autoComplete="name"
                    minLength={2}
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="register-email">Email address</label>
                <div className="login-input-wrap">
                  <FaEnvelope />
                  <input
                    id="register-email"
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
                <label htmlFor="register-phone">Phone number</label>
                <div className="login-input-wrap">
                  <FaPhone />
                  <input
                    id="register-phone"
                    type="tel"
                    name="phoneNumber"
                    placeholder="Enter 10-digit mobile number"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    autoComplete="tel-national"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[6-9][0-9]{9}"
                    title="Enter a valid 10-digit Indian mobile number"
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="register-password">Password</label>
                <div className="login-input-wrap">
                  <FaLock />
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="register-confirm-password">
                  Confirm password
                </label>
                <div className="login-input-wrap">
                  <FaLock />
                  <input
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Enter your password again"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={loading}
              >
                {loading ? "Registering..." : "Sign Up"}
                {!loading && <FaArrowRight />}
              </button>
            </form>

            <div className="login-register-link">
              Already have an account?
              <Link to="/login"> Login</Link>
            </div>

            <div className="login-form-footer">
              Your information is used to create and manage your Bundelkhand Hospital
              account.
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
