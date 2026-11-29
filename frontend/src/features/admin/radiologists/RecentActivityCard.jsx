// Recent activity on AD-11: the last 5 things this radiologist did. Sign-ins are not logged.
import { Clock, Eye, Pencil, Plus, Upload } from "lucide-react";
import { Link } from "react-router";
import EmptyState from "../../../components/ui/EmptyState.jsx";
import { SMALL_ICON } from "../../../components/ui/iconProps.js";
import { formatShortDateTime } from "../../../lib/formatDate.js";

const ICONS = {
  VIEWED_PATIENT: Eye,
  ADDED_PATIENT: Plus,
  ADDED_CLINICAL_RECORD: Plus,
  UPLOADED_CHEST_XRAY: Upload,
  VIEWED_CHEST_XRAY: Eye,
  SENT_CHANGE_REQUEST: Pencil,
};

export default function RecentActivityCard({ radiologist }) {
  const entries = radiologist.recent_activity;
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Recent activity</h3>
        <Link
          className="mc-btn mc-btn--ghost mc-btn--sm"
          to={`/admin/activity-log?user=${radiologist.user_id}`}
        >
          Full log
        </Link>
      </div>
      {entries.length === 0 ? (
        <EmptyState icon={Clock} title="No activity yet">
          Their work with patients appears here.
        </EmptyState>
      ) : (
        <ul className="timeline">
          {entries.map(({ log_id: id, time, action, label, details }) => {
            const Icon = ICONS[action] ?? Clock;
            return (
              <li key={id}>
                <time dateTime={time}>{formatShortDateTime(new Date(time))}</time>
                <span className="ic">
                  <Icon {...SMALL_ICON} />
                </span>
                <span>
                  {`${label} `}
                  <b>{details}</b>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
