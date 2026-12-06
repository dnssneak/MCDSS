// Overview tab of the patient page (PT-08): the latest clinical record (UC-06), the chest X-ray
// card (its latest X-ray comes with uploads, UC-07), "Add to this patient" and the details.
import { ClipboardList } from "lucide-react";
import { Link } from "react-router";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { formatDateTime } from "../../lib/formatDate.js";
import LatestRecordCard from "../clinical-records/LatestRecordCard.jsx";
import { NoXRays } from "./NoPatientData.jsx";
import { patientLink } from "./patientLink.js";

export default function OverviewTab({ patient, onSelectTab }) {
  const { user } = useAuth();
  return (
    <div className="split">
      <div className="stack-6">
        <LatestRecordCard patient={patient} onShowAll={() => onSelectTab("records")} />
        <NoXRays patient={patient} />
      </div>
      <div className="stack-6">
        {can(user, "ADD_CLINICAL_RECORDS") && (
          <div className="mc-card">
            <div className="mc-card__head">
              <h3>Add to this patient</h3>
            </div>
            <div className="mc-card__body stack-2">
              <Link
                className="mc-btn mc-btn--secondary mc-btn--block"
                {...patientLink(patient, "/clinical-records/new")}
              >
                <ClipboardList {...SMALL_ICON} />
                Add clinical record
              </Link>
            </div>
          </div>
        )}
        <PatientDetails patient={patient} />
      </div>
    </div>
  );
}

function PatientDetails({ patient }) {
  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Patient details</h3>
      </div>
      <div className="mc-card__body">
        <dl className="mc-dl">
          <dt>Name</dt>
          <dd>{patient.patient_name}</dd>
          <dt>Patient ID</dt>
          <dd className="mono">{patient.display_id}</dd>
          <dt>Age</dt>
          <dd>{`${patient.age} ${patient.age === 1 ? "year" : "years"}`}</dd>
          <dt>Gender</dt>
          <dd>{patient.gender}</dd>
          <dt>Added by</dt>
          <dd>{patient.added_by}</dd>
          <dt>Added</dt>
          <dd>{formatDateTime(new Date(patient.created_at))}</dd>
        </dl>
      </div>
    </div>
  );
}
