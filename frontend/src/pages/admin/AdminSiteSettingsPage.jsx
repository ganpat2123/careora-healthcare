
import { useEffect, useState } from "react";
import { FaPlus, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getSiteSettings,
  updateSiteSettings,
} from "../../services/siteSettingsService.js";

const defaultSettings = {
  siteName: "Bundelkhand Hospital",
  siteTagline: "A HEALTH COLLECTIVE",
  phone: "",
  email: "",
  address: "",
  workingHours: "",
  socialLinks: {
    facebook: "",
    instagram: "",
    linkedin: "",
    twitter: "",
  },
  headerNav: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Specialities", href: "/specialities" },
    { label: "Doctors", href: "/doctors" },
    { label: "Contact", href: "/contact" },
  ],
  footerDescription: "",
  footerNote: "",
  copyrightText: "",
  seoTitle: "",
  seoDescription: "",
};

export default function AdminSiteSettingsPage() {
  const [form, setForm] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let active = true;

    const loadSettings = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSiteSettings(true);

        if (!active || !data) return;

        setForm({
          ...defaultSettings,
          ...data,
          socialLinks: {
            ...defaultSettings.socialLinks,
            ...(data.socialLinks || {}),
          },
          headerNav:
            Array.isArray(data.headerNav)
              ? data.headerNav.map((item) => ({
                  label: item.label || "",
                  href: item.href || "",
                }))
              : defaultSettings.headerNav,
        });
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load site settings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadSettings();

    return () => {
      active = false;
    };
  }, []);

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateSocial = (field, value) => {
    setForm((previous) => ({
      ...previous,
      socialLinks: {
        ...previous.socialLinks,
        [field]: value,
      },
    }));
  };

  const updateNavItem = (index, field, value) => {
    setForm((previous) => {
      const headerNav = [...previous.headerNav];

      headerNav[index] = {
        ...headerNav[index],
        [field]: value,
      };

      return {
        ...previous,
        headerNav,
      };
    });
  };

  const addNavItem = () => {
    setForm((previous) => ({
      ...previous,
      headerNav: [
        ...previous.headerNav,
        { label: "", href: "/" },
      ],
    }));
  };

  const removeNavItem = (index) => {
    setForm((previous) => ({
      ...previous,
      headerNav: previous.headerNav.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.siteName.trim()) {
      setToast({
        type: "error",
        message: "Site name is required.",
      });
      return;
    }

    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setToast({
        type: "error",
        message: "Please enter a valid email address.",
      });
      return;
    }

    const invalidNav = form.headerNav.some(
      (item) => !item.label.trim() || !item.href.trim()
    );

    if (invalidNav) {
      setToast({
        type: "error",
        message: "Every navigation item needs a label and route.",
      });
      return;
    }

    const payload = {
      ...form,
      siteName: form.siteName.trim(),
      siteTagline: form.siteTagline.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      workingHours: form.workingHours.trim(),
      footerDescription: form.footerDescription.trim(),
      footerNote: form.footerNote.trim(),
      copyrightText: form.copyrightText.trim(),
      seoTitle: form.seoTitle.trim(),
      seoDescription: form.seoDescription.trim(),
      socialLinks: Object.fromEntries(
        Object.entries(form.socialLinks).map(([key, value]) => [
          key,
          value.trim(),
        ])
      ),
      headerNav: form.headerNav.map((item) => ({
        label: item.label.trim(),
        href: item.href.trim(),
      })),
    };

    try {
      setSaving(true);

      await updateSiteSettings(payload);

      setForm(payload);

      setToast({
        type: "success",
        message: "Global site settings saved successfully.",
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to save site settings.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout title="Global Site Settings">
      {loading ? (
        <div className="panel-loading">
          Loading site settings...
        </div>
      ) : error ? (
        <div className="panel-error" role="alert">
          {error}
          <button
            type="button"
            className="panel-btn panel-btn-secondary panel-btn-sm"
            style={{ marginLeft: "10px" }}
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSave}>
          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">
                Brand, Contact & SEO
              </h2>

              <button
                type="submit"
                className="panel-btn panel-btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Site Settings"}
              </button>
            </div>

            <div className="panel-form-grid">
              <div className="panel-form-field">
                <label>Site Name *</label>
                <input
                  className="panel-input"
                  value={form.siteName}
                  maxLength={100}
                  onChange={(e) =>
                    updateField("siteName", e.target.value)
                  }
                  required
                />
              </div>

              <div className="panel-form-field">
                <label>Site Tagline</label>
                <input
                  className="panel-input"
                  value={form.siteTagline}
                  maxLength={180}
                  onChange={(e) =>
                    updateField("siteTagline", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Header & Footer Phone</label>
                <input
                  className="panel-input"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    updateField("phone", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Header & Footer Email</label>
                <input
                  className="panel-input"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    updateField("email", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Address</label>
                <input
                  className="panel-input"
                  value={form.address}
                  onChange={(e) =>
                    updateField("address", e.target.value)
                  }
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
                />
              </div>

              <div className="panel-form-field">
                <label>SEO Page Title</label>
                <input
                  className="panel-input"
                  value={form.seoTitle}
                  maxLength={180}
                  onChange={(e) =>
                    updateField("seoTitle", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field full">
                <label>SEO Meta Description</label>
                <textarea
                  className="panel-textarea"
                  rows={3}
                  value={form.seoDescription}
                  maxLength={320}
                  onChange={(e) =>
                    updateField("seoDescription", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          <div className="panel-card">
            <h2
              className="panel-card-title"
              style={{ marginBottom: "14px" }}
            >
              Social Links & Footer
            </h2>

            <div className="panel-form-grid">
              <div className="panel-form-field">
                <label>Facebook URL</label>
                <input
                  className="panel-input"
                  type="url"
                  value={form.socialLinks.facebook}
                  onChange={(e) =>
                    updateSocial("facebook", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Instagram URL</label>
                <input
                  className="panel-input"
                  type="url"
                  value={form.socialLinks.instagram}
                  onChange={(e) =>
                    updateSocial("instagram", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>LinkedIn URL</label>
                <input
                  className="panel-input"
                  type="url"
                  value={form.socialLinks.linkedin}
                  onChange={(e) =>
                    updateSocial("linkedin", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>X (Twitter) URL</label>
                <input
                  className="panel-input"
                  type="url"
                  value={form.socialLinks.twitter}
                  onChange={(e) =>
                    updateSocial("twitter", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field full">
                <label>Footer Description</label>
                <textarea
                  className="panel-textarea"
                  rows={3}
                  value={form.footerDescription}
                  onChange={(e) =>
                    updateField("footerDescription", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Footer Note</label>
                <input
                  className="panel-input"
                  value={form.footerNote}
                  onChange={(e) =>
                    updateField("footerNote", e.target.value)
                  }
                />
              </div>

              <div className="panel-form-field">
                <label>Copyright Text</label>
                <input
                  className="panel-input"
                  value={form.copyrightText}
                  onChange={(e) =>
                    updateField("copyrightText", e.target.value)
                  }
                />
              </div>
            </div>
          </div>

          <div className="panel-card">
            <div className="panel-card-header">
              <h2 className="panel-card-title">
                Navbar Menu Items ({form.headerNav.length})
              </h2>

              <button
                type="button"
                className="panel-btn panel-btn-secondary panel-btn-sm"
                onClick={addNavItem}
                disabled={saving}
              >
                <FaPlus /> Add Link
              </button>
            </div>

            {form.headerNav.map((item, index) => (
              <div
                key={index}
                className="panel-form-grid"
                style={{
                  border: "1px solid #e2e8f0",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "10px",
                }}
              >
                <div className="panel-form-field">
                  <label>Menu Label *</label>
                  <input
                    className="panel-input"
                    value={item.label}
                    onChange={(e) =>
                      updateNavItem(index, "label", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="panel-form-field">
                  <label>Route / URL *</label>
                  <input
                    className="panel-input"
                    value={item.href}
                    onChange={(e) =>
                      updateNavItem(index, "href", e.target.value)
                    }
                    required
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                  }}
                >
                  <button
                    type="button"
                    className="panel-btn panel-btn-danger panel-btn-sm"
                    onClick={() => removeNavItem(index)}
                    disabled={saving}
                  >
                    <FaTrash /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "20px",
            }}
          >
            <button
              type="submit"
              className="panel-btn panel-btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save All Site Settings"}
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