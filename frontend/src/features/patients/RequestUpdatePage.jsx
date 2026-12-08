// PT-10 Request update, and PT-12 when it is sent. The radiologist who added the patient asks
// for a change with a reason; the record changes only after the Head Radiologist approves
// (UC-05, figure 5.4.5 createRequest()).
import { ArrowLeft, Info } from "lucide-react";
import { useId, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { requestUpdate } from "../../api/patients.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useForm from "../../hooks/useForm.js";
import { getReasonError } from "../../lib/validators.js";
import PatientFields from "./PatientFields.jsx";
import PatientLoading from "./PatientLoading.jsx";
import PatientNotFound from "./PatientNotFound.jsx";
import { patientLink } from "./patientLink.js";
import usePatient from "./usePatient.js";
import { toPatientDetails, validatePatient } from "./validatePatient.js";

export default function RequestUpdatePage() {
  const { displayId } = useParams();
  const { data: patient, error, slow, reload, name, notFound } = usePatient(displayId);
  if (!patient && !error) {
    return (
      <PageLayout section="Patients" title={name}>
        {slow ? <StillLoading onRetry={reload} /> : <PatientLoading name={name} />}
      </PageLayout>
    );
  }
  const shownName = patient?.patient_name ?? name;
  return (
    <PageLayout section="Patients" title={shownName}>
      <Link className="back" {...patientLink({ display_id: displayId, patient_name: shownName })}>
        <ArrowLeft {...SMALL_ICON} />
        {shownName}
      </Link>
      {notFound && <PatientNotFound displayId={displayId} />}
      {error && !notFound && <LoadError error={error} onRetry={reload} />}
      {patient && <RequestForm patient={patient} />}
    </PageLayout>
  );
}

function isUnchanged(patient, values) {
  const details = toPatientDetails(values);
  return ["patient_name", "age", "gender"].every(
    (field) => String(patient[field]) === String(details[field]).trim(),
  );
}

function RequestForm({ patient }) {
  const reasonId = useId();
  const navigate = useNavigate();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const link = patientLink(patient);
  const { field, submit, busy, dirty, setErrors } = useForm(
    {
      patient_name: patient.patient_name,
      age: String(patient.age),
      gender: patient.gender,
      reason: "",
    },
    validate,
  );
  useUnsavedChanges(dirty && !busy);
  const reason = field("reason");

  function validate(values) {
    return {
      ...validatePatient(values),
      reason: getReasonError(values.reason),
    };
  }

  async function send(values) {
    setFailure(null);
    if (isUnchanged(patient, values)) {
      setFailure({ message: "Change at least one detail." });
      return;
    }
    try {
      await requestUpdate(patient.display_id, toPatientDetails(values));
      showToast("Request sent to the Head Radiologist", "The record changes after they approve.");
      navigate(link.to, { replace: true, state: link.state });
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      else setFailure(error);
    }
  }

  return (
    <div className="formwrap">
      <div className="mc-pagehead">
        <div>
          <h1>Request update</h1>
          <p>
            {`${patient.patient_name} · `}
            <span className="mono">{patient.display_id}</span>
          </p>
        </div>
      </div>
      <Alert tone="info" icon={Info}>
        Your changes are sent to the Head Radiologist. The record changes only after they approve.
      </Alert>
      <form className="mc-card" onSubmit={submit(send)} noValidate>
        {failure && (
          <div className="card-pad">
            <Alert title="The request was not sent">{failure.message}</Alert>
          </div>
        )}
        <PatientFields field={field} original={patient}>
          <div className="mc-field">
            <label className="mc-label" htmlFor={reasonId}>
              Reason for the change <span className="req">(required)</span>
            </label>
            <textarea
              className="mc-textarea"
              id={reasonId}
              rows={3}
              maxLength={500}
              value={reason.value}
              disabled={busy}
              aria-invalid={reason.error ? true : undefined}
              aria-describedby={reason.error ? `${reasonId}-error` : undefined}
              onChange={reason.onChange}
            />
            {reason.error && (
              <span className="mc-error" id={`${reasonId}-error`}>
                {reason.error}
              </span>
            )}
          </div>
        </PatientFields>
        <div className="mc-card__foot">
          <Link className="mc-btn mc-btn--secondary" {...link}>
            Cancel
          </Link>
          <SubmitButton busy={busy} busyLabel="Sending">
            Send change request
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
