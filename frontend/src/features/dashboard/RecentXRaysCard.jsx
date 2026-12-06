// Recent chest X-rays (RD-01).
import { formatShortDateTime } from "../../lib/formatDate.js";
import XrayStatus from "../chest-xrays/XrayStatus.jsx";
import QueueCard from "./QueueCard.jsx";
import QueueItem from "./QueueItem.jsx";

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
          <XrayStatus status={xray.processing_status} />
        </QueueItem>
      ))}
    </QueueCard>
  );
}
