import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import DoctorLayout from "./DoctorLayout.jsx";
import StatusBadge from "../../components/StatusBadge.jsx";
import { getDoctorDashboard } from "../../services/doctorPanelService.js";

const statItems = [
{ key: "totalEnquiries", label: "Assigned Enquiries" },
{ key: "totalAppointments", label: "My Appointments" },
{ key: "newOrAssigned", label: "New / Assigned" },
{ key: "contacted", label: "Contacted" },
{ key: "followUp", label: "Follow-up" },
{ key: "confirmed", label: "Confirmed" },
{ key: "completed", label: "Completed" },
{ key: "cancelled", label: "Cancelled" }];


export default function DoctorOverviewPage() {const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getDoctorDashboard().
    then((res) => {
      if (active) setData(res);
    }).
    catch((err) => {
      if (active) {
        setError(
          err.response?.data?.message || "Unable to load doctor dashboard."
        );
      }
    }).
    finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <DoctorLayout title={t("Doctor Dashboard")}>
      {loading ?
      <div className="panel-loading">{t("Loading your dashboard...")}</div> :
      error ?
      <div className="panel-error" role="alert">
          {error}
        </div> :

      <>
          <div className="panel-card" style={{ marginBottom: "20px" }}>
            <h2 className="panel-card-title" style={{ marginBottom: "4px" }}>{t("Welcome,")}
            {data?.doctor?.name}
            </h2>
            <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>
              {data?.doctor?.specialty}
              {data?.doctor?.location ? ` · ${data.doctor.location}` : ""}
            </p>
          </div>

          <div className="panel-stats-grid">
            {statItems.map((item) =>
          <div className="panel-stat-card" key={item.key}>
                <span className="panel-stat-label">{item.label}</span>
                <span className="panel-stat-value">
                  {data?.stats?.[item.key] ?? 0}
                </span>
              </div>
          )}
          </div>

          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">{t("Recent Assigned Enquiries")}</h2>
              <Link
              to="/doctor/enquiries"
              className="panel-btn panel-btn-secondary panel-btn-sm"
            >{t("View All")}

            </Link>
            </div>

            {!data?.recentEnquiries?.length ?
          <div className="panel-empty">{t("You have no assigned enquiries yet.")}

          </div> :

          <div className="panel-table-wrap">
                <table className="panel-table">
                  <thead>
                    <tr>
                      <th>{t("Patient")}</th>
                      <th>{t("Contact")}</th>
                      <th>{t("Appointment")}</th>
                      <th>{t("Status")}</th>
                      <th>{t("Action")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentEnquiries.map((item) =>
                <tr key={item._id}>
                        <td><strong>{item.patientName}</strong></td>
                        <td>
                          <div>{item.phone || "—"}</div>
                          <small style={{ color: "#64748b" }}>{item.email}</small>
                        </td>
                        <td>
                          {item.appointmentDate ?
                    `${item.appointmentDate} ${item.appointmentTime || ""}` :
                    "—"}
                        </td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td>
                          <Link
                      to={`/doctor/enquiries/${item._id}`}
                      className="panel-btn panel-btn-primary panel-btn-sm"
                    >{t("Open")}

                    </Link>
                        </td>
                      </tr>
                )}
                  </tbody>
                </table>
              </div>
          }
          </div>
        </>
      }
    </DoctorLayout>);

}