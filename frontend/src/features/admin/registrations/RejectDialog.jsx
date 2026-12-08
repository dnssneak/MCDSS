// AD-07 Reject registration, and AD-08 when it is done. The applicant sees the reason (AU-05).
import { useState } from "react";
import { rejectRegistration } from "../../../api/registrations.js";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import ReasonField from "../../../components/ui/ReasonField.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import { getReasonError } from "../../../lib/validators.js";
import ApplicantBox from "./ApplicantBox.jsx";
import { getFailure } from "./registrationTabs.js";

export default function RejectDialog({ registration, onCancel, onDone }) {
  const showToast = useToast();
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState();
  const { busy, error, run } = useAction(async () => {
    await rejectRegistration(registration.user_id, reason);
    showToast("Registration rejected", `${registration.full_name} has been emailed the reason.`);
    onDone();
  });

  function confirmRejection() {
    const problem = getReasonError(reason);
    if (problem) setReasonError(problem);
    else run();
  }

  return (
    <ConfirmDialog
      title="Reject this registration?"
      confirm={{ label: "Reject registration", busyLabel: "Rejecting", tone: "danger" }}
      busy={busy}
      error={error}
      failure={getFailure(registration, "reject")}
      onCancel={onCancel}
      onConfirm={confirmRejection}
    >
      <ApplicantBox registration={registration} />
      <ReasonField
        audience="applicant"
        rows={3}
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
