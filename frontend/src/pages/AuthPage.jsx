import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FaArrowRight, FaEye, FaEyeSlash, FaHeartPulse } from "react-icons/fa6";
import PageShell from "../components/PageShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { forgotPassword } from "../services/authService.js";
import { getDoctors } from "../services/doctorService.js";

function dashboardFor(role) {
  if (role === "admin") return "/admin-dashboard";
  if (role === "doctor") return "/doctor-dashboard";
  return "/dashboard";
}

function PasswordField({
  name,
  label,
  autoComplete,
  required = true,
  onChange,
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="auth-field">
      {label}
      <span className="auth-input-wrap">
        <input
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          minLength="8"
          required={required}
          onChange={onChange}
        />
        <button
          className="auth-password-toggle"
          type="button"
          onClick={() => setVisible((state) => !state)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <FaEyeSlash /> : <FaEye />}
        </button>
      </span>
    </label>
  );
}

export default function AuthPage({ mode }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [password, setPassword] = useState("");
  const [featuredDoctor, setFeaturedDoctor] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const auth = useAuth();
  useEffect(() => {
    let active = true;
    getDoctors()
      .then((doctors) => {
        const doctor = doctors.find(
          (item) => item.imageUrl || item.doctorImage,
        );
        if (active && doctor) setFeaturedDoctor(doctor);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const title = isLogin
    ? "Welcome back"
    : isRegister
      ? "Make room for better care"
      : "Reset your password";
  const strength = useMemo(() => {
    if (!password) return 0;
    return [
      password.length >= 8,
      /[A-Z]/.test(password),
      /\d/.test(password),
      /[^A-Za-z0-9]/.test(password),
    ].filter(Boolean).length;
  }, [password]);

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setIsError(false);
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setBusy(true);
    try {
      if (mode === "forgot") {
        await forgotPassword(data.email);
        setMessage("Password reset instructions have been requested.");
        return;
      }
      const rememberMe = data.rememberMe === "on";
      const user = isLogin
        ? await auth.login(data, rememberMe)
        : await auth.register(data, true);
      navigate(location.state?.from?.pathname || dashboardFor(user.role), {
        replace: true,
      });
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "We couldn’t complete that request. Please try again.",
      );
      setIsError(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <PageShell
      title={title}
      eyebrow={
        isLogin ? "YOUR BUNDELKHAND HOSPITAL ACCOUNT" : "BUNDELKHAND HOSPITAL / HERE WHEN YOU NEED US"
      }
      description={
        isLogin
          ? "Sign in to keep your care plans, appointments, and next steps together."
          : isRegister
            ? "Create a patient account to make appointments and keep your care details close at hand."
            : "Enter your email address and we’ll check whether password reset is available for your account."
      }
      variant={`bundelkhand-auth-page bundelkhand-auth-${mode}`}
    >
      <div className="auth-layout">
        <aside className="auth-aside">
          {featuredDoctor && (
            <img
              className="auth-featured-doctor"
              src={featuredDoctor.imageUrl || featuredDoctor.doctorImage}
              alt={featuredDoctor.name}
              onError={(event) => event.currentTarget.remove()}
            />
          )}
          <span className="auth-aside-icon">
            <FaHeartPulse aria-hidden="true" />
          </span>
          <p className="eyebrow">CARE, IN GOOD COMPANY</p>
          <h2>
            {isLogin
              ? "Your next step, all in one place."
              : "A clearer way to get started."}
          </h2>
          <p>
            Explore clinicians, keep track of appointments, and stay connected
            to your care.
          </p>
          <Link to="/" className="auth-home-link">
            Back to Bundelkhand Hospital <FaArrowRight aria-hidden="true" />
          </Link>
        </aside>
        <section className="auth-card">
          <div className="auth-card-heading">
            <span className="auth-step-label">
              {isLogin
                ? "01 / SIGN IN"
                : isRegister
                  ? "01 / YOUR ACCOUNT"
                  : "ACCOUNT SUPPORT"}
            </span>
            <h2>
              {isLogin
                ? "Sign in"
                : isRegister
                  ? "Patient registration"
                  : "Find your account"}
            </h2>
          </div>
          <form className="bundelkhand-form auth-form" onSubmit={submit}>
            {isRegister && (
              <label className="auth-field">
                User name
                <input name="name" autoComplete="name" minLength="2" required />
              </label>
            )}
            <label className="auth-field">
              {isRegister ? "Email" : "Email address"}
              <input name="email" type="email" autoComplete="email" required />
            </label>
            {mode !== "forgot" && (
              <PasswordField
                name="password"
                label="Password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                onChange={(event) => setPassword(event.target.value)}
              />
            )}
            {isRegister && (
              <div className="password-strength" aria-live="polite">
                <span className="password-strength-track">
                  <span style={{ width: `${strength * 25}%` }} />
                </span>
                <small>
                  {password
                    ? ["Needs work", "Fair", "Good", "Strong", "Strong"][
                        strength
                      ]
                    : "Use 8+ characters with a number and symbol"}
                </small>
              </div>
            )}
            {isLogin && (
              <div className="auth-options">
                <label className="auth-check">
                  <input type="checkbox" name="rememberMe" /> Remember me
                </label>
                <Link to="/forgot-password">Forgot password?</Link>
              </div>
            )}
            {message && (
              <p
                className={isError ? "auth-message is-error" : "auth-message"}
                role={isError ? "alert" : "status"}
              >
                {message}
              </p>
            )}
            <button
              className="btn-primary-custom auth-submit"
              type="submit"
              disabled={busy}
            >
              {busy
                ? "Please wait…"
                : isLogin
                  ? "Sign in securely"
                  : isRegister
                    ? "Create patient account"
                    : "Request reset instructions"}
              {!busy && <FaArrowRight aria-hidden="true" />}
            </button>
          </form>
          <p className="auth-switch-copy">
            {isLogin ? "New to Bundelkhand Hospital?" : "Already have an account?"}{" "}
            <Link to={isLogin ? "/register" : "/login"}>
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </section>
      </div>
    </PageShell>
  );
}
