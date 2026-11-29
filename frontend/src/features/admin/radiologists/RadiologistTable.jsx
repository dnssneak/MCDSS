// Table of radiologists (AD-09).
import { Link } from "react-router";
import StatusBadge from "../../../components/ui/StatusBadge.jsx";
import { formatDateTime } from "../../../lib/formatDate.js";

export default function RadiologistTable({ radiologists }) {
  const count = radiologists.length;
  return (
    <>
      <div className="mc-table-scroll">
        <table className="mc-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Patients</th>
              <th>Last active</th>
              <th>Status</th>
              <th className="actions">
                <span className="mc-sr">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {radiologists.map((radiologist) => (
              <tr key={radiologist.user_id}>
                <td className="name">{radiologist.full_name}</td>
                <td>{radiologist.email}</td>
                <td className="num">{radiologist.patient_count}</td>
                <td>
                  {radiologist.last_active
                    ? formatDateTime(new Date(radiologist.last_active))
                    : "Never"}
                </td>
                <td>
                  <StatusBadge status={radiologist.account_status} />
                </td>
                <td className="actions">
                  <Link
                    className="mc-btn mc-btn--ghost mc-btn--sm"
                    to={`/admin/radiologists/${radiologist.user_id}`}
                    aria-label={`View ${radiologist.full_name}`}
                  >
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mc-pager">
        <span>{`${count} ${count === 1 ? "radiologist" : "radiologists"}`}</span>
      </div>
    </>
  );
}
