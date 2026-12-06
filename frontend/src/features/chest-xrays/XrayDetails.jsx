// The right column of XR-12: Image details and Validation checks. The checks repeat what the
// upload passed, with the file's real values (D2 in DECISIONS.md).
import { Check } from "lucide-react";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import XrayStatus from "./XrayStatus.jsx";
import { MAX_MEGABYTES, MIN_SIDE, formatMegabytes } from "./xrayChecks.js";

export default function XrayDetails({ xray }) {
  const size = formatMegabytes(xray.size);
  const dimensions = `${xray.width} × ${xray.height} px`;
  const checks = [
    `${xray.image_format} format accepted`,
    "File opens correctly",
    `${size}, under the ${MAX_MEGABYTES} MB limit`,
    `${dimensions}, above ${MIN_SIDE} × ${MIN_SIDE} px`,
  ];
  return (
    <>
      <div className="mc-card">
        <div className="mc-card__head">
          <h3>Image details</h3>
        </div>
        <div className="mc-card__body">
          <dl className="mc-dl">
            <dt>X-ray ID</dt>
            <dd className="mono">{xray.display_id}</dd>
            <dt>File</dt>
            <dd className="mono wrap-anywhere">{xray.file_name}</dd>
            <dt>Format</dt>
            <dd>{xray.image_format}</dd>
            <dt>Dimensions</dt>
            <dd className="mono">{dimensions}</dd>
            <dt>Size</dt>
            <dd>{size}</dd>
            <dt>Uploaded by</dt>
            <dd>{xray.uploaded_by ?? "Not recorded"}</dd>
            <dt>Status</dt>
            <dd>
              <XrayStatus status={xray.processing_status} />
            </dd>
          </dl>
        </div>
      </div>
      <div className="mc-card">
        <div className="mc-card__head">
          <h3>Validation checks</h3>
        </div>
        <div className="mc-card__body">
          <ul className="mc-checks mc-checks--card">
            {checks.map((text) => (
              <li className="ok" key={text}>
                <Check {...SMALL_ICON} />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
