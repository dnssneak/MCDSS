// CL-02 No clinical records and XR-02 No chest X-rays, on the patient's tabs. Their Add clinical
// record and Upload chest X-ray buttons show only for users with the permission.
import { ClipboardList, Image } from "lucide-react";
import { Link } from "react-router";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { patientLink } from "./patientLink.js";

export function AddRecordLink({ patient, tone = "primary" }) {
  return (
    <Link
      className={`mc-btn mc-btn--${tone} mc-btn--sm`}
      {...patientLink(patient, "/clinical-records/new")}
    >
      Add clinical record
    </Link>
  );
}

export function NoRecords({ patient, canAdd }) {
  return (
    <div className="mc-card">
      <EmptyState
        icon={ClipboardList}
        title="No clinical records"
        link={canAdd && <AddRecordLink patient={patient} />}
      >
        {`Record symptoms, vital signs and history for ${patient.patient_name}.`}
      </EmptyState>
    </div>
  );
}

export function UploadLink({ patient, tone = "primary", block = false, children }) {
  return (
    <Link
      className={`mc-btn mc-btn--${tone} ${block ? "mc-btn--block" : "mc-btn--sm"}`}
      {...patientLink(patient, "/chest-xrays/new")}
    >
      {children ?? "Upload chest X-ray"}
    </Link>
  );
}

export function NoXRays({ patient }) {
  const { user } = useAuth();
  return (
    <div className="mc-card">
      <EmptyState
        icon={Image}
        title="No chest X-rays"
        link={can(user, "UPLOAD_CHEST_XRAYS") && <UploadLink patient={patient} />}
      >
        {`Upload a chest X-ray for ${patient.patient_name}.`}
      </EmptyState>
    </div>
  );
}
