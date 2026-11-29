// RD-01 Radiologist dashboard. The API leaves out anything the radiologist cannot view, and
// the other cards fill the space (DECISIONS.md).
import { formatRecent } from "../../lib/formatDate.js";
import MetricCard from "./MetricCard.jsx";
import MyRequestsCard from "./MyRequestsCard.jsx";
import RecentPatientsTable from "./RecentPatientsTable.jsx";
import RecentXRaysCard from "./RecentXRaysCard.jsx";

function getXRayNote({ this_week: total, validated_this_week: validated }) {
  if (total === 0) return "None this week";
  return validated === total ? "All validated" : `${validated} validated`;
}

export default function RadiologistDashboard({ dashboard }) {
  const { patients, xrays, clinical_records: records, pending_requests: pending } = dashboard;
  return (
    <>
      <div className="mc-metrics">
        {patients && (
          <MetricCard
            label="My patients"
            value={patients.total}
            note="View patients"
            to="/patients"
          />
        )}
        {xrays && (
          <MetricCard
            label="Chest X-rays this week"
            value={xrays.this_week}
            note={getXRayNote(xrays)}
          />
        )}
        {records && (
          <MetricCard
            label="Clinical records this week"
            value={records.this_week}
            note={
              records.last_added_at
                ? `Last added ${formatRecent(new Date(records.last_added_at))}`
                : "None this week"
            }
          />
        )}
        <MetricCard
          label="Change requests pending"
          value={pending}
          note={pending > 0 ? "Waiting for Head Radiologist" : "Nothing waiting"}
        />
      </div>
      <div className={patients ? "split" : "stack-6"}>
        {patients && <RecentPatientsTable patients={patients.recent} />}
        <div className="stack-6">
          <MyRequestsCard requests={dashboard.recent_requests} />
          {xrays && <RecentXRaysCard xrays={xrays.recent} />}
        </div>
      </div>
    </>
  );
}
