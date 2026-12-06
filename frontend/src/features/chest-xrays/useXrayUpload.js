// The steps of one upload (figure 5.6, X-Ray Acquisition): choose a file and check it (XR-03),
// upload it (XR-04), wait while the server checks it (XR-05), then saved (XR-11), rejected
// (XR-06 to XR-09, "re-upload required" in figure 5.4.6) or failed (XR-10).
import { useEffect, useRef, useState } from "react";
import { uploadChestXray } from "../../api/chestXrays.js";
import { checkFile } from "./xrayChecks.js";

// The server's rejection codes, and which XR-06 to XR-09 look each one has.
const REJECTIONS = {
  UNSUPPORTED_FORMAT: "format",
  FILE_TOO_LARGE: "image",
  DAMAGED_FILE: "damaged",
  RESOLUTION_TOO_LOW: "image",
};

const EMPTY = { phase: "empty" };

export default function useXrayUpload(displayId, onSaved) {
  const [state, setState] = useState(EMPTY);
  const [preview, setPreview] = useState(null);
  const cancelUpload = useRef(null);
  const chosen = useRef(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  useEffect(() => () => cancelUpload.current?.abort(), []);

  async function choose(file) {
    chosen.current = file;
    setPreview(URL.createObjectURL(file));
    setState({ phase: "checking", file });
    const check = await checkFile(file);
    if (chosen.current !== file) return; // another file was chosen meanwhile
    setState(
      check.problem
        ? { phase: "rejected", file, problem: check.problem, kind: check.kind }
        : { phase: "ready", file, check },
    );
  }

  function clear() {
    chosen.current = null;
    setPreview(null);
    setState(EMPTY);
  }

  async function upload() {
    const { file, check } = state;
    const controller = new AbortController();
    cancelUpload.current = controller;
    let sent = 0;
    setState({ phase: "uploading", file, check, sent, total: file.size });
    try {
      const xray = await uploadChestXray(displayId, file, {
        signal: controller.signal,
        onProgress: (loaded, total) => {
          sent = loaded;
          setState({ phase: "uploading", file, check, sent: loaded, total });
        },
        onSent: () => setState({ phase: "validating", file, check }),
      });
      onSaved(xray);
    } catch (error) {
      const kind = REJECTIONS[error.code];
      if (error.code === "CANCELLED") setState({ phase: "ready", file, check });
      else if (kind) setState({ phase: "rejected", file, problem: error.message, kind });
      else setState({ phase: "failed", file, check, failure: describeFailure(error, sent, file) });
    } finally {
      cancelUpload.current = null;
    }
  }

  return { ...state, preview, choose, clear, upload, cancel: () => cancelUpload.current?.abort() };
}

// XR-10: what stopped the upload. Nothing is kept on the server in either case.
function describeFailure(error, sent, file) {
  if (error.code !== "NO_CONNECTION") return error.message;
  const percent = Math.round((sent / file.size) * 100);
  return `The connection dropped at ${Math.min(percent, 100)}%. Nothing was saved. Try again.`;
}
