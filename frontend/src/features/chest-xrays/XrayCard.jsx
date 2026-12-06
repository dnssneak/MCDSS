// One X-ray on the Chest X-rays tab (XR-01). Opens the viewer (XR-12).
import { Link } from "react-router";
import XrayStatus from "./XrayStatus.jsx";
import XrayThumb from "./XrayThumb.jsx";
import { describeFile, formatUploaded, viewerLink } from "./xrayText.js";

export default function XrayCard({ patient, xray }) {
  const uploaded = [formatUploaded(xray), xray.uploaded_by].filter(Boolean).join(" · ");
  return (
    <Link className="xcard" {...viewerLink(patient, xray)} aria-label={`Open ${xray.display_id}`}>
      <XrayThumb patientId={patient.display_id} xrayId={xray.display_id} className="img" />
      <div className="body">
        <div className="between">
          <span className="mono xcard__id">{xray.display_id}</span>
          <XrayStatus status={xray.processing_status} />
        </div>
        <span className="muted">{uploaded}</span>
        <span className="mono cap">{describeFile(xray)}</span>
      </div>
    </Link>
  );
}
