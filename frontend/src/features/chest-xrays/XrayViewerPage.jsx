// XR-12 Chest X-ray viewer (UC-07, SFR-008, viewXRay() in figure 5.4.6). Radiologists can ask
// for the X-ray to be deleted (XR-16); the Head Radiologist only decides such requests
// (DECISIONS.md, F13). The PT-13 and PT-14 banners show requests for this patient.
import { ArrowLeft } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, useParams } from "react-router";
import { getChestXray } from "../../api/chestXrays.js";
import { isHead } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import PageLayout from "../../components/layout/PageLayout.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import StillLoading from "../../components/ui/StillLoading.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import useLoad from "../../hooks/useLoad.js";
import { PatientAccessDenied } from "../errors/AccessDeniedPage.jsx";
import PatientLoading from "../patients/PatientLoading.jsx";
import PatientNotFound from "../patients/PatientNotFound.jsx";
import RequestBanners from "../patients/RequestBanners.jsx";
import { patientLink } from "../patients/patientLink.js";
import usePatient from "../patients/usePatient.js";
import XrayDeletion from "./XrayDeletion.jsx";
import XrayDetails from "./XrayDetails.jsx";
import XrayNotFound from "./XrayNotFound.jsx";
import XrayStatus from "./XrayStatus.jsx";
import XrayViewer from "./XrayViewer.jsx";
import { formatUploaded } from "./xrayText.js";

const VIEW_OFF = "Viewing chest X-rays is not enabled for your account.";

export default function XrayViewerPage() {
  const { displayId, xrayId } = useParams();
  const { user } = useAuth();
  const { data: patient, error, slow, reload, name, notFound, denied } = usePatient(displayId);
  const load = useCallback(() => getChestXray(displayId, xrayId), [displayId, xrayId]);
  const opened = useLoad(load);
  const [asking, setAsking] = useState(false);
  const xray = opened.data;
  const failed = error ?? opened.error;
  const xrayMissing = opened.error?.status === 404;
  const shownName = patient?.patient_name ?? name;

  // Not their patient, or "View chest X-rays" is off (UC-07).
  if (denied || opened.error?.status === 403) {
    return (
      <PageLayout section="Patients" title="Access denied">
        <PatientAccessDenied text={denied ? undefined : VIEW_OFF} />
      </PageLayout>
    );
  }
  // Waits for both, so "not found" shows with the patient's name.
  if ((!patient && !error) || (!xray && !opened.error)) {
    return (
      <PageLayout section={shownName} title={xrayId}>
        {slow || opened.slow ? (
          <StillLoading onRetry={reload} />
        ) : (
          <PatientLoading name={shownName} />
        )}
      </PageLayout>
    );
  }
  return (
    <PageLayout section={shownName} title={xrayId}>
      <Link
        className="back"
        {...patientLink({ display_id: displayId, patient_name: shownName }, "", "xrays")}
      >
        <ArrowLeft {...SMALL_ICON} />
        {`${shownName} · Chest X-rays`}
      </Link>
      {notFound && <PatientNotFound displayId={displayId} />}
      {patient && xrayMissing && <XrayNotFound patient={patient} xrayId={xrayId} />}
      {failed && !notFound && !(patient && xrayMissing) && (
        <LoadError error={failed} onRetry={error ? reload : opened.reload} />
      )}
      {patient && xray && (
        <>
          <RequestBanners patient={patient} head={isHead(user)} />
          <div className="mc-pagehead">
            <div>
              <h1>
                {"Chest X-ray "}
                <span className="mono viewer-title-id">{xray.display_id}</span>
              </h1>
              <p>
                {`${patient.patient_name} · `}
                <span className="mono">{patient.display_id}</span>
                {` · uploaded ${formatUploaded(xray)}`}
              </p>
            </div>
            <XrayStatus status={xray.processing_status} />
          </div>
          <div className="split">
            <XrayViewer patient={patient} xray={xray} />
            <div className="stack-6">
              <XrayDetails xray={xray} />
              {!isHead(user) && (
                <XrayDeletion
                  patient={patient}
                  xray={xray}
                  asking={asking}
                  onAsk={setAsking}
                  onSent={reload}
                />
              )}
            </div>
          </div>
        </>
      )}
    </PageLayout>
  );
}
