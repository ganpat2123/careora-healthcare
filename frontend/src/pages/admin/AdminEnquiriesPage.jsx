import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "./AdminLayout.jsx";
import StatusBadge, {
  ALL_ENQUIRY_STATUSES,
} from "../../components/StatusBadge.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAdminEnquiries,
  getAdminDoctors,
} from "../../services/adminService.js";

const initialFilters = {
  search: "",
  doctorId: "",
  status: "",
  dateFrom: "",
  dateTo: "",
};

const initialPagination = {
  total: 0,
  page: 1,
  limit: 10,
  totalPages: 1,
};

export default function AdminEnquiriesPage({ defaultType = "all" }) {
  const [enquiries, setEnquiries] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [pagination, setPagination] = useState(initialPagination);

  const [filters, setFilters] = useState(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let mounted = true;

    getAdminDoctors()
      .then((res) => {
        if (mounted) {
          setDoctors(Array.isArray(res?.doctors) ? res.doctors : []);
        }
      })
      .catch(() => {
        if (mounted) setDoctors([]);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await getAdminEnquiries({
          ...appliedFilters,
          recordType: defaultType,
          page,
          limit: 10,
        });

        if (!mounted) return;

        setEnquiries(Array.isArray(res?.data) ? res.data : []);
        setPagination(res?.pagination || initialPagination);
      } catch (err) {
        if (!mounted) return;

        setError(
          err.response?.data?.message ||
            "Unable to load enquiries or appointments."
        );
        setEnquiries([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [page, appliedFilters, defaultType]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (
      filters.dateFrom &&
      filters.dateTo &&
      filters.dateFrom > filters.dateTo
    ) {
      setToast({
        type: "error",
        message: "From date cannot be later than To date.",
      });
      return;
    }

    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleReset = () => {
    setFilters({ ...initialFilters });
    setAppliedFilters({ ...initialFilters });
    setPage(1);
  };

  const title =
    defaultType === "appointment"
      ? "Appointments Management"
      : "Patient Enquiries";

  const recordLabel =
    defaultType === "appointment" ? "appointments" : "enquiries";

  return (
    <AdminLayout title={title}>
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h2 className="panel-card-title">{title}</h2>
            <p style={{ color: "#64748b", margin: "6px 0 0" }}>
              Search, filter and manage patient {recordLabel}.
            </p>
          </div>

          <div style={{ color: "#64748b", fontSize: "0.9rem" }}>
            Total: <strong>{pagination.total}</strong>
          </div>
        </div>

        <form
          className="panel-filters"
          onSubmit={handleSearchSubmit}
          style={{
            display: "flex",
            gap: 10,
            flexWrap: "wrap",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <input
            type="text"
            className="panel-input"
            placeholder="Search patient name, mobile, email..."
            value={filters.search}
            onChange={(e) => updateFilter("search", e.target.value)}
            style={{ minWidth: 230, flex: "1 1 230px" }}
          />

          <select
            className="panel-select"
            value={filters.doctorId}
            onChange={(e) => updateFilter("doctorId", e.target.value)}
            aria-label="Filter by doctor"
          >
            <option value="">All Doctors</option>

            {doctors.map((doc) => (
              <option key={doc._id} value={doc._id}>
                {doc.name} ({doc.specialty})
              </option>
            ))}
          </select>

          <select
            className="panel-select"
            value={filters.status}
            onChange={(e) => updateFilter("status", e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>

            {ALL_ENQUIRY_STATUSES.map((statusOption) => (
              <option key={statusOption} value={statusOption}>
                {statusOption}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="panel-input"
            value={filters.dateFrom}
            onChange={(e) => updateFilter("dateFrom", e.target.value)}
            title="From date"
            aria-label="From date"
          />

          <input
            type="date"
            className="panel-input"
            value={filters.dateTo}
            min={filters.dateFrom || undefined}
            onChange={(e) => updateFilter("dateTo", e.target.value)}
            title="To date"
            aria-label="To date"
          />

          <button
            type="submit"
            className="panel-btn panel-btn-primary"
            disabled={loading}
          >
            Apply Filters
          </button>

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={handleReset}
            disabled={loading}
          >
            Reset
          </button>
        </form>

        {loading ? (
          <div className="panel-loading">Loading records...</div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={() => {
                setAppliedFilters({ ...appliedFilters });
              }}
              style={{ marginLeft: 12 }}
            >
              Retry
            </button>
          </div>
        ) : enquiries.length === 0 ? (
          <div className="panel-empty">
            No matching {recordLabel} found. Try changing or resetting the filters.
          </div>
        ) : (
          <>
            <div className="panel-table-wrap">
              <table className="panel-table">
                <thead>
                  <tr>
                    <th>Patient</th>
                    <th>Mobile & Email</th>
                    <th>Doctor / Speciality</th>
                    <th>Appointment</th>
                    <th>Enquiry Details</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {enquiries.map((item) => (
                    <tr key={`${item.recordType || "record"}-${item._id}`}>
                      <td>
                        <strong>{item.patientName || "Unknown Patient"}</strong>
                        <div>
                          <small
                            style={{
                              color: "#64748b",
                              textTransform: "capitalize",
                            }}
                          >
                            {item.recordType || "Enquiry"}
                          </small>
                        </div>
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
                          {item.speciality || "—"}
                        </small>
                      </td>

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

                      <td style={{ maxWidth: 220 }}>
                        <div
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                          title={item.message || item.subject || ""}
                        >
                          {item.message || item.subject || "—"}
                        </div>
                      </td>

                      <td>
                        <StatusBadge status={item.status} />
                      </td>

                      <td>
                        <small style={{ color: "#64748b" }}>
                          {item.createdAt
                            ? new Date(item.createdAt).toLocaleDateString()
                            : "—"}
                        </small>
                      </td>

                      <td>
                        <Link
                          to={`/admin/enquiries/${item._id}`}
                          state={{ recordType: item.recordType }}
                          className="panel-btn panel-btn-primary panel-btn-sm"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="panel-pagination">
              <span>
                Showing page {pagination.page} of{" "}
                {pagination.totalPages} ({pagination.total} total)
              </span>

              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary panel-btn-sm"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    setPage((current) => Math.max(1, current - 1))
                  }
                >
                  Previous
                </button>

                <button
                  type="button"
                  className="panel-btn panel-btn-secondary panel-btn-sm"
                  disabled={
                    page >= (pagination.totalPages || 1) || loading
                  }
                  onClick={() => setPage((current) => current + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}