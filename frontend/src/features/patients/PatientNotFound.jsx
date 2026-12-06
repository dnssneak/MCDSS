// PT-09 Patient not found: an unknown ID, or a patient who was deleted.
import { CircleAlert } from "lucide-react";
import { Link } from "react-router";
import EmptyState from "../../components/ui/EmptyState.jsx";

export default function PatientNotFound({ displayId }) {
  return (
    <div className="mc-card">
      <EmptyState
        icon={CircleAlert}
        title="Patient not found"
        link={
          <Link className="mc-btn mc-btn--secondary mc-btn--sm" to="/patients">
            Back to patients
          </Link>
        }
      >
        {`No patient has the ID ${displayId}, or it was deleted.`}
      </EmptyState>
    </div>
  );
}
