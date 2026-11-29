// Text for a change request, for example "Update Tariq Mehmood" and "Age 54 to 55".
const FIELDS = { patient_name: "Name", age: "Age", gender: "Gender" };

export function getRequestTitle(request) {
  if (request.request_type === "DELETE_CHEST_XRAY") {
    return `Delete chest X-ray ${request.xray_display_id}`;
  }
  const verb = request.request_type === "UPDATE_PATIENT" ? "Update" : "Delete";
  return `${verb} ${request.patient_name}`;
}

// Updates show what changes. Deletions show the reason.
export function getRequestSummary({ changes, reason }) {
  if (changes.length === 0) return reason;
  return changes
    .map(({ field, old: oldValue, new: newValue }) => `${FIELDS[field]} ${oldValue} to ${newValue}`)
    .join(", ");
}
