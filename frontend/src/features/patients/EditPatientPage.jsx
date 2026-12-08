// PT-17 Edit patient, for the Head Radiologist, and PT-19 when it is saved. Changes save straight
// away and are logged (DECISIONS.md, 6 Dec 2026).
import { ArrowLeft, Info } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { editPatient } from "../../api/patients.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useForm from "../../hooks/useForm.js";
import PatientFields from "./PatientFields.jsx";
import PatientLoading from "./PatientLoading.jsx";
import PatientNotFound from "./PatientNotFound.jsx";
import { patientLink } from "./patientLink.js";
import usePatient from "./usePatient.js";
import { toPatientDetails, validatePatient } from "./validatePatient.js";

export default function EditPatientPage() {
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
      {patient && <EditForm patient={patient} />}
    </PageLayout>
  );
}

function EditForm({ patient }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const link = patientLink(patient);
  const { field, submit, busy, dirty, setErrors } = useForm(
    {
      patient_name: patient.patient_name,
      age: String(patient.age),
      gender: patient.gender,
    },
    validatePatient,
  );
  useUnsavedChanges(dirty && !busy);

  async function save(values) {
    setFailure(null);
    try {
      await editPatient(patient.display_id, toPatientDetails(values));
      const saved = { ...patient, patient_name: values.patient_name.trim() };
      showToast(`${saved.patient_name} updated`);
      const { to, state } = patientLink(saved);
      navigate(to, { replace: true, state });
    } catch (error) {
      if (error.fields) setErrors(error.fields);
      else setFailure(error);
    }
  }

  return (
    <div className="formwrap">
      <div className="mc-pagehead">
        <div>
          <h1>Edit patient</h1>
          <p>
            {`${patient.patient_name} · `}
            <span className="mono">{patient.display_id}</span>
            {` · added by ${patient.added_by}`}
          </p>
        </div>
      </div>
      <Alert tone="info" icon={Info}>
        As Head Radiologist your changes save straight away. They are recorded in the activity log.
      </Alert>
      <form className="mc-card" onSubmit={submit(save)} noValidate>
        {failure && (
          <div className="card-pad">
            <Alert title="The changes were not saved">{failure.message}</Alert>
          </div>
        )}
        <PatientFields field={field} />
        <div className="mc-card__foot">
          <Link className="mc-btn mc-btn--secondary" {...link}>
            Cancel
          </Link>
          <SubmitButton busy={busy} busyLabel="Saving">
            Save changes
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
