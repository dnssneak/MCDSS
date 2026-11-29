// AD-28 Reactivate account, and AD-29 when it is done.
import { reactivateRadiologist } from "../../../api/radiologists.js";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import { formatDate } from "../../../lib/formatDate.js";

export default function ReactivateDialog({ radiologist, onClose }) {
  const { full_name: name, suspended_at: date, suspended_by: suspendedBy } = radiologist;
  const showToast = useToast();
  const { busy, error, run } = useAction(async () => {
    await reactivateRadiologist(radiologist.user_id);
    showToast(`${name} reactivated`, "They can sign in again.");
    onClose();
  });

  return (
    <ConfirmDialog
      title={`Reactivate ${name}?`}
      confirm={{ label: "Reactivate account", busyLabel: "Reactivating", tone: "primary" }}
      busy={busy}
      error={error}
      failure={{
        title: `Could not reactivate ${name}`,
        text: "The account is still Suspended. Check your connection and try again.",
      }}
      onCancel={onClose}
      onConfirm={run}
    >
      <div className="who-box">
        <b>{name}</b>
        <span>
          {`Suspended ${formatDate(new Date(date))}${suspendedBy ? ` by ${suspendedBy}` : ""}`}
        </span>
      </div>
      <p>They can sign in again with the permissions they had before.</p>
    </ConfirmDialog>
  );
}
