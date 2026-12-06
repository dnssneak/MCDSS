// PT-18 Delete patient, for the Head Radiologist. A hard delete that also removes the patient's
// clinical records, chest X-rays and diagnoses. The deletion is logged (DECISIONS.md, 6 Dec 2026).
import { deletePatient } from "../../api/patients.js";
import ConfirmDialog from "../../components/ui/ConfirmDialog.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import useAction from "../../hooks/useAction.js";

const countOf = (count, one, many) => `${count} ${count === 1 ? one : many}`;

export default function DeletePatientDialog({ patient, onCancel, onDeleted }) {
  const name = patient.patient_name;
  const showToast = useToast();
  const { busy, error, run } = useAction(async () => {
    await deletePatient(patient.display_id);
    showToast(`${name} deleted`);
    onDeleted();
  });
  const records = countOf(patient.record_count, "clinical record", "clinical records");
  const xrays = countOf(patient.xray_count, "chest X-ray", "chest X-rays");

  return (
    <ConfirmDialog
      title={`Delete ${name}?`}
      confirm={{ label: "Delete patient", busyLabel: "Deleting", tone: "danger" }}
      busy={busy}
      error={error}
      failure={{
        title: `Could not delete ${name}`,
        text: "Nothing was removed. Check your connection and try again.",
      }}
      onCancel={onCancel}
      onConfirm={run}
    >
      <div className="who-box">
        <b>{name}</b>
        <span className="mono">{patient.display_id}</span>
        <span className="muted">{`Added by ${patient.added_by} · ${records}, ${xrays}`}</span>
      </div>
      <p>
        The patient and all their records are removed. This cannot be undone and is recorded in the
        activity log.
      </p>
    </ConfirmDialog>
  );
}
