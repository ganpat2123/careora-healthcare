
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaPenToSquare,
  FaTrash,
} from "react-icons/fa6";

import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";

import {
  getAdminDoctors,
  createAdminDoctor,
  updateAdminDoctor,
  linkDoctorUser,
  createAdminDoctorAccount,
} from "../../services/adminService.js";

import { resolveBannerImageUrl } from "../../services/heroBannerService.js";

const emptyDoctor = {
  name: "",
  specialty: "",
  qualifications: "",
  experience: "",
  location: "",
  consultationDetails: "",
  bio: "",
  imageUrl: "",
  available: true,
  availableSlots: [],
  showOnCareTeam: true,
  careTeamOrder: 0,
};

const getLocalDate = () => {
  const date = new Date();
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .split("T")[0];
};

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [doctorUsers, setDoctorUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [form, setForm] = useState(emptyDoctor);

  const [slotDate, setSlotDate] = useState("");
  const [slotTime, setSlotTime] = useState("");
  const [saving, setSaving] = useState(false);
  const [linkingDoctorId, setLinkingDoctorId] = useState("");

  // Doctor Login Account
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [accountDoctor, setAccountDoctor] = useState(null);
  const [accountForm, setAccountForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [creatingAccount, setCreatingAccount] = useState(false);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminDoctors();

      setDoctors(Array.isArray(data?.doctors) ? data.doctors : []);
      setDoctorUsers(
        Array.isArray(data?.doctorUsers) ? data.doctorUsers : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load doctors."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  const openCreateModal = () => {
    setEditingDoctor(null);
    setForm({
      ...emptyDoctor,
      availableSlots: [],
    });
    setSlotDate("");
    setSlotTime("");
    setModalOpen(true);
  };

  const openEditModal = (doc) => {
    setEditingDoctor(doc);

    setForm({
      name: doc.name || "",
      specialty: doc.specialty || "",
      qualifications: doc.qualifications || "",
      experience: doc.experience || "",
      location: doc.location || "",
      consultationDetails: doc.consultationDetails || "",
      bio: doc.bio || "",
      imageUrl: doc.imageUrl || doc.doctorImage || "",
      available: doc.available !== false,
      availableSlots: Array.isArray(doc.availableSlots)
        ? doc.availableSlots.map((slot) => ({
            date: slot.date || "",
            time: slot.time || "",
          }))
        : [],
      showOnCareTeam: doc.showOnCareTeam !== false,
      careTeamOrder: doc.careTeamOrder ?? 0,
    });

    setSlotDate("");
    setSlotTime("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditingDoctor(null);
    setForm({
      ...emptyDoctor,
      availableSlots: [],
    });
    setSlotDate("");
    setSlotTime("");
  };

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const addSlot = () => {
    if (!slotDate || !slotTime.trim()) {
      setToast({
        type: "error",
        message: "Please select both appointment date and time.",
      });
      return;
    }

    if (slotDate < getLocalDate()) {
      setToast({
        type: "error",
        message: "Past dates cannot be added as appointment slots.",
      });
      return;
    }

    const normalizedTime = slotTime.trim();

    const alreadyExists = form.availableSlots.some(
      (slot) =>
        slot.date === slotDate &&
        slot.time.toLowerCase() === normalizedTime.toLowerCase()
    );

    if (alreadyExists) {
      setToast({
        type: "error",
        message: "This appointment slot already exists.",
      });
      return;
    }

    setForm((prev) => ({
      ...prev,
      availableSlots: [
        ...(prev.availableSlots || []),
        {
          date: slotDate,
          time: normalizedTime,
        },
      ],
    }));

    setSlotTime("");

    setToast({
      type: "success",
      message: "Appointment slot added.",
    });
  };

  const removeSlot = (index) => {
    setForm((prev) => ({
      ...prev,
      availableSlots: prev.availableSlots.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const name = form.name.trim();
    const specialty = form.specialty.trim();
    const careTeamOrder = Number(form.careTeamOrder);

    if (!name || !specialty) {
      setToast({
        type: "error",
        message: "Doctor name and specialty are required.",
      });
      return;
    }

    if (!Number.isInteger(careTeamOrder) || careTeamOrder < 0) {
      setToast({
        type: "error",
        message: "Care Team display order must be a valid non-negative number.",
      });
      return;
    }

    const payload = {
      ...form,
      name,
      specialty,
      qualifications: form.qualifications.trim(),
      experience: form.experience.trim(),
      location: form.location.trim(),
      consultationDetails: form.consultationDetails.trim(),
      bio: form.bio.trim(),
      imageUrl: form.imageUrl.trim(),
      available: Boolean(form.available),
      availableSlots: form.availableSlots || [],
      showOnCareTeam: Boolean(form.showOnCareTeam),
      careTeamOrder,
    };

    try {
      setSaving(true);

      if (editingDoctor) {
        await updateAdminDoctor(editingDoctor._id, payload);

        setToast({
          type: "success",
          message: "Doctor profile updated successfully.",
        });
      } else {
        await createAdminDoctor(payload);

        setToast({
          type: "success",
          message: "Doctor profile created successfully.",
        });
      }

      setModalOpen(false);
      setEditingDoctor(null);
      setForm({
        ...emptyDoctor,
        availableSlots: [],
      });
      setSlotDate("");
      setSlotTime("");

      await loadDoctors();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to save doctor profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (doc) => {
    try {
      await updateAdminDoctor(doc._id, {
        active: !doc.active,
      });

      setToast({
        type: "success",
        message: `Doctor ${!doc.active ? "activated" : "deactivated"} successfully.`,
      });

      await loadDoctors();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to update doctor status.",
      });
    }
  };

  const handleLinkUser = async (doctorId, userId) => {
    try {
      setLinkingDoctorId(doctorId);

      const res = await linkDoctorUser(
        doctorId,
        userId || null
      );

      setToast({
        type: "success",
        message: res?.message || "Doctor user link updated.",
      });

      await loadDoctors();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to link doctor account.",
      });
    } finally {
      setLinkingDoctorId("");
    }
  };

  // Open Doctor Login Account Modal
  const openAccountModal = (doc) => {
    setAccountDoctor(doc);
    setAccountForm({
      name: doc.name || "",
      email: "",
      password: "",
    });
    setAccountModalOpen(true);
  };

  // Create Doctor Login Account
  const handleCreateDoctorAccount = async (e) => {
    e.preventDefault();

    if (!accountDoctor) return;

    if (accountForm.password.length < 8) {
      setToast({
        type: "error",
        message: "Password must contain at least 8 characters.",
      });
      return;
    }

    try {
      setCreatingAccount(true);

      const response = await createAdminDoctorAccount(
        accountDoctor._id,
        {
          name: accountForm.name.trim(),
          email: accountForm.email.trim(),
          password: accountForm.password,
        }
      );

      setToast({
        type: "success",
        message:
          response?.message ||
          "Doctor login account created successfully.",
      });

      setAccountModalOpen(false);
      setAccountDoctor(null);

      setAccountForm({
        name: "",
        email: "",
        password: "",
      });

      await loadDoctors();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Unable to create doctor login account.",
      });
    } finally {
      setCreatingAccount(false);
    }
  };

  return (
    <AdminLayout title="Doctors & User Linking">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h2 className="panel-card-title">
              Clinicians Directory
            </h2>

            <p style={{ color: "#64748b", margin: "6px 0 0" }}>
              Manage verified doctor profiles, specialties, availability and login access. Up to 10 active profiles can appear on the homepage; Cardiology profiles are prioritised.
            </p>
          </div>

          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={openCreateModal}
          >
            <FaPlus /> Add Doctor Profile
          </button>
        </div>

        {loading ? (
          <div className="panel-loading">
            Loading doctors...
          </div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}

            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              onClick={loadDoctors}
              style={{ marginLeft: 12 }}
            >
              Retry
            </button>
          </div>
        ) : doctors.length === 0 ? (
          <div className="panel-empty">
            No doctor profiles found in MongoDB. Use Add Doctor Profile to create one.
          </div>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Clinician</th>
                  <th>Specialty</th>
                  <th>Location & Slots</th>
                  <th>Care Team</th>
                  <th>Linked Doctor User Account</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doc) => (
                  <tr key={doc._id}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          minWidth: 180,
                        }}
                      >
                        {doc.imageUrl || doc.doctorImage ? (
                          <img
                            src={resolveBannerImageUrl(
                              doc.imageUrl || doc.doctorImage
                            )}
                            alt={doc.name || "Doctor"}
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: "50%",
                              objectFit: "cover",
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: 42,
                              height: 42,
                              borderRadius: "50%",
                              background: "#e2f4f1",
                              color: "#159b91",
                              display: "grid",
                              placeItems: "center",
                              fontWeight: 700,
                              flexShrink: 0,
                            }}
                          >
                            {(doc.name || "D").charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div>
                          <strong>{doc.name}</strong>

                          <div
                            style={{
                              color: "#64748b",
                              fontSize: "0.8rem",
                            }}
                          >
                            {doc.qualifications || "—"}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>{doc.specialty || "—"}</td>

                    <td>
                      <div>{doc.location || "—"}</div>

                      <small style={{ color: "#64748b" }}>
                        {doc.availableSlots?.length || 0} slot(s)
                      </small>
                    </td>

                    <td>
                      <div>
                        {doc.showOnCareTeam ? "Visible" : "Hidden"}
                      </div>

                      <small style={{ color: "#64748b" }}>
                        Order: {doc.careTeamOrder ?? 0}
                      </small>
                    </td>

                    <td>
                      <select
                        className="panel-select"
                        value={doc.linkedUser?._id || ""}
                        disabled={linkingDoctorId === doc._id}
                        onChange={(e) =>
                          handleLinkUser(doc._id, e.target.value)
                        }
                        aria-label={`Link user account for ${doc.name}`}
                      >
                        <option value="">-- Not Linked --</option>

                        {doctorUsers.map((user) => (
                          <option key={user._id} value={user._id}>
                            {user.name} ({user.email})
                          </option>
                        ))}
                      </select>

                      {doc.linkedUser ? (
                        <small style={{ display: "block", color: "#159b91", marginTop: 6 }}>
                          Login: {doc.linkedUser.email}
                        </small>
                      ) : (
                        <button
                          type="button"
                          className="panel-btn panel-btn-primary panel-btn-sm"
                          style={{ marginTop: 8 }}
                          onClick={() => openAccountModal(doc)}
                        >
                          <FaPlus /> Create Login
                        </button>
                      )}

                      {linkingDoctorId === doc._id && (
                        <small style={{ color: "#64748b" }}>
                          Updating link...
                        </small>
                      )}
                    </td>

                    <td>
                      <button
                        type="button"
                        className={`panel-btn panel-btn-sm ${
                          doc.active
                            ? "panel-btn-primary"
                            : "panel-btn-secondary"
                        }`}
                        onClick={() => handleToggleActive(doc)}
                      >
                        {doc.active ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="panel-btn panel-btn-secondary panel-btn-sm"
                        onClick={() => openEditModal(doc)}
                      >
                        <FaPenToSquare /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT DOCTOR PROFILE MODAL */}
      {modalOpen && (
        <div
          className="panel-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div
            className="panel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="doctor-modal-title"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 20,
              }}
            >
              <div>
                <h3 id="doctor-modal-title" style={{ margin: 0 }}>
                  {editingDoctor ? "Edit Doctor Profile" : "Create Doctor Profile"}
                </h3>

                <p style={{ color: "#64748b", margin: "6px 0 0" }}>
                  Enter the information displayed on the clinician profile.
                </p>
              </div>
            </div>

            <form onSubmit={handleSave}>
              <div className="panel-form-grid">
                <div className="panel-form-field">
                  <label>Doctor Name *</label>
                  <input
                    className="panel-input"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="panel-form-field">
                  <label>Specialty *</label>
                  <input
                    className="panel-input"
                    value={form.specialty}
                    onChange={(e) => updateField("specialty", e.target.value)}
                    placeholder="e.g. Cardiologist"
                    required
                  />
                </div>

                <div className="panel-form-field">
                  <label>Qualifications</label>
                  <input
                    className="panel-input"
                    value={form.qualifications}
                    onChange={(e) => updateField("qualifications", e.target.value)}
                    placeholder="e.g. MBBS, MD"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Experience</label>
                  <input
                    className="panel-input"
                    value={form.experience}
                    onChange={(e) => updateField("experience", e.target.value)}
                    placeholder="e.g. 8 years"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Clinic Location</label>
                  <input
                    className="panel-input"
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="Enter clinic location"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Consultation Details</label>
                  <input
                    className="panel-input"
                    value={form.consultationDetails}
                    onChange={(e) =>
                      updateField("consultationDetails", e.target.value)
                    }
                    placeholder="e.g. ₹500 / 30 minutes"
                  />
                </div>

                <div className="panel-form-field full">
                  <ImageUploadField
                    label="Doctor Profile Image"
                    value={form.imageUrl}
                    onChange={(url) => updateField("imageUrl", url)}
                    onError={(msg) => setToast({ type: "error", message: msg })}
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Doctor Biography</label>
                  <textarea
                    className="panel-textarea"
                    rows={4}
                    value={form.bio}
                    onChange={(e) => updateField("bio", e.target.value)}
                    placeholder="Write a short professional biography."
                  />
                </div>

                <div className="panel-form-field full">
                  <label style={{ display: "flex", alignItems: "center", gap: 9 }}>
                    <input
                      type="checkbox"
                      checked={form.available}
                      onChange={(e) => updateField("available", e.target.checked)}
                    />
                    <span>Available for Appointments</span>
                  </label>
                </div>

                {/* CARE TEAM SETTINGS */}
                <div className="panel-form-field full">
                  <div
                    style={{
                      background: "#f0faf8",
                      border: "1px solid #ccece6",
                      borderRadius: 12,
                      padding: 16,
                    }}
                  >
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        color: "#164e48",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={form.showOnCareTeam}
                        onChange={(e) =>
                          updateField("showOnCareTeam", e.target.checked)
                        }
                      />
                      <span>Show this doctor on Homepage &amp; Care Team</span>
                    </label>

                    <p
                      style={{
                        color: "#64748b",
                        fontSize: "0.85rem",
                        margin: "8px 0 0 26px",
                      }}
                    >
                      Enable this option to show this active doctor in the public homepage doctor section and Care Team page.
                    </p>
                  </div>
                </div>

                <div className="panel-form-field">
                  <label>Care Team Display Order</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    className="panel-input"
                    value={form.careTeamOrder}
                    onChange={(e) => updateField("careTeamOrder", e.target.value)}
                    placeholder="e.g. 1"
                  />
                  <small style={{ color: "#64748b" }}>
                    Lower numbers appear first.
                  </small>
                </div>

                {/* APPOINTMENT SLOTS */}
                <div className="panel-form-field full">
                  <label>Available Appointment Slots</label>

                  <div
                    style={{
                      display: "flex",
                      gap: 8,
                      flexWrap: "wrap",
                      marginBottom: 12,
                    }}
                  >
                    <input
                      type="date"
                      className="panel-input"
                      min={getLocalDate()}
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      style={{ flex: "1 1 160px" }}
                    />

                    <input
                      type="text"
                      className="panel-input"
                      placeholder="e.g. 10:00 AM"
                      value={slotTime}
                      onChange={(e) => setSlotTime(e.target.value)}
                      style={{ flex: "1 1 160px" }}
                    />

                    <button
                      type="button"
                      className="panel-btn panel-btn-secondary panel-btn-sm"
                      onClick={addSlot}
                    >
                      <FaPlus /> Add Slot
                    </button>
                  </div>

                  {form.availableSlots.length > 0 ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {form.availableSlots.map((slot, index) => (
                        <span
                          key={`${slot.date}-${slot.time}-${index}`}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                            background: "#f1f5f9",
                            padding: "7px 11px",
                            borderRadius: 999,
                            fontSize: "0.82rem",
                          }}
                        >
                          {slot.date} · {slot.time}

                          <button
                            type="button"
                            onClick={() => removeSlot(index)}
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "#dc2626",
                              cursor: "pointer",
                              padding: 0,
                            }}
                            aria-label={`Remove ${slot.date} ${slot.time}`}
                          >
                            <FaTrash />
                          </button>
                        </span>
                      ))}
                    </div>
                  ) : (
                    <small style={{ color: "#64748b" }}>
                      No appointment slots added yet.
                    </small>
                  )}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 22,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingDoctor
                      ? "Save Changes"
                      : "Create Doctor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE DOCTOR LOGIN ACCOUNT MODAL */}
      {accountModalOpen && (
        <div
          className="panel-modal-backdrop"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !creatingAccount) {
              setAccountModalOpen(false);
            }
          }}
        >
          <div
            className="panel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="doctor-account-title"
          >
            <h3 id="doctor-account-title">
              Create Doctor Login Account
            </h3>

            <p style={{ color: "#64748b" }}>
              Create login credentials for {accountDoctor?.name}.
              This account will automatically link to this doctor profile.
            </p>

            <form onSubmit={handleCreateDoctorAccount}>
              <div className="panel-form-grid">
                <div className="panel-form-field full">
                  <label>Doctor Name *</label>
                  <input
                    className="panel-input"
                    value={accountForm.name}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    required
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Login Email *</label>
                  <input
                    type="email"
                    className="panel-input"
                    value={accountForm.email}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    placeholder="doctor@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Password *</label>
                  <input
                    type="password"
                    className="panel-input"
                    value={accountForm.password}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    autoComplete="new-password"
                    required
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 22,
                }}
              >
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary"
                  disabled={creatingAccount}
                  onClick={() => setAccountModalOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={creatingAccount}
                >
                  {creatingAccount
                    ? "Creating..."
                    : "Create Login Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </AdminLayout>
  );
}
