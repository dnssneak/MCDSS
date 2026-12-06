// Recently added patients (RD-01). Only shown when there are patients.
import { Link } from "react-router";
import { formatDate } from "../../lib/formatDate.js";
import { patientLink } from "../patients/patientLink.js";
import TableCard from "./TableCard.jsx";

export default function RecentPatientsTable({ patients }) {
  return (
    <TableCard
      title="Recently added patients"
      link={{ to: "/patients", label: "All patients" }}
      columns={["Patient", "ID", "Age", "Gender", "Added"]}
    >
      {patients.map((patient) => (
        <tr key={patient.patient_id}>
          <td className="name">
            <Link {...patientLink(patient)}>{patient.patient_name}</Link>
          </td>
          <td className="id">{patient.display_id}</td>
          <td className="num">{patient.age}</td>
          <td>{patient.gender}</td>
          <td>{formatDate(new Date(patient.created_at))}</td>
        </tr>
      ))}
    </TableCard>
  );
}
