// Activity log, for the Head Radiologist.
import { request } from "./client.js";

const PATH = "/admin/activity";

// Leaves out filters that are not set.
function buildQuery(filters) {
  return new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
}

export const getActivity = (filters, page) =>
  request(`${PATH}?${buildQuery({ ...filters, page })}`);

export const getActivityOptions = () => request(`${PATH}/options`);

export const getActivityCsv = (filters) =>
  request(`${PATH}/export.csv?${buildQuery(filters)}`, { asFile: true });
