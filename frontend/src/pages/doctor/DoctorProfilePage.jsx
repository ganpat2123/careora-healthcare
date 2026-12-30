
import { useEffect, useState } from "react";
import DoctorLayout from "./DoctorLayout.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getDoctorProfile,
  updateDoctorProfile,
} from "../../services/doctorPanelService.js";

export default function DoctorProfilePage() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [form, setForm] = useState({
    name: "",
    qualifications: "",
    experience: "",
    location: "",
    bio: "",
  });

  const loadProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getDoctorProfile();
      setProfile(data);

      setForm({
        name: data?.doctor?.name || "",
        qualifications: data?.doctor?.qualifications || "",
        experience: data?.doctor?.experience || "",
        location: data?.doctor?.location || "",
        bio: data?.doctor?.bio || "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCancel = () => {
    setForm({
      name: profile?.doctor?.name || "",
      qualifications: profile?.doctor?.qualifications || "",
      experience: profile?.doctor?.experience || "",
      location: profile?.doctor?.location || "",
      bio: profile?.doctor?.bio || "",
    });
    setEditing(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setToast({
        type: "error",
        message: "Doctor name is required.",
      });
      return;
    }

    try {
      setSaving(true);

      const data = await updateDoctorProfile(form);

      setProfile(data);
      setEditing(false);

      setToast({
        type: "success",
        message: "Profile updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <DoctorLayout title="My Profile">
      {loading ? (
        <div className="panel-loading">
          Loading clinician profile...
        </div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
        </div>
      ) : (
        <div className="panel-card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              marginBottom: "20px",
            }}
          >
            <h2 className="panel-card-title">
              Clinician Profile
            </h2>

            {!editing && (
              <button
                type="button"
                className="panel-btn panel-btn-primary"
                onClick={() => setEditing(true)}
              >
                Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleSave}>
              <div className="panel-form-grid">
                <div className="panel-form-field">
                  <label>Doctor Name *</label>
                  <input
                    className="panel-input"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="panel-form-field">
                  <label>Account Email</label>
                  <input
                    className="panel-input"
                    value={profile?.user?.email || ""}
                    disabled
                  />
                </div>

                <div className="panel-form-field">
                  <label>Specialty</label>
                  <input
                    className="panel-input"
                    value={profile?.doctor?.specialty || ""}
                    disabled
                  />
                </div>

                <div className="panel-form-field">
                  <label>Qualifications</label>
                  <input
                    className="panel-input"
                    name="qualifications"
                    value={form.qualifications}
                    onChange={handleChange}
                    placeholder="MBBS, MD Neurology"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Experience</label>
                  <input
                    className="panel-input"
                    name="experience"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder="9 Years"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Clinic Location</label>
                  <input
                    className="panel-input"
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    placeholder="Surat, Gujarat"
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Bio</label>
                  <textarea
                    className="panel-textarea"
                    rows={5}
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    placeholder="Write your professional bio..."
                  />
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: "flex-end",
                  flexWrap: "wrap",
                  marginTop: "20px",
                }}
              >
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          ) : (
            <div className="panel-form-grid">
              <div>
                <small style={{ color: "#64748b" }}>
                  Doctor Name
                </small>
                <div>
                  <strong>{profile?.doctor?.name || "—"}</strong>
                </div>
              </div>

              <div>
                <small style={{ color: "#64748b" }}>
                  Account Email
                </small>
                <div>
                  <strong>{profile?.user?.email || "—"}</strong>
                </div>
              </div>

              <div>
                <small style={{ color: "#64748b" }}>
                  Specialty
                </small>
                <div>
                  <strong>{profile?.doctor?.specialty || "—"}</strong>
                </div>
              </div>

              <div>
                <small style={{ color: "#64748b" }}>
                  Qualifications
                </small>
                <div>
                  <strong>
                    {profile?.doctor?.qualifications || "—"}
                  </strong>
                </div>
              </div>

              <div>
                <small style={{ color: "#64748b" }}>
                  Experience
                </small>
                <div>
                  <strong>
                    {profile?.doctor?.experience || "—"}
                  </strong>
                </div>
              </div>

              <div>
                <small style={{ color: "#64748b" }}>
                  Clinic Location
                </small>
                <div>
                  <strong>
                    {profile?.doctor?.location || "—"}
                  </strong>
                </div>
              </div>

              <div className="panel-form-field full">
                <small style={{ color: "#64748b" }}>Bio</small>
                <p style={{ margin: "4px 0 0" }}>
                  {profile?.doctor?.bio || "No bio provided."}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <Toast toast={toast} onClose={() => setToast(null)} />
    </DoctorLayout>
  );
}
