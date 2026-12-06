// Patients (UC-05). URLs use the patient ID shown to users, for example PT-2026-00148.
import { request } from "./client.js";

const PATH = "/patients";
const patientPath = (displayId) => `${PATH}/${encodeURIComponent(displayId)}`;

export function getPatients({ search, gender, sort, page }) {
  const query = new URLSearchParams({ search, sort, page });
  if (gender) query.set("gender", gender);
  return request(`${PATH}?${query}`);
}

export const addPatient = (details) => request(PATH, { method: "POST", body: details });

// `view`: the patient's own page opening, which the API logs as "Viewed patient".
export const getPatient = (displayId, { view = false } = {}) =>
  request(view ? `${patientPath(displayId)}?view=true` : patientPath(displayId));

export const getPatientHistory = (displayId) => request(`${patientPath(displayId)}/history`);

export const editPatient = (displayId, details) =>
  request(patientPath(displayId), { method: "PUT", body: details });

export const deletePatient = (displayId) =>
  request(patientPath(displayId), { method: "DELETE" });

// Change requests from the radiologist who added the patient (PT-10, PT-11).
export const requestUpdate = (displayId, details) =>
  request(`${patientPath(displayId)}/update-requests`, { method: "POST", body: details });

export const requestDeletion = (displayId, reason) =>
  request(`${patientPath(displayId)}/deletion-requests`, { method: "POST", body: { reason } });
