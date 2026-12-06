// Patient header (PatientHead board, PT-08): the patient's name, ID and details, and the
// actions for the user's role.
import { getInitials } from "../../lib/getInitials.js";
import { formatDate } from "../../lib/formatDate.js";

export default function PatientHeader({ patient, children }) {
  return (
    <div className="phead">
      <div className="id">
        <span className="av" aria-hidden="true">
          {getInitials(patient.patient_name)}
        </span>
        <div>
          <h1>{patient.patient_name}</h1>
          <div className="meta">
            <span className="mono">{patient.display_id}</span>
            <span>{`${patient.age} ${patient.age === 1 ? "year" : "years"}`}</span>
            <span>{patient.gender}</span>
            <span>
              {`Added ${formatDate(new Date(patient.created_at))} by ${patient.added_by}`}
            </span>
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
