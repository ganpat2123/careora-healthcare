import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa6";
import DoctorLayout from "./DoctorLayout.jsx";
import StatusBadge, {
  DOCTOR_ENQUIRY_STATUSES,
} from "../../components/StatusBadge.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getDoctorEnquiryById,
  updateDoctorEnquiryStatus,
  addDoctorFollowUpNote,
} from "../../services/doctorPanelService.js";

export default function DoctorEnquiryDetailPage() {
  const { id } = useParams();
  const [enquiry, setEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [nextStatus, setNextStatus] = useState(DOCTOR_ENQUIRY_STATUSES[0]);
  const [statusRemarks, setStatusRemarks] = useState("");
  const [followUpNote, setFollowUpNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadEnquiry = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getDoctorEnquiryById(id);
      setEnquiry(data);
      if (DOCTOR_ENQUIRY_STATUSES.includes(data.status)) {
        setNextStatus(data.status);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load enquiry or access denied."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnquiry();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await updateDoctorEnquiryStatus(id, {
        status: nextStatus,
        remarks: statusRemarks,
      });
      setEnquiry(res.data);
      setStatusRemarks("");
      setToast({ type: "success", message: res.message || "Status updated." });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update status.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!followUpNote.trim()) return;
    try {
      setSaving(true);
      const res = await addDoctorFollowUpNote(id, followUpNote);
      setEnquiry(res.data);
      setFollowUpNote("");
      setToast({ type: "success", message: "Follow-up note added." });
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to add follow-up note.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DoctorLayout title="Patient & Enquiry Details">
      <div style={{ marginBottom: "16px" }}>
        <Link
          to="/doctor/enquiries"
          className="panel-btn panel-btn-secondary panel-btn-sm"
        >
          <FaArrowLeft /> Back to My Enquiries
        </Link>
      </div>

      {loading ? (
        <div className="panel-loading">Loading patient details...</div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
        </div>
      ) : !enquiry ? null : (
        <div className="panel-detail-grid">
          <div>
            <div className="panel-card">
              <div className="panel-card-header">
                <h2 className="panel-card-title">{enquiry.patientName}</h2>
                <StatusBadge status={enquiry.status} />
              </div>

              <div className="panel-form-grid">
                <div>
                  <small style={{ color: "#64748b" }}>Mobile Number</small>
                  <div><strong>{enquiry.phone || "—"}</strong></div>
                </div>
                <div>
                  <small style={{ color: "#64748b" }}>Email Address</small>
                  <div><strong>{enquiry.email}</strong></div>
                </div>
                <div>
                  <small style={{ color: "#64748b" }}>Speciality</small>
                  <div><strong>{enquiry.speciality || "—"}</strong></div>
                </div>
                <div>
                  <small style={{ color: "#64748b" }}>Appointment Date & Time</small>
                  <div>
                    <strong>
                      {enquiry.appointmentDate
                        ? `${enquiry.appointmentDate} at ${enquiry.appointmentTime || "—"}`
                        : "—"}
                    </strong>
                  </div>
                </div>
                <div className="panel-form-field full" style={{ marginTop: "8px" }}>
                  <small style={{ color: "#64748b" }}>Enquiry Details</small>
                  <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>
                    {enquiry.message || "No additional details provided."}
                  </p>
                </div>
              </div>
            </div>

            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: "14px" }}>
                Status History
              </h3>
              {enquiry.statusHistory?.length ? (
                <div className="panel-timeline">
                  {[...enquiry.statusHistory].reverse().map((entry, idx) => (
                    <div className="panel-timeline-item" key={entry._id || idx}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                        <strong>
                          {entry.previousStatus ? `${entry.previousStatus} → ` : ""}
                          {entry.newStatus}
                        </strong>
                        <small style={{ color: "#64748b" }}>
                          {new Date(entry.updatedAt).toLocaleString()}
                        </small>
                      </div>
                      <div style={{ color: "#475569", marginTop: "4px" }}>
                        By: {entry.updatedByName || "System"} ({entry.updatedByRole || "—"})
                      </div>
                      {entry.remarks && (
                        <div style={{ color: "#334155", marginTop: "4px" }}>
                          Remarks: {entry.remarks}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="panel-empty">No status history recorded yet.</div>
              )}
            </div>
          </div>

          <div>
            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: "12px" }}>
                Update Enquiry Status
              </h3>
              <form
                onSubmit={handleStatusUpdate}
                style={{ display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <select
                  className="panel-select"
                  value={nextStatus}
                  onChange={(e) => setNextStatus(e.target.value)}
                >
                  {DOCTOR_ENQUIRY_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  className="panel-input"
                  placeholder="Remarks (optional)"
                  value={statusRemarks}
                  onChange={(e) => setStatusRemarks(e.target.value)}
                />
                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={saving}
                >
                  Update Status
                </button>
              </form>
            </div>

            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: "12px" }}>
                Follow-up Notes
              </h3>
              <form
                onSubmit={handleAddNote}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                  marginBottom: "14px",
                }}
              >
                <textarea
                  className="panel-textarea"
                  rows={3}
                  placeholder="Add clinical or follow-up notes..."
                  value={followUpNote}
                  onChange={(e) => setFollowUpNote(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="panel-btn panel-btn-secondary"
                  disabled={saving}
                >
                  Save Follow-up Note
                </button>
              </form>

              {enquiry.followUpNotes?.length ? (
                <div className="panel-timeline">
                  {[...enquiry.followUpNotes].reverse().map((item, idx) => (
                    <div className="panel-timeline-item" key={item._id || idx}>
                      <div style={{ display: "flex", justifyContent: "space-between" }}>
                        <strong>{item.addedByName || "Doctor"}</strong>
                        <small style={{ color: "#64748b" }}>
                          {new Date(item.createdAt).toLocaleString()}
                        </small>
                      </div>
                      <p style={{ margin: "4px 0 0" }}>{item.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>
                  No follow-up notes yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </DoctorLayout>
  );
}
