// Added by radiologists (AD-01): the latest patients, clinical records and chest X-rays.
import { formatShortDateTime } from "../../lib/formatDate.js";
import TableCard from "./TableCard.jsx";

const ADDED = {
  ADDED_PATIENT: "Patient",
  ADDED_CLINICAL_RECORD: "Clinical record",
  UPLOADED_CHEST_XRAY: "Chest X-ray",
};

export default function AdditionsTable({ additions }) {
  return (
    <TableCard
      title="Added by radiologists"
      link={{ to: "/admin/activity-log", label: "Activity log" }}
      columns={["Time", "Radiologist", "Added", "Patient"]}
      emptyText="Nothing added yet"
    >
      {additions.map((addition) => (
        <tr key={addition.log_id}>
          <td className="id">{formatShortDateTime(new Date(addition.time))}</td>
          <td>{addition.full_name}</td>
          <td>
            {ADDED[addition.action]}
            {addition.action === "UPLOADED_CHEST_XRAY" && (
              <>
                {" "}
                <span className="mono">{addition.display_id}</span>
              </>
            )}
          </td>
          <td className="name">{addition.patient_name}</td>
        </tr>
      ))}
    </TableCard>
  );
}
