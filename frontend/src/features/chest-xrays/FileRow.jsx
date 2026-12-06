// The chosen file on the upload page: checked (XR-03), uploading (XR-04), validating (XR-05)
// or rejected (XR-06 to XR-09). The thumbnail is the user's own file, shown from the browser.
import { Check, CircleAlert, FileX, X } from "lucide-react";
import Badge from "../../components/ui/Badge.jsx";
import { MEDIUM_ICON, SMALL_ICON } from "../../components/ui/iconProps.js";
import { formatMegabytes } from "./xrayChecks.js";

const PASSED = ["Format accepted", "File opens correctly", "Size and resolution within limits"];

function Thumb({ preview, kind }) {
  if (kind === "format" || kind === "damaged") {
    const Icon = kind === "format" ? FileX : CircleAlert;
    return (
      <div className="mc-thumb mc-thumb--error">
        <Icon {...MEDIUM_ICON} />
      </div>
    );
  }
  return (
    <div className="mc-thumb">
      {preview && <img src={preview} alt="" className="thumb-img" />}
    </div>
  );
}

function Checks({ waiting }) {
  // While validating, the last check is still running on the server (XR-05).
  const done = waiting ? PASSED.slice(0, 2) : PASSED;
  return (
    <ul className="mc-checks">
      {done.map((text) => (
        <li className="ok" key={text}>
          <Check {...SMALL_ICON} />
          {text}
        </li>
      ))}
      {waiting && (
        <li className="wait">
          <span className="mc-spinner check-spinner" aria-hidden="true" />
          {waiting}
        </li>
      )}
    </ul>
  );
}

function Details({ upload }) {
  const { phase, file, check, sent, total, problem } = upload;
  if (phase === "rejected") return <span className="mc-error">{problem}</span>;
  if (phase === "checking") return <Checks waiting="Checking the file" />;
  if (phase === "validating") return <Checks waiting="Checking size and resolution" />;
  if (phase === "uploading") {
    const percent = Math.round((sent / total) * 100);
    const sentMb = formatMegabytes(sent).replace(" MB", "");
    return (
      <>
        <span className="cap">
          {`Uploading · ${sentMb} of ${formatMegabytes(total)} · ${percent}%`}
        </span>
        <div
          className="mc-progress"
          role="progressbar"
          aria-label="Upload progress"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
      </>
    );
  }
  return (
    <>
      <span className="cap">
        {`${check.format} · ${formatMegabytes(file.size)} · ${check.width} × ${check.height} px`}
      </span>
      <Checks />
    </>
  );
}

function Action({ upload, onChooseAnother }) {
  if (upload.phase === "rejected") {
    return (
      <button
        className="mc-btn mc-btn--secondary mc-btn--sm"
        type="button"
        onClick={onChooseAnother}
      >
        Choose another
      </button>
    );
  }
  if (upload.phase === "uploading") {
    return (
      <button className="mc-btn mc-btn--secondary mc-btn--sm" type="button" onClick={upload.cancel}>
        Cancel
      </button>
    );
  }
  if (upload.phase === "validating") return <Badge tone="info" label="Validating" />;
  if (upload.phase === "checking") return null;
  return (
    <button
      className="mc-btn mc-btn--ghost mc-btn--icon"
      type="button"
      aria-label="Remove file"
      onClick={upload.clear}
    >
      <X {...SMALL_ICON} />
    </button>
  );
}

export default function FileRow({ upload, onChooseAnother }) {
  const rejected = upload.phase === "rejected";
  return (
    <div className="mc-filerow" data-state={rejected ? "error" : undefined}>
      <Thumb preview={upload.preview} kind={rejected ? upload.kind : null} />
      <div className="meta">
        <span className="fname">{upload.file.name}</span>
        <Details upload={upload} />
      </div>
      <Action upload={upload} onChooseAnother={onChooseAnother} />
    </div>
  );
}
