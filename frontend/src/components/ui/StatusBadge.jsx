// Account status. APPROVED is shown as "Active" (DECISIONS.md).
const STATUSES = {
  PENDING: { tone: "warning", label: "Pending" },
  APPROVED: { tone: "success", label: "Active" },
  SUSPENDED: { tone: "error", label: "Suspended" },
  REJECTED: { tone: "neutral", label: "Rejected" },
};

export default function StatusBadge({ status }) {
  const { tone, label } = STATUSES[status];
  return (
    <span className={`mc-badge mc-badge--${tone}`}>
      <span className="dot" />
      {label}
    </span>
  );
}
