const STATUS_CLASS_MAP = {
  New: "status-new",
  Pending: "status-new",
  Assigned: "status-assigned",
  Contacted: "status-contacted",
  "Follow-up": "status-follow-up",
  "Appointment Confirmed": "status-confirmed",
  Confirmed: "status-confirmed",
  Completed: "status-completed",
  Cancelled: "status-cancelled",
};

export const ALL_ENQUIRY_STATUSES = [
  "New",
  "Assigned",
  "Contacted",
  "Follow-up",
  "Appointment Confirmed",
  "Completed",
  "Cancelled",
];

export const DOCTOR_ENQUIRY_STATUSES = [
  "Contacted",
  "Follow-up",
  "Appointment Confirmed",
  "Completed",
  "Cancelled",
];

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || "status-new";
  return <span className={`status-badge ${cls}`}>{status || "New"}</span>;
}
