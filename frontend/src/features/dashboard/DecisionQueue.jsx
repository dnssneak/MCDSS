// Waiting for your decision (AD-01): registrations first, then change requests. The badge
// counts all of them, including any that do not fit in the list.
import { Link } from "react-router";
import Badge from "../../components/ui/Badge.jsx";
import { formatShortDateTime } from "../../lib/formatDate.js";
import QueueCard from "./QueueCard.jsx";
import QueueItem from "./QueueItem.jsx";
import { getRequestSummary, getRequestTitle } from "./describeRequest.js";

function getItems(registrations, requests) {
  return [
    ...registrations.map(({ user_id: id, full_name: name, email, sent_at: sentAt }) => ({
      id,
      title: name,
      tag: "Registration",
      text: sentAt ? `${email} · sent ${formatShortDateTime(new Date(sentAt), ", ")}` : email,
      to: `/admin/registrations?request=${id}`,
    })),
    ...requests.map(({ request, requested_by: sender }) => ({
      id: request.request_id,
      title: getRequestTitle(request),
      tag: "Change request",
      text: `From ${sender} · ${getRequestSummary(request)}`,
      to: `/admin/change-requests?request=${request.request_id}`,
    })),
  ];
}

export default function DecisionQueue({ open, registrations, requests }) {
  return (
    <QueueCard
      title="Waiting for your decision"
      action={<Badge tone="warning" label={`${open} open`} />}
    >
      {getItems(registrations, requests).map(({ id, to, ...item }) => (
        <QueueItem key={id} {...item}>
          <Link
            className="mc-btn mc-btn--secondary mc-btn--sm"
            to={to}
            aria-label={`Review ${item.title}`}
          >
            Review
          </Link>
        </QueueItem>
      ))}
    </QueueCard>
  );
}
