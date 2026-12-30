
import { useEffect, useState } from "react";
import { FaPlus, FaPenToSquare, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAdminPatientStories,
  createPatientStory,
  updatePatientStory,
  deletePatientStory,
} from "../../services/adminService.js";
import { resolveBannerImageUrl } from "../../services/heroBannerService.js";

const emptyStory = {
  title: "",
  slug: "",
  name: "",
  category: "General Care",
  condition: "",
  excerpt: "",
  quote: "",
  story: "",
  image: "",
  sortOrder: 0,
  isPublished: true,
};

const createSlug = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminPatientStoriesPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyStory);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const loadStories = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminPatientStories();
      setStories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load patient stories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  const updateForm = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyStory,
      sortOrder: stories.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);

    setForm({
      title: item.title || "",
      slug: item.slug || "",
      name: item.name || "",
      category: item.category || "General Care",
      condition: item.condition || "",
      excerpt: item.excerpt || "",
      quote: item.quote || "",
      story: item.story || "",
      image: item.image || "",
      sortOrder: Number(item.sortOrder ?? 0),
      isPublished: Boolean(item.isPublished),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditing(null);
    setForm(emptyStory);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const title = form.title.trim();
    const name = form.name.trim();
    const excerpt = form.excerpt.trim();
    const story = form.story.trim();

    if (!title || !name || !excerpt || !story) {
      setToast({
        type: "error",
        message: "Please fill in all required fields.",
      });
      return;
    }

    const payload = {
      title,
      slug: createSlug(form.slug || title),
      name,
      category: form.category.trim() || "General Care",
      condition: form.condition.trim(),
      excerpt,
      quote: form.quote.trim(),
      story,
      image: form.image.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: Boolean(form.isPublished),
    };

    try {
      setSaving(true);

      if (editing?._id) {
        await updatePatientStory(editing._id, payload);
        setToast({
          type: "success",
          message: "Patient story updated successfully.",
        });
      } else {
        await createPatientStory(payload);
        setToast({
          type: "success",
          message: "Patient story created successfully.",
        });
      }

      setModalOpen(false);
      setEditing(null);
      setForm(emptyStory);
      await loadStories();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to save patient story.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    if (togglingId) return;

    try {
      setTogglingId(item._id);

      await updatePatientStory(item._id, {
        isPublished: !item.isPublished,
      });

      setStories((previous) =>
        previous.map((story) =>
          story._id === item._id
            ? { ...story, isPublished: !item.isPublished }
            : story
        )
      );

      setToast({
        type: "success",
        message: `Story ${!item.isPublished ? "published" : "hidden"}.`,
      });
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update story visibility.",
      });
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id || deleting) return;

    try {
      setDeleting(true);

      await deletePatientStory(deleteTarget._id);

      setStories((previous) =>
        previous.filter((item) => item._id !== deleteTarget._id)
      );

      setToast({
        type: "success",
        message: "Patient story deleted successfully.",
      });

      setDeleteTarget(null);
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to delete story.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Patient Stories">
      <div className="panel-card">
        <div className="panel-card-header">
          <h2 className="panel-card-title">
            Stories ({stories.length})
          </h2>

          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={openCreate}
            disabled={saving}
          >
            <FaPlus /> Add Story
          </button>
        </div>

        {loading ? (
          <div className="panel-loading">
            Loading patient stories...
          </div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              style={{ marginLeft: "10px" }}
              onClick={loadStories}
            >
              Retry
            </button>
          </div>
        ) : stories.length === 0 ? (
          <div className="panel-empty">
            No patient stories found. Add your first story.
          </div>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Title & Patient</th>
                  <th>Order</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {stories.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {item.image ? (
                        <img
                          src={resolveBannerImageUrl(item.image)}
                          alt={item.title || "Patient story"}
                          loading="lazy"
                          style={{
                            width: "72px",
                            height: "46px",
                            objectFit: "cover",
                            borderRadius: "6px",
                          }}
                        />
                      ) : (
                        "—"
                      )}
                    </td>

                    <td>
                      <strong>{item.title}</strong>
                      <div
                        style={{
                          color: "#64748b",
                          fontSize: "0.82rem",
                        }}
                      >
                        {item.name} · {item.category}
                      </div>
                    </td>

                    <td>{item.sortOrder ?? 0}</td>

                    <td>
                      <button
                        type="button"
                        className={`panel-btn panel-btn-sm ${
                          item.isPublished
                            ? "panel-btn-primary"
                            : "panel-btn-secondary"
                        }`}
                        onClick={() => handleToggle(item)}
                        disabled={Boolean(togglingId)}
                      >
                        {togglingId === item._id
                          ? "Updating..."
                          : item.isPublished
                            ? "Visible"
                            : "Hidden"}
                      </button>
                    </td>

                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          onClick={() => openEdit(item)}
                          aria-label="Edit patient story"
                        >
                          <FaPenToSquare />
                        </button>

                        <button
                          type="button"
                          className="panel-btn panel-btn-danger panel-btn-sm"
                          onClick={() => setDeleteTarget(item)}
                          aria-label="Delete patient story"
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
            aria-labelledby="patient-story-modal-title"
          >
            <h3
              id="patient-story-modal-title"
              style={{ marginTop: 0 }}
            >
              {editing ? "Edit Patient Story" : "Create Patient Story"}
            </h3>

            <form onSubmit={handleSave}>
              <div className="panel-form-grid">
                <div className="panel-form-field full">
                  <label>Title *</label>
                  <input
                    className="panel-input"
                    value={form.title}
                    maxLength={180}
                    onChange={(e) => updateForm("title", e.target.value)}
                    required
                  />
                </div>

                <div className="panel-form-field">
                  <label>Patient / Display Name *</label>
                  <input
                    className="panel-input"
                    value={form.name}
                    maxLength={100}
                    onChange={(e) => updateForm("name", e.target.value)}
                    required
                  />
                </div>

                <div className="panel-form-field">
                  <label>Category</label>
                  <input
                    className="panel-input"
                    value={form.category}
                    maxLength={100}
                    onChange={(e) => updateForm("category", e.target.value)}
                  />
                </div>

                <div className="panel-form-field">
                  <label>Condition / Story Label</label>
                  <input
                    className="panel-input"
                    value={form.condition}
                    maxLength={120}
                    onChange={(e) => updateForm("condition", e.target.value)}
                  />
                </div>

                <div className="panel-form-field">
                  <label>Slug</label>
                  <input
                    className="panel-input"
                    value={form.slug}
                    onChange={(e) => updateForm("slug", e.target.value)}
                    placeholder="Auto-generated from title"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Display Order</label>
                  <input
                    type="number"
                    min="0"
                    className="panel-input"
                    value={form.sortOrder}
                    onChange={(e) =>
                      updateForm("sortOrder", Number(e.target.value))
                    }
                  />
                </div>

                <ImageUploadField
                  label="Story Image"
                  value={form.image}
                  onChange={(url) => updateForm("image", url)}
                  onError={(msg) =>
                    setToast({ type: "error", message: msg })
                  }
                />

                <div className="panel-form-field full">
                  <label>Quote</label>
                  <input
                    className="panel-input"
                    value={form.quote}
                    maxLength={500}
                    onChange={(e) => updateForm("quote", e.target.value)}
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Summary / Excerpt *</label>
                  <textarea
                    className="panel-textarea"
                    rows={3}
                    value={form.excerpt}
                    maxLength={1000}
                    onChange={(e) => updateForm("excerpt", e.target.value)}
                    required
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Full Story *</label>
                  <textarea
                    className="panel-textarea"
                    rows={6}
                    value={form.story}
                    onChange={(e) => updateForm("story", e.target.value)}
                    required
                  />
                </div>

                <div className="panel-form-field full">
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) =>
                        updateForm("isPublished", e.target.checked)
                      }
                    />
                    <span>Published / Visible</span>
                  </label>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "10px",
                  marginTop: "16px",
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
                  {saving ? "Saving..." : "Save Story"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Story"
        message={`Delete "${deleteTarget?.title || "this story"}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
