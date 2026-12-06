// XR-03 Upload chest X-ray (UC-07, SFR-006, figure 5.4.6 uploadXRay()). Opened from a link, it
// says so when the patient is not theirs or "Upload chest X-rays" is off; the API refuses too.
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { PatientAccessDenied } from "../errors/AccessDeniedPage.jsx";
import PatientLoading from "../patients/PatientLoading.jsx";
import PatientNotFound from "../patients/PatientNotFound.jsx";
import { patientLink } from "../patients/patientLink.js";
import usePatient from "../patients/usePatient.js";
import UploadForm from "./UploadForm.jsx";

const UPLOAD_OFF = "Uploading chest X-rays is not enabled for your account.";

export default function UploadPage() {
  const { displayId } = useParams();
  const { user } = useAuth();
  const { data: patient, error, slow, reload, name, notFound, denied } = usePatient(displayId);
  const allowed = can(user, "UPLOAD_CHEST_XRAYS");

  if (denied || !allowed) {
    return (
      <PageLayout section="Patients" title="Access denied">
        <PatientAccessDenied text={allowed ? undefined : UPLOAD_OFF} />
      </PageLayout>
    );
  }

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
      <Link
        className="back"
        {...patientLink({ display_id: displayId, patient_name: shownName }, "", "xrays")}
      >
        <ArrowLeft {...SMALL_ICON} />
        {shownName}
      </Link>
      {notFound && <PatientNotFound displayId={displayId} />}
      {error && !notFound && <LoadError error={error} onRetry={reload} />}
      {patient && (
        <div className="formwrap">
          <div className="mc-pagehead">
            <div>
              <h1>Upload chest X-ray</h1>
              <p>
                {`${patient.patient_name} · `}
                <span className="mono">{patient.display_id}</span>
                {` · ${patient.age} ${patient.age === 1 ? "year" : "years"}, ${patient.gender}`}
              </p>
            </div>
          </div>
          <UploadForm patient={patient} />
        </div>
      )}
    </PageLayout>
  );
}
