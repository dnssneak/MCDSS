// Numbers on the Head Radiologist's dashboard. "clear" means nothing is waiting (AD-02), which
// turns the last two notes into links.
import { formatCount } from "../../lib/formatCount.js";
import MetricCard from "./MetricCard.jsx";

const getReview = (count, note, to) =>
  count > 0 ? { note, to } : { note: "Nothing to review" };

export default function HeadMetrics({ dashboard, clear }) {
  const {
    pending_registrations: registrations,
    pending_requests: requests,
    active_radiologists: active,
    suspended_radiologists: suspended,
    patients_this_week: patients,
    xrays_this_week: xrays,
  } = dashboard;
  const added = `${formatCount(patients, "patient")}, ${formatCount(xrays, "chest X-ray")}`;
  return (
    <div className="mc-metrics">
      <MetricCard
        label="Pending registrations"
        value={registrations}
        {...getReview(registrations, "Review registrations", "/admin/registrations")}
      />
      <MetricCard
        label="Pending change requests"
        value={requests}
        {...getReview(requests, "Review requests", "/admin/change-requests")}
      />
      <MetricCard
        label="Active radiologists"
        value={active}
        {...(clear
          ? { note: "Manage radiologists", to: "/admin/radiologists" }
          : { note: `${suspended} suspended` })}
      />
      <MetricCard
        label="Added this week"
        value={patients + xrays}
        {...(clear ? { note: "Activity log", to: "/admin/activity-log" } : { note: added })}
      />
    </div>
  );
}
