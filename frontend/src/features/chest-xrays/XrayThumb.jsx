// A small preview of an uploaded X-ray (XR-01, PT-08), made by the API from the stored image.
import { Image } from "lucide-react";
import { useCallback } from "react";
import { getXrayThumbnail } from "../../api/chestXrays.js";
import { MEDIUM_ICON } from "../../components/ui/iconProps.js";
import useImage from "./useImage.js";

export default function XrayThumb({ patientId, xrayId, className = "" }) {
  const load = useCallback(() => getXrayThumbnail(patientId, xrayId), [patientId, xrayId]);
  const { url, failed } = useImage(load);
  return (
    <div className={`xray-thumb ${className}`}>
      {url && <img src={url} alt="" />}
      {failed && <Image {...MEDIUM_ICON} className="mc-icon md xray-thumb__icon" />}
    </div>
  );
}
