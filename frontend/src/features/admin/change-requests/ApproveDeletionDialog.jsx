// AD-20 Approve change request (deletion). A hard delete: the patient's clinical records, chest
// X-rays and diagnoses go too (DECISIONS.md). For an X-ray request (XR-16), only that X-ray goes.
import { approveChangeRequest } from "../../../api/changeRequests.js";
import ConfirmDialog from "../../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../../components/ui/Toast.jsx";
import useAction from "../../../hooks/useAction.js";
import { PENDING_FAILURE } from "./RejectRequestDialog.jsx";
import { getRecords, getSubject, getXRays, isXrayRequest } from "./requestTabs.js";

export default function ApproveDeletionDialog({ request, onCancel, onDone }) {
  const isXray = isXrayRequest(request);
  const name = isXray ? request.xray_display_id : request.patient_name;
  const removes = isXray
    ? `This removes ${getSubject(request)}. The patient and their other records stay.`
    : `This removes the patient, ${getRecords(request)} and ${getXRays(request)}.`;
  const showToast = useToast();
  const { busy, error, run } = useAction(async () => {
    await approveChangeRequest(request.request_id);
    showToast(
      `${name} deleted`,
      isXray ? "The chest X-ray is removed." : "The patient and all their records are removed.",
    );
    onDone();
  });

  return (
    <ConfirmDialog
      title={`Delete ${name}?`}
      confirm={{ label: "Approve and delete", busyLabel: "Deleting", tone: "danger" }}
      busy={busy}
      error={error}
      failure={{ title: `Could not delete ${name}`, text: PENDING_FAILURE }}
      onCancel={onCancel}
      onConfirm={run}
    >
      <div className="who-box">
        <b>{request.patient_name}</b>
        <span className="mono">
          {isXray ? `${request.patient_display_id} · ${name}` : request.patient_display_id}
        </span>
        <span className="muted">{`Requested by ${request.requested_by}: ${request.reason}`}</span>
      </div>
      <p>{`${removes} It cannot be undone.`}</p>
    </ConfirmDialog>
  );
}
