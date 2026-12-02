// AU-06 Account suspended, shown in place of the sign-in form, in the same card as the other
// sign-in screens (DECISIONS.md, 2 Dec 2026).
import { formatDateTime } from "../../lib/formatDate.js";

export default function SuspendedAlert({ error, onBack }) {
  const { suspended_at: suspendedAt, reason } = error.suspension;
  return (
    <div className="mc-auth__card">
      <div>
        <h1>Account suspended</h1>
        <p className="lede">Your account has been suspended, so you cannot sign in.</p>
      </div>
      <div className="suspended" role="alert">
        <dl className="mc-dl">
          <dt>Suspended on</dt>
          <dd>{formatDateTime(new Date(suspendedAt))}</dd>
          <dt>Reason</dt>
          <dd className="suspended__reason">{reason}</dd>
        </dl>
      </div>
      <p className="small muted">{error.message}</p>
      <button
        className="mc-btn mc-btn--secondary mc-btn--lg mc-btn--block"
        type="button"
        onClick={onBack}
      >
        Back to sign in
      </button>
    </div>
  );
}
