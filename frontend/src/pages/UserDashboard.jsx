
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaCalendarCheck,
  FaCalendarPlus,
  FaClock,
  FaUserDoctor,
  FaArrowRight,
  FaRotate,
  FaCircleCheck,
  FaCircleXmark,
  FaClipboardList,
  FaHeartPulse,
  FaStethoscope,
  FaBan,
  FaShieldHeart,
} from "react-icons/fa6";

import PageShell from "../components/PageShell.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import {
  getAppointments,
  cancelAppointment,
} from "../services/appointmentService.js";

const formatDate = (dateString) => {
  if (!dateString) return "Date unavailable";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getStatusClass = (status = "") => {
  const value = status.toLowerCase();

  if (value === "cancelled") return "cancelled";
  if (value === "completed") return "completed";
  if (value === "appointment confirmed") return "confirmed";
  if (value === "assigned" || value === "contacted") return "progress";
  if (value === "follow-up") return "follow-up";

  return "pending";
};

const getStatusLabel = (status = "") => {
  if (status === "New") return "Request received";
  if (status === "Appointment Confirmed") return "Confirmed";
  return status || "Pending";
};

function AppointmentCard({ appointment, onCancel, cancelling }) {
  const canCancel = ![
    "Cancelled",
    "Completed",
  ].includes(appointment.status);

  return (
    <article className="patient-appointment-card">
      <div className="patient-appointment-date">
        <FaCalendarCheck />
        <span>{formatDate(appointment.appointmentDate)}</span>
        <small>{appointment.appointmentTime}</small>
      </div>

      <div className="patient-appointment-info">
        <span className="patient-appointment-speciality">
          {appointment.speciality || "General Medicine"}
        </span>

        <h3>{appointment.doctorName || "Care specialist"}</h3>

        <p>
          <FaUserDoctor />
          {appointment.doctorName || "Doctor"}
        </p>

        {appointment.reason && (
          <p className="patient-appointment-reason">
            Reason: {appointment.reason}
          </p>
        )}
      </div>

      <div className="patient-appointment-actions">
        <span
          className={`patient-status-badge ${getStatusClass(
            appointment.status
          )}`}
        >
          {getStatusLabel(appointment.status)}
        </span>

        {canCancel && (
          <button
            type="button"
            className="patient-cancel-button"
            disabled={cancelling}
            onClick={() => onCancel(appointment)}
          >
            <FaBan />
            {cancelling ? "Cancelling..." : "Cancel"}
          </button>
        )}
      </div>
    </article>
  );
}

export default function UserDashboard() {
  const { user } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState("");

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAppointments();

      setAppointments(
        Array.isArray(response) ? response : []
      );
    } catch (err) {
      console.error("Patient appointments error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to load your appointments. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingAppointments = useMemo(() => {
    return appointments.filter((item) => {
      const date = new Date(
        `${item.appointmentDate}T00:00:00`
      );

      return (
        !Number.isNaN(date.getTime()) &&
        date >= today &&
        !["Cancelled", "Completed"].includes(item.status)
      );
    });
  }, [appointments]);

  const completedAppointments = appointments.filter(
    (item) => item.status === "Completed"
  );

  const filteredAppointments = appointments.filter((item) => {
    if (filter === "upcoming") {
      return upcomingAppointments.some(
        (upcoming) => upcoming._id === item._id
      );
    }

    if (filter === "completed") {
      return item.status === "Completed";
    }

    if (filter === "cancelled") {
      return item.status === "Cancelled";
    }

    return true;
  });

  const handleCancel = async (appointment) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel your appointment with ${appointment.doctorName || "this doctor"}?`
    );

    if (!confirmed) return;

    try {
      setCancellingId(appointment._id);
      setNotice("");
      setError("");

      await cancelAppointment(appointment._id);

      setAppointments((previous) =>
        previous.map((item) =>
          item._id === appointment._id
            ? { ...item, status: "Cancelled" }
            : item
        )
      );

      setNotice("Your appointment has been cancelled successfully.");
    } catch (err) {
      console.error("Appointment cancellation error:", err);

      setError(
        err?.response?.data?.message ||
          "Unable to cancel this appointment."
      );
    } finally {
      setCancellingId("");
    }
  };

  const patientName =
    user?.name ||
    user?.fullName ||
    "Patient";

  const firstName = patientName.split(" ")[0];

  return (
    <PageShell
      title="Your health, all in one place."
      eyebrow="PATIENT PORTAL / MY DASHBOARD"
      description="Manage your appointments, follow your care journey and stay connected with your healthcare team."
      variant="patient-dashboard-page"
    >
      <div className="patient-dashboard">

        {/* Welcome panel */}
        <section className="patient-welcome-panel">
          <div className="patient-welcome-copy">
            <span>YOUR PERSONAL HEALTH SPACE</span>
            <h2>Welcome back, {firstName}.</h2>
            <p>
              Your care journey matters. Keep track of your
              consultations and stay on top of your health.
            </p>

            <Link
              to="/appointments"
              className="patient-primary-button"
            >
              <FaCalendarPlus />
              Book an appointment
              <FaArrowRight />
            </Link>
          </div>

          <div className="patient-welcome-visual">
            <div className="patient-welcome-icon">
              <FaHeartPulse />
            </div>
            <span>BUNDELKHAND HOSPITAL PATIENT CARE</span>
            <strong>Your wellbeing comes first.</strong>
            <small>Compassionate care, every step of the way.</small>
          </div>
        </section>

        {/* Statistics */}
        <section className="patient-stat-grid">
          <article className="patient-stat-card">
            <span className="patient-stat-icon">
              <FaClipboardList />
            </span>
            <div>
              <small>Total appointments</small>
              <strong>{appointments.length}</strong>
            </div>
          </article>

          <article className="patient-stat-card">
            <span className="patient-stat-icon">
              <FaCalendarCheck />
            </span>
            <div>
              <small>Upcoming appointments</small>
              <strong>{upcomingAppointments.length}</strong>
            </div>
          </article>

          <article className="patient-stat-card">
            <span className="patient-stat-icon">
              <FaCircleCheck />
            </span>
            <div>
              <small>Completed appointments</small>
              <strong>{completedAppointments.length}</strong>
            </div>
          </article>

          <article className="patient-stat-card">
            <span className="patient-stat-icon">
              <FaUserDoctor />
            </span>
            <div>
              <small>Care specialists</small>
              <strong>
                {new Set(
                  appointments.map(
                    (item) => item.doctorName
                  ).filter(Boolean)
                ).size}
              </strong>
            </div>
          </article>
        </section>

        {/* Patient information */}
        <section className="patient-profile-strip">
          <div className="patient-profile-avatar">
            {patientName.charAt(0).toUpperCase()}
          </div>

          <div>
            <span>YOUR ACCOUNT</span>
            <h3>{patientName}</h3>
            <p>{user?.email || "Patient account"}</p>
          </div>

          <div className="patient-profile-role">
            <FaShieldHeart />
            Patient account
          </div>
        </section>

        {/* Appointment section */}
        <section className="patient-appointments-section">
          <div className="patient-section-heading">
            <div>
              <span>YOUR CARE SCHEDULE</span>
              <h2>My appointments</h2>
              <p>
                View and manage all your appointment requests.
              </p>
            </div>

            <button
              type="button"
              className="patient-refresh-button"
              onClick={loadAppointments}
              disabled={loading}
            >
              <FaRotate />
              Refresh
            </button>
          </div>

          {notice && (
            <div className="patient-success-message">
              <FaCircleCheck />
              {notice}
            </div>
          )}

          {error && (
            <div className="patient-error-message">
              <FaCircleXmark />
              {error}
            </div>
          )}

          <div className="patient-appointment-filters">
            {[
              ["all", "All appointments"],
              ["upcoming", "Upcoming"],
              ["completed", "Completed"],
              ["cancelled", "Cancelled"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={filter === value ? "active" : ""}
                onClick={() => setFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="patient-dashboard-loading">
              <span className="patient-dashboard-spinner" />
              <p>Loading your appointments...</p>
            </div>
          ) : filteredAppointments.length > 0 ? (
            <div className="patient-appointment-list">
              {filteredAppointments.map((appointment) => (
                <AppointmentCard
                  key={appointment._id}
                  appointment={appointment}
                  onCancel={handleCancel}
                  cancelling={
                    cancellingId === appointment._id
                  }
                />
              ))}
            </div>
          ) : (
            <div className="patient-dashboard-empty">
              <span>
                <FaCalendarCheck />
              </span>

              <h3>
                {filter === "all"
                  ? "No appointments yet"
                  : "No appointments found"}
              </h3>

              <p>
                {filter === "all"
                  ? "Your appointment requests will appear here after you book a consultation."
                  : "There are no appointments in this category right now."}
              </p>

              {filter === "all" && (
                <Link
                  to="/appointments"
                  className="patient-primary-button"
                >
                  Book your first appointment
                  <FaArrowRight />
                </Link>
              )}
            </div>
          )}
        </section>

        {/* Quick links */}
        <section className="patient-quick-links">
          <Link to="/doctors">
            <FaUserDoctor />
            <span>
              <strong>Find a clinician</strong>
              <small>Meet our healthcare team</small>
            </span>
            <FaArrowRight />
          </Link>

          <Link to="/services">
            <FaStethoscope />
            <span>
              <strong>Explore care services</strong>
              <small>Discover available treatments</small>
            </span>
            <FaArrowRight />
          </Link>

          <Link to="/contact">
            <FaClock />
            <span>
              <strong>Need assistance?</strong>
              <small>Contact our care team</small>
            </span>
            <FaArrowRight />
          </Link>
        </section>

      </div>
    </PageShell>
  );
}
