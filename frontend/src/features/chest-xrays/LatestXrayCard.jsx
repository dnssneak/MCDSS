// "Latest chest X-ray" on the patient's Overview tab (PT-08), or XR-02 when there is none.
import { Link } from "react-router";
import { NoXRays } from "../patients/NoPatientData.jsx";
import XrayStatus from "./XrayStatus.jsx";
import XrayThumb from "./XrayThumb.jsx";
import useXrays from "./useXrays.js";
import { describeFile, formatUploaded, viewerLink } from "./xrayText.js";

export default function LatestXrayCard({ patient }) {
  const { data: xrays, canView } = useXrays(patient);
  if (!canView || !xrays) return null;
  const [latest] = xrays;
  if (!latest) return <NoXRays patient={patient} />;

  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Latest chest X-ray</h3>
        <XrayStatus status={latest.processing_status} />
      </div>
      <div className="mc-card__body latest-xray">
        <XrayThumb patientId={patient.display_id} xrayId={latest.display_id} />
        <div className="stack-2">
          <dl className="mc-dl">
            <dt>X-ray ID</dt>
            <dd className="mono">{latest.display_id}</dd>
            <dt>File</dt>
            <dd className="mono wrap-anywhere">{describeFile(latest)}</dd>
            <dt>Uploaded</dt>
            <dd>{formatUploaded(latest)}</dd>
          </dl>
          <Link
            className="mc-btn mc-btn--secondary mc-btn--sm self-start"
            {...viewerLink(patient, latest)}
          >
            Open viewer
          </Link>
        </div>
      </div>
    </div>
  );
}
