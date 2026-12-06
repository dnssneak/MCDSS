// What each tab on the Change requests page shows (AD-17, AD-18), and how each request type is
// named. Decided requests show the decision date (DECISIONS.md, 6 Dec 2026).
import { formatDateTime } from "../../../lib/formatDate.js";

const showDate = (value) => (value ? formatDateTime(new Date(value)) : "Not recorded");

export const REQUEST_TABS = {
  PENDING: {
    label: "Pending",
    heading: "Sent",
    getDate: ({ requested_at: sentAt }) => showDate(sentAt),
    action: "Review",
    emptyTitle: "No pending change requests",
    emptyText: "Patient and chest X-ray change requests appear here.",
  },
  APPROVED: {
    label: "Approved",
    heading: "Approved",
    getDate: ({ decision }) => showDate(decision?.decided_at),
    action: "View",
    emptyTitle: "No approved change requests",
    emptyText: "Requests you approve appear here.",
  },
  REJECTED: {
    label: "Rejected",
    heading: "Rejected",
    getDate: ({ decision }) => showDate(decision?.decided_at),
    action: "View",
    emptyTitle: "No rejected change requests",
    emptyText: "Requests you reject appear here.",
  },
};

export const REQUEST_TYPES = {
  UPDATE_PATIENT: { name: "Update patient", verb: "Update", tone: "info" },
  DELETE_PATIENT: { name: "Delete patient", verb: "Delete", tone: "error" },
  DELETE_CHEST_XRAY: { name: "Delete chest X-ray", verb: "Delete", tone: "error" },
};

export const countOf = (count, one, many) => `${count} ${count === 1 ? one : many}`;

export const getRecords = ({ record_count: count }) =>
  countOf(count, "clinical record", "clinical records");

export const getXRays = ({ xray_count: count }) => countOf(count, "chest X-ray", "chest X-rays");

export const isXrayRequest = (request) => request.request_type === "DELETE_CHEST_XRAY";

// What the request names: the patient, or one of their chest X-rays (XR-16).
export const getSubject = (request) =>
  isXrayRequest(request)
    ? `chest X-ray ${request.xray_display_id} of ${request.patient_name}`
    : request.patient_name;

// "What will be removed" on AD-19 and AD-20.
export const getRemoved = (request) =>
  isXrayRequest(request)
    ? `Chest X-ray ${request.xray_display_id}. The patient and their other records stay.`
    : `The patient, ${getRecords(request)} and ${getXRays(request)}.`;
