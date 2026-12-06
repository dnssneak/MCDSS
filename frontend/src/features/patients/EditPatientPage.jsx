// PT-17 Edit patient, for the Head Radiologist, and PT-19 when it is saved. Changes save straight
// away and are logged (DECISIONS.md, 6 Dec 2026).
import { ArrowLeft, Info } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { editPatient } from "../../api/patients.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import Alert from "../../components/ui/Alert.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useForm from "../../hooks/useForm.js";
import PatientFields from "./PatientFields.jsx";
import PatientNotFound from "./PatientNotFound.jsx";
import usePatient from "./usePatient.js";
import { toPatientDetails, validatePatient } from "./validatePatient.js";

export default function EditPatientPage() {
  const { displayId } = useParams();
  const { data: patient, error, loading, slow, reload, notFound } = usePatient(displayId);
  const name = patient?.patient_name;
  return (
    <PageLayout section="Patients" title={name ?? displayId}>
      {loading && <TopLoader />}
      <Link className="back" to={`/patients/${displayId}`}>
        <ArrowLeft {...SMALL_ICON} />
        {name ?? "Patient"}
      </Link>
      {notFound && <PatientNotFound displayId={displayId} />}
      {error && !notFound && <LoadError error={error} onRetry={reload} />}
      {slow && <StillLoading onRetry={reload} />}
      {patient && <EditForm patient={patient} />}
    </PageLayout>
  );
}

function EditForm({ patient }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const pagePath = `/patients/${patient.display_id}`;
  const { field, submit, busy, setErrors } = useForm({
    patient_name: patient.patient_name,
    age: String(patient.age),
    gender: patient.gender,
  });

  async function save(values) {
    setFailure(null);
    try {
      await editPatient(patient.display_id, toPatientDetails(values));
      showToast(`${values.patient_name.trim()} updated`);
      navigate(pagePath, { replace: true });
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
      <form className="mc-card" onSubmit={submit(validatePatient, save)} noValidate>
        {failure && (
          <div className="card-pad">
            <Alert title="The changes were not saved">{failure.message}</Alert>
          </div>
        )}
        <PatientFields field={field} />
        <div className="mc-card__foot">
          <Link className="mc-btn mc-btn--secondary" to={pagePath}>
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
