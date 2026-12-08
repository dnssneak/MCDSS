// The form part of CL-03, with the CL-04 summary of values to fix.
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { addClinicalRecord, editClinicalRecord } from "../../api/clinicalRecords.js";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import useForm from "../../hooks/useForm.js";
import { patientLink } from "../patients/patientLink.js";
import RecordFields from "./RecordFields.jsx";
import { EMPTY_RECORD, toFormValues, validateRecord } from "./recordFields.js";

const countOf = (count) => `${count} ${count === 1 ? "value" : "values"}`;

export default function RecordForm({ patient, record }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const { field, submit, busy, dirty, errors, setErrors } = useForm(
    record ? toFormValues(record) : EMPTY_RECORD,
    validateRecord,
  );
  useUnsavedChanges(dirty && !busy);
  const back = patientLink(patient, "", "records");
  const wrong = Object.values(errors).filter(Boolean).length;

  async function save(values) {
    setFailure(null);
    try {
      const saved = record
        ? await editClinicalRecord(patient.display_id, record.display_id, values)
        : await addClinicalRecord(patient.display_id, values);
      showToast(
        record ? "Clinical record updated" : "Clinical record saved",
        `For ${patient.patient_name}, ${saved.display_id}`,
      );
      navigate(back.to, { replace: true, state: back.state });
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      else setFailure(error);
    }
  }

  return (
    <div className="formwrap">
      <div className="mc-pagehead">
        <div>
          <h1>{record ? "Edit clinical record" : "Add clinical record"}</h1>
          <p>
            {`${patient.patient_name} · `}
            <span className="mono">{patient.display_id}</span>
            {` · ${patient.age} ${patient.age === 1 ? "year" : "years"}, ${patient.gender}`}
            {record && (
              <>
                {" · "}
                <span className="mono">{record.display_id}</span>
              </>
            )}
          </p>
        </div>
      </div>
      <form className="mc-card" onSubmit={submit(save)} noValidate>
        <RecordFields field={field}>
          {wrong > 0 && <Alert title={`Fix ${countOf(wrong)} to save`} />}
          {wrong === 0 && failure && (
            <Alert title="The clinical record was not saved">{failure.message}</Alert>
          )}
        </RecordFields>
        <div className="mc-card__foot">
          {busy ? (
            <button className="mc-btn mc-btn--secondary" type="button" disabled>
              Cancel
            </button>
          ) : (
            <Link className="mc-btn mc-btn--secondary" {...back}>
              Cancel
            </Link>
          )}
          <SubmitButton busy={busy} busyLabel="Saving">
            {record ? "Save changes" : "Save clinical record"}
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
