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

export const getPatient = (displayId) => request(patientPath(displayId));

export const getPatientHistory = (displayId) => request(`${patientPath(displayId)}/history`);

export const editPatient = (displayId, details) =>
  request(patientPath(displayId), { method: "PUT", body: details });

export const deletePatient = (displayId) =>
  request(patientPath(displayId), { method: "DELETE" });
