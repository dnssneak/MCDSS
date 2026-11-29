// Account status. APPROVED is shown as "Active" (DECISIONS.md).
import Badge from "./Badge.jsx";

const STATUSES = {
  PENDING: { tone: "warning", label: "Pending" },
  APPROVED: { tone: "success", label: "Active" },
  SUSPENDED: { tone: "error", label: "Suspended" },
  REJECTED: { tone: "neutral", label: "Rejected" },
};

export default function StatusBadge({ status }) {
  return <Badge {...STATUSES[status]} />;
}
