// Recent chest X-rays (RD-01).
import Badge from "../../components/ui/Badge.jsx";
import { formatShortDateTime } from "../../lib/formatDate.js";
import QueueCard from "./QueueCard.jsx";
import QueueItem from "./QueueItem.jsx";

const STATUSES = { VALIDATED: { tone: "success", label: "Validated" } };

export default function RecentXRaysCard({ xrays }) {
  return (
    <QueueCard title="Recent chest X-rays" emptyText="No chest X-rays yet">
      {xrays.map((xray) => (
        <QueueItem
          key={xray.xray_id}
          title={xray.patient_name}
          text={
            <>
              <span className="mono">{xray.display_id}</span>
              {` · ${formatShortDateTime(new Date(xray.uploaded_at), ", ")}`}
            </>
          }
        >
          <Badge {...STATUSES[xray.processing_status]} />
        </QueueItem>
      ))}
    </QueueCard>
  );
}
