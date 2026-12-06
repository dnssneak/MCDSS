// CL-03 Add clinical record, and Edit clinical record with the saved values (D21). Invalid values
// block saving and show CL-04; saving shows the CL-03 saving state, then the CL-05 toast
// (UC-06, figure 5.4.7 enterClinicalData() and addClinicalData()). Opened from a link, it says
// so when the patient is not theirs or "Add clinical records" is off; the API refuses too.
import { ArrowLeft } from "lucide-react";
import { useCallback } from "react";
import { Link, useParams } from "react-router";
import { getClinicalRecord } from "../../api/clinicalRecords.js";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useLoad from "../../hooks/useLoad.js";
import { PatientAccessDenied } from "../errors/AccessDeniedPage.jsx";
import PatientLoading from "../patients/PatientLoading.jsx";
import PatientNotFound from "../patients/PatientNotFound.jsx";
import { patientLink } from "../patients/patientLink.js";
import usePatient from "../patients/usePatient.js";
import RecordForm from "./RecordForm.jsx";

// Adding and editing both need "Add clinical records", as in the API.
const ADD_OFF = "Adding clinical records is not enabled for your account.";

export default function RecordFormPage() {
  const { displayId, recordId } = useParams();
  const { user } = useAuth();
  const { data: patient, error, slow, reload, name, notFound, denied } = usePatient(displayId);
  const allowed = can(user, "ADD_CLINICAL_RECORDS");
  const loadRecord = useCallback(
    () => (recordId ? getClinicalRecord(displayId, recordId) : Promise.resolve(null)),
    [displayId, recordId],
  );
  const saved = useLoad(loadRecord);
  const failed = error ?? saved.error;
  const ready = patient && (!recordId || saved.data);

  if (denied || !allowed) {
    return (
      <PageLayout section="Patients" title="Access denied">
        <PatientAccessDenied text={allowed ? undefined : ADD_OFF} />
      </PageLayout>
    );
  }

  if (!ready && !failed) {
    return (
      <PageLayout section="Patients" title={name}>
        {slow ? <StillLoading onRetry={reload} /> : <PatientLoading name={name} />}
      </PageLayout>
    );
  }
  const shownName = patient?.patient_name ?? name;
  return (
    <PageLayout section="Patients" title={shownName}>
      <Link
        className="back"
        {...patientLink({ display_id: displayId, patient_name: shownName }, "", "records")}
      >
        <ArrowLeft {...SMALL_ICON} />
        {shownName}
      </Link>
      {notFound && <PatientNotFound displayId={displayId} />}
      {failed && !notFound && (
        <LoadError error={failed} onRetry={error ? reload : saved.reload} />
      )}
      {ready && <RecordForm patient={patient} record={saved.data} />}
    </PageLayout>
  );
}
