// A patient's chest X-rays (UC-07).
import { uploadFile } from "./client.js";

const path = (displayId) => `/patients/${displayId}/chest-xrays`;

export function uploadChestXray(displayId, file, options) {
  const form = new FormData();
  form.append("file", file);
  return uploadFile(path(displayId), form, options);
}
