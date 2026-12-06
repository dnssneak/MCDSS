// Change requests, for the Head Radiologist (AD-17 to AD-22).
import { request } from "./client.js";

const PATH = "/admin/change-requests";

export const getChangeRequests = (status) => request(`${PATH}?status=${status}`);

export const approveChangeRequest = (requestId) =>
  request(`${PATH}/${requestId}/approve`, { method: "POST" });

export const rejectChangeRequest = (requestId, reason) =>
  request(`${PATH}/${requestId}/reject`, { method: "POST", body: { reason } });
