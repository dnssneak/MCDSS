// Asks before a decision is saved. If saving fails, says so and keeps the dialog open (AD-16).
import Alert from "./Alert.jsx";
import Modal from "./Modal.jsx";

export default function ConfirmDialog({
  title,
  confirm,
  busy,
  error,
  failure,
  onCancel,
  onConfirm,
  children,
}) {
  // For a 4xx error, trying again will not help, so only the API's message is right.
  const refused = error?.status >= 400 && error.status < 500;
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
      {error && <Alert title={failure.title}>{refused ? error.message : failure.text}</Alert>}
      {children}
    </Modal>
  );
}
