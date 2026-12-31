import { useTranslation } from "react-i18next";export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  loading = false
}) {const { t } = useTranslation();
  if (!open) return null;

  return (
    <div className="panel-modal-backdrop" role="presentation">
      <div
        className="panel-modal"
        role="dialog"
        aria-modal="true"
        style={{ maxWidth: "420px" }}
      >
        <h3 style={{ marginTop: 0 }}>{title}</h3>
        <p style={{ color: "#64748b", marginBottom: "20px" }}>{message}</p>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
          <button
            type="button"
            className="panel-btn panel-btn-secondary"
            onClick={onCancel}
            disabled={loading}
          >{t("Cancel")}

          </button>
          <button
            type="button"
            className="panel-btn panel-btn-danger"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>);

}