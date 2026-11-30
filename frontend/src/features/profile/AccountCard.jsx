// Account details that the user cannot change (AC-01).
import { getRoleName } from "../../auth/roles.js";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import { formatDate, formatDateTime } from "../../lib/formatDate.js";

const show = (value, format) => (value ? format(new Date(value)) : "Not recorded");

export default function AccountCard({ profile }) {
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Account</h3>
        <StatusBadge status={profile.account_status} />
      </div>
      <div className="mc-card__body">
        <dl className="mc-dl">
          <dt>Email</dt>
          <dd>{profile.email}</dd>
          <dt>Role</dt>
          <dd>{getRoleName(profile)}</dd>
          <dt>Member since</dt>
          <dd>{show(profile.approved_at, formatDate)}</dd>
          <dt>Last active</dt>
          <dd>{show(profile.last_active, (date) => formatDateTime(date))}</dd>
        </dl>
      </div>
    </div>
  );
}
