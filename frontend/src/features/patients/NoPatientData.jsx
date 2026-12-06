// CL-02 No clinical records and XR-02 No chest X-rays, on the patient's tabs. Add clinical
// record shows for users who may add records; the upload button comes with chest X-ray upload
// (UC-07).
import { ClipboardList, Image } from "lucide-react";
import { Link } from "react-router";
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

export function NoXRays({ patient }) {
  return (
    <div className="mc-card">
      <EmptyState icon={Image} title="No chest X-rays">
        {`Upload a chest X-ray for ${patient.patient_name}.`}
      </EmptyState>
    </div>
  );
}
