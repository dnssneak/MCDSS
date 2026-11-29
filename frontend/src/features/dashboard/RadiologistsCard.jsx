// Radiologists (AD-01), starting with the most patients.
import { Link } from "react-router";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { formatCount } from "../../lib/formatCount.js";
import { formatRecent, formatShortDate } from "../../lib/formatDate.js";
import QueueCard from "./QueueCard.jsx";
import QueueItem from "./QueueItem.jsx";

function getActivity({ suspended_at: suspendedAt, last_active: lastActive }) {
  if (suspendedAt) return `suspended ${formatShortDate(new Date(suspendedAt))}`;
  return lastActive ? `last active ${formatRecent(new Date(lastActive))}` : "never active";
}

export default function RadiologistsCard({ radiologists }) {
  return (
    <QueueCard
      title="Radiologists"
      action={
        <Link className="mc-btn mc-btn--ghost mc-btn--sm" to="/admin/radiologists">
          Manage
        </Link>
      }
      emptyText="No radiologists yet"
    >
      {radiologists.map((radiologist) => (
        <QueueItem
          key={radiologist.user_id}
          title={radiologist.full_name}
          text={`${formatCount(radiologist.patient_count, "patient")} · ${getActivity(radiologist)}`}
        >
          <StatusBadge status={radiologist.account_status} />
        </QueueItem>
      ))}
    </QueueCard>
  );
}
