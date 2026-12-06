// An unknown XR- ID for this patient, or an X-ray that was deleted (an approved XR-16 request).
// Built like PT-09 Patient not found.
import { CircleAlert } from "lucide-react";
import { Link } from "react-router";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { patientLink } from "../patients/patientLink.js";

export default function XrayNotFound({ patient, xrayId }) {
  return (
    <div className="mc-card">
      <EmptyState
        icon={CircleAlert}
        title="Chest X-ray not found"
        link={
          <Link
            className="mc-btn mc-btn--secondary mc-btn--sm"
            {...patientLink(patient, "", "xrays")}
          >
            Back to chest X-rays
          </Link>
        }
      >
        {`${patient.patient_name} has no chest X-ray with the ID `}
        <span className="nowrap">{xrayId}</span>
        {", or it was deleted."}
      </EmptyState>
    </div>
  );
}
