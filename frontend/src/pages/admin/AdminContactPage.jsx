
import { useEffect, useState } from "react";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getContactPageContent,
  updateContactPageContent,
} from "../../services/adminService.js";

const BRAND_NAME = "BUNDELKHAND";
const OLD_EMAIL = "hello@bundelkhand.example";

const replaceBrand = (value = "") =>
  String(value).replace(/BUNDELKHAND/gi, BRAND_NAME);

const cleanEmail = (value = "") => {
  const email = String(value).trim();

  return email.toLowerCase() === OLD_EMAIL ? "" : email;
};

const emptyForm = {
  heroEyebrow: "BUNDELKHAND HOSPITAL / CONTACT",
  heroTitle: "",
  heroHighlight: "",
  heroDescription: "",
  workingHours: "",
  email: "",
  phone: "",
  address: "",
  heroImage: "",
};

export default function AdminContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let mounted = true;

    const loadContent = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getContactPageContent();

        if (mounted) {
          setForm({
            ...emptyForm,
            ...(data || {}),
            heroEyebrow: replaceBrand(
              data?.heroEyebrow ||
                emptyForm.heroEyebrow
            ),
            heroTitle: replaceBrand(data?.heroTitle || ""),
            heroHighlight: replaceBrand(data?.heroHighlight || ""),
            heroDescription: replaceBrand(
              data?.heroDescription || ""
            ),
            workingHours: data?.workingHours || "",
            email: cleanEmail(data?.email || ""),
            phone: data?.phone || "",
            address: replaceBrand(data?.address || ""),
            heroImage: data?.heroImage || "",
          });
        }
      } catch (err) {
        if (mounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load Contact Page."
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadContent();

    return () => {
      mounted = false;
    };
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.heroTitle.trim()) {
      setToast({
        type: "error",
        message: "Contact page title is required.",
      });
      return;
    }

    const email = cleanEmail(form.email);

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setToast({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    try {
      setSaving(true);

      const updatedData = {
        ...form,
        heroEyebrow: replaceBrand(
          form.heroEyebrow.trim() ||
            "BUNDELKHAND HOSPITAL / CONTACT"
        ),
        heroTitle: replaceBrand(form.heroTitle.trim()),
        heroHighlight: replaceBrand(form.heroHighlight.trim()),
        heroDescription: replaceBrand(
          form.heroDescription.trim()
        ),
        workingHours: form.workingHours.trim(),
        email,
        phone: form.phone.trim(),
        address: replaceBrand(form.address.trim()),
        heroImage: form.heroImage,
      };

      await updateContactPageContent(updatedData);

      setForm(updatedData);

      setToast({
        type: "success",
        message: "Contact Page updated successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update Contact Page.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Contact Page Management">
      {loading ? (
        <div className="panel-loading">
          Loading Contact Page...
        </div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            onClick={() => window.location.reload()}
            style={{ marginLeft: 12 }}
          >
            Retry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="panel-card">
            <div className="panel-card-header">
              <div>
                <h2 className="panel-card-title">
                  Contact Hero Section
                </h2>
                <p style={{ color: "#64748b", margin: "6px 0 0" }}>
                  Manage the heading and introduction shown on the
                  Contact page.
                </p>
              </div>

              <button
                type="submit"
                className="panel-btn panel-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Contact Page"}
              </button>
            </div>

            <div className="panel-form-grid">
              <div className="panel-form-field">
                <label>Hero Eyebrow</label>
                <input
                  className="panel-input"
                  value={form.heroEyebrow}
                  onChange={(e) =>
                    updateField("heroEyebrow", e.target.value)
                  }
                  placeholder="BUNDELKHAND HOSPITAL / CONTACT"
                />
              </div>

              <div className="panel-form-field">
                <label>Hero Title *</label>
                <input
                  className="panel-input"
                  value={form.heroTitle}
                  onChange={(e) =>
                    updateField("heroTitle", e.target.value)
                  }
                  placeholder="Contact Bundelkhand"
                  required
                />
              </div>

              <div className="panel-form-field">
                <label>Hero Highlight</label>
                <input
                  className="panel-input"
                  value={form.heroHighlight}
                  onChange={(e) =>
                    updateField("heroHighlight", e.target.value)
                  }
                  placeholder="We're here for you"
                />
              </div>

              <div className="panel-form-field">
                <label>Working Hours</label>
                <input
                  className="panel-input"
                  value={form.workingHours}
                  onChange={(e) =>
                    updateField("workingHours", e.target.value)
                  }
                  placeholder="Mon - Sat, 9:00 AM - 6:00 PM"
                />
              </div>

              <div className="panel-form-field">
                <label>Email Address</label>
                <input
                  type="email"
                  className="panel-input"
                  value={form.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                  placeholder="Enter actual hospital email"
                />
              </div>

              <div className="panel-form-field">
                <label>Phone Number</label>
                <input
                  type="tel"
                  className="panel-input"
                  value={form.phone}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                  placeholder="+91 00000 00000"
                />
              </div>

              <div className="panel-form-field full">
                <label>Address</label>
                <textarea
                  className="panel-textarea"
                  rows={3}
                  value={form.address}
                  onChange={(e) =>
                    updateField("address", e.target.value)
                  }
                  placeholder="Enter Bundelkhand address"
                />
              </div>

              <div className="panel-form-field full">
                <label>Hero Description</label>
                <textarea
                  className="panel-textarea"
                  rows={4}
                  value={form.heroDescription}
                  onChange={(e) =>
                    updateField("heroDescription", e.target.value)
                  }
                  placeholder="Write a short introduction for the Contact page."
                />
              </div>

              <div className="panel-form-field full">
                <ImageUploadField
                  label="Contact Hero Image"
                  value={form.heroImage}
                  onChange={(url) =>
                    updateField("heroImage", url)
                  }
                  onError={(msg) =>
                    setToast({
                      type: "error",
                      message: msg,
                    })
                  }
                />
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: 24,
              marginTop: 18,
            }}
          >
            <button
              type="submit"
              className="panel-btn panel-btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save All Changes"}
            </button>
          </div>
        </form>
      )}

      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />
    </AdminLayout>
  );
}
