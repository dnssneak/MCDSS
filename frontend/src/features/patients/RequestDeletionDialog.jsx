// PT-11 Request patient deletion, and PT-12 when it is sent. Nothing is deleted until the Head
// Radiologist approves (UC-05, figure 5.4.5 createRequest()).
import { useId, useState } from "react";
import { requestDeletion } from "../../api/patients.js";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import useAction from "../../hooks/useAction.js";

const countOf = (count, one, many) => `${count} ${count === 1 ? one : many}`;

export default function RequestDeletionDialog({ patient, onCancel, onSent }) {
  const id = useId();
  const showToast = useToast();
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);
  const { busy, error, run } = useAction(async () => {
    await requestDeletion(patient.display_id, reason);
    showToast("Request sent to the Head Radiologist", "The record changes after they approve.");
    onSent();
  });
  const records = countOf(patient.record_count, "clinical record", "clinical records");
  const xrays = countOf(patient.xray_count, "chest X-ray", "chest X-rays");

  return (
    <ConfirmDialog
      title={`Request deletion of ${patient.patient_name}?`}
      confirm={{ label: "Send deletion request", busyLabel: "Sending", tone: "danger" }}
      busy={busy}
      error={error}
      failure={{
        title: "The request was not sent",
        text: "Check your connection and try again.",
      }}
      onCancel={onCancel}
      onConfirm={() => (reason.trim() ? run() : setMissing(true))}
    >
      <div className="who-box">
        <b>{patient.patient_name}</b>
        <span className="mono">{patient.display_id}</span>
        <span className="muted">{`${records}, ${xrays}`}</span>
      </div>
      <div className="mc-field">
        <label className="mc-label" htmlFor={id}>
          Reason <span className="req">(required)</span>
        </label>
        <textarea
          className="mc-textarea"
          id={id}
          rows={3}
          maxLength={500}
          value={reason}
          disabled={busy}
          aria-invalid={missing ? true : undefined}
          aria-describedby={missing ? `${id}-error` : undefined}
          onChange={(event) => {
            setReason(event.target.value);
            setMissing(false);
          }}
        />
        {missing && (
          <span className="mc-error" id={`${id}-error`}>
            Enter a reason.
          </span>
        )}
      </div>
      <p className="muted">Nothing is deleted until the Head Radiologist approves.</p>
    </ConfirmDialog>
  );
}
