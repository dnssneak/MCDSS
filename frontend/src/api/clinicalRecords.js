// A patient's clinical records (UC-06). Records are found by their CR- ID within the patient.
import { request } from "./client.js";

const recordsPath = (displayId) => `/patients/${encodeURIComponent(displayId)}/clinical-records`;

export const getClinicalRecords = (displayId) => request(recordsPath(displayId));

export const addClinicalRecord = (displayId, details) =>
  request(recordsPath(displayId), { method: "POST", body: details });

export const getClinicalRecord = (displayId, recordId) =>
  request(`${recordsPath(displayId)}/${encodeURIComponent(recordId)}`);

export const editClinicalRecord = (displayId, recordId, details) =>
  request(`${recordsPath(displayId)}/${encodeURIComponent(recordId)}`, {
    method: "PUT",
    body: details,
  });
