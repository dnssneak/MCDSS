// The XR-03 drop zone, and its look while a file is dragged over it. One file at a time: if
// several are dropped, the first is used. "choose a file" opens the picker given in inputId.
import { Upload } from "lucide-react";
import { useState } from "react";
import { MEDIUM_ICON } from "../../components/ui/iconProps.js";
import { LIMITS, MAX_MEGABYTES } from "./xrayChecks.js";

export default function DropZone({ inputId, disabled, onFile }) {
  const [dragging, setDragging] = useState(false);

  function handleDragOver(event) {
    event.preventDefault();
    event.dataTransfer.dropEffect = disabled ? "none" : "copy";
    if (!disabled) setDragging(true);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    const [file] = event.dataTransfer.files;
    if (file && !disabled) onFile(file);
  }

  return (
    <div
      className="mc-drop"
      data-state={dragging ? "dragging" : undefined}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <Upload {...MEDIUM_ICON} className="mc-icon md muted" />
      {dragging ? (
        <>
          <span className="t">Drop to add this chest X-ray</span>
          <span className="c">{`PNG or JPEG · up to ${MAX_MEGABYTES} MB`}</span>
        </>
      ) : (
        <>
          <span className="t">
            Drag a chest X-ray here, or{" "}
            <label htmlFor={inputId} className="mc-link drop-link" aria-disabled={disabled}>
              choose a file
            </label>
          </span>
          <span className="c">{`${LIMITS} · one image at a time`}</span>
        </>
      )}
    </div>
  );
}
