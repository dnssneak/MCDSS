// "Latest clinical record" on the patient's Overview tab (PT-08), or CL-02 when there is none.
import { formatDateTime } from "../../lib/formatDate.js";
import { NoRecords } from "../patients/NoPatientData.jsx";
import { LABS, VITALS, formatValue } from "./recordFields.js";
import useRecords from "./useRecords.js";

function Reading({ label, value, unit, text = false }) {
  return (
    <div>
      <span className="cap">{label}</span>
      <div className={text ? "reading reading--text" : "reading"}>
        {value} {unit && <span className="cap">{unit}</span>}
      </div>
    </div>
  );
}

export default function LatestRecordCard({ patient, onShowAll }) {
  const { data: records, canView, canAdd } = useRecords(patient);
  if (!canView || !records) return null;
  const [latest] = records;
  if (!latest) return <NoRecords patient={patient} canAdd={canAdd} />;
  const labs = LABS.filter(({ name }) => latest[name] != null)
    .map((field) => `${field.label} ${formatValue(field, latest[field.name])}`)
    .join(", ");

  return (
    <div className="mc-card">
      <div className="mc-card__head">
        <h3>Latest clinical record</h3>
        <span className="cap">{formatDateTime(new Date(latest.recorded_at))}</span>
      </div>
      <div className="mc-card__body stack-4">
        <div className="cols3">
          {VITALS.map((field) => (
            <Reading
              key={field.name}
              label={field.label}
              value={formatValue(field, latest[field.name], false)}
              unit={latest[field.name] == null ? "" : field.unit}
            />
          ))}
          <Reading label="Smoking status" value={latest.smoking_status} text />
        </div>
        <dl className="mc-dl">
          <dt>Symptoms</dt>
          <dd>{latest.symptoms}</dd>
          {labs && (
            <>
              <dt>Lab results</dt>
              <dd>{labs}</dd>
            </>
          )}
        </dl>
        <button
          className="mc-btn mc-btn--ghost mc-btn--sm self-start"
          type="button"
          onClick={onShowAll}
        >
          All clinical records
        </button>
      </div>
    </div>
  );
}
