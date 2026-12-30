import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import DoctorLayout from "./DoctorLayout.jsx";
import StatusBadge, {
  ALL_ENQUIRY_STATUSES,
} from "../../components/StatusBadge.jsx";
import { getDoctorEnquiries } from "../../services/doctorPanelService.js";

export default function DoctorEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadEnquiries = async (targetPage = page) => {
    try {
      setLoading(true);
      setError("");
      const res = await getDoctorEnquiries({
        search,
        status,
        page: targetPage,
        limit: 10,
      });
      setEnquiries(res.data || []);
      setPagination(
        res.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your enquiries."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiries(page);
  }, [page, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadEnquiries(1);
  };

  return (
    <DoctorLayout title="My Enquiries">
      <div className="panel-card">
        <form className="panel-filters" onSubmit={handleSearch}>
          <input
            type="text"
            className="panel-input"
            placeholder="Search patient name, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: "240px" }}
          />
          <select
            className="panel-select"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All Statuses</option>
            {ALL_ENQUIRY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button type="submit" className="panel-btn panel-btn-primary">
            Search
          </button>
        </form>

        {loading ? (
          <div className="panel-loading">Loading your assigned enquiries...</div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="panel-empty">No assigned enquiries found.</div>
        ) : (
          <>
            <div className="panel-table-wrap">
              <table className="panel-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Mobile & Email</th>
                    <th>Speciality</th>
                    <th>Appointment</th>
                    <th>Enquiry Details</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((item) => (
                    <tr key={item._id}>
                      <td><strong>{item.patientName}</strong></td>
                      <td>
                        <div>{item.phone || "—"}</div>
                        <small style={{ color: "#64748b" }}>{item.email}</small>
                      </td>
                      <td>{item.speciality || "—"}</td>
                      <td>
                        {item.appointmentDate ? (
                          <>
                            <div>{item.appointmentDate}</div>
                            <small style={{ color: "#64748b" }}>
                              {item.appointmentTime || "—"}
                            </small>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td style={{ maxWidth: "220px" }}>
                        <div
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={item.message}
                        >
                          {item.message || "—"}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <Link
                          to={`/doctor/enquiries/${item._id}`}
                          className="panel-btn panel-btn-primary panel-btn-sm"
                        >
                          View & Update
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="panel-pagination">
              <span>
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary panel-btn-sm"
                  disabled={pagination.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary panel-btn-sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </DoctorLayout>
  );
}
