
import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import StatusBadge, {
  ALL_ENQUIRY_STATUSES,
} from "../../components/StatusBadge.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAdminEnquiryById,
  getAdminDoctors,
  assignEnquiryDoctor,
  updateAdminEnquiryStatus,
  addAdminEnquiryRemark,
} from "../../services/adminService.js";

const getError = (err, fallback) =>
  err.response?.data?.message || err.message || fallback;

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString();
};

export default function AdminEnquiryDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const recordType = searchParams.get("type") || "";

  const [enquiry, setEnquiry] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [assignRemarks, setAssignRemarks] = useState("");
  const [nextStatus, setNextStatus] = useState("New");
  const [statusRemarks, setStatusRemarks] = useState("");
  const [remarkNote, setRemarkNote] = useState("");
  const [saving, setSaving] = useState(false);

  const loadDetail = async () => {
    try {
      setLoading(true);
      setError("");

      const [detail, docRes] = await Promise.all([
        getAdminEnquiryById(id, recordType),
        getAdminDoctors(),
      ]);

      setEnquiry(detail);
      setDoctors((docRes?.doctors || []).filter((doctor) => doctor.active));

      setSelectedDoctorId(
        detail.assignedDoctorId?._id ||
          detail.assignedDoctorId ||
          detail.doctorId?._id ||
          detail.doctorId ||
          ""
      );

      setNextStatus(detail.status || "New");
    } catch (err) {
      setError(getError(err, "Unable to load enquiry details."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [id, recordType]);

  const handleAssignDoctor = async (event) => {
    event.preventDefault();

    if (!selectedDoctorId) {
      setToast({
        type: "error",
        message: "Please select a doctor.",
      });
      return;
    }

    try {
      setSaving(true);

      const res = await assignEnquiryDoctor(id, {
        doctorId: selectedDoctorId,
        remarks: assignRemarks.trim(),
        recordType,
      });

      setEnquiry(res.data);
      setSelectedDoctorId(
        res.data.assignedDoctorId?._id ||
          res.data.assignedDoctorId ||
          res.data.doctorId?._id ||
          res.data.doctorId ||
          selectedDoctorId
      );

      setNextStatus(res.data.status || "New");
      setAssignRemarks("");

      setToast({
        type: "success",
        message: res.message || "Doctor assigned successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: getError(err, "Failed to assign doctor."),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (event) => {
    event.preventDefault();

    if (!nextStatus) {
      setToast({
        type: "error",
        message: "Please select a status.",
      });
      return;
    }

    try {
      setSaving(true);

      const res = await updateAdminEnquiryStatus(id, {
        status: nextStatus,
        remarks: statusRemarks.trim(),
        recordType,
      });

      setEnquiry(res.data);
      setStatusRemarks("");

      setToast({
        type: "success",
        message: res.message || "Status updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: getError(err, "Failed to update status."),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddRemark = async (event) => {
    event.preventDefault();

    if (!remarkNote.trim()) {
      setToast({
        type: "error",
        message: "Please enter an internal remark.",
      });
      return;
    }

    try {
      setSaving(true);

      const res = await addAdminEnquiryRemark(id, remarkNote.trim());

      setEnquiry(res.data);
      setRemarkNote("");

      setToast({
        type: "success",
        message: res.message || "Internal remark added.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message: getError(err, "Failed to add remark."),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Enquiry Details">
      <div style={{ marginBottom: 16 }}>
        <Link
          to="/admin/enquiries"
          className="panel-btn panel-btn-secondary panel-btn-sm"
        >
          <FaArrowLeft /> Back to Enquiries
        </Link>
      </div>

      {loading ? (
        <div className="panel-loading">Loading enquiry details...</div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            style={{ marginLeft: 12 }}
            onClick={loadDetail}
          >
            Retry
          </button>
        </div>
      ) : !enquiry ? (
        <div className="panel-empty">Enquiry not found.</div>
      ) : (
        <div className="panel-detail-grid">
          <div>
            <div className="panel-card">
              <div className="panel-card-header">
                <h2 className="panel-card-title">
                  {enquiry.patientName || "Patient"}
                </h2>
                <StatusBadge status={enquiry.status} />
              </div>

              <div className="panel-form-grid">
                <div>
                  <small style={{ color: "#64748b" }}>Mobile Number</small>
                  <div>
                    <strong>{enquiry.phone || "—"}</strong>
                  </div>
                </div>

                <div>
                  <small style={{ color: "#64748b" }}>Email Address</small>
                  <div>
                    <strong>{enquiry.email || "—"}</strong>
                  </div>
                </div>

                <div>
                  <small style={{ color: "#64748b" }}>Assigned Doctor</small>
                  <div>
                    <strong>
                      {enquiry.assignedDoctorName ||
                        enquiry.doctorName ||
                        "Unassigned"}
                    </strong>
                  </div>
                </div>

                <div>
                  <small style={{ color: "#64748b" }}>Speciality</small>
                  <div>
                    <strong>{enquiry.speciality || "—"}</strong>
                  </div>
                </div>

                <div>
                  <small style={{ color: "#64748b" }}>
                    Appointment Date & Time
                  </small>
                  <div>
                    <strong>
                      {enquiry.appointmentDate
                        ? `${enquiry.appointmentDate} at ${
                            enquiry.appointmentTime || "—"
                          }`
                        : "—"}
                    </strong>
                  </div>
                </div>

                <div>
                  <small style={{ color: "#64748b" }}>Submitted On</small>
                  <div>
                    <strong>{formatDate(enquiry.createdAt)}</strong>
                  </div>
                </div>

                <div className="panel-form-field full" style={{ marginTop: 8 }}>
                  <small style={{ color: "#64748b" }}>
                    Enquiry Message / Reason
                  </small>
                  <p style={{ margin: "4px 0 0", whiteSpace: "pre-wrap" }}>
                    {enquiry.message || "No additional details provided."}
                  </p>
                </div>
              </div>
            </div>

            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: 14 }}>
                Status History
              </h3>

              {enquiry.statusHistory?.length ? (
                <div className="panel-timeline">
                  {[...enquiry.statusHistory].reverse().map((entry, index) => (
                    <div
                      className="panel-timeline-item"
                      key={entry._id || index}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 8,
                          flexWrap: "wrap",
                        }}
                      >
                        <strong>
                          {entry.previousStatus
                            ? `${entry.previousStatus} → `
                            : ""}
                          {entry.newStatus}
                        </strong>

                        <small style={{ color: "#64748b" }}>
                          {formatDate(entry.updatedAt)}
                        </small>
                      </div>

                      <div style={{ color: "#475569", marginTop: 4 }}>
                        By: {entry.updatedByName || "System"} (
                        {entry.updatedByRole || "—"})
                      </div>

                      {entry.remarks && (
                        <div style={{ color: "#334155", marginTop: 4 }}>
                          Remarks: {entry.remarks}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="panel-empty">
                  No status history recorded yet.
                </div>
              )}
            </div>

            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: 14 }}>
                Doctor Follow-up Notes
              </h3>

              {enquiry.followUpNotes?.length ? (
                <div className="panel-timeline">
                  {[...enquiry.followUpNotes].reverse().map((item, index) => (
                    <div
                      className="panel-timeline-item"
                      key={item._id || index}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <strong>{item.addedByName || "Doctor"}</strong>
                        <small style={{ color: "#64748b" }}>
                          {formatDate(item.createdAt)}
                        </small>
                      </div>

                      <p style={{ margin: "4px 0 0" }}>{item.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="panel-empty">
                  No follow-up notes from doctor yet.
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: 12 }}>
                Assign / Reassign Doctor
              </h3>

              <form
                onSubmit={handleAssignDoctor}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <select
                  className="panel-select"
                  value={selectedDoctorId}
                  onChange={(event) =>
                    setSelectedDoctorId(event.target.value)
                  }
                  required
                  disabled={saving}
                >
                  <option value="">Select Doctor</option>

                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name} — {doctor.specialty}
                    </option>
                  ))}
                </select>

                <input
                  className="panel-input"
                  placeholder="Assignment note (optional)"
                  value={assignRemarks}
                  maxLength={500}
                  onChange={(event) =>
                    setAssignRemarks(event.target.value)
                  }
                  disabled={saving}
                />

                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={saving || !selectedDoctorId}
                >
                  {saving ? "Saving..." : "Save Doctor Assignment"}
                </button>
              </form>
            </div>

            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: 12 }}>
                Update Status
              </h3>

              <form
                onSubmit={handleUpdateStatus}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <select
                  className="panel-select"
                  value={nextStatus}
                  onChange={(event) => setNextStatus(event.target.value)}
                  disabled={saving}
                >
                  {ALL_ENQUIRY_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                <input
                  className="panel-input"
                  placeholder="Status update remarks (optional)"
                  value={statusRemarks}
                  maxLength={500}
                  onChange={(event) =>
                    setStatusRemarks(event.target.value)
                  }
                  disabled={saving}
                />

                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Updating..." : "Update Status"}
                </button>
              </form>
            </div>

            <div className="panel-card">
              <h3 className="panel-card-title" style={{ marginBottom: 12 }}>
                Internal Remarks
              </h3>

              <form
                onSubmit={handleAddRemark}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <textarea
                  className="panel-textarea"
                  rows={3}
                  maxLength={2000}
                  placeholder="Add an internal admin remark..."
                  value={remarkNote}
                  onChange={(event) => setRemarkNote(event.target.value)}
                  required
                  disabled={saving}
                />

                <button
                  type="submit"
                  className="panel-btn panel-btn-secondary"
                  disabled={saving || !remarkNote.trim()}
                >
                  {saving ? "Saving..." : "Add Remark"}
                </button>
              </form>

              {enquiry.internalRemarks?.length ? (
                <div className="panel-timeline">
                  {[...enquiry.internalRemarks].reverse().map((remark, index) => (
                    <div
                      className="panel-timeline-item"
                      key={remark._id || index}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 8,
                        }}
                      >
                        <strong>{remark.addedByName || "Admin"}</strong>
                        <small style={{ color: "#64748b" }}>
                          {formatDate(remark.createdAt)}
                        </small>
                      </div>

                      <p style={{ margin: "4px 0 0" }}>{remark.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: "#64748b", fontSize: "0.85rem", margin: 0 }}>
                  No internal remarks yet.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
