// CL-06 Clinical record details. "Edit record" opens the form with the saved values (D21), for
// users who may add clinical records.
import { Pencil } from "lucide-react";
import { Link } from "react-router";
import Drawer from "../../components/ui/Drawer.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { formatDateTime } from "../../lib/formatDate.js";
import { patientLink } from "../patients/patientLink.js";
import { LABS, VITALS, formatValue } from "./recordFields.js";

function Values({ fields, record }) {
  return (
    <dl className="mc-dl">
      {fields.map((field) => (
        <Value
          key={field.name}
          label={field.label}
          value={formatValue(field, record[field.name])}
        />
      ))}
    </dl>
  );
}

function Value({ label, value }) {
  return (
    <>
      <dt>{label}</dt>
      <dd className="num">{value}</dd>
    </>
  );
}

function Section({ title, children }) {
  return (
    <section className="stack-2">
      <h3 className="ov">{title}</h3>
      {children}
    </section>
  );
}

export default function RecordDrawer({ patient, record, canEdit, onClose }) {
  const labs = LABS.filter(({ name }) => record[name] != null);
  return (
    <Drawer
      label={
        <>
          {"Clinical record · "}
          <span className="mono drawer__id">{record.display_id}</span>
        </>
      }
      title={formatDateTime(new Date(record.recorded_at))}
      meta={record.added_by && `Added by ${record.added_by}`}
      onClose={onClose}
      actions={
        <>
          <button className="mc-btn mc-btn--secondary" type="button" onClick={onClose}>
            Close
          </button>
          {canEdit && (
            <Link
              className="mc-btn mc-btn--primary"
              {...patientLink(patient, `/clinical-records/${record.display_id}/edit`)}
            >
              <Pencil {...SMALL_ICON} />
              Edit record
            </Link>
          )}
        </>
      }
    >
      <Section title="Vital signs">
        <Values fields={VITALS} record={record} />
      </Section>
      <Section title="Symptoms">
        <p className="small">{record.symptoms}</p>
      </Section>
      <Section title="Smoking status">
        <p className="small">{record.smoking_status}</p>
      </Section>
      {(labs.length > 0 || record.other_results) && (
        <Section title="Lab results">
          {labs.length > 0 && <Values fields={labs} record={record} />}
          {record.other_results && <p className="small">{record.other_results}</p>}
        </Section>
      )}
      {record.medical_history && (
        <Section title="Medical history">
          <p className="small">{record.medical_history}</p>
        </Section>
      )}
    </Drawer>
  );
}
