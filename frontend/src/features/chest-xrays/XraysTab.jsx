// XR-01 Chest X-rays tab, or XR-02 when there are none (UC-07, getPatientScans() in figure
// 5.4.6). Upload chest X-ray shows only with the permission.
import { Image, Upload } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { NoXRays, UploadLink } from "../patients/NoPatientData.jsx";
import XrayCard from "./XrayCard.jsx";
import useXrays from "./useXrays.js";

export default function XraysTab({ patient }) {
  const { data: xrays, error, loading, reload, canView, canUpload } = useXrays(patient);

  if (!canView) {
    return (
      <div className="mc-card">
        <EmptyState icon={Image} title="Chest X-rays">
          Viewing chest X-rays is not enabled for your account.
        </EmptyState>
      </div>
    );
  }
  if (xrays?.length === 0) return <NoXRays patient={patient} />;

  return (
    <div className="stack-4" aria-busy={loading}>
      <div className="between">
        <h3 className="subsection-title">Chest X-rays</h3>
        {canUpload && (
          <UploadLink patient={patient}>
            <Upload {...SMALL_ICON} />
            Upload chest X-ray
          </UploadLink>
        )}
      </div>
      {loading && <TopLoader />}
      {error && <LoadError error={error} onRetry={reload} />}
      {xrays && (
        <div className="thumbgrid">
          {xrays.map((xray) => (
            <XrayCard key={xray.xray_id} patient={patient} xray={xray} />
          ))}
        </div>
      )}
    </div>
  );
}
