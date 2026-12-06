// How a change request is described on the patient page, for example "change age from 54 to 55"
// (PT-13, PT-14).
import { formatShortDateTime } from "../../lib/formatDate.js";

const FIELDS = { patient_name: "name", age: "age", gender: "gender" };

function joinAll(parts) {
  if (parts.length < 2) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

export const isUpdate = (request) => request.request_type === "UPDATE_PATIENT";

export const getKind = (request) => (isUpdate(request) ? "Update" : "Deletion");

export function getAsked(request) {
  if (!isUpdate(request)) return "delete this patient";
  const changes = request.changes.map(
    ({ field, old: oldValue, new: newValue }) => `${FIELDS[field]} from ${oldValue} to ${newValue}`,
  );
  return `change ${joinAll(changes)}`;
}

// For example "26 Nov, 16:40".
export const formatWhen = (value) => formatShortDateTime(new Date(value), ", ");
