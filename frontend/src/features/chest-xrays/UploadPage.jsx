// XR-03 Upload chest X-ray (UC-07, SFR-006, figure 5.4.6 uploadXRay()).
import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import PatientLoading from "../patients/PatientLoading.jsx";
import PatientNotFound from "../patients/PatientNotFound.jsx";
import { patientLink } from "../patients/patientLink.js";
import usePatient from "../patients/usePatient.js";
import UploadForm from "./UploadForm.jsx";

export default function UploadPage() {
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
