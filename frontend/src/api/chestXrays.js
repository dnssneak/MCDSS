// A patient's chest X-rays (UC-07). X-rays are found by their XR- ID within the patient. Images
// come only from the API, after it checks who is asking: never from a public link.
import { request, uploadFile } from "./client.js";

const path = (displayId) => `/patients/${encodeURIComponent(displayId)}/chest-xrays`;
const xrayPath = (displayId, xrayId) => `${path(displayId)}/${encodeURIComponent(xrayId)}`;

export const getChestXrays = (displayId) => request(path(displayId));

// Opening the viewer is logged as "Viewed chest X-ray".
export const getChestXray = (displayId, xrayId) => request(xrayPath(displayId, xrayId));

export const getXrayImage = (displayId, xrayId) =>
  request(`${xrayPath(displayId, xrayId)}/image`, { asFile: true });

export const getXrayThumbnail = (displayId, xrayId) =>
  request(`${xrayPath(displayId, xrayId)}/thumbnail`, { asFile: true });

export const requestXrayDeletion = (displayId, xrayId, reason) =>
  request(`${xrayPath(displayId, xrayId)}/deletion-requests`, {
    method: "POST",
    body: { reason },
  });

export function uploadChestXray(displayId, file, options) {
  const form = new FormData();
  form.append("file", file);
  return uploadFile(path(displayId), form, options);
}
