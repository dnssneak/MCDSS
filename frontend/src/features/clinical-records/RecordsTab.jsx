// CL-01 Clinical records tab, CL-02 when there are none, and the CL-06 panel. The CL-01 note
// that records cannot be edited is left out: they can (DECISIONS.md, 29 Nov 2026).
import { ClipboardList, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import EmptyState from "../../components/ui/EmptyState.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { NoRecords } from "../patients/NoPatientData.jsx";
import { patientLink } from "../patients/patientLink.js";
import RecordDrawer from "./RecordDrawer.jsx";
import RecordTable from "./RecordTable.jsx";
import useRecords from "./useRecords.js";

export default function RecordsTab({ patient }) {
  const { data: records, error, loading, reload, canView, canAdd } = useRecords(patient);
  const [selected, setSelected] = useState(null);

  if (!canView) {
    return (
      <div className="mc-card">
        <EmptyState icon={ClipboardList} title="Clinical records">
          Viewing clinical records is not enabled for your account.
        </EmptyState>
      </div>
    );
  }
  if (records?.length === 0) return <NoRecords patient={patient} canAdd={canAdd} />;

  return (
    <div className="mc-card" aria-busy={loading}>
      <div className="mc-card__head">
        <h3>Clinical records</h3>
        {canAdd && (
          <Link
            className="mc-btn mc-btn--primary mc-btn--sm"
            {...patientLink(patient, "/clinical-records/new")}
          >
            <Plus {...SMALL_ICON} />
            Add clinical record
          </Link>
        )}
      </div>
      {loading && <TopLoader />}
      {error && <LoadError error={error} onRetry={reload} />}
      {records && <RecordTable records={records} onSelect={setSelected} />}
      {selected && (
        <RecordDrawer
          patient={patient}
          record={selected}
          canEdit={canAdd}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
