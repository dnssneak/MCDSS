// One page of patients (PT-01). The Head Radiologist also sees who added each one (UC-05).
import { Link } from "react-router";
import { isHead } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import { formatDate } from "../../lib/formatDate.js";
import { patientLink } from "./patientLink.js";

export default function PatientTable({
  patients,
  total,
  page,
  page_size: size,
  sortedByName,
  onSortByName,
  onPageChange,
}) {
  const { user } = useAuth();
  const showAddedBy = isHead(user);
  const first = (page - 1) * size + 1;
  const last = first + patients.length - 1;
  const button = "mc-btn mc-btn--secondary mc-btn--sm";
  return (
    <>
      <div className="mc-table-scroll">
        <table className="mc-table">
          <thead>
            <tr>
              <th aria-sort={sortedByName ? "ascending" : undefined}>
                <button type="button" onClick={onSortByName}>
                  Patient
                </button>
              </th>
              <th>Patient ID</th>
              <th>Age</th>
              <th>Gender</th>
              <th>Chest X-rays</th>
              <th>Clinical records</th>
              {showAddedBy && <th>Added by</th>}
              <th>Added</th>
              <th className="actions">
                <span className="mc-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {patients.map((patient) => (
              <tr key={patient.patient_id}>
                <td className="name">{patient.patient_name}</td>
                <td className="id">{patient.display_id}</td>
                <td className="num">{patient.age}</td>
                <td>{patient.gender}</td>
                <td className="num">{patient.xray_count}</td>
                <td className="num">{patient.record_count}</td>
                {showAddedBy && <td>{patient.added_by}</td>}
                <td>{formatDate(new Date(patient.created_at))}</td>
                <td className="actions">
                  <Link
                    className="mc-btn mc-btn--ghost mc-btn--sm"
                    {...patientLink(patient)}
                    aria-label={`Open ${patient.patient_name}`}
                  >
                    Open
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mc-pager">
        <span>{`Showing ${first} to ${last} of ${total}`}</span>
        <div className="mc-row">
          <button
            className={button}
            type="button"
            disabled={page === 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          <button
            className={button}
            type="button"
            disabled={last >= total}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}
