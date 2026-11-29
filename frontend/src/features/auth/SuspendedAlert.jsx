// AU-06 Account suspended. Larger than other messages, with each part on its own line
// (DECISIONS.md).
import { Ban } from "lucide-react";
import { MEDIUM_ICON } from "../../components/ui/iconProps.js";
import { formatDateTime } from "../../lib/formatDate.js";

export default function SuspendedAlert({ error }) {
  const { suspended_at: suspendedAt, reason } = error.suspension;
  return (
    <div className="suspended" role="alert">
      <div className="suspended__head">
        <Ban {...MEDIUM_ICON} />
        <strong>Your account has been suspended</strong>
      </div>
      <dl className="suspended__body">
        <div>
          <dt>Date and time</dt>
          <dd>{formatDateTime(new Date(suspendedAt))}</dd>
        </div>
        <div>
          <dt>Reason for suspension</dt>
          <dd>{reason}</dd>
        </div>
      </dl>
      <p className="suspended__foot">{error.message}</p>
    </div>
  );
}
