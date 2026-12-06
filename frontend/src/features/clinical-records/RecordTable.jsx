// Table of a patient's clinical records, newest first (CL-01).
import { formatDateTime } from "../../lib/formatDate.js";
import { VITALS, formatValue } from "./recordFields.js";

const [TEMPERATURE, HEART_RATE, BLOOD_PRESSURE, , SPO2] = VITALS;

export default function RecordTable({ records, onSelect }) {
  return (
    <div className="mc-table-scroll">
      <table className="mc-table records-table">
        <thead>
          <tr>
            <th>Recorded</th>
            <th>Record ID</th>
            <th>Temp</th>
            <th>HR</th>
            <th>BP</th>
            <th>SpO₂</th>
            <th>Main symptoms</th>
            <th>Added by</th>
            <th className="actions">
              <span className="mc-sr">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.record_id}>
              <td>{formatDateTime(new Date(record.recorded_at))}</td>
              <td className="id">{record.display_id}</td>
              <td className="num">{formatValue(TEMPERATURE, record.temperature)}</td>
              <td className="num">{formatValue(HEART_RATE, record.heart_rate)}</td>
              <td className="num">{formatValue(BLOOD_PRESSURE, record.blood_pressure, false)}</td>
              <td className="num">{formatValue(SPO2, record.spo2)}</td>
              <td className="symptoms">{record.symptoms}</td>
              <td>{record.added_by ?? "—"}</td>
              <td className="actions">
                <button
                  className="mc-btn mc-btn--ghost mc-btn--sm"
                  type="button"
                  aria-label={`View ${record.display_id}`}
                  onClick={() => onSelect(record)}
                >
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
