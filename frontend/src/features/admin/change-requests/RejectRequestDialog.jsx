// AD-21 Reject change request, and AD-22 when it is done. The radiologist sees the reason on the
// patient page (PT-14).
import { useState } from "react";
import { rejectChangeRequest } from "../../../api/changeRequests.js";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import ReasonField from "../../../components/ui/ReasonField.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import { getReasonError } from "../../../lib/validators.js";
import RequestBox from "./RequestBox.jsx";
import { isXrayRequest } from "./requestTabs.js";

export const PENDING_FAILURE = "The request is still pending. Check your connection and try again.";

export default function RejectRequestDialog({ request, note, onCancel, onDone }) {
  const showToast = useToast();
  const [reason, setReason] = useState(note);
  const [reasonError, setReasonError] = useState();
  const { busy, error, run } = useAction(async () => {
    await rejectChangeRequest(request.request_id, reason);
    showToast("Request rejected", `${request.requested_by} will see your reason on the patient page.`);
    onDone();
  });

  return (
    <ConfirmDialog
      title="Reject this request?"
      confirm={{ label: "Reject request", busyLabel: "Rejecting", tone: "danger" }}
      busy={busy}
      error={error}
      failure={{ title: "Could not reject this request", text: PENDING_FAILURE }}
      onCancel={onCancel}
      onConfirm={() => {
        const problem = getReasonError(reason);
        if (problem) setReasonError(problem);
        else run();
      }}
    >
      <RequestBox request={request} />
      <ReasonField
        audience="radiologist"
        rows={3}
        value={reason}
        error={reasonError}
        disabled={busy}
        onChange={(value) => {
          setReason(value);
          setReasonError(undefined);
        }}
      />
      <p className="muted">
        {isXrayRequest(request)
          ? "The chest X-ray stays as it is."
          : "The patient record stays as it is."}
      </p>
    </ConfirmDialog>
  );
}
