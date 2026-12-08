// PT-04 Add patient, with PT-05 field errors, PT-06 possible duplicate and PT-07 when it is
// saved (UC-05, SFR-004, figure 5.4.5 "add patient").
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { addPatient } from "../../api/patients.js";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import SubmitButton from "../../components/ui/SubmitButton.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useForm from "../../hooks/useForm.js";
import { PatientAccessDenied } from "../errors/AccessDeniedPage.jsx";
import DuplicateWarning from "./DuplicateWarning.jsx";
import PatientFields from "./PatientFields.jsx";
import { patientLink } from "./patientLink.js";
import { EMPTY_PATIENT, toPatientDetails, validatePatient } from "./validatePatient.js";

// Opened from a link while "Add patients" is off: said here, as on the upload page. The API
// refuses too.
const ADD_OFF = "Adding patients is not enabled for your account.";

export default function AddPatientPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const showToast = useToast();
  const [failure, setFailure] = useState(null);
  const [duplicate, setDuplicate] = useState(null);
  const form = useForm(EMPTY_PATIENT, validatePatient);
  useUnsavedChanges(form.dirty && !form.busy);

  async function save(values, allowDuplicate = false) {
    setFailure(null);
    try {
      const patient = await addPatient({
        ...toPatientDetails(values),
        allow_duplicate: allowDuplicate,
      });
      showToast(`${patient.patient_name} added`, `Patient ID ${patient.display_id}`);
      if (!can(user, "VIEW_PATIENTS")) return navigate("/patients", { replace: true });
      const { to, state } = patientLink(patient);
      navigate(to, { replace: true, state });
    } catch (error) {
      if (error.duplicate) setDuplicate(error.duplicate);
      else if (error.fields) form.setErrors(error.fields);
      else setFailure(error);
    }
  }

  // Changing the details means the warning may no longer apply.
  function field(name) {
    const props = form.field(name);
    return {
      ...props,
      onChange: (event) => {
        setDuplicate(null);
        props.onChange(event);
      },
    };
  }

  if (!can(user, "ADD_PATIENTS")) {
    return (
      <PageLayout section="Patients" title="Access denied">
        <PatientAccessDenied text={ADD_OFF} />
      </PageLayout>
    );
  }

  return (
    <PageLayout section="Patients" title="Add patient">
      <Link className="back" to="/patients">
        <ArrowLeft {...SMALL_ICON} />
        Patients
      </Link>
      <div className="formwrap">
        <div className="mc-pagehead">
          <div>
            <h1>Add patient</h1>
            <p>The patient ID is created when you save.</p>
          </div>
        </div>
        <form
          className="mc-card"
          onSubmit={form.submit((values) => save(values, Boolean(duplicate)))}
          noValidate
        >
          {failure && (
            <div className="card-pad">
              <Alert title="The patient was not saved">{failure.message}</Alert>
            </div>
          )}
          <PatientFields field={field} />
          {duplicate ? (
            <DuplicateWarning duplicate={duplicate} busy={form.busy} />
          ) : (
            <div className="mc-card__foot">
              <Link className="mc-btn mc-btn--secondary" to="/patients">
                Cancel
              </Link>
              <SubmitButton busy={form.busy} busyLabel="Saving">
                Save patient
              </SubmitButton>
            </div>
          )}
        </form>
        <p className="cap">
          After saving you can add clinical records and upload chest X-rays from the patient page.
        </p>
      </div>
    </PageLayout>
  );
}
