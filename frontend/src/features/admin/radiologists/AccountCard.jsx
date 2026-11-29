// Account details on AD-11. Suspended and rejected accounts also show the reason.
import { getRoleName } from "../../../auth/roles.js";
import { formatDate } from "../../../lib/formatDate.js";

// The name is missing if the decision was made before account decisions were logged.
function showDecision(value, decidedBy) {
  const date = formatDate(new Date(value));
  return decidedBy ? `${date} by ${decidedBy}` : date;
}

export default function AccountCard({ radiologist }) {
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Account</h3>
      </div>
      <div className="mc-card__body">
        <dl className="mc-dl">
          <dt>Email</dt>
          <dd className="email">{radiologist.email}</dd>
          <dt>Role</dt>
          <dd>{getRoleName(radiologist)}</dd>
          {radiologist.approved_at && (
            <>
              <dt>Approved</dt>
              <dd>{showDecision(radiologist.approved_at, radiologist.approved_by)}</dd>
            </>
          )}
          {radiologist.suspended_at && (
            <>
              <dt>Suspended</dt>
              <dd>{showDecision(radiologist.suspended_at, radiologist.suspended_by)}</dd>
            </>
          )}
          {radiologist.status_reason && (
            <>
              <dt>Reason</dt>
              <dd>{radiologist.status_reason}</dd>
            </>
          )}
          <dt>Patients</dt>
          <dd>{radiologist.patient_count}</dd>
          <dt>Chest X-rays</dt>
          <dd>{radiologist.xray_count}</dd>
        </dl>
      </div>
    </div>
  );
}
