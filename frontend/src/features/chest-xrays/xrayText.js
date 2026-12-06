// How an X-ray's details are written on XR-01, XR-12 and PT-08.
import { formatDateTime } from "../../lib/formatDate.js";
import { patientLink } from "../patients/patientLink.js";
import { formatMegabytes } from "./xrayChecks.js";

// For example "ayesha_khan_pa.png · 3.8 MB". The size is left out if storage did not give it.
export const describeFile = (xray) =>
  xray.size ? `${xray.file_name} · ${formatMegabytes(xray.size)}` : xray.file_name;

export const formatUploaded = (xray) => formatDateTime(new Date(xray.uploaded_at));

export const viewerLink = (patient, xray) =>
  patientLink(patient, `/chest-xrays/${xray.display_id}`);
