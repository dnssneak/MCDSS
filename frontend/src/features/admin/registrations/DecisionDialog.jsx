// Shared parts of the approve and reject dialogs (AD-06, AD-07). It always names the applicant.
import Alert from "../../../components/ui/Alert.jsx";
import Modal from "../../../components/ui/Modal.jsx";
import { REGISTRATION_TABS } from "./registrationTabs.js";

// For these errors the status has already changed, so only the API's message is right.
const STATUS_CHANGED = ["ALREADY_DECIDED", "NOT_FOUND"];

export default function DecisionDialog({
  registration,
  title,
  verb,
  confirm,
  busy,
  error,
  onCancel,
  onConfirm,
  children,
}) {
  const status = REGISTRATION_TABS[registration.account_status].label;
  return (
    <Modal
      title={title}
      onCancel={busy ? undefined : onCancel}
      actions={
        <>
          <button
            className="mc-btn mc-btn--secondary"
            type="button"
            disabled={busy}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className={`mc-btn mc-btn--${confirm.tone}`}
            type="button"
            aria-busy={busy || undefined}
            onClick={onConfirm}
          >
            {busy && <span className="mc-spinner" aria-hidden="true" />}
            {busy ? confirm.busyLabel : confirm.label}
          </button>
        </>
      }
    >
      {error && (
        <Alert title={`Could not ${verb} ${registration.full_name}`}>
          {STATUS_CHANGED.includes(error.code)
            ? error.message
            : `The registration is still ${status}. Check your connection and try again.`}
        </Alert>
      )}
      <div className="who-box">
        <b>{registration.full_name}</b>
        <span className="muted">{registration.email}</span>
      </div>
      {children}
    </Modal>
  );
}
