
import { useEffect, useState } from "react";
import { FaPlus, FaPenToSquare, FaTrash } from "react-icons/fa6";
import AdminLayout from "./AdminLayout.jsx";
import ConfirmDialog from "../../components/ConfirmDialog.jsx";
import Toast from "../../components/Toast.jsx";
import {
  getAdminFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
} from "../../services/adminService.js";

const emptyFaq = {
  question: "",
  questionHi: "",
  answer: "",
  answerHi: "",
  category: "General",
  categoryHi: "",
  sortOrder: 0,
  isPublished: true,
};

export default function AdminFaqPage() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyFaq);

  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadFaqs = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminFaqs();
      setFaqs(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load FAQs."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...emptyFaq,
      sortOrder: faqs.length + 1,
    });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);

    setForm({
      question: item.question || "",
      questionHi: item.questionHi || "",
      answer: item.answer || "",
      answerHi: item.answerHi || "",
      category: item.category || "General",
      categoryHi: item.categoryHi || "",
      sortOrder: Number(item.sortOrder ?? 0),
      isPublished: Boolean(item.isPublished),
    });

    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setModalOpen(false);
    setEditing(null);
    setForm(emptyFaq);
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const payload = {
      question: form.question.trim(),
      questionHi: form.questionHi.trim(),
      answer: form.answer.trim(),
      answerHi: form.answerHi.trim(),
      category: form.category.trim() || "General",
      categoryHi: form.categoryHi.trim(),
      sortOrder: Number(form.sortOrder) || 0,
      isPublished: Boolean(form.isPublished),
    };

    if (!payload.question || !payload.answer) {
      setToast({
        type: "error",
        message: "Question and Answer are required.",
      });
      return;
    }

    try {
      setSaving(true);

      if (editing) {
        await updateFaq(editing._id, payload);

        setToast({
          type: "success",
          message: "FAQ updated successfully.",
        });
      } else {
        await createFaq(payload);

        setToast({
          type: "success",
          message: "FAQ created successfully.",
        });
      }

      setModalOpen(false);
      setEditing(null);
      setForm(emptyFaq);

      await loadFaqs();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to save FAQ.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (item) => {
    try {
      setSaving(true);

      await updateFaq(item._id, {
        isPublished: !item.isPublished,
      });

      setToast({
        type: "success",
        message: `FAQ ${item.isPublished ? "deactivated" : "activated"} successfully.`,
      });

      await loadFaqs();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to update FAQ status.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await deleteFaq(deleteTarget._id);

      setToast({
        type: "success",
        message: "FAQ deleted successfully.",
      });

      setDeleteTarget(null);
      await loadFaqs();
    } catch (err) {
      setToast({
        type: "error",
        message:
          err.response?.data?.message || "Failed to delete FAQ.",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminLayout title="FAQ Management">
      <div className="panel-card">
        <div className="panel-card-header">
          <h2 className="panel-card-title">
            FAQs ({faqs.length})
          </h2>

          <button
            type="button"
            className="panel-btn panel-btn-primary"
            onClick={openCreate}
            disabled={saving}
          >
            <FaPlus /> Add FAQ
          </button>
        </div>

        {loading ? (
          <div className="panel-loading">Loading FAQs...</div>
        ) : error ? (
          <div className="panel-error" role="alert">
            {error}
            <button
              type="button"
              className="panel-btn panel-btn-secondary panel-btn-sm"
              style={{ marginLeft: 10 }}
              onClick={loadFaqs}
            >
              Retry
            </button>
          </div>
        ) : faqs.length === 0 ? (
          <div className="panel-empty">
            No FAQs found. Click Add FAQ to create your first FAQ.
          </div>
        ) : (
          <div className="panel-table-wrap">
            <table className="panel-table">
              <thead>
                <tr>
                  <th>Question & Category</th>
                  <th>Order</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {faqs.map((item) => (
                  <tr key={item._id}>
                    <td>
                      <strong>{item.question}</strong>
                      <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
                        {item.category || "General"}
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
                        disabled={saving || deleting}
                      >
                        {item.isPublished ? "Active" : "Inactive"}
                      </button>
                    </td>

                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="panel-btn panel-btn-secondary panel-btn-sm"
                          onClick={() => openEdit(item)}
                          disabled={saving || deleting}
                          title="Edit FAQ"
                          aria-label="Edit FAQ"
                        >
                          <FaPenToSquare />
                        </button>

                        <button
                          type="button"
                          className="panel-btn panel-btn-danger panel-btn-sm"
                          onClick={() => setDeleteTarget(item)}
                          disabled={saving || deleting}
                          title="Delete FAQ"
                          aria-label="Delete FAQ"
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
            aria-labelledby="faq-modal-title"
          >
            <h3 id="faq-modal-title" style={{ marginTop: 0 }}>
              {editing ? "Edit FAQ" : "Create FAQ"}
            </h3>

            <form onSubmit={handleSave}>
              <div className="panel-form-grid">
                <div className="panel-form-field full">
                  <label htmlFor="faq-question">Question *</label>

                  <input
                    id="faq-question"
                    className="panel-input"
                    value={form.question}
                    maxLength={250}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        question: event.target.value,
                      }))
                    }
                    placeholder="Enter frequently asked question"
                    required
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <label htmlFor="faq-question-hi">Question (Hindi)</label>
                  <input
                    id="faq-question-hi"
                    className="panel-input"
                    value={form.questionHi}
                    maxLength={350}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        questionHi: event.target.value,
                      }))
                    }
                    placeholder="हिंदी में प्रश्न दर्ज करें (वैकल्पिक)"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="faq-category">Category</label>

                  <input
                    id="faq-category"
                    className="panel-input"
                    value={form.category}
                    maxLength={100}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        category: event.target.value,
                      }))
                    }
                    placeholder="General"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field">
                  <label htmlFor="faq-order">Display Order</label>

                  <input
                    id="faq-order"
                    type="number"
                    min="0"
                    className="panel-input"
                    value={form.sortOrder}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        sortOrder: Number(event.target.value),
                      }))
                    }
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <label htmlFor="faq-answer">Answer *</label>

                  <textarea
                    id="faq-answer"
                    className="panel-textarea"
                    rows={5}
                    maxLength={5000}
                    value={form.answer}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        answer: event.target.value,
                      }))
                    }
                    placeholder="Write a clear and helpful answer..."
                    required
                    disabled={saving}
                  />
                  <small style={{ color: "#64748b" }}>
                    {form.answer.length}/5000 characters
                  </small>
                </div>

                <div className="panel-form-field full">
                  <label htmlFor="faq-category-hi">Category (Hindi)</label>
                  <input
                    id="faq-category-hi"
                    className="panel-input"
                    value={form.categoryHi}
                    maxLength={120}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        categoryHi: event.target.value,
                      }))
                    }
                    placeholder="जैसे: सामान्य, अपॉइंटमेंट"
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <label htmlFor="faq-answer-hi">Answer (Hindi)</label>
                  <textarea
                    id="faq-answer-hi"
                    className="panel-textarea"
                    rows={5}
                    maxLength={6000}
                    value={form.answerHi}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        answerHi: event.target.value,
                      }))
                    }
                    placeholder="हिंदी में उत्तर लिखें (वैकल्पिक)..."
                    disabled={saving}
                  />
                </div>

                <div className="panel-form-field full">
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={form.isPublished}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          isPublished: event.target.checked,
                        }))
                      }
                      disabled={saving}
                    />
                    <span>Active / Published</span>
                  </label>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  marginTop: 16,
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
                  {saving ? "Saving..." : editing ? "Update FAQ" : "Save FAQ"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ"
        message={`Delete "${deleteTarget?.question}"?`}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => !deleting && setDeleteTarget(null)}
        onConfirm={handleDelete}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </AdminLayout>
  );
}
