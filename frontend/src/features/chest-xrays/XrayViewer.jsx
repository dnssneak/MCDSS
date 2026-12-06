// The XR-12 viewer: zoom in, zoom out, fit and full screen on the dark background, and XR-13
// when the image does not load. No brightness or contrast controls (not in this version).
import { CircleAlert, Maximize, Minimize, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useRef } from "react";
import { getXrayImage } from "../../api/chestXrays.js";
import { MEDIUM_ICON, SMALL_ICON } from "../../components/ui/iconProps.js";
import { formatDateTime } from "../../lib/formatDate.js";
import useFullScreen from "./useFullScreen.js";
import useImage from "./useImage.js";
import useZoom from "./useZoom.js";

function CouldNotLoad({ xray, onRetry }) {
  return (
    <div className="viewer-message" role="alert">
      <CircleAlert {...MEDIUM_ICON} />
      <b>Image could not load</b>
      <span>{`${xray.display_id} is stored, but it did not download.`}</span>
      <button className="mc-btn mc-btn--secondary mc-btn--sm" type="button" onClick={onRetry}>
        Retry
      </button>
    </div>
  );
}

export default function XrayViewer({ patient, xray }) {
  const viewer = useRef(null);
  const box = useRef(null);
  const load = useCallback(
    () => getXrayImage(patient.display_id, xray.display_id),
    [patient.display_id, xray.display_id],
  );
  const image = useImage(load);
  const zoom = useZoom(box, image.url);
  const fullScreen = useFullScreen(viewer);

  const ready = Boolean(image.url);
  const uploaded = formatDateTime(new Date(xray.uploaded_at)).replace(",", "");
  const ScreenIcon = fullScreen.on ? Minimize : Maximize;
  return (
    <div className={fullScreen.filled ? "mc-viewer mc-viewer--filled" : "mc-viewer"} ref={viewer}>
      <div className="viewer-tools" role="toolbar" aria-label="Viewer">
        <button type="button" disabled={!ready} onClick={zoom.zoomIn}>
          <ZoomIn {...SMALL_ICON} />
          Zoom in
        </button>
        <button type="button" disabled={!ready} onClick={zoom.zoomOut}>
          <ZoomOut {...SMALL_ICON} />
          Zoom out
        </button>
        <button type="button" disabled={!ready} aria-pressed={zoom.fit} onClick={zoom.fitToBox}>
          Fit
        </button>
        <button type="button" aria-pressed={fullScreen.on} onClick={fullScreen.toggle}>
          <ScreenIcon {...SMALL_ICON} />
          {fullScreen.on ? "Exit full screen" : "Full screen"}
        </button>
        {ready && (
          <span className="zoom" aria-live="polite">
            {zoom.fit ? `Fit · ${zoom.percent}%` : `${zoom.percent}%`}
          </span>
        )}
      </div>
      <div className="mc-viewer__img viewer-canvas" ref={box}>
        {image.failed && <CouldNotLoad xray={xray} onRetry={image.retry} />}
        {image.loading && <span className="mc-spinner viewer-spinner" aria-label="Loading image" />}
        {ready && (
          <img
            src={image.url}
            alt={`Chest X-ray ${xray.display_id} of ${patient.patient_name}`}
            className="viewer-image"
            style={zoom.size ?? { visibility: "hidden" }}
            onLoad={zoom.onLoad}
          />
        )}
      </div>
      <div className="mc-viewer__meta">
        <span>
          <b>{patient.patient_name}</b>
          {` · ${patient.display_id}`}
        </span>
        <span>{`${xray.display_id} · ${uploaded}`}</span>
      </div>
    </div>
  );
}
