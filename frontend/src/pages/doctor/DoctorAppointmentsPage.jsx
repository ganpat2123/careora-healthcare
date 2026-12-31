import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import DoctorLayout from "./DoctorLayout.jsx";
import StatusBadge, {
  ALL_ENQUIRY_STATUSES } from
"../../components/StatusBadge.jsx";
import { getDoctorAppointments } from "../../services/doctorPanelService.js";

export default function DoctorAppointmentsPage() {const { t } = useTranslation();
  const [appointments, setAppointments] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1
  });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAppointments = async (targetPage = page) => {
    try {
      setLoading(true);
      setError("");
      const res = await getDoctorAppointments({
        search,
        status,
        date,
        page: targetPage,
        limit: 10
      });
      setAppointments(res.data || []);
      setPagination(
        res.pagination || { total: 0, page: 1, limit: 10, totalPages: 1 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your appointments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments(page);
  }, [page, status]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    loadAppointments(1);
  };

  return (
    <DoctorLayout title={t("My Appointments")}>
      <div className="panel-card">
        <form className="panel-filters" onSubmit={handleSearch}>
          <input
            type="text"
            className="panel-input"
            placeholder={t("Search patient name, phone, email...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ minWidth: "230px" }}
          />
          <select
            className="panel-select"
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">{t("All Statuses")}</option>
            {ALL_ENQUIRY_STATUSES.map((s) =>
            <option key={s} value={s}>
                {s}
              </option>
            )}
          </select>
          <input
            type="date"
            className="panel-input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button type="submit" className="panel-btn panel-btn-primary">{t("Filter")}

          </button>
        </form>

        {loading ?
        <div className="panel-loading">{t("Loading your appointments...")}</div> :
        error ?
        <div className="panel-error" role="alert">
            {error}
          </div> :
        appointments.length === 0 ?
        <div className="panel-empty">{t("No appointments found.")}</div> :

        <>
            <div className="panel-table-wrap">
              <table className="panel-table">
                <thead>
                  <tr>
                    <th>{t("Patient")}</th>
                    <th>{t("Contact")}</th>
                    <th>{t("Date & Time")}</th>
                    <th>{t("Reason")}</th>
                    <th>{t("Status")}</th>
                    <th>{t("Action")}</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((item) =>
                <tr key={item._id}>
                      <td><strong>{item.patientName}</strong></td>
                      <td>
                        <div>{item.phone || "—"}</div>
                        <small style={{ color: "#64748b" }}>{item.email}</small>
                      </td>
                      <td>
                        <div>{item.appointmentDate}</div>
                        <small style={{ color: "#64748b" }}>
                          {item.appointmentTime}
                        </small>
                      </td>
                      <td>{item.message || "—"}</td>
                      <td>
                        <StatusBadge status={item.status} />
                      </td>
                      <td>
                        <Link
                      to={`/doctor/enquiries/${item._id}`}
                      className="panel-btn panel-btn-primary panel-btn-sm"
                    >{t("Manage")}

                    </Link>
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>

            <div className="panel-pagination">
              <span>{t("Page")}
              {pagination.page}{t("of")}{pagination.totalPages} ({pagination.total}{t("total)")}
            </span>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                type="button"
                className="panel-btn panel-btn-secondary panel-btn-sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >{t("Previous")}

              </button>
                <button
                type="button"
                className="panel-btn panel-btn-secondary panel-btn-sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >{t("Next")}

              </button>
              </div>
            </div>
          </>
        }
      </div>
    </DoctorLayout>);

}