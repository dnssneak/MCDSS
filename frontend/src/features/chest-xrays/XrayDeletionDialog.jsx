// XR-16 Request chest X-ray deletion. The image stays until the Head Radiologist approves
// (UC-07, figure 5.4.5 createRequest(), DECISIONS.md 6 Dec 2026).
import { useState } from "react";
import { requestXrayDeletion } from "../../api/chestXrays.js";
import useAuth from "../../auth/useAuth.js";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import useAction from "../../hooks/useAction.js";
import { formatDate } from "../../lib/formatDate.js";
import { getReasonError } from "../../lib/validators.js";
import RequiredReason from "../patients/RequiredReason.jsx";

export default function XrayDeletionDialog({ patient, xray, onCancel, onSent }) {
  const { user } = useAuth();
  const showToast = useToast();
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState();
  const { busy, error, run } = useAction(async () => {
    await requestXrayDeletion(patient.display_id, xray.display_id, reason);
    showToast("Request sent to the Head Radiologist", "The chest X-ray stays until they approve.");
    onSent();
  });
  const by = xray.uploaded_by === user.full_name ? "you" : xray.uploaded_by;
  const uploaded = `uploaded ${formatDate(new Date(xray.uploaded_at))}${by ? ` by ${by}` : ""}`;

  return (
    <ConfirmDialog
      title={`Request deletion of ${xray.display_id}?`}
      confirm={{ label: "Send deletion request", busyLabel: "Sending", tone: "danger" }}
      busy={busy}
      error={error}
      failure={{
        title: "The request was not sent",
        text: "Check your connection and try again.",
      }}
      onCancel={onCancel}
      onConfirm={() => {
        const problem = getReasonError(reason);
        if (problem) setReasonError(problem);
        else run();
      }}
    >
      <div className="who-box">
        <b>{patient.patient_name}</b>
        <span>
          <span className="mono">{xray.display_id}</span>
          {` · ${uploaded}`}
        </span>
      </div>
      <RequiredReason
        value={reason}
        error={reasonError}
        disabled={busy}
        onChange={(value) => {
          setReason(value);
          setReasonError(undefined);
        }}
      />
      <p className="muted">The image stays until the Head Radiologist approves.</p>
    </ConfirmDialog>
  );
}
