// CL-02 No clinical records and XR-02 No chest X-rays, on the patient's tabs. Their add and
// upload buttons come with clinical records (UC-06) and chest X-ray upload (UC-07).
import { ClipboardList, Image } from "lucide-react";
import EmptyState from "../../components/ui/EmptyState.jsx";

export function NoRecords({ patient }) {
  return (
    <div className="mc-card">
      <EmptyState icon={ClipboardList} title="No clinical records">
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
