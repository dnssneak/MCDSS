// The card of XR-03: drop zone, the chosen file, the wrong-patient note, and XR-10 when the
// upload did not finish. Saving shows the XR-11 toast and opens the patient's Chest X-rays tab.
import { useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useUnsavedChanges } from "../../components/layout/UnsavedChanges.jsx";
import Alert from "../../components/ui/Alert.jsx";
import { useToast } from "../../components/ui/Toast.jsx";
import { patientLink } from "../patients/patientLink.js";
import DropZone from "./DropZone.jsx";
import FileRow from "./FileRow.jsx";
import useXrayUpload from "./useXrayUpload.js";

const INPUT_ID = "xray-file";

export default function UploadForm({ patient }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const input = useRef(null);
  const back = patientLink(patient, "", "xrays");
  const upload = useXrayUpload(patient.display_id, (xray) => {
    // Some browsers report "all sent" together with the reply, so the page may not have
    // re-rendered since "uploading": let go of GL-08 before moving on.
    releaseUnsaved();
    showToast(
      "Chest X-ray uploaded and validated",
      `${xray.display_id} for ${patient.patient_name}`,
    );
    navigate(back.to, { replace: true, state: back.state });
  });
  const sending = upload.phase === "uploading" || upload.phase === "validating";
  // A chosen file not yet sent, or one being sent, would be lost by leaving. Once the server is
  // checking it (XR-05), it has arrived and leaving loses nothing.
  const releaseUnsaved = useUnsavedChanges(["ready", "uploading", "failed"].includes(upload.phase));

  function handlePick(event) {
    const [file] = event.target.files;
    event.target.value = ""; // so the same file can be chosen again
    if (file) upload.choose(file);
  }

  return (
    <div className="mc-card">
      <div className="mc-card__body stack-4">
        {/* Before the drop zone, so its focus ring can show on "choose a file". */}
        <input
          id={INPUT_ID}
          ref={input}
          type="file"
          accept="image/png,image/jpeg"
          className="mc-sr"
          disabled={sending}
          onChange={handlePick}
        />
        <DropZone inputId={INPUT_ID} disabled={sending} onFile={upload.choose} />
        {upload.phase === "failed" ? (
          <>
            <Alert title="Upload did not finish">{upload.failure}</Alert>
            <div className="mc-row end">
              <button
                className="mc-btn mc-btn--primary mc-btn--sm"
                type="button"
                onClick={upload.upload}
              >
                Retry upload
              </button>
            </div>
          </>
        ) : (
          upload.file && <FileRow upload={upload} onChooseAnother={() => input.current.click()} />
        )}
        <p className="cap">
          {`Check that the image belongs to ${patient.patient_name} before uploading. Uploads to ` +
            "the wrong patient need Head Radiologist approval to remove."}
        </p>
      </div>
      <div className="mc-card__foot">
        {sending ? (
          <button className="mc-btn mc-btn--secondary" type="button" disabled>
            Cancel
          </button>
        ) : (
          <Link className="mc-btn mc-btn--secondary" {...back}>
            Cancel
          </Link>
        )}
        <button
          className="mc-btn mc-btn--primary"
          type="button"
          disabled={upload.phase !== "ready"}
          onClick={upload.upload}
        >
          Upload chest X-ray
        </button>
      </div>
    </div>
  );
}
