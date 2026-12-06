// Overview tab of the patient page (PT-08). The latest clinical record and chest X-ray are shown
// once records (UC-06) and uploads (UC-07) exist; until then their cards show the empty states.
import { formatDateTime } from "../../lib/formatDate.js";
import { NoRecords, NoXRays } from "./NoPatientData.jsx";

export default function OverviewTab({ patient }) {
  return (
    <div className="split">
      <div className="stack-6">
        <NoRecords patient={patient} />
        <NoXRays patient={patient} />
      </div>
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
    </div>
  );
}
