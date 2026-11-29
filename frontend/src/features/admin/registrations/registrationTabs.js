// What each tab on the Registrations page shows, and the message when a decision is not saved.
import { formatDateTime } from "../../../lib/formatDate.js";

const showDate = (value) => (value ? formatDateTime(new Date(value)) : "Not recorded");

// "detail" is the column, and the row in the details panel, that differs on each tab.
export const REGISTRATION_TABS = {
  PENDING: {
    label: "Pending",
    detail: { heading: "Sent", getValue: ({ sent_at: sentAt }) => showDate(sentAt) },
    action: "Review",
    emptyTitle: "No pending registrations",
    emptyText: "New requests from radiologists appear here.",
  },
  APPROVED: {
    label: "Approved",
    detail: { heading: "Approved", getValue: ({ approved_at: at }) => showDate(at) },
    action: "View",
    emptyTitle: "No approved registrations",
    emptyText: "Requests you approve appear here.",
  },
  REJECTED: {
    label: "Rejected",
    detail: { heading: "Reason", getValue: ({ rejection_reason: reason }) => reason },
    action: "Review",
    emptyTitle: "No rejected registrations",
    emptyText: "Requests you reject appear here.",
  },
};

// The AD-16 wording.
export function getFailure({ full_name: name, account_status: status }, verb) {
  const { label } = REGISTRATION_TABS[status];
  return {
    title: `Could not ${verb} ${name}`,
    text: `The registration is still ${label}. Check your connection and try again.`,
  };
}
