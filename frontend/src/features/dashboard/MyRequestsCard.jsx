// My change requests (RD-01). The date is when the request was sent, whatever its status.
import Badge from "../../components/ui/Badge.jsx";
import { formatShortDateTime } from "../../lib/formatDate.js";
import QueueCard from "./QueueCard.jsx";
import QueueItem from "./QueueItem.jsx";
import { getRequestSummary, getRequestTitle } from "./describeRequest.js";

const STATUSES = {
  PENDING: { tone: "warning", label: "Pending" },
  APPROVED: { tone: "success", label: "Approved" },
  REJECTED: { tone: "error", label: "Rejected" },
};

export default function MyRequestsCard({ requests }) {
  return (
    <QueueCard title="My change requests" emptyText="No change requests yet">
      {requests.map((request) => {
        const sent = formatShortDateTime(new Date(request.requested_at), ", ");
        const pending = request.status === "PENDING";
        return (
          <QueueItem
            key={request.request_id}
            title={getRequestTitle(request)}
            text={`${getRequestSummary(request)} · ${pending ? "sent " : ""}${sent}`}
          >
            <Badge {...STATUSES[request.status]} />
          </QueueItem>
        );
      })}
    </QueueCard>
  );
}
