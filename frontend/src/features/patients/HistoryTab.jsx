// History tab (PT-15), from the patient's activity log entries (DECISIONS.md, 6 Dec 2026), and
// PT-16 while "Patient added" is the only entry.
import { ClipboardList, History, Image, Pencil, Plus } from "lucide-react";
import { useCallback, useState } from "react";
import { getPatientHistory } from "../../api/patients.js";
import EmptyState from "../../components/ui/EmptyState.jsx";
import LoadError from "../../components/ui/LoadError.jsx";
import TopLoader from "../../components/ui/TopLoader.jsx";
import { SMALL_ICON } from "../../components/ui/iconProps.js";
import { can } from "../../auth/roles.js";
import useAuth from "../../auth/useAuth.js";
import useLoad from "../../hooks/useLoad.js";
import { AddRecordLink } from "./NoPatientData.jsx";
import { formatDateTime } from "../../lib/formatDate.js";

const EVENTS = {
  ADDED_PATIENT: { label: "Patient added", icon: Plus, group: "" },
  EDITED_PATIENT: { label: "Patient edited", icon: Pencil, group: "changes" },
  ADDED_CLINICAL_RECORD: { label: "Clinical record added", icon: ClipboardList, group: "records" },
  EDITED_CLINICAL_RECORD: { label: "Clinical record edited", icon: Pencil, group: "records" },
  UPLOADED_CHEST_XRAY: { label: "Chest X-ray uploaded", icon: Image, group: "xrays" },
  APPROVED_CHANGE_REQUEST: { label: "Record changed", icon: Pencil, group: "changes" },
};

export default function HistoryTab({ patient }) {
  const { display_id: displayId } = patient;
  const load = useCallback(() => getPatientHistory(displayId), [displayId]);
  const { data, error, loading, reload } = useLoad(load);
  const { user } = useAuth();
  if (data?.every((event) => event.action === "ADDED_PATIENT")) {
    return (
      <div className="mc-card">
        <EmptyState
          icon={History}
          title="No history yet"
          link={
            can(user, "ADD_CLINICAL_RECORDS") && (
              <AddRecordLink patient={patient} tone="secondary" />
            )
          }
        >
          Clinical records and chest X-rays for this patient will be listed here by date.
        </EmptyState>
      </div>
    );
  }
  return <Timeline events={data ?? []} error={error} loading={loading} onRetry={reload} />;
}

function Timeline({ events: all, error, loading, onRetry }) {
  const [show, setShow] = useState("");
  const events = all.filter((event) => !show || EVENTS[event.action].group === show);
  return (
    <div className="mc-card" aria-busy={loading}>
      <div className="mc-toolbar">
        <h3>History</h3>
        <span className="grow" />
        <select
          className="mc-select mc-select--history"
          aria-label="Show"
          value={show}
          onChange={(event) => setShow(event.target.value)}
        >
          <option value="">All events</option>
          <option value="records">Clinical records</option>
          <option value="xrays">Chest X-rays</option>
          <option value="changes">Record changes</option>
        </select>
      </div>
      {loading && <TopLoader />}
      {error && <LoadError error={error} onRetry={onRetry} />}
      <ul className="timeline">
        {events.map((event) => {
          const { label, icon: Icon } = EVENTS[event.action];
          return (
            <li key={event.log_id}>
              <time dateTime={event.time}>{formatDateTime(new Date(event.time), " ")}</time>
              <span className="ic">
                <Icon {...SMALL_ICON} />
              </span>
              <span>
                <b>{label}</b> <span className="mono">{event.record}</span>
                {` · ${event.full_name}`}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
