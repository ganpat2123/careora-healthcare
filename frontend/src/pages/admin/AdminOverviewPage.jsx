
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "./AdminLayout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import {
  getAdminOverview,
  getAdminEnquiries,
} from "../../services/adminService.js";

const statLabels = [
  { key: "totalDoctors", label: "Total Doctors" },
  { key: "totalPatients", label: "Total Patients" },
  { key: "totalEnquiries", label: "Total Enquiries" },
  { key: "totalAppointments", label: "Total Appointments" },
  { key: "newEnquiries", label: "New Enquiries" },
  { key: "assignedEnquiries", label: "Assigned Enquiries" },
  { key: "confirmedAppointments", label: "Confirmed Appointments" },
  { key: "completedAppointments", label: "Completed Appointments" },
  { key: "cancelledAppointments", label: "Cancelled Appointments" },
];

const getRecordType = (item) => {
  if (item.recordType) return item.recordType;
  if (item.type === "contact" || item.source === "contact") return "contact";
  return "appointment";
};

export default function AdminOverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentEnquiries, setRecentEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [overviewData, enquiriesRes] = await Promise.all([
          getAdminOverview(),
          getAdminEnquiries({ page: 1, limit: 5 }),
        ]);

        if (!active) return;

        setStats(overviewData || {});
        setRecentEnquiries(
          Array.isArray(enquiriesRes?.data) ? enquiriesRes.data : []
        );
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Failed to load dashboard data."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminLayout title="Admin Dashboard">
      {loading ? (
        <div className="panel-loading">
          Loading dashboard statistics...
        </div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
        </div>
      ) : (
        <>
          <div className="panel-stats-grid">
            {statLabels.map((item) => (
              <div className="panel-stat-card" key={item.key}>
                <span className="panel-stat-label">{item.label}</span>
                <span className="panel-stat-value">
                  {Number(stats?.[item.key] ?? 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>

          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">
                Recent Enquiries & Appointments
              </h2>

              <Link
                to="/admin/enquiries"
                className="panel-btn panel-btn-secondary panel-btn-sm"
              >
                View All
              </Link>
            </div>

            {recentEnquiries.length === 0 ? (
              <div className="panel-empty">
                No enquiries or appointments have been submitted yet.
              </div>
            ) : (
              <div className="panel-table-wrap">
                <table className="panel-table">
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Contact</th>
                      <th>Doctor / Speciality</th>
                      <th>Date & Time</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentEnquiries.map((item, index) => {
                      const recordType = getRecordType(item);

                      return (
                        <tr key={`${recordType}-${item._id || index}`}>
                          <td>
                            <strong>{item.patientName || item.name || "—"}</strong>
                          </td>

                          <td>
                            <div>{item.phone || "—"}</div>
                            <small style={{ color: "#64748b" }}>
                              {item.email || "—"}
                            </small>
                          </td>

                          <td>
                            <div>
                              {item.assignedDoctorName ||
                                item.doctorName ||
                                "Unassigned"}
                            </div>
                            <small style={{ color: "#64748b" }}>
                              {item.speciality || item.specialty || "—"}
                            </small>
                          </td>

                          <td>
                            {item.appointmentDate
                              ? `${item.appointmentDate} ${
                                  item.appointmentTime || ""
                                }`
                              : "—"}
                          </td>

                          <td>
                            <StatusBadge status={item.status || "new"} />
                          </td>

                          <td>
                            <Link
                              to={`/admin/enquiries/${item._id}?type=${recordType}`}
                              className="panel-btn panel-btn-secondary panel-btn-sm"
                            >
                              Details
                            </Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}
