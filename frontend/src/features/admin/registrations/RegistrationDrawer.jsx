// AD-05 Registration details. Pending and rejected requests can be approved (DECISIONS.md).
import { Info } from "lucide-react";
import { useState } from "react";
import { getRoleName } from "../../../auth/roles.js";
import Alert from "../../../components/ui/Alert.jsx";
import Drawer from "../../../components/ui/Drawer.jsx";
import StatusBadge from "../../../components/ui/StatusBadge.jsx";
import ApproveDialog from "./ApproveDialog.jsx";
import RejectDialog from "./RejectDialog.jsx";
import { REGISTRATION_TABS } from "./registrationTabs.js";

export default function RegistrationDrawer({ registration, onClose }) {
  const [decision, setDecision] = useState(null);
  const { account_status: status } = registration;
  const { detail } = REGISTRATION_TABS[status];
  const canApprove = status !== "APPROVED";
  const dialogProps = {
    registration,
    onCancel: () => setDecision(null),
    onDone: onClose,
  };

  return (
    <>
      <Drawer
        label="Registration request"
        title={registration.full_name}
        onClose={onClose}
        actions={
          <>
            {status === "PENDING" ? (
              <button
                className="mc-btn mc-btn--secondary"
                type="button"
                onClick={() => setDecision("reject")}
              >
                Reject
              </button>
            ) : (
              <button className="mc-btn mc-btn--secondary" type="button" onClick={onClose}>
                Close
              </button>
            )}
            {canApprove && (
              <button
                className="mc-btn mc-btn--primary"
                type="button"
                onClick={() => setDecision("approve")}
              >
                Approve registration
              </button>
            )}
          </>
        }
      >
        <StatusBadge status={status} />
        <dl className="mc-dl">
          <dt>Full name</dt>
          <dd>{registration.full_name}</dd>
          <dt>Work email</dt>
          <dd>{registration.email}</dd>
          <dt>Licence number</dt>
          <dd className="mono">{registration.license_number}</dd>
          <dt>Requested role</dt>
          <dd>{getRoleName(registration)}</dd>
          <dt>{detail.heading}</dt>
          <dd>{detail.getValue(registration)}</dd>
        </dl>
        {canApprove && (
          <Alert tone="info" icon={Info}>
            Approving gives this person access with the default radiologist permissions. You can
            change them later. They will receive an email with your decision.
          </Alert>
        )}
      </Drawer>
      {/* Beside the panel, not inside it, so Escape closes only the dialog. */}
      {decision === "approve" && <ApproveDialog {...dialogProps} />}
      {decision === "reject" && <RejectDialog {...dialogProps} />}
    </>
  );
}
