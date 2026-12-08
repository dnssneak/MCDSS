// AD-12 Suspend account, and AD-13 when it is done. The radiologist sees the reason (AU-06).
import { useState } from "react";
import { suspendRadiologist } from "../../../api/radiologists.js";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import ReasonField from "../../../components/ui/ReasonField.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import { getReasonError } from "../../../lib/validators.js";

const EFFECT =
  "They are signed out at once and cannot sign in until you reactivate the account.";

function describeEffect(patients) {
  if (patients === 0) return `${EFFECT} All their records stay as they are.`;
  const count = `${patients} ${patients === 1 ? "patient" : "patients"}`;
  return `${EFFECT} Their ${count} and all records stay as they are.`;
}

export default function SuspendDialog({ radiologist, onClose }) {
  const { full_name: name } = radiologist;
  const showToast = useToast();
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState();
  const { busy, error, run } = useAction(async () => {
    await suspendRadiologist(radiologist.user_id, reason);
    showToast(`${name} suspended`, "They have been signed out.");
    onClose();
  });

  function confirmSuspension() {
    const problem = getReasonError(reason);
    if (problem) setReasonError(problem);
    else run();
  }

  return (
    <ConfirmDialog
      title={`Suspend ${name}?`}
      confirm={{ label: "Suspend account", busyLabel: "Suspending", tone: "danger" }}
      busy={busy}
      error={error}
      failure={{
        title: `Could not suspend ${name}`,
        text: "The account is still Active. Check your connection and try again.",
      }}
      onCancel={onClose}
      onConfirm={confirmSuspension}
    >
      <p>{describeEffect(radiologist.patient_count)}</p>
      <ReasonField
        audience="radiologist"
        rows={2}
        value={reason}
        error={reasonError}
        disabled={busy}
        onChange={(value) => {
          setReason(value);
          setReasonError(undefined);
        }}
      />
    </ConfirmDialog>
  );
}
