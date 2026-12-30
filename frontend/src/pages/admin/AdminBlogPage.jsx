
import { useEffect, useState } from "react";
import {
  FaPlus,
  FaPenToSquare,
  FaTrash,
  FaXmark,
} from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ImageUploadField from "../../components/ImageUploadField.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAdminHealthNotes,
  initializeAdminHealthNotes,
  createHealthNote,
  updateHealthNote,
  deleteHealthNote,
} from "../../services/adminService.js";
import { resolveBannerImageUrl } from "../../services/heroBannerService.js";
import ReactQuill from "react-quill-new";
import "react-quill-new/dist/quill.snow.css";

const emptyNote = {
  title: "",
  slug: "",
  category: "General Health",
  author: "Bundelkhand Hospital Editorial",
  readTime: "4 min read",
  excerpt: "",
  content: "",
  image: "",
  sortOrder: 0,
  isPublished: true,
};

const createSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function AdminBlogPage() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyNote);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");

      await initializeAdminHealthNotes();
      const data = await getAdminHealthNotes();
      setNotes(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load blog / health notes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyNote,
      sortOrder: notes.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);

    setForm({
      title: item.title || "",
      slug: item.slug || "",
      category: item.category || "General Health",
      author: item.author || "",
      readTime: item.readTime || "",
      excerpt: item.excerpt || "",
      content: item.content || "",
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
    setForm(emptyNote);
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.excerpt.trim() || !form.content.trim()) {
      setToast({
        type: "error",
        message: "Title, summary and article content are required.",
      });
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        title: form.title.trim(),
        slug: form.slug.trim() || createSlug(form.title),
        category: form.category.trim(),
        author: form.author.trim(),
        readTime: form.readTime.trim(),
        excerpt: form.excerpt.trim(),
        content: form.content.trim(),
        sortOrder: Number(form.sortOrder) || 0,
      };

      if (editing) {
        await updateHealthNote(editing._id, payload);

        setToast({
          type: "success",
          message: "Article updated successfully.",
        });
      } else {
        await createHealthNote(payload);

        setToast({
          type: "success",
          message: "Article created successfully.",
        });
      }

      setModalOpen(false);
      setEditing(null);
      setForm(emptyNote);

      await loadNotes();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to save article.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item) => {
    try {
      await updateHealthNote(item._id, {
        isPublished: !item.isPublished,
      });

      setToast({
        type: "success",
        message: item.isPublished
          ? "Article moved to draft."
          : "Article published successfully.",
      });

      await loadNotes();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message ||
          "Failed to update article status.",
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await deleteHealthNote(deleteTarget._id);

      setToast({
        type: "success",
        message: "Article deleted successfully.",
      });

      setDeleteTarget(null);
      await loadNotes();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to delete article.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="Blog & Health Notes">
      <div className="panel-card">
        <div className="panel-card-header">
          <div>
            <h2 className="panel-card-title">Articles & Health Notes</h2>
            <p style={{ color: "#64748b", margin: "5px 0 0" }}>
              Manage the articles displayed on your website.
            </p>
          </div>

          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={openCreate}
          >
            <FaPlus /> Add Article
          </button>
        </div>

        {loading ? (
          <div className="panel-loading">Loading articles...</div>
        ) : error ? (
          <div className="panel-error">{error}</div>
        ) : notes.length === 0 ? (
          <div className="panel-empty">
            No articles found. Click Add Article to create your first article.
          </div>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Order</th>
                  <th>Visibility</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {notes.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {item.image ? (
                        <img
                          src={resolveBannerImageUrl(item.image)}
                          alt={item.title}
                          style={{
                            width: 76,
                            height: 54,
                            objectFit: "cover",
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: 76,
                            height: 54,
                            background: "#f1f5f9",
                            borderRadius: 8,
                            display: "grid",
                            placeItems: "center",
                            color: "#94a3b8",
                            fontSize: 12,
                          }}
                        >
                          No image
                        </div>
                      )}
                    </td>

                    <td>
                      <strong>{item.title}</strong>
                      <div
                        style={{
                          color: "#64748b",
                          fontSize: 12,
                          marginTop: 4,
                        }}
                      >
                        {item.slug}
                      </div>
                    </td>

                    <td>{item.category || "General Health"}</td>

                    <td>{item.sortOrder ?? 0}</td>

                    <td>
                      <button
                        type="button"
                        className={`panel-btn panel-btn-sm ${
                          item.isPublished
                            ? "panel-btn-primary"
                            : "panel-btn-secondary"
                        }`}
                        onClick={() => handleTogglePublish(item)}
                      >
                        {item.isPublished ? "Published" : "Draft"}
                      </button>
                    </td>

                    <td>
                      <div style={{ display: "flex", gap: 7 }}>
                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          title="Edit article"
                          onClick={() => openEdit(item)}
                        >
                          <FaPenToSquare />
                        </button>

                        <button
                          type="button"
                          className="panel-btn panel-btn-danger panel-btn-sm"
                          title="Delete article"
                          onClick={() => setDeleteTarget(item)}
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
            aria-labelledby="article-modal-title"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <h3 id="article-modal-title" style={{ margin: 0 }}>
                {editing ? "Edit Article" : "Create Article"}
              </h3>

              <button
                type="button"
                className="panel-btn panel-btn-secondary panel-btn-sm"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                <FaXmark />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="panel-form-grid">
                <div className="panel-form-field full">
                  <label>Article Title *</label>
                  <input
                    className="panel-input"
                    value={form.title}
                    onChange={(e) => updateField("title", e.target.value)}
                    required
                    maxLength={180}
                  />
                </div>

                <div className="panel-form-field">
                  <label>URL Slug</label>
                  <input
                    className="panel-input"
                    value={form.slug}
                    onChange={(e) => updateField("slug", e.target.value)}
                    placeholder="Auto-generated from title"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Category</label>
                  <input
                    className="panel-input"
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                  />
                </div>

                <div className="panel-form-field">
                  <label>Author</label>
                  <input
                    className="panel-input"
                    value={form.author}
                    onChange={(e) => updateField("author", e.target.value)}
                  />
                </div>

                <div className="panel-form-field">
                  <label>Reading Time</label>
                  <input
                    className="panel-input"
                    value={form.readTime}
                    onChange={(e) => updateField("readTime", e.target.value)}
                    placeholder="4 min read"
                  />
                </div>

                <div className="panel-form-field">
                  <label>Display Order</label>
                  <input
                    type="number"
                    className="panel-input"
                    value={form.sortOrder}
                    onChange={(e) =>
                      updateField("sortOrder", Number(e.target.value))
                    }
                  />
                </div>

                <ImageUploadField
                  label="Article Image"
                  value={form.image}
                  onChange={(url) => updateField("image", url)}
                  onError={(msg) =>
                    setToast({ type: "error", message: msg })
                  }
                />

                <div className="panel-form-field full">
                  <label>Article Summary *</label>
                  <textarea
                    className="panel-textarea"
                    rows={3}
                    value={form.excerpt}
                    onChange={(e) => updateField("excerpt", e.target.value)}
                    required
                  />
                </div>

                <div className="panel-form-field full">
                  <label>Full Article Content *</label>
                  <ReactQuill
                    theme="snow"
                    value={form.content}
                    onChange={(value) => updateField("content", value)}
                    modules={{
                      toolbar: [
                        [{ header: [2, 3, false] }],
                        ["bold", "italic", "underline"],
                        [{ list: "ordered" }, { list: "bullet" }],
                        ["blockquote"],
                        ["link"],
                        ["clean"],
                      ],
                    }}
                    style={{ background: "#fff", minHeight: "250px" }}
                  />
                </div>

                <div className="panel-form-field full">
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(e) =>
                        updateField("isPublished", e.target.checked)
                      }
                    />
                    <span>Publish this article on the website</span>
                  </label>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 20,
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
                    : editing
                      ? "Update Article"
                      : "Create Article"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Article"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Article"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}