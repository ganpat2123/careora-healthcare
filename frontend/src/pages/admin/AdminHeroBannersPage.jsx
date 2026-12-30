
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaPenToSquare,
  FaTrash,
  FaEye,
  FaUpload,
  FaArrowUp,
  FaArrowDown,
} from "react-icons/fa6";

import AdminLayout from "./AdminLayout.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Toast from "../../components/Toast.jsx";

import {
  getAllHeroBanners,
  createHeroBanner,
  updateHeroBanner,
  toggleHeroBannerStatus,
  updateHeroBannerOrder,
  deleteHeroBanner,
  uploadHeroBannerImage,
  resolveBannerImageUrl,
} from "../../services/heroBannerService.js";

const emptyForm = {
  heading: "",
  subheading: "",
  description: "",
  imageUrl: "",
  doctorImage1Url: "",
  doctorImage2Url: "",
  doctorImage3Url: "",
  buttonText: "",
  buttonUrl: "",
  secondaryButtonText: "",
  secondaryButtonUrl: "",
  emergencyPhone: "",
  trustPatients: "",
  trustRating: "",
  trustEmergency: "",
  specialistsTitle: "",
  specialistsDesc: "",
  specialistsBtnText: "",
  specialistsBtnUrl: "",
  techTitle: "",
  techDesc: "",
  techBtnText: "",
  techBtnUrl: "",
  emergencyCardTitle: "",
  emergencyCardDesc: "",
  isActive: true,
  displayOrder: 0,
};

const imageFields = [
  { field: "imageUrl", label: "Hero Image", required: true },
];

const imageAccept = "image/jpeg,image/png,image/webp,image/gif";
const allowedImageTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];

const isValidUrl = (value) => {
  if (!value) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return value.startsWith("/");
  }
};

export default function AdminHeroBannersPage() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [saving, setSaving] = useState(false);
  const [uploadingFields, setUploadingFields] = useState({});
  const [uploadProgress, setUploadProgress] = useState({});

  const [previewBanner, setPreviewBanner] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadBanners = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllHeroBanners({
        search: search.trim(),
        status: statusFilter,
      });

      setBanners(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load hero banners."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBanners();
  }, [statusFilter]);

  const resetUploadState = () => {
    setUploadingFields({});
    setUploadProgress({});
  };

  const openCreateModal = () => {
    setEditingBanner(null);

    setForm({
      ...emptyForm,
      displayOrder: banners.length,
    });

    resetUploadState();
    setModalOpen(true);
  };

  const openEditModal = (banner) => {
    setEditingBanner(banner);

    setForm({
      heading: banner.heading || "",
      subheading: banner.subheading || "",
      description: banner.description || "",
      imageUrl: banner.imageUrl || "",
      doctorImage1Url: banner.doctorImage1Url || "",
      doctorImage2Url: banner.doctorImage2Url || "",
      doctorImage3Url: banner.doctorImage3Url || "",
      buttonText: banner.buttonText || "",
      buttonUrl: banner.buttonUrl || "",
      secondaryButtonText: banner.secondaryButtonText || "",
      secondaryButtonUrl: banner.secondaryButtonUrl || "",
      emergencyPhone: banner.emergencyPhone || "",
      trustPatients: banner.trustPatients || "",
      trustRating: banner.trustRating || "",
      trustEmergency: banner.trustEmergency || "",
      specialistsTitle: banner.specialistsTitle || "",
      specialistsDesc: banner.specialistsDesc || "",
      specialistsBtnText: banner.specialistsBtnText || "",
      specialistsBtnUrl: banner.specialistsBtnUrl || "",
      techTitle: banner.techTitle || "",
      techDesc: banner.techDesc || "",
      techBtnText: banner.techBtnText || "",
      techBtnUrl: banner.techBtnUrl || "",
      emergencyCardTitle: banner.emergencyCardTitle || "",
      emergencyCardDesc: banner.emergencyCardDesc || "",
      isActive: Boolean(banner.isActive),
      displayOrder: Number(banner.displayOrder ?? 0),
    });

    resetUploadState();
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving || Object.values(uploadingFields).some(Boolean)) return;

    setModalOpen(false);
    setEditingBanner(null);
    setForm(emptyForm);
    resetUploadState();
  };

  const handleFileChange = async (field, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!allowedImageTypes.includes(file.type)) {
      setToast({
        type: "error",
        message: "Only JPG, PNG, WEBP and GIF images are allowed.",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({
        type: "error",
        message: "Image size must be less than 5 MB.",
      });
      return;
    }

    try {
      setUploadingFields((prev) => ({
        ...prev,
        [field]: true,
      }));

      setUploadProgress((prev) => ({
        ...prev,
        [field]: 0,
      }));

      const uploaded = await uploadHeroBannerImage(file, (percentage) => {
        setUploadProgress((prev) => ({
          ...prev,
          [field]: percentage,
        }));
      });

      if (!uploaded?.imageUrl) {
        throw new Error("Uploaded image URL was not returned.");
      }

      setForm((prev) => ({
        ...prev,
        [field]: uploaded.imageUrl,
      }));

      setToast({
        type: "success",
        message: `${
          imageFields.find((item) => item.field === field)?.label
        } uploaded successfully.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          err.message ||
          "Image upload failed.",
      });
    } finally {
      setUploadingFields((prev) => ({
        ...prev,
        [field]: false,
      }));
    }
  };

  const renderImageField = ({ field, label, required = false }) => {
    const imageUrl = form[field];
    const isUploading = Boolean(uploadingFields[field]);
    const progress = uploadProgress[field] || 0;

    return (
      <div className="panel-form-field full" key={field}>
        <label htmlFor={`hb-${field}`}>
          {label} {required ? "*" : "(Optional)"}
        </label>

        <div
          style={{
            display: "flex",
            gap: 10,
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          <label
            className="panel-btn panel-btn-secondary"
            style={{
              cursor: isUploading || saving ? "not-allowed" : "pointer",
              opacity: isUploading || saving ? 0.65 : 1,
            }}
          >
            <FaUpload />
            <span>
              {isUploading ? `Uploading ${progress}%` : "Upload Image"}
            </span>

            <input
              type="file"
              accept={imageAccept}
              disabled={isUploading || saving}
              onChange={(event) => handleFileChange(field, event)}
              style={{ display: "none" }}
            />
          </label>

          <input
            id={`hb-${field}`}
            className="panel-input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Or paste image URL"
            value={imageUrl}
            onChange={(event) =>
              setForm((prev) => ({
                ...prev,
                [field]: event.target.value,
              }))
            }
            required={required}
            disabled={saving || isUploading}
          />
        </div>

        {isUploading && (
          <div
            style={{
              width: "100%",
              height: 6,
              background: "#e2e8f0",
              borderRadius: 10,
              overflow: "hidden",
              marginTop: 8,
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: "100%",
                background: "#159b91",
                transition: "width 0.2s ease",
              }}
            />
          </div>
        )}

        {imageUrl && (
          <div style={{ marginTop: 10 }}>
            <img
              src={resolveBannerImageUrl(imageUrl)}
              alt={`${label} preview`}
              onError={(event) => {
                event.currentTarget.style.opacity = "0.35";
              }}
              style={{
                width: field === "imageUrl" ? "100%" : 180,
                height: field === "imageUrl" ? 160 : 180,
                objectFit: "cover",
                objectPosition: "center",
                borderRadius: 8,
                border: "1px solid #e2e8f0",
                background: "#f1f5f9",
              }}
            />

            <div
              style={{
                fontSize: "0.78rem",
                color: "#64748b",
                marginTop: 5,
              }}
            >
              {label} Preview
            </div>
          </div>
        )}
      </div>
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!form.heading.trim() || !form.imageUrl.trim()) {
      setToast({
        type: "error",
        message: "Heading and background image are required.",
      });
      return;
    }

    if (Object.values(uploadingFields).some(Boolean)) {
      setToast({
        type: "error",
        message: "Please wait until all image uploads finish.",
      });
      return;
    }

    const imageValues = [
      form.imageUrl,
      form.doctorImage1Url,
      form.doctorImage2Url,
      form.doctorImage3Url,
    ];

    if (imageValues.some((value) => !isValidUrl(value))) {
      setToast({
        type: "error",
        message: "Please enter valid image URLs.",
      });
      return;
    }

    const payload = {
      ...form,
      heading: form.heading.trim(),
      subheading: form.subheading.trim(),
      description: form.description.trim(),
      imageUrl: form.imageUrl.trim(),
      doctorImage1Url: form.doctorImage1Url.trim(),
      doctorImage2Url: form.doctorImage2Url.trim(),
      doctorImage3Url: form.doctorImage3Url.trim(),
      buttonText: form.buttonText.trim(),
      buttonUrl: form.buttonUrl.trim(),
      secondaryButtonText: (form.secondaryButtonText || "").trim(),
      secondaryButtonUrl: (form.secondaryButtonUrl || "").trim(),
      emergencyPhone: (form.emergencyPhone || "").trim(),
      trustPatients: (form.trustPatients || "").trim(),
      trustRating: (form.trustRating || "").trim(),
      trustEmergency: (form.trustEmergency || "").trim(),
      specialistsTitle: (form.specialistsTitle || "").trim(),
      specialistsDesc: (form.specialistsDesc || "").trim(),
      specialistsBtnText: (form.specialistsBtnText || "").trim(),
      specialistsBtnUrl: (form.specialistsBtnUrl || "").trim(),
      techTitle: (form.techTitle || "").trim(),
      techDesc: (form.techDesc || "").trim(),
      techBtnText: (form.techBtnText || "").trim(),
      techBtnUrl: (form.techBtnUrl || "").trim(),
      emergencyCardTitle: (form.emergencyCardTitle || "").trim(),
      emergencyCardDesc: (form.emergencyCardDesc || "").trim(),
      displayOrder: Number(form.displayOrder) || 0,
      isActive: Boolean(form.isActive),
    };

    try {
      setSaving(true);

      if (editingBanner) {
        await updateHeroBanner(editingBanner._id, payload);

        setToast({
          type: "success",
          message: "Hero banner updated successfully.",
        });
      } else {
        await createHeroBanner(payload);

        setToast({
          type: "success",
          message: "Hero banner created successfully.",
        });
      }

      setModalOpen(false);
      setEditingBanner(null);
      setForm(emptyForm);
      resetUploadState();

      await loadBanners();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to save hero banner.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (banner) => {
    try {
      await toggleHeroBannerStatus(banner._id, !banner.isActive);

      setToast({
        type: "success",
        message: `Banner ${!banner.isActive ? "activated" : "deactivated"}.`,
      });

      await loadBanners();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Unable to update status.",
      });
    }
  };

  const handleOrderStep = async (banner, delta) => {
    const nextOrder = Math.max(
      0,
      Number(banner.displayOrder ?? 0) + delta
    );

    try {
      await updateHeroBannerOrder(banner._id, nextOrder);
      await loadBanners();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Unable to update order.",
      });
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await deleteHeroBanner(deleteTarget._id);

      setToast({
        type: "success",
        message: "Hero banner deleted successfully.",
      });

      setDeleteTarget(null);
      await loadBanners();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Unable to delete banner.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Hero Banner Management">
      <div className="panel-card">
        <div className="panel-card-header">
          <h2 className="panel-card-title">
            Hero Banners ({banners.length})
          </h2>

          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={openCreateModal}
          >
            <FaPlus /> Add Banner
          </button>
        </div>

        <div className="panel-filters">
          <input
            type="text"
            className="panel-input"
            placeholder="Search heading or subheading..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                loadBanners();
              }
            }}
          />

          <select
            className="panel-select"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>

          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={loadBanners}
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {loading ? (
          <div className="panel-loading">Loading hero banners...</div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              style={{ marginLeft: 10 }}
              onClick={loadBanners}
            >
              Retry
            </button>
          </div>
        ) : banners.length === 0 ? (
          <div className="panel-empty">
            No hero banners found. Add a banner to manage your Home page hero
            section.
          </div>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Heading & Subheading</th>
                  <th>CTA</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {banners.map((banner) => (
                  <tr key={banner._id}>
                    <td>
                      <img
                        src={resolveBannerImageUrl(banner.imageUrl)}
                        alt={banner.heading}
                        style={{
                          width: 96,
                          height: 54,
                          objectFit: "cover",
                          borderRadius: 6,
                          border: "1px solid #e2e8f0",
                        }}
                      />
                    </td>

                    <td>
                      <strong>{banner.heading}</strong>
                      <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
                        {banner.subheading || "—"}
                      </div>
                    </td>

                    <td>
                      <div>{banner.buttonText || "—"}</div>
                      <small style={{ color: "#64748b" }}>
                        {banner.buttonUrl || ""}
                      </small>
                    </td>

                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <span>{banner.displayOrder ?? 0}</span>

                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          onClick={() => handleOrderStep(banner, -1)}
                          disabled={loading}
                          aria-label="Move up"
                        >
                          <FaArrowUp />
                        </button>

                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          onClick={() => handleOrderStep(banner, 1)}
                          disabled={loading}
                          aria-label="Move down"
                        >
                          <FaArrowDown />
                        </button>
                      </div>
                    </td>

                    <td>
                      <button
                        type="button"
                        className={`panel-btn panel-btn-sm ${
                          banner.isActive
                            ? "panel-btn-primary"
                            : "panel-btn-secondary"
                        }`}
                        onClick={() => handleToggleStatus(banner)}
                        disabled={loading}
                      >
                        {banner.isActive ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          onClick={() => setPreviewBanner(banner)}
                          title="Preview"
                        >
                          <FaEye />
                        </button>

                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          onClick={() => openEditModal(banner)}
                          title="Edit"
                        >
                          <FaPenToSquare />
                        </button>

                        <button
                          type="button"
                          className="panel-btn panel-btn-danger panel-btn-sm"
                          onClick={() => setDeleteTarget(banner)}
                          title="Delete"
                        >
                          <FaTrash />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="panel-modal-backdrop" role="presentation">
          <div
            className="panel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hero-modal-title"
          >
            <h3 id="hero-modal-title" style={{ marginTop: 0 }}>
              {editingBanner ? "Edit Hero Banner" : "Create Hero Banner"}
            </h3>

            <form onSubmit={handleSave}>
              <div className="panel-form-grid">
                <div className="panel-form-field full">
                  <label htmlFor="hb-heading">Heading *</label>
                  <input
                    id="hb-heading"
                    className="panel-input"
                    value={form.heading}
                    maxLength={150}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        heading: event.target.value,
                      }))
                    }
                    required
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <label htmlFor="hb-subheading">
                    Subheading / Eyebrow
                  </label>
                  <input
                    id="hb-subheading"
                    className="panel-input"
                    value={form.subheading}
                    maxLength={200}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        subheading: event.target.value,
                      }))
                    }
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <label htmlFor="hb-description">Description</label>
                  <textarea
                    id="hb-description"
                    className="panel-textarea"
                    rows={3}
                    maxLength={1000}
                    value={form.description}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        description: event.target.value,
                      }))
                    }
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <h4 style={{ margin: "8px 0 0" }}>
                    Hero Images Management
                  </h4>
                  <p
                    style={{
                      color: "#64748b",
                      fontSize: "0.84rem",
                      margin: 0,
                    }}
                  >
                    Change the background and doctor images separately.
                    Maximum image size: 5 MB.
                  </p>
                </div>

                {imageFields.map(renderImageField)}

                <div className="panel-form-field">
                  <label htmlFor="hb-btn-text">CTA Button Text</label>
                  <input
                    id="hb-btn-text"
                    className="panel-input"
                    value={form.buttonText}
                    maxLength={80}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        buttonText: event.target.value,
                      }))
                    }
                    placeholder="Book an appointment"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="hb-btn-url">CTA Redirect URL</label>
                  <input
                    id="hb-btn-url"
                    className="panel-input"
                    value={form.buttonUrl}
                    maxLength={300}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        buttonUrl: event.target.value,
                      }))
                    }
                    placeholder="/appointments or #care-finder"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="hb-sec-btn-text">Secondary Button Text</label>
                  <input
                    id="hb-sec-btn-text"
                    className="panel-input"
                    value={form.secondaryButtonText}
                    onChange={(e) => setForm((p) => ({ ...p, secondaryButtonText: e.target.value }))}
                    placeholder="Emergency Call"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="hb-sec-btn-url">Secondary Button URL</label>
                  <input
                    id="hb-sec-btn-url"
                    className="panel-input"
                    value={form.secondaryButtonUrl}
                    onChange={(e) => setForm((p) => ({ ...p, secondaryButtonUrl: e.target.value }))}
                    placeholder="/contact or tel:+919876543210"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="hb-em-phone">Emergency Helpline Phone</label>
                  <input
                    id="hb-em-phone"
                    className="panel-input"
                    value={form.emergencyPhone}
                    onChange={(e) => setForm((p) => ({ ...p, emergencyPhone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="hb-order">Display Order</label>
                  <input
                    id="hb-order"
                    type="number"
                    min="0"
                    className="panel-input"
                    value={form.displayOrder}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        displayOrder: Number(event.target.value),
                      }))
                    }
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginTop: 18,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          isActive: event.target.checked,
                        }))
                      }
                      disabled={saving}
                    />
                    <span>Active on Home Page</span>
                  </label>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 20,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  className="panel-btn panel-btn-secondary"
                  onClick={closeModal}
                  disabled={
                    saving || Object.values(uploadingFields).some(Boolean)
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="panel-btn panel-btn-primary"
                  disabled={
                    saving || Object.values(uploadingFields).some(Boolean)
                  }
                >
                  {saving ? "Saving..." : "Save Banner"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewBanner && (
        <div className="panel-modal-backdrop" role="presentation">
          <div
            className="panel-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="banner-preview-title"
          >
            <h3 id="banner-preview-title" style={{ marginTop: 0 }}>
              Banner Preview
            </h3>

            <img
              src={resolveBannerImageUrl(previewBanner.imageUrl)}
              alt={previewBanner.heading}
              style={{
                width: "100%",
                maxHeight: 220,
                objectFit: "cover",
                borderRadius: 8,
                marginBottom: 14,
              }}
            />

            <p
              style={{
                fontSize: "0.8rem",
                color: "#0f766e",
                fontWeight: 700,
                margin: "0 0 6px",
              }}
            >
              {previewBanner.subheading || "—"}
            </p>

            <h2 style={{ margin: "0 0 8px" }}>
              {previewBanner.heading}
            </h2>

            <p style={{ color: "#475569", marginBottom: 14 }}>
              {previewBanner.description || "—"}
            </p>

            <h4>Doctor Images</h4>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 10,
              }}
            >
              {[
                previewBanner.doctorImage1Url,
                previewBanner.doctorImage2Url,
                previewBanner.doctorImage3Url,
              ].map((image, index) => (
                <div key={index}>
                  {image ? (
                    <img
                      src={resolveBannerImageUrl(image)}
                      alt={`Doctor ${index + 1}`}
                      style={{
                        width: "100%",
                        height: 130,
                        objectFit: "cover",
                        borderRadius: 8,
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        height: 130,
                        display: "grid",
                        placeItems: "center",
                        background: "#f1f5f9",
                        borderRadius: 8,
                        color: "#64748b",
                        fontSize: "0.8rem",
                        textAlign: "center",
                      }}
                    >
                      Original Home Image
                    </div>
                  )}

                  <small>Doctor {index + 1}</small>
                </div>
              ))}
            </div>

            <p
              style={{
                fontSize: "0.85rem",
                color: "#64748b",
                marginTop: 14,
              }}
            >
              CTA: <strong>{previewBanner.buttonText || "Default"}</strong>{" "}
              {previewBanner.buttonUrl
                ? `→ ${previewBanner.buttonUrl}`
                : ""}
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginTop: 16,
              }}
            >
              <button
                type="button"
                className="panel-btn panel-btn-secondary"
                onClick={() => setPreviewBanner(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Hero Banner"
        message={`Are you sure you want to delete "${deleteTarget?.heading}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
